import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCampaignStore } from '../store/useCampaignStore';
import { colors, radius } from '../theme';

export default function TenantSwitcher() {
  const tenants = useCampaignStore((s) => s.tenants);
  const activeId = useCampaignStore((s) => s.activeTenantId);
  const setActiveTenant = useCampaignStore((s) => s.setActiveTenant);
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const active = tenants.find((t) => t.id === activeId) ?? tenants[0];

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={styles.pill}
        accessibilityRole="button"
        accessibilityLabel={`Active workspace ${active.name}. Tap to switch.`}
      >
        <View style={[styles.dot, { backgroundColor: active.accentColor }]} />
        <Text style={styles.pillText} numberOfLines={1}>
          {active.shortName}
        </Text>
        <Ionicons name="chevron-down" size={14} color={colors.textMuted} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]} onPress={() => {}}>
            <Text style={styles.sheetTitle}>Switch workspace</Text>
            {tenants.map((t) => {
              const selected = t.id === activeId;
              return (
                <Pressable
                  key={t.id}
                  style={[styles.row, selected && styles.rowSelected]}
                  onPress={() => {
                    setOpen(false);
                    void setActiveTenant(t.id);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <View style={[styles.dotLarge, { backgroundColor: t.accentColor }]} />
                  <Text style={styles.rowText}>{t.name}</Text>
                  {selected && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginRight: 4,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pillText: { fontSize: 13, fontWeight: '700', color: colors.text, maxWidth: 110 },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 8,
  },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowSelected: { borderColor: colors.primary, backgroundColor: '#EEF2FF' },
  dotLarge: { width: 14, height: 14, borderRadius: 7 },
  rowText: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.text },
});