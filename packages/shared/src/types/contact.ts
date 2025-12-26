import { UUID, TimestampFields } from './common';

export interface Contact extends TimestampFields {
  id: UUID;
  organizationId: UUID;
  phone: string;
  phoneCountryCode?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  avatarUrl?: string;
  lifecycleStage: ContactLifecycleStage;
  source: ContactSource;
  customFields: Record<string, string | number | boolean | null>;
  tags: string[];
  lastActivityAt?: Date;
  lastMessageAt?: Date;
  assignedTo?: UUID;
}

export enum ContactLifecycleStage {
  SUBSCRIBER = 'subscriber',
  LEAD = 'lead',
  QUALIFIED = 'qualified',
  OPPORTUNITY = 'opportunity',
  CUSTOMER = 'customer',
  EVANGELIST = 'evangelist',
  OTHER = 'other',
}

export enum ContactSource {
  WHATSAPP = 'whatsapp',
  MANUAL = 'manual',
  IMPORT = 'import',
  API = 'api',
  WEBSITE = 'website',
}

export interface ContactTag extends TimestampFields {
  id: UUID;
  organizationId: UUID;
  name: string;
  color: string;
  contactCount: number;
}

export interface ContactActivity extends TimestampFields {
  id: UUID;
  contactId: UUID;
  type: ActivityType;
  title: string;
  description?: string;
  metadata?: Record<string, unknown>;
  performedBy?: UUID;
}

export enum ActivityType {
  NOTE = 'note',
  EMAIL_SENT = 'email_sent',
  EMAIL_OPENED = 'email_opened',
  MESSAGE_SENT = 'message_sent',
  MESSAGE_RECEIVED = 'message_received',
  STAGE_CHANGED = 'stage_changed',
  TAG_ADDED = 'tag_added',
  TAG_REMOVED = 'tag_removed',
  ASSIGNED = 'assigned',
  CUSTOM = 'custom',
}

export interface CreateContactRequest {
  phone: string;
  phoneCountryCode?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  lifecycleStage?: ContactLifecycleStage;
  source?: ContactSource;
  customFields?: Record<string, string | number | boolean | null>;
  tags?: string[];
}

export interface UpdateContactRequest {
  phone?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  lifecycleStage?: ContactLifecycleStage;
  customFields?: Record<string, string | number | boolean | null>;
  tags?: string[];
  assignedTo?: UUID | null;
}

export interface ContactFilter {
  search?: string;
  lifecycleStage?: ContactLifecycleStage[];
  source?: ContactSource[];
  tags?: string[];
  assignedTo?: UUID | null;
  hasEmail?: boolean;
  createdAfter?: Date;
  createdBefore?: Date;
}

export interface ImportContactsRequest {
  contacts: CreateContactRequest[];
  skipDuplicates?: boolean;
  updateExisting?: boolean;
}

export interface ImportContactsResult {
  total: number;
  created: number;
  updated: number;
  skipped: number;
  errors: Array<{
    row: number;
    message: string;
  }>;
}
