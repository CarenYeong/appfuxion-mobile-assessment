import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus, Pressable, StyleSheet, Text, View } from 'react-native';
import { useCampaignStore } from '../store/useCampaignStore';
import { colors, radius } from '../theme';

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const hydrated = useCampaignStore((s) => s.hydrated);
  const enabled = useCampaignStore((s) => s.biometricEnabled);
  const markUnlocked = useCampaignStore((s) => s.markUnlocked);

  const [locked, setLocked] = useState(true);
  const [covered, setCovered] = useState(false); 
  const [message, setMessage] = useState<string | null>(null);
  const inFlight = useRef(false);

  const authenticate = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const level = await LocalAuthentication.getEnrolledLevelAsync();
      if (level === LocalAuthentication.SecurityLevel.NONE) {
        setLocked(false); 
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock AlertWatch',
        fallbackLabel: 'Use Passcode',
      });
      if (result.success) {
        setLocked(false);
        setMessage(null);
      } else {
        setMessage('Could not verify your identity. Please try again.');
      }
    } catch {
      setMessage('Authentication is unavailable on this device.');
    } finally {
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (enabled) void authenticate();
  }, [hydrated]); 

  useEffect(() => {
    if (hydrated && !enabled) setLocked(false);
  }, [hydrated, enabled]);

  useEffect(() => {
    let previous: AppStateStatus = AppState.currentState;
    const sub = AppState.addEventListener('change', (next) => {
      setCovered(next !== 'active');
      if (enabled && next === 'background') setLocked(true);
      if (enabled && previous === 'background' && next === 'active') void authenticate();
      previous = next;
    });
    return () => sub.remove();
  }, [enabled, authenticate]);

  useEffect(() => {
    if (hydrated && !locked) markUnlocked();
  }, [hydrated, locked, markUnlocked]);

  const showOverlay = locked || covered;

  return (
    <View style={styles.root}>
      {children}
      {showOverlay && (
        <View style={styles.overlay}>
          <Ionicons name="lock-closed" size={48} color={colors.primary} />
          {locked && !covered && (
            <>
              <Text style={styles.title}>AlertWatch is locked</Text>
              <Text style={styles.subtitle}>{message ?? 'Authenticate to view tenant data.'}</Text>
              <Pressable onPress={() => void authenticate()} style={styles.button} accessibilityRole="button">
                <Ionicons name="finger-print" size={20} color="#fff" />
                <Text style={styles.buttonText}>Unlock</Text>
              </Pressable>
            </>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    zIndex: 100,
  },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: radius.pill,
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});