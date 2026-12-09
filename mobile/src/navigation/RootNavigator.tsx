import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import TenantSwitcher from '../components/TenantSwitcher';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import CampaignDetailScreen from '../screens/CampaignDetailScreen';
import CampaignsScreen from '../screens/CampaignsScreen';
import DashboardScreen from '../screens/DashboardScreen';
import PreviewScreen from '../screens/PreviewScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { colors } from '../theme';
import { IconName } from '../utils/channel';
import { RootStackParamList, TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const TAB_ICONS: Record<keyof TabParamList, [IconName, IconName]> = {
  Overview: ['speedometer', 'speedometer-outline'],
  Campaigns: ['megaphone', 'megaphone-outline'],
  Preview: ['phone-portrait', 'phone-portrait-outline'],
  Settings: ['settings', 'settings-outline'],
};

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerRight: () => <TenantSwitcher />,
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '800', color: colors.text },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.neutral,
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons name={TAB_ICONS[route.name][focused ? 0 : 1]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Overview" component={DashboardScreen} options={{ title: 'Overview' }} />
      <Tab.Screen name="Campaigns" component={CampaignsScreen} />
      <Tab.Screen name="Preview" component={PreviewScreen} options={{ title: 'Push Preview' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ headerRight: () => null }} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  useAutoRefresh(10_000); // poll every 10 seconds while the app is open

  return (
    <Stack.Navigator>
      <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="CampaignDetail"
        component={CampaignDetailScreen}
        options={{ title: 'Campaign Details', headerBackTitle: 'Back' }}
      />
    </Stack.Navigator>
  );
}