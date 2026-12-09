import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme';
import { CampaignStatus, HealthStatus } from '../types';
import { HEALTH_META, STATUS_COLOR } from '../utils/health';

export default function HealthBadge({ health }: { health: HealthStatus }) {
  const meta = HEALTH_META[health];
  return (
    <View style={[styles.badge, { backgroundColor: meta.bg }]}>
      <View style={[styles.dot, { backgroundColor: meta.color }]} />
      <Text style={[styles.text, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

export function StatusChip({ status }: { status: CampaignStatus }) {
  const color = STATUS_COLOR[status];
  return (
    <View style={[styles.chip, { borderColor: color }]}>
      <Text style={[styles.chipText, { color }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  dot: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  text: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  chip: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
  },
  chipText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
});