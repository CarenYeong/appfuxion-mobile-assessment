import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Channel } from '../types';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export const CHANNEL_ICON: Record<Channel, IconName> = {
  EMAIL: 'mail-outline',
  SMS: 'chatbubble-ellipses-outline',
  PUSH: 'notifications-outline',
};