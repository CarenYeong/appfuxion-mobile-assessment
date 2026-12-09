import { colors } from '../theme';
import { Campaign, CampaignStatus, HealthStatus } from '../types';

export const HIGH_FAILURE_THRESHOLD = 0.2;
export const MIN_ATTEMPTS_FOR_ALERT = 100;

export const getAttempted = (c: Campaign) => c.sent + c.failed;
export const getPending = (c: Campaign) => Math.max(0, c.total - c.sent - c.failed);

export function getFailureRate(c: Campaign): number {
  const attempted = getAttempted(c);
  return attempted === 0 ? 0 : c.failed / attempted;
}

export function getHealth(c: Campaign): HealthStatus {
  const rate = getFailureRate(c);
  return rate > HIGH_FAILURE_THRESHOLD ? 'HIGH_FAILURE':'HEALTHY';
}

export function isAlertWorthy(c: Campaign): boolean {
  return getAttempted(c) >= MIN_ATTEMPTS_FOR_ALERT && getFailureRate(c) > HIGH_FAILURE_THRESHOLD;
}

export const HEALTH_META: Record<HealthStatus, { label: string; color: string; bg: string }> = {
  HEALTHY: { label: 'HEALTHY', color: colors.healthy, bg: colors.healthyBg },
  HIGH_FAILURE: { label: 'HIGH_FAILURE', color: colors.danger, bg: colors.dangerBg },
};

export const STATUS_COLOR: Record<CampaignStatus, string> = {
  RUNNING: colors.primary,
  COMPLETED: colors.healthy,
  FAILED: colors.danger,
  SCHEDULED: colors.neutral,
};

export interface Kpis {
  activeCount: number;
  atRiskCount: number;
  totalSent: number;
  totalFailed: number;
  totalPending: number;
}

export function computeKpis(campaigns: Campaign[]): Kpis {
  const running = campaigns.filter((c) => c.status === 'RUNNING');
  return {
    activeCount: running.length,
    atRiskCount: running.filter((c) => getHealth(c) === 'HIGH_FAILURE').length,
    totalSent: campaigns.reduce((sum, c) => sum + c.sent, 0),
    totalFailed: campaigns.reduce((sum, c) => sum + c.failed, 0),
    totalPending: campaigns.reduce((sum, c) => sum + getPending(c), 0),
  };
}