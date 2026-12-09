import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AuthGate from './src/components/AuthGate';
import RootNavigator from './src/navigation/RootNavigator';
import { useCampaignStore } from './src/store/useCampaignStore';
import { colors } from './src/theme';

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background, primary: colors.primary },
};

export default function App() {
  const init = useCampaignStore((s) => s.init);

  useEffect(() => {
    void init();
  }, [init]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthGate>
        <NavigationContainer theme={navTheme}>
          <RootNavigator />
        </NavigationContainer>
      </AuthGate>
    </SafeAreaProvider>
  );
}
