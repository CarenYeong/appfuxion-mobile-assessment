import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadow } from '../theme';
import { Campaign } from '../types';
import { CHANNEL_ICON } from '../utils/channel';
import { formatNumber, formatPercent, timeAgo } from '../utils/format';
import { HEALTH_META, getFailureRate, getHealth, getPending } from '../utils/health';
import DeliveryBar from './DeliveryBar';
import HealthBadge, { StatusChip } from './HealthBadge';

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color }]}>{formatNumber(value)}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function CampaignCard({ campaign, onPress }: { campaign: Campaign; onPress: () => void }) {
  const health = getHealth(campaign);
  const pending = getPending(campaign);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${campaign.name}, ${HEALTH_META[health].label}`}
      style={({ pressed }) => [
        styles.card,
        { borderLeftColor: HEALTH_META[health].color },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.channel}>
          <Ionicons name={CHANNEL_ICON[campaign.channel]} size={14} color={colors.textMuted} />
          <Text style={styles.channelText}>{campaign.channel}</Text>
        </View>
        <StatusChip status={campaign.status} />
      </View>

      <Text style={styles.name} numberOfLines={1}>
        {campaign.name}
      </Text>
      <HealthBadge health={health} />

      <View style={styles.statsRow}>
        <Stat label="Sent" value={campaign.sent} color={colors.healthy} />
        <Stat label="Failed" value={campaign.failed} color={colors.danger} />
        <Stat label="Pending" value={pending} color={colors.textMuted} />
      </View>

      <DeliveryBar sent={campaign.sent} failed={campaign.failed} pending={pending} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Failure rate {formatPercent(getFailureRate(campaign))}</Text>
        <Text style={styles.footerText}>Updated {timeAgo(campaign.updatedAt)}</Text>
      </View>
    </Pressable>
  );
}

export default React.memo(CampaignCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 5,
    gap: 10,
    ...shadow,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  channel: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  channelText: { fontSize: 11, fontWeight: '600', color: colors.textMuted, letterSpacing: 0.4 },
  name: { fontSize: 17, fontWeight: '700', color: colors.text },
  statsRow: { flexDirection: 'row', marginTop: 4 },
  stat: { flex: 1 },
  statValue: { fontSize: 16, fontWeight: '700' },
  statLabel: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  footerText: { fontSize: 12, color: colors.textMuted },
});