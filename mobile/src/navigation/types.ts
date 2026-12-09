import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type TabParamList = {
  Overview: undefined;
  Campaigns: undefined;
  Preview: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Tabs: undefined;
  CampaignDetail: { campaignId: string };
};

export type RootNav = NativeStackNavigationProp<RootStackParamList>;