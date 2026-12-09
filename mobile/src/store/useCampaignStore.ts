import { create } from 'zustand';
import { TENANTS } from '../data/mockData';
import { describeError, fetchCampaigns, setSimulatedOffline } from '../services/api';
import { cacheCampaigns, getSetting, loadCachedCampaigns, setSetting } from '../services/database';
import { sendHighFailureAlert } from '../services/notifications';
import { Campaign, Tenant } from '../types';
import { isAlertWorthy } from '../utils/health';

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';
type RefreshSource = 'manual' | 'background';

interface CampaignState {
  tenants: Tenant[];
  activeTenantId: string;
  campaigns: Campaign[];
  status: LoadStatus;
  isRefreshing: boolean;
  error: string | null;
  isOffline: boolean;
  lastSyncedAt: string | null;

  hydrated: boolean;
  biometricEnabled: boolean;
  alertsEnabled: boolean;
  alertsReady: boolean;
  simulateOffline: boolean;

  init: () => Promise<void>;
  setActiveTenant: (tenantId: string) => Promise<void>;
  refresh: (source?: RefreshSource) => Promise<void>;
  markUnlocked: () => void;
  setBiometricEnabled: (value: boolean) => Promise<void>;
  setAlertsEnabled: (value: boolean) => Promise<void>;
  setSimulateOffline: (value: boolean) => void;
}

const sortNewestFirst = (list: Campaign[]) =>
  [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

const alerted = new Set<string>();

async function runAlertCheck(state: CampaignState) {
  if (!state.alertsReady || !state.alertsEnabled) return;
  const tenant = state.tenants.find((t) => t.id === state.activeTenantId);
  if (!tenant) return;

  for (const campaign of state.campaigns) {
    if (campaign.status !== 'RUNNING') continue;
    if (isAlertWorthy(campaign)) {
      if (!alerted.has(campaign.id)) {
        alerted.add(campaign.id);
        try {
          await sendHighFailureAlert(campaign, tenant.name);
        } catch (err) {
          console.warn(`[CampaignStore] Failed to send high-failure alert for ${campaign.id}:`, err);
        }
      }
    } else {
      alerted.delete(campaign.id);
    }
  }
}

export const useCampaignStore = create<CampaignState>()((set, get) => ({
  tenants: TENANTS,
  activeTenantId: TENANTS[0].id,
  campaigns: [],
  status: 'idle',
  isRefreshing: false,
  error: null,
  isOffline: false,
  lastSyncedAt: null,

  hydrated: false,
  biometricEnabled: true,
  alertsEnabled: true,
  alertsReady: false,
  simulateOffline: false,

  init: async () => {
    try {
      const [biometric, alerts] = await Promise.all([
        getSetting('biometricEnabled'),
        getSetting('alertsEnabled'),
      ]);
      set({ biometricEnabled: biometric !== 'false', alertsEnabled: alerts !== 'false' });
    } catch (err){
      console.warn('[CampaignStore] Failed to load persisted settings; using defaults:', err);
    }
    set({ hydrated: true });

    try {
      const cached = await loadCachedCampaigns(get().activeTenantId);
      if (cached.campaigns.length > 0 && get().campaigns.length === 0) {
        set({
          campaigns: sortNewestFirst(cached.campaigns),
          status: 'ready',
          lastSyncedAt: cached.cachedAt,
        });
      }
    } catch (err){
      console.warn('[CampaignStore] Initial cache read failed; continuing to network refresh:', err);
    }
    await get().refresh('background');
  },

  setActiveTenant: async (tenantId) => {
    if (tenantId === get().activeTenantId) return;
    set({ activeTenantId: tenantId, campaigns: [], status: 'loading', error: null, lastSyncedAt: null });
    try {
      const cached = await loadCachedCampaigns(tenantId);
      if (get().activeTenantId === tenantId && cached.campaigns.length > 0) {
        set({ campaigns: sortNewestFirst(cached.campaigns), status: 'ready', lastSyncedAt: cached.cachedAt });
      }
    } catch {
      // ignore
    }
    await get().refresh('background');
  },

  refresh: async (source = 'manual') => {
    const tenantId = get().activeTenantId;
    if (source === 'manual') set({ isRefreshing: true });
    if (get().campaigns.length === 0) set({ status: 'loading' });

    try {
      const fresh = sortNewestFirst(await fetchCampaigns(tenantId));
      if (get().activeTenantId !== tenantId) return; // user switched tenant mid-request: drop stale result

      set({
        campaigns: fresh,
        status: 'ready',
        error: null,
        isOffline: false,
        lastSyncedAt: new Date().toISOString(),
      });

      try {
        await cacheCampaigns(tenantId, fresh);
      } catch (cacheErr) {
        console.warn(`[CampaignStore] Failed to cache campaigns for tenant ${tenantId}:`, cacheErr);
      }
      await runAlertCheck(get());
    } catch (e) {
      if (get().activeTenantId !== tenantId) return;

      let cached: { campaigns: Campaign[]; cachedAt: string | null } = { campaigns: [], cachedAt: null };
      try {
        cached = await loadCachedCampaigns(tenantId);
      } catch {

      }

      if (cached.campaigns.length > 0) {
        set({
          campaigns: sortNewestFirst(cached.campaigns),
          status: 'ready',
          error: null,
          isOffline: true,
          lastSyncedAt: cached.cachedAt,
        });
      } else {
        set({ status: 'error', error: describeError(e), isOffline: true });
      }
    } finally {
      set({ isRefreshing: false });
    }
  },

  markUnlocked: () => {
    if (get().alertsReady) return;
    set({ alertsReady: true });
    void runAlertCheck(get());
  },

  setBiometricEnabled: async (value) => {
    set({ biometricEnabled: value });
    try {
      await setSetting('biometricEnabled', String(value));
    } catch {
    
    }
  },

  setAlertsEnabled: async (value) => {
    set({ alertsEnabled: value });
    try {
      await setSetting('alertsEnabled', String(value));
    } catch {
      
    }
  },

  setSimulateOffline: (value) => {
    setSimulatedOffline(value);
    set({ simulateOffline: value });
  },
}));