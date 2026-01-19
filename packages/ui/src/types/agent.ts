export interface Agent {
  id: string;
  name: string;
  displayName: string;
  role: string;
  status: 'available' | 'busy' | 'offline';
  persona: Persona;
  avatar: Avatar;
  quickActions: QuickAction[];
  canDelegateTo: string[];
  reportsTo: string | null;
}

export interface Persona {
  name: string;
  tagline: string;
  taglineHebrew: string;
  background: string;
  communicationStyle: CommunicationStyle;
  selfDescription: string;
  valueProposition: string;
}

export interface CommunicationStyle {
  tone: string;
  vocabulary: string[];
  speechPatterns: string[];
  hebrewStyle: string;
}

export interface Avatar {
  initials: string;
  color: string;
  icon: string;
}

export interface QuickAction {
  label: string;
  prompt: string;
  icon: string;
}

export interface Message {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: Date;
  agentId?: string;
  actions?: MessageAction[];
}

export interface MessageAction {
  type: 'delegate' | 'request_analysis' | 'execute';
  label: string;
  targetAgent?: string;
}

export interface ChatSession {
  agentId: string;
  messages: Message[];
  isActive: boolean;
}
