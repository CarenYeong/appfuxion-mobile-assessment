import axios, { AxiosAdapter, AxiosError, AxiosResponse, isAxiosError } from 'axios';
import { createSeedCampaigns, FAILURE_BIAS } from '../data/mockData';
import { Campaign, Channel, CampaignStatus } from '../types';

/* ---------------------------------------------------------------
 * Mock "backend". Lives in memory and advances RUNNING campaigns
 * every time they're fetched, so the dashboard feels live.
 * To use a real backend: delete `adapter` below and set baseURL.
 * ------------------------------------------------------------- */
const serverDb: Campaign[] = createSeedCampaigns();
let simulateOffline = false;

export function setSimulatedOffline(value: boolean) {
  simulateOffline = value;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

function advanceCampaign(c: Campaign) {
  if (c.status !== 'RUNNING') return;
  const pending = c.total - c.sent - c.failed;
  if (pending <= 0) {
    c.status = 'COMPLETED';
    return;
  }
  const batch = Math.min(pending, rand(400, 1500));
  const bias = FAILURE_BIAS[c.id] ?? 0.05;
  const failed = Math.max(0, Math.round(batch * (bias + (Math.random() - 0.5) * 0.06)));
  c.failed += failed;
  c.sent += batch - failed;
  c.updatedAt = new Date().toISOString();
}

const mockAdapter: AxiosAdapter = async (config) => {
  await sleep(rand(350, 800)); // simulate network latency

  if (simulateOffline) {
    throw new AxiosError('Network Error', 'ERR_NETWORK', config);
  }

  const match = (config.url ?? '').match(/^\/tenants\/([^/]+)\/campaigns$/);
  if (!match) {
    throw new AxiosError('Not found', 'ERR_BAD_REQUEST', config, undefined, {
      data: {},
      status: 404,
      statusText: 'Not Found',
      headers: {},
      config,
    });
  }

  const tenantId = match[1];
  // Tenant isolation: the server only ever returns rows for the requested tenant.
  const rows = serverDb.filter((c) => c.tenantId === tenantId);
  rows.forEach(advanceCampaign);

  const response: AxiosResponse<unknown> = {
    data: rows.map((c) => ({ ...c, template: { ...c.template } })),
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  };
  return response;
};

const client = axios.create({
  baseURL: 'https://api.alertwatch.example/v1',
  timeout: 8000,
  headers: { Accept: 'application/json' },
  adapter: mockAdapter,
});

/* ---------------------------------------------------------------
 * Defensive JSON parsing: never trust data coming over the wire.
 * ------------------------------------------------------------- */
const CHANNELS: Channel[] = ['EMAIL', 'SMS', 'PUSH'];
const STATUSES: CampaignStatus[] = ['SCHEDULED', 'RUNNING', 'COMPLETED', 'FAILED'];

function parseCampaign(raw: unknown): Campaign | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const t = r.template as Record<string, unknown> | undefined;

  if (
    typeof r.id !== 'string' ||
    typeof r.tenantId !== 'string' ||
    typeof r.name !== 'string' ||
    !CHANNELS.includes(r.channel as Channel) ||
    !STATUSES.includes(r.status as CampaignStatus) ||
    typeof r.total !== 'number' ||
    typeof r.sent !== 'number' ||
    typeof r.failed !== 'number' ||
    typeof r.createdAt !== 'string' ||
    typeof r.updatedAt !== 'string' ||
    !t ||
    typeof t.title !== 'string' ||
    typeof t.body !== 'string'
  ) {
    return null;
  }

  return {
    id: r.id,
    tenantId: r.tenantId,
    name: r.name,
    channel: r.channel as Channel,
    status: r.status as CampaignStatus,
    total: r.total,
    sent: r.sent,
    failed: r.failed,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    template: {
      title: t.title,
      body: t.body,
      imageUrl: typeof t.imageUrl === 'string' ? t.imageUrl : undefined,
    },
  };
}

export async function fetchCampaigns(tenantId: string): Promise<Campaign[]> {
  const res = await client.get<unknown>(`/tenants/${tenantId}/campaigns`);
  if (!Array.isArray(res.data)) throw new Error('Unexpected response shape');
  return res.data.map(parseCampaign).filter((c): c is Campaign => c !== null);
}

export function describeError(error: unknown): string {
  if (isAxiosError(error)) {
    return error.code === 'ERR_NETWORK' ? 'No connection. You appear to be offline.' : error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong.';
}