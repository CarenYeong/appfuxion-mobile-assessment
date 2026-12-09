import { useNavigation } from '@react-navigation/native';
import React, { useMemo } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import CampaignCard from '../components/CampaignCard';
import KpiCard from '../components/KpiCard';
import OfflineBanner from '../components/OfflineBanner';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { RootNav } from '../navigation/types';
import { useCampaignStore } from '../store/useCampaignStore';
import { colors } from '../theme';
import { formatCompact, timeAgo } from '../utils/format';
import { computeKpis, getFailureRate } from '../utils/health';

export default function DashboardScreen() {
  const navigation = useNavigation<RootNav>();
  const campaigns = useCampaignStore((s) => s.campaigns);
  const status = useCampaignStore((s) => s.status);
  const error = useCampaignStore((s) => s.error);
  const isRefreshing = useCampaignStore((s) => s.isRefreshing);
  const lastSyncedAt = useCampaignStore((s) => s.lastSyncedAt);
  const refresh = useCampaignStore((s) => s.refresh);
  const tenant = useCampaignStore((s) => s.tenants.find((t) => t.id === s.activeTenantId));

  const kpis = useMemo(() => computeKpis(campaigns), [campaigns]);

  // Active = currently RUNNING. Worst failure rate first so problems surface at the top.
  const active = useMemo(
    () =>
      campaigns
        .filter((c) => c.status === 'RUNNING')
        .sort((a, b) => getFailureRate(b) - getFailureRate(a)),
    [campaigns],
  );

  const isLoading = status === 'idle' || status === 'loading';

  const header = (
    <View>
      <Text style={styles.tenant}>{tenant?.name}</Text>
      <Text style={styles.synced}>Last updated {timeAgo(lastSyncedAt)} · auto-refreshing</Text>
      <OfflineBanner />

      <View style={styles.kpiGrid}>
        <KpiCard label="Active campaigns" value={String(kpis.activeCount)} icon="rocket-outline" />
        <KpiCard
          label="At risk (>20% failed)"
          value={String(kpis.atRiskCount)}
          icon="warning-outline"
          tint={kpis.atRiskCount > 0 ? colors.danger : colors.healthy}
        />
        <KpiCard label="Messages sent" value={formatCompact(kpis.totalSent)} icon="paper-plane-outline" tint={colors.healthy} />
        <KpiCard label="Messages failed" value={formatCompact(kpis.totalFailed)} icon="close-circle-outline" tint={colors.danger} />
      </View>

      <Text style={styles.section}>Active campaigns</Text>
    </View>
  );

  let empty: React.ReactElement;
  if (isLoading) empty = <LoadingState />;
  else if (status === 'error') empty = <ErrorState message={error ?? 'Unknown error'} onRetry={() => void refresh('manual')} />;
  else empty = <EmptyState icon="rocket-outline" title="No active campaigns" subtitle="Running campaigns will appear here." />;

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={active}
      keyExtractor={(c) => c.id}
      renderItem={({ item }) => (
        <CampaignCard campaign={item} onPress={() => navigation.navigate('CampaignDetail', { campaignId: item.id })} />
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={() => void refresh('manual')} tintColor={colors.primary} />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 32 },
  tenant: { fontSize: 26, fontWeight: '800', color: colors.text },
  synced: { fontSize: 12, color: colors.textMuted, marginTop: 2, marginBottom: 14 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  section: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: 22, marginBottom: 12 },
});