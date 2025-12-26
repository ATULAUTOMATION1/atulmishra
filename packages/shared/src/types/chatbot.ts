import { UUID, TimestampFields } from './common';

export interface ChatbotFlow extends TimestampFields {
  id: UUID;
  organizationId: UUID;
  name: string;
  description?: string;
  isActive: boolean;
  trigger: FlowTrigger;
  nodes: FlowNode[];
  edges: FlowEdge[];
  variables: FlowVariable[];
  stats: FlowStats;
}

export interface FlowTrigger {
  type: TriggerType;
  keywords?: string[];
  schedule?: ScheduleTrigger;
  event?: EventTrigger;
}

export enum TriggerType {
  KEYWORD = 'keyword',
  FIRST_MESSAGE = 'first_message',
  SCHEDULE = 'schedule',
  EVENT = 'event',
  ALWAYS = 'always',
}

export interface ScheduleTrigger {
  cronExpression: string;
  timezone: string;
}

export interface EventTrigger {
  eventName: string;
  conditions?: Record<string, unknown>;
}

export interface FlowNode {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: NodeData;
}

export enum NodeType {
  START = 'start',
  MESSAGE = 'message',
  CONDITION = 'condition',
  INPUT = 'input',
  DELAY = 'delay',
  ASSIGN = 'assign',
  SET_VARIABLE = 'set_variable',
  HTTP_REQUEST = 'http_request',
  END = 'end',
  HANDOFF = 'handoff',
}

export type NodeData =
  | StartNodeData
  | MessageNodeData
  | ConditionNodeData
  | InputNodeData
  | DelayNodeData
  | AssignNodeData
  | SetVariableNodeData
  | HttpRequestNodeData
  | EndNodeData
  | HandoffNodeData;

export interface StartNodeData {
  type: 'start';
}

export interface MessageNodeData {
  type: 'message';
  contentType: 'text' | 'image' | 'document' | 'interactive';
  content: string;
  buttons?: Array<{
    id: string;
    label: string;
    nextNodeId: string;
  }>;
  quickReplies?: Array<{
    id: string;
    label: string;
    nextNodeId: string;
  }>;
  listOptions?: Array<{
    id: string;
    title: string;
    description?: string;
    nextNodeId: string;
  }>;
}

export interface ConditionNodeData {
  type: 'condition';
  conditions: Array<{
    id: string;
    variable: string;
    operator: ConditionOperator;
    value: string | number | boolean;
    nextNodeId: string;
  }>;
  defaultNextNodeId: string;
}

export enum ConditionOperator {
  EQUALS = 'equals',
  NOT_EQUALS = 'not_equals',
  CONTAINS = 'contains',
  NOT_CONTAINS = 'not_contains',
  STARTS_WITH = 'starts_with',
  ENDS_WITH = 'ends_with',
  GREATER_THAN = 'greater_than',
  LESS_THAN = 'less_than',
  IS_EMPTY = 'is_empty',
  IS_NOT_EMPTY = 'is_not_empty',
}

export interface InputNodeData {
  type: 'input';
  prompt: string;
  variableName: string;
  inputType: 'text' | 'email' | 'phone' | 'number' | 'date';
  validation?: {
    pattern?: string;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
  };
  retryMessage?: string;
  maxRetries?: number;
}

export interface DelayNodeData {
  type: 'delay';
  duration: number; // in seconds
}

export interface AssignNodeData {
  type: 'assign';
  assignTo: 'agent' | 'team' | 'specific';
  teamId?: string;
  userId?: string;
  message?: string;
}

export interface SetVariableNodeData {
  type: 'set_variable';
  variableName: string;
  value: string;
  valueType: 'static' | 'expression';
}

export interface HttpRequestNodeData {
  type: 'http_request';
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: string;
  responseVariable: string;
}

export interface EndNodeData {
  type: 'end';
  closeConversation?: boolean;
}

export interface HandoffNodeData {
  type: 'handoff';
  message?: string;
  assignTo?: 'available_agent' | 'specific_team' | 'specific_user';
  teamId?: string;
  userId?: string;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  label?: string;
}

export interface FlowVariable {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object';
  defaultValue?: unknown;
  description?: string;
}

export interface FlowStats {
  totalTriggered: number;
  totalCompleted: number;
  totalHandoffs: number;
  lastTriggeredAt?: Date;
}

export interface CreateFlowRequest {
  name: string;
  description?: string;
  trigger: FlowTrigger;
  nodes?: FlowNode[];
  edges?: FlowEdge[];
  variables?: FlowVariable[];
}

export interface UpdateFlowRequest {
  name?: string;
  description?: string;
  isActive?: boolean;
  trigger?: FlowTrigger;
  nodes?: FlowNode[];
  edges?: FlowEdge[];
  variables?: FlowVariable[];
}

// Flow execution context
export interface FlowExecutionContext {
  flowId: UUID;
  conversationId: UUID;
  contactId: UUID;
  currentNodeId: string;
  variables: Record<string, unknown>;
  inputBuffer?: string;
  retryCount: number;
  startedAt: Date;
  lastNodeAt: Date;
}
