import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import CampaignCard from '../components/CampaignCard';
import OfflineBanner from '../components/OfflineBanner';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { RootNav } from '../navigation/types';
import { useCampaignStore } from '../store/useCampaignStore';
import { colors, radius } from '../theme';
import { CampaignStatus } from '../types';

type Filter = 'ALL' | CampaignStatus;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'RUNNING', label: 'Running' },
  { key: 'SCHEDULED', label: 'Scheduled' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'FAILED', label: 'Failed' },
];

export default function CampaignsScreen() {
  const navigation = useNavigation<RootNav>();
  const campaigns = useCampaignStore((s) => s.campaigns);
  const status = useCampaignStore((s) => s.status);
  const error = useCampaignStore((s) => s.error);
  const isRefreshing = useCampaignStore((s) => s.isRefreshing);
  const refresh = useCampaignStore((s) => s.refresh);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('ALL');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campaigns.filter((c) => {
      const matchesFilter = filter === 'ALL' || c.status === filter;
      const matchesQuery = q === '' || c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [campaigns, query, filter]);

  const isLoading = status === 'idle' || status === 'loading';

  let empty: React.ReactElement;
  if (isLoading) empty = <LoadingState />;
  else if (status === 'error') empty = <ErrorState message={error ?? 'Unknown error'} onRetry={() => void refresh('manual')} />;
  else if (campaigns.length > 0) empty = <EmptyState icon="search-outline" title="No matching campaigns" subtitle="Try a different search or filter." />;
  else empty = <EmptyState title="No campaigns yet" />;

  return (
    <View style={styles.screen}>
      <View style={styles.controls}>
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.input}
            placeholder="Search campaigns"
            placeholderTextColor={colors.neutral}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
          {FILTERS.map((f) => {
            const selected = f.key === filter;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={[styles.pill, selected && styles.pillSelected]}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{f.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <OfflineBanner />
      </View>

      <FlatList
        data={visible}
        keyExtractor={(c) => c.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <CampaignCard campaign={item} onPress={() => navigation.navigate('CampaignDetail', { campaignId: item.id })} />
        )}
        ListEmptyComponent={empty}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={() => void refresh('manual')} tintColor={colors.primary} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  controls: { paddingHorizontal: 16, paddingTop: 8 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: { flex: 1, fontSize: 15, color: colors.text },
  pills: { gap: 8, paddingVertical: 12 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  pillText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  pillTextSelected: { color: '#fff' },
  content: { paddingHorizontal: 16, paddingBottom: 32 },
});