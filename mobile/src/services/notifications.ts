import * as Notifications from 'expo-notifications';
import { Campaign } from '../types';
import { HIGH_FAILURE_THRESHOLD, getFailureRate } from '../utils/health';
import { formatPercent } from '../utils/format';

// Show banners even while the app is in the foreground.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function sendHighFailureAlert(campaign: Campaign, tenantName: string): Promise<boolean> {
  const allowed = await ensureNotificationPermission();
  if (!allowed) return false;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: `⚠️ High failure rate: ${campaign.name}`,
      body: `${tenantName}: ${formatPercent(getFailureRate(campaign))} of ${campaign.channel} messages failed (limit ${formatPercent(HIGH_FAILURE_THRESHOLD, 0)}).`,
      data: { campaignId: campaign.id },
    },
    trigger: null,
  });
  return true;
}

export async function sendTestAlert(): Promise<boolean> {
  const allowed = await ensureNotificationPermission();
  if (!allowed) return false;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⚠️ Test alert',
      body: 'Failure alerts are working. You will be notified when a campaign exceeds 20% failures.',
    },
    trigger: null,
  });
  return true;
}