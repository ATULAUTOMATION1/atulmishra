import { UUID, TimestampFields } from './common';

export interface SentimentConfig extends TimestampFields {
  id: UUID;
  organizationId: UUID;
  isActive: boolean;
  keywords: string[];
  brandNames: string[];
  competitors: string[];
  sources: SentimentSource[];
  alertThreshold: number; // percentage of negative sentiment to trigger alert
  reportFrequency: ReportFrequency;
}

export enum SentimentSource {
  TWITTER = 'twitter',
  FACEBOOK = 'facebook',
  INSTAGRAM = 'instagram',
  GOOGLE_ALERTS = 'google_alerts',
  CUSTOM = 'custom',
}

export enum ReportFrequency {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}

export interface SentimentMention extends TimestampFields {
  id: UUID;
  organizationId: UUID;
  configId: UUID;
  source: SentimentSource;
  externalId: string; // original post/tweet ID
  authorName: string;
  authorHandle?: string;
  authorProfileUrl?: string;
  content: string;
  url: string;
  sentiment: SentimentType;
  sentimentScore: number; // -1 to 1
  keywords: string[];
  engagement: EngagementMetrics;
  publishedAt: Date;
  analyzedAt: Date;
}

export enum SentimentType {
  POSITIVE = 'positive',
  NEGATIVE = 'negative',
  NEUTRAL = 'neutral',
}

export interface EngagementMetrics {
  likes: number;
  shares: number;
  comments: number;
  views?: number;
}

export interface SentimentReport extends TimestampFields {
  id: UUID;
  organizationId: UUID;
  configId: UUID;
  reportType: ReportFrequency;
  periodStart: Date;
  periodEnd: Date;
  metrics: SentimentMetrics;
  topMentions: SentimentMention[];
  trends: SentimentTrend[];
  pdfUrl?: string;
}

export interface SentimentMetrics {
  totalMentions: number;
  positiveMentions: number;
  negativeMentions: number;
  neutralMentions: number;
  averageSentimentScore: number;
  sentimentDistribution: {
    positive: number; // percentage
    negative: number;
    neutral: number;
  };
  totalEngagement: {
    likes: number;
    shares: number;
    comments: number;
  };
  sourceBreakdown: Record<SentimentSource, number>;
  keywordBreakdown: Record<string, {
    count: number;
    avgSentiment: number;
  }>;
}

export interface SentimentTrend {
  date: Date;
  totalMentions: number;
  averageSentiment: number;
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
}

export interface SentimentAlert extends TimestampFields {
  id: UUID;
  organizationId: UUID;
  configId: UUID;
  alertType: AlertType;
  title: string;
  message: string;
  metadata: Record<string, unknown>;
  isRead: boolean;
  isResolved: boolean;
}

export enum AlertType {
  NEGATIVE_SPIKE = 'negative_spike',
  VIRAL_MENTION = 'viral_mention',
  COMPETITOR_MENTION = 'competitor_mention',
  KEYWORD_TREND = 'keyword_trend',
}

export interface CreateSentimentConfigRequest {
  keywords: string[];
  brandNames: string[];
  competitors?: string[];
  sources: SentimentSource[];
  alertThreshold?: number;
  reportFrequency?: ReportFrequency;
}

export interface UpdateSentimentConfigRequest {
  isActive?: boolean;
  keywords?: string[];
  brandNames?: string[];
  competitors?: string[];
  sources?: SentimentSource[];
  alertThreshold?: number;
  reportFrequency?: ReportFrequency;
}

export interface SentimentDashboardData {
  config: SentimentConfig;
  latestMetrics: SentimentMetrics;
  recentMentions: SentimentMention[];
  trends: SentimentTrend[];
  alerts: SentimentAlert[];
}

// Sentiment Analysis Result (from VADER or similar)
export interface SentimentAnalysisResult {
  text: string;
  compound: number; // overall sentiment score
  positive: number;
  negative: number;
  neutral: number;
  sentiment: SentimentType;
}
