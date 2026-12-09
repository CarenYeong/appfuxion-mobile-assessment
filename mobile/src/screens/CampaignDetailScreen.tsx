import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import DeliveryBar from '../components/DeliveryBar';
import HealthBadge, { StatusChip } from '../components/HealthBadge';
import NotificationCard from '../components/NotificationCard';
import { EmptyState } from '../components/StateViews';
import { RootStackParamList } from '../navigation/types';
import { useCampaignStore } from '../store/useCampaignStore';
import { colors, radius, shadow } from '../theme';
import { CHANNEL_ICON } from '../utils/channel';
import { formatDateTime, formatNumber, formatPercent, timeAgo } from '../utils/format';
import { HEALTH_META, HIGH_FAILURE_THRESHOLD, getFailureRate, getHealth, getPending } from '../utils/health';
import { renderTemplate } from '../utils/template';

type Props = NativeStackScreenProps<RootStackParamList, 'CampaignDetail'>;

function BreakdownRow({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = total === 0 ? 0 : value / total;
  return (
    <View style={styles.breakRow}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.breakLabel}>{label}</Text>
      <Text style={styles.breakValue}>{formatNumber(value)}</Text>
      <Text style={styles.breakPct}>{formatPercent(pct)}</Text>
    </View>
  );
}

export default function CampaignDetailScreen({ route }: Props) {
  const { campaignId } = route.params;
  const campaign = useCampaignStore((s) => s.campaigns.find((c) => c.id === campaignId));
  const tenant = useCampaignStore((s) => s.tenants.find((t) => t.id === campaign?.tenantId));
  const isRefreshing = useCampaignStore((s) => s.isRefreshing);
  const refresh = useCampaignStore((s) => s.refresh);

  if (!campaign) {
    return (
      <View style={styles.screen}>
        <EmptyState title="Campaign not found" subtitle="It may belong to a different workspace." />
      </View>
    );
  }

  const health = getHealth(campaign);
  const rate = getFailureRate(campaign);
  const pending = getPending(campaign);
  const meta = HEALTH_META[health];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={() => void refresh('manual')} tintColor={colors.primary} />
      }
    >
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.channel}>
            <Ionicons name={CHANNEL_ICON[campaign.channel]} size={14} color={colors.textMuted} />
            <Text style={styles.channelText}>
              {campaign.channel} · {tenant?.name}
            </Text>
          </View>
          <StatusChip status={campaign.status} />
        </View>
        <Text style={styles.name}>{campaign.name}</Text>
        <HealthBadge health={health} />
      </View>

      <View style={[styles.card, { borderColor: meta.color, borderWidth: 1.5 }]}>
        <Text style={styles.cardTitle}>Failure rate</Text>
        <Text style={[styles.bigNumber, { color: meta.color }]}>{formatPercent(rate)}</Text>
        <Text style={styles.muted}>Alert threshold: {formatPercent(HIGH_FAILURE_THRESHOLD, 0)} of attempted messages</Text>
        {health === 'HIGH_FAILURE' && (
          <View style={styles.warnBox}>
            <Ionicons name="warning" size={16} color={colors.danger} />
            <Text style={styles.warnText}>
              Above threshold. Check provider status and consider pausing this campaign.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Delivery breakdown</Text>
        <DeliveryBar sent={campaign.sent} failed={campaign.failed} pending={pending} height={12} />
        <View style={{ marginTop: 12, gap: 8 }}>
          <BreakdownRow label="Sent" value={campaign.sent} total={campaign.total} color={colors.healthy} />
          <BreakdownRow label="Failed" value={campaign.failed} total={campaign.total} color={colors.danger} />
          <BreakdownRow label="Pending" value={pending} total={campaign.total} color={colors.neutral} />
        </View>
        <Text style={[styles.muted, { marginTop: 10 }]}>Total recipients: {formatNumber(campaign.total)}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Message preview</Text>
        <NotificationCard
          appName={tenant?.shortName ?? 'App'}
          title={renderTemplate(campaign.template.title)}
          body={renderTemplate(campaign.template.body)}
          imageUrl={campaign.template.imageUrl}
          expanded={false}
        />
        <Text style={[styles.muted, { marginTop: 8 }]}>Rendered with sample recipient data.</Text>
      </View>

      <Text style={styles.footer}>
        Created {formatDateTime(campaign.createdAt)} · Updated {timeAgo(campaign.updatedAt)} · ID {campaign.id}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40, gap: 14 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, gap: 8, ...shadow },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  channel: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  channelText: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  name: { fontSize: 22, fontWeight: '800', color: colors.text },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  bigNumber: { fontSize: 44, fontWeight: '800' },
  muted: { fontSize: 12, color: colors.textMuted },
  warnBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    backgroundColor: colors.dangerBg,
    padding: 10,
    borderRadius: radius.md,
    marginTop: 4,
  },
  warnText: { flex: 1, color: colors.danger, fontSize: 13, fontWeight: '600' },
  breakRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  breakLabel: { flex: 1, fontSize: 14, color: colors.text },
  breakValue: { fontSize: 14, fontWeight: '700', color: colors.text },
  breakPct: { width: 56, textAlign: 'right', fontSize: 13, color: colors.textMuted },
  footer: { fontSize: 11, color: colors.textMuted, textAlign: 'center' },
});