import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

interface Props {
  appName: string;
  title: string;
  body: string;
  imageUrl?: string;
  expanded: boolean;
  width?: number;
  timeLabel?: string;
}

export default function NotificationCard({
  appName,
  title,
  body,
  imageUrl,
  expanded,
  width,
  timeLabel = 'now',
}: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [imageUrl]);

  const hasMedia = Boolean(imageUrl);

  return (
    <View style={[styles.card, { width: width ?? '100%' }]}>
      <View style={styles.row}>
        <View style={styles.appIcon}>
          <Ionicons name="pulse" size={16} color="#fff" />
        </View>

        <View style={styles.content}>
          <View style={styles.headerRow}>
            <Text style={styles.appName}>{appName.toUpperCase()}</Text>
            <Text style={styles.time}>{timeLabel}</Text>
          </View>
          <Text style={styles.title} numberOfLines={expanded ? 3 : 1}>
            {title}
          </Text>
          <Text style={styles.body} numberOfLines={expanded ? undefined : 2}>
            {body}
          </Text>
        </View>

        {!expanded && hasMedia && !imageFailed && (
          <Image source={{ uri: imageUrl }} style={styles.thumb} onError={() => setImageFailed(true)} />
        )}
      </View>

      {expanded && hasMedia &&
        (imageFailed ? (
          <View style={[styles.media, styles.mediaFallback]}>
            <Ionicons name="image-outline" size={28} color={colors.neutral} />
            <Text style={styles.fallbackText}>Media unavailable</Text>
          </View>
        ) : (
          <Image
            source={{ uri: imageUrl }}
            style={styles.media}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    maxWidth: '100%',
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 20,
    padding: 12,
  },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  appIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  appName: { fontSize: 11, color: '#6B7280', fontWeight: '600', letterSpacing: 0.4 },
  time: { fontSize: 11, color: '#6B7280' },
  title: { fontSize: 15, fontWeight: '700', color: '#111827' },
  body: { fontSize: 15, color: '#1F2937', marginTop: 1 },
  thumb: { width: 44, height: 44, borderRadius: 8, backgroundColor: colors.border },
  media: { width: '100%', height: 150, borderRadius: 12, marginTop: 10, backgroundColor: colors.border },
  mediaFallback: { alignItems: 'center', justifyContent: 'center', gap: 4 },
  fallbackText: { fontSize: 12, color: colors.textMuted },
});