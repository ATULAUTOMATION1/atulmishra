import { UUID, PlanType, TimestampFields } from './common';

export interface Organization extends TimestampFields {
  id: UUID;
  name: string;
  slug: string;
  logoUrl?: string;
  planType: PlanType;
  settings: OrganizationSettings;
  subscription?: SubscriptionInfo;
}

export interface OrganizationSettings {
  timezone: string;
  defaultLanguage: string;
  businessHours: BusinessHours;
  branding: BrandingSettings;
  notifications: NotificationSettings;
}

export interface BusinessHours {
  enabled: boolean;
  timezone: string;
  schedule: WeeklySchedule;
}

export interface WeeklySchedule {
  monday: DaySchedule;
  tuesday: DaySchedule;
  wednesday: DaySchedule;
  thursday: DaySchedule;
  friday: DaySchedule;
  saturday: DaySchedule;
  sunday: DaySchedule;
}

export interface DaySchedule {
  enabled: boolean;
  start: string; // HH:mm format
  end: string;   // HH:mm format
}

export interface BrandingSettings {
  primaryColor: string;
  secondaryColor: string;
  fontFamily?: string;
}

export interface NotificationSettings {
  emailNotifications: boolean;
  newConversation: boolean;
  unreadMessages: boolean;
  dailyDigest: boolean;
}

export interface SubscriptionInfo {
  planId: string;
  status: 'active' | 'cancelled' | 'past_due' | 'trialing';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
}

export interface OrganizationStats {
  totalContacts: number;
  totalConversations: number;
  activeConversations: number;
  totalMessages: number;
  teamMembers: number;
}

export interface CreateOrganizationRequest {
  name: string;
  timezone?: string;
}

export interface UpdateOrganizationRequest {
  name?: string;
  logoUrl?: string;
  settings?: Partial<OrganizationSettings>;
}
