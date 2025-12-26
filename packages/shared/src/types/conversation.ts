import { UUID, TimestampFields } from './common';

export interface Conversation extends TimestampFields {
  id: UUID;
  organizationId: UUID;
  contactId: UUID;
  channel: ConversationChannel;
  status: ConversationStatus;
  assignedTo?: UUID;
  lastMessageAt?: Date;
  lastMessagePreview?: string;
  unreadCount: number;
  metadata?: Record<string, unknown>;
}

export enum ConversationChannel {
  WHATSAPP = 'whatsapp',
  SMS = 'sms',
  EMAIL = 'email',
  WEBCHAT = 'webchat',
}

export enum ConversationStatus {
  OPEN = 'open',
  PENDING = 'pending',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
}

export interface Message extends TimestampFields {
  id: UUID;
  conversationId: UUID;
  direction: MessageDirection;
  contentType: MessageContentType;
  content: MessageContent;
  status: MessageStatus;
  sentAt?: Date;
  deliveredAt?: Date;
  readAt?: Date;
  failedReason?: string;
  metadata?: Record<string, unknown>;
  sentBy?: UUID; // agent who sent (for outbound)
  isFromBot: boolean;
}

export enum MessageDirection {
  INBOUND = 'inbound',
  OUTBOUND = 'outbound',
}

export enum MessageContentType {
  TEXT = 'text',
  IMAGE = 'image',
  VIDEO = 'video',
  AUDIO = 'audio',
  DOCUMENT = 'document',
  LOCATION = 'location',
  CONTACT = 'contact',
  TEMPLATE = 'template',
  INTERACTIVE = 'interactive',
}

export enum MessageStatus {
  PENDING = 'pending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
}

export type MessageContent = 
  | TextContent
  | MediaContent
  | LocationContent
  | ContactContent
  | TemplateContent
  | InteractiveContent;

export interface TextContent {
  type: 'text';
  text: string;
}

export interface MediaContent {
  type: 'image' | 'video' | 'audio' | 'document';
  url: string;
  mimeType: string;
  filename?: string;
  caption?: string;
  fileSize?: number;
}

export interface LocationContent {
  type: 'location';
  latitude: number;
  longitude: number;
  name?: string;
  address?: string;
}

export interface ContactContent {
  type: 'contact';
  contacts: Array<{
    name: string;
    phones: string[];
    emails?: string[];
  }>;
}

export interface TemplateContent {
  type: 'template';
  templateName: string;
  templateLanguage: string;
  components: Array<{
    type: 'header' | 'body' | 'button';
    parameters: Array<{
      type: 'text' | 'image' | 'document';
      value: string;
    }>;
  }>;
}

export interface InteractiveContent {
  type: 'interactive';
  interactiveType: 'button' | 'list';
  header?: {
    type: 'text' | 'image' | 'document';
    content: string;
  };
  body: string;
  footer?: string;
  buttons?: Array<{
    id: string;
    title: string;
  }>;
  sections?: Array<{
    title: string;
    rows: Array<{
      id: string;
      title: string;
      description?: string;
    }>;
  }>;
}

export interface SendMessageRequest {
  conversationId: UUID;
  contentType: MessageContentType;
  content: MessageContent;
}

export interface ConversationFilter {
  status?: ConversationStatus[];
  channel?: ConversationChannel[];
  assignedTo?: UUID | null;
  unreadOnly?: boolean;
}
