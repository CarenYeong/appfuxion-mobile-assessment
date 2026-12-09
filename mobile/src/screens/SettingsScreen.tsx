import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { sendTestAlert } from '../services/notifications';
import { useCampaignStore } from '../store/useCampaignStore';
import { colors, radius, shadow } from '../theme';
import { HIGH_FAILURE_THRESHOLD } from '../utils/health';
import { formatPercent } from '../utils/format';

function SettingRow({
  title,
  subtitle,
  value,
  onValueChange,
}: {
  title: string;
  subtitle: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSub}>{subtitle}</Text>
      </View>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ true: colors.primary }} />
    </View>
  );
}

export default function SettingsScreen() {
  const biometricEnabled = useCampaignStore((s) => s.biometricEnabled);
  const alertsEnabled = useCampaignStore((s) => s.alertsEnabled);
  const simulateOffline = useCampaignStore((s) => s.simulateOffline);
  const setBiometricEnabled = useCampaignStore((s) => s.setBiometricEnabled);
  const setAlertsEnabled = useCampaignStore((s) => s.setAlertsEnabled);
  const setSimulateOffline = useCampaignStore((s) => s.setSimulateOffline);
  const refresh = useCampaignStore((s) => s.refresh);

  const onTestAlert = async () => {
    const ok = await sendTestAlert();
    if (!ok) {
      Alert.alert('Notifications are off', 'Enable notifications for this app in iOS Settings to receive failure alerts.');
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.section}>Security</Text>
      <View style={styles.card}>
        <SettingRow
          title="Biometric lock"
          subtitle="Require Face ID / Touch ID (or passcode) to open the app and after it returns from the background."
          value={biometricEnabled}
          onValueChange={(v) => void setBiometricEnabled(v)}
        />
      </View>

      <Text style={styles.footer}>
        AlertWatch · Data comes from a mock API (axios) and is cached locally in SQLite.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  section: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 12,
    marginBottom: 8,
  },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, gap: 14, ...shadow },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  rowSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: radius.md,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  footer: { marginTop: 24, textAlign: 'center', fontSize: 12, color: colors.textMuted },
});