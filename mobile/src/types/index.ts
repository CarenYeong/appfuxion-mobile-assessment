export type Channel = 'EMAIL' | 'SMS' | 'PUSH';
export type CampaignStatus = 'SCHEDULED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
export type HealthStatus = 'HEALTHY' | 'HIGH_FAILURE';

export interface Tenant {
  id: string;
  name: string;
  shortName: string;
  accentColor: string;
}

export interface MessageTemplate {
  title: string;
  body: string;
  imageUrl?: string;
}

export interface Campaign {
  id: string;
  tenantId: string;
  name: string;
  channel: Channel;
  status: CampaignStatus;
  total: number;
  sent: number;
  failed: number;
  createdAt: string;
  updatedAt: string; 
  template: MessageTemplate;
}