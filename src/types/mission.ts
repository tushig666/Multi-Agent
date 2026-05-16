
export type AgentRole = 
  | 'Engineer'
  | 'Research'
  | 'Designer'
  | 'Product Manager'
  | 'Security'
  | 'QA'
  | 'DevOps'
  | 'Strategist';

export type AgentStatus = 'idle' | 'thinking' | 'planning' | 'generating' | 'blocked' | 'error' | 'completed';

export interface Agent {
  id: string;
  role: AgentRole;
  status: AgentStatus;
  tokenUsage: number;
  latency: number;
  activeTasks: string[];
  confidence: number;
  memoryUsage: number;
  model: string;
  temperature: number;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: number;
  priority: 'low' | 'medium' | 'high';
}

export interface MissionState {
  agents: Record<string, Agent>;
  messages: Message[];
  isSimulating: boolean;
  playbackSpeed: number;
  currentTime: number;
  logs: LogEntry[];
}

export interface LogEntry {
  id: string;
  timestamp: number;
  agentId: string;
  role: AgentRole;
  message: string;
  type: 'info' | 'warn' | 'error' | 'success';
}
