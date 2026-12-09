import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';

interface Props {
  sent: number;
  failed: number;
  pending: number;
  height?: number;
}

//green = sent, red = failed, grey = pending.
export default function DeliveryBar({ sent, failed, pending, height = 8 }: Props) {
  return (
    <View style={[styles.track, { height }]}>
      <View style={{ flex: sent, backgroundColor: colors.healthy }} />
      <View style={{ flex: failed, backgroundColor: colors.danger }} />
      <View style={{ flex: pending, backgroundColor: 'transparent' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
});