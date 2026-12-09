import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useCampaignStore } from '../store/useCampaignStore';
import { colors, radius } from '../theme';
import { timeAgo } from '../utils/format';

export default function OfflineBanner() {
  const isOffline = useCampaignStore((s) => s.isOffline);
  const lastSyncedAt = useCampaignStore((s) => s.lastSyncedAt);
  if (!isOffline) return null;

  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Ionicons name="cloud-offline-outline" size={16} color={colors.warning} />
      <Text style={styles.text}>Offline · showing cached data from {timeAgo(lastSyncedAt)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.warningBg,
    padding: 10,
    borderRadius: radius.md,
    marginBottom: 12,
  },
  text: { color: colors.warning, fontSize: 12, fontWeight: '600', flex: 1 },
});