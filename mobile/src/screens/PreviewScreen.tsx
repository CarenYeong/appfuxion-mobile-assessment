import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import NotificationCard from '../components/NotificationCard';
import Segmented from '../components/Segmented';
import { useCampaignStore } from '../store/useCampaignStore';
import { colors, radius, shadow } from '../theme';
import { SAMPLE_VARS, renderTemplate } from '../utils/template';

type DeviceKey = 'compact' | 'standard' | 'large';
type ViewMode = 'collapsed' | 'expanded';

const DEVICES: Record<DeviceKey, { label: string; width: number }> = {
  compact: { label: 'Compact · 320pt', width: 320 },
  standard: { label: 'Standard · 375pt', width: 375 },
  large: { label: 'Large · 430pt', width: 430 },
};

const DEFAULT_IMAGE = 'https://picsum.photos/seed/alertwatch/600/300';

export default function PreviewScreen() {
  const campaigns = useCampaignStore((s) => s.campaigns);
  const tenant = useCampaignStore((s) => s.tenants.find((t) => t.id === s.activeTenantId));
  const pushCampaigns = useMemo(() => campaigns.filter((c) => c.channel === 'PUSH'), [campaigns]);

  const [title, setTitle] = useState('Still thinking it over, {{name}}?');
  const [body, setBody] = useState(
    'Your cart ({{order_id}}) is waiting. Complete checkout today and get free shipping on orders over {{amount}}.',
  );
  const [withMedia, setWithMedia] = useState(true);
  const [mediaUrl, setMediaUrl] = useState(DEFAULT_IMAGE);
  const [mode, setMode] = useState<ViewMode>('collapsed');
  const [deviceKey, setDeviceKey] = useState<DeviceKey>('standard');

  const device = DEVICES[deviceKey];
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      {pushCampaigns.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.label}>Load a template from {tenant?.shortName}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {pushCampaigns.map((c) => (
              <Pressable
                key={c.id}
                style={styles.chip}
                accessibilityRole="button"
                onPress={() => {
                  setTitle(c.template.title);
                  setBody(c.template.body);
                  if (c.template.imageUrl) {
                    setMediaUrl(c.template.imageUrl);
                    setWithMedia(true);
                  } else {
                    setWithMedia(false);
                  }
                }}
              >
                <Text style={styles.chipText}>{c.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={[styles.section, styles.card]}>
        <Text style={styles.label}>Title</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Notification title" maxLength={80} />
        <Text style={styles.label}>Body</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={body}
          onChangeText={setBody}
          placeholder="Notification body"
          multiline
          maxLength={240}
        />
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Include rich media</Text>
          <Switch value={withMedia} onValueChange={setWithMedia} trackColor={{ true: colors.primary }} />
        </View>
        {withMedia && (
          <TextInput
            style={styles.input}
            value={mediaUrl}
            onChangeText={setMediaUrl}
            placeholder="https://image-url"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
        )}
        <Text style={styles.hint}>
          Placeholders like {'{{name}}'} are filled with sample data: {Object.keys(SAMPLE_VARS).join(', ')}.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Notification state</Text>
        <Segmented<ViewMode>
          value={mode}
          onChange={setMode}
          options={[
            { key: 'collapsed', label: 'Collapsed' },
            { key: 'expanded', label: 'Expanded' },
          ]}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Device width</Text>
        <Segmented<DeviceKey>
          value={deviceKey}
          onChange={setDeviceKey}
          options={(Object.keys(DEVICES) as DeviceKey[]).map((k) => ({ key: k, label: DEVICES[k].label.split(' · ')[0] }))}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[styles.lockScreen, { width: device.width }]}>
          <Text style={styles.lockTime}>9:41</Text>
          <Text style={styles.lockDate}>{today}</Text>
          <NotificationCard
            appName={tenant?.shortName ?? 'AlertWatch'}
            title={renderTemplate(title) || 'Title'}
            body={renderTemplate(body) || 'Body'}
            imageUrl={withMedia ? mediaUrl : undefined}
            expanded={mode === 'expanded'}
            width={device.width - 16}
          />
        </View>
      </ScrollView>

      <Text style={styles.hint}>
        {device.label} · {mode === 'collapsed' ? 'Collapsed: 1-line title, 2-line body, small thumbnail.' : 'Expanded: full body text and large media.'}
        {device.width > 380 ? ' Swipe the preview sideways to see all of it.' : ''}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  section: { marginBottom: 16, gap: 8 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, ...shadow },
  label: { fontSize: 12, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.background,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchLabel: { fontSize: 15, color: colors.text, fontWeight: '600' },
  hint: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  chip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  lockScreen: {
    backgroundColor: '#1E293B',
    borderRadius: 28,
    padding: 8,
    paddingTop: 28,
    paddingBottom: 24,
    gap: 12,
    alignItems: 'center',
  },
  lockTime: { fontSize: 56, fontWeight: '300', color: '#fff' },
  lockDate: { fontSize: 14, color: '#CBD5E1', marginBottom: 12 },
});