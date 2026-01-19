// Agent Types
export interface Agent {
  id: string;
  name: string;
  displayName: string;
  role: string;
  status: AgentStatus;
  persona: Persona;
  capabilities: Capability[];
  tools: string[];
  canDelegateTo: string[];
  reportsTo: string | null;
}

export type AgentStatus = 'available' | 'busy' | 'offline';

export interface Persona {
  name: string;
  tagline: string;
  taglineHebrew: string;
  background: string;
  communicationStyle: CommunicationStyle;
  values: string[];
  motivations: string[];
  fears: string[];
  primaryExpertise: string[];
  secondaryExpertise: string[];
  rules: PersonaRule[];
  selfDescription: string;
  valueProposition: string;
}

export interface CommunicationStyle {
  tone: string;
  vocabulary: string[];
  speechPatterns: string[];
  hebrewStyle: string;
  responseLength: string;
  usesHumor: boolean;
  humorStyle?: string;
}

export interface PersonaRule {
  trigger: string;
  behavior: string;
  example: string;
}

export interface Capability {
  name: string;
  description: string;
  tools: string[];
}

// Message Types
export interface Message {
  id: string;
  sessionId: string;
  agentId: string;
  role: 'user' | 'agent' | 'system';
  content: string;
  timestamp: Date;
  metadata?: MessageMetadata;
}

export interface MessageMetadata {
  delegatedFrom?: string;
  delegatedTo?: string;
  toolsUsed?: string[];
  executionTime?: number;
}

// Session Types
export interface Session {
  id: string;
  agentId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  context: SessionContext;
}

export interface SessionContext {
  activeTopics: string[];
  mentionedEntities: string[];
  currentTask: string | null;
  delegationChain: string[];
}

// Command Types
export interface CommandRequest {
  sessionId: string;
  agentId: string;
  userMessage: string;
  context?: Record<string, unknown>;
}

export interface CommandResponse {
  success: boolean;
  response: string;
  agentId: string;
  actions?: CommandAction[];
  error?: string;
}

export interface CommandAction {
  type: 'delegate' | 'execute' | 'clarify';
  targetAgent?: string;
  command?: string;
  reason?: string;
}

// WebSocket Events
export interface SocketEvents {
  // Client to Server
  'chat:message': (data: { agentId: string; message: string }) => void;
  'chat:typing': (data: { agentId: string }) => void;
  'agent:select': (data: { agentId: string }) => void;

  // Server to Client
  'chat:response': (data: { agentId: string; message: string; isComplete: boolean }) => void;
  'chat:stream': (data: { agentId: string; chunk: string }) => void;
  'agent:status': (data: { agentId: string; status: AgentStatus }) => void;
  'error': (data: { message: string; code: string }) => void;
}
