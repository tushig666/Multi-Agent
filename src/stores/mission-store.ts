
import { create } from 'zustand';
import { Agent, Message, MissionState, LogEntry, AgentRole, AgentStatus } from '@/types/mission';

interface MissionStore extends MissionState {
  setAgents: (agents: Record<string, Agent>) => void;
  updateAgent: (id: string, updates: Partial<Agent>) => void;
  addMessage: (message: Message) => void;
  addLog: (log: LogEntry) => void;
  setSimulating: (isSimulating: boolean) => void;
  setPlaybackSpeed: (speed: number) => void;
  setCurrentTime: (time: number) => void;
  reset: () => void;
}

const INITIAL_AGENTS: Record<string, Agent> = {
  engineer: { id: 'engineer', role: 'Engineer', status: 'idle', tokenUsage: 0, latency: 45, activeTasks: [], confidence: 0.98, memoryUsage: 120, model: 'gemini-2.0-flash', temperature: 0.1 },
  research: { id: 'research', role: 'Research', status: 'idle', tokenUsage: 0, latency: 120, activeTasks: [], confidence: 0.95, memoryUsage: 450, model: 'gemini-1.5-pro', temperature: 0.3 },
  designer: { id: 'designer', role: 'Designer', status: 'idle', tokenUsage: 0, latency: 300, activeTasks: [], confidence: 0.92, memoryUsage: 800, model: 'gemini-2.0-flash', temperature: 0.8 },
  'product-manager': { id: 'product-manager', role: 'Product Manager', status: 'idle', tokenUsage: 0, latency: 150, activeTasks: [], confidence: 0.96, memoryUsage: 200, model: 'gemini-1.5-pro', temperature: 0.5 },
  security: { id: 'security', role: 'Security', status: 'idle', tokenUsage: 0, latency: 80, activeTasks: [], confidence: 0.99, memoryUsage: 150, model: 'gemini-1.5-pro', temperature: 0.0 },
  qa: { id: 'qa', role: 'QA', status: 'idle', tokenUsage: 0, latency: 60, activeTasks: [], confidence: 0.97, memoryUsage: 100, model: 'gemini-2.0-flash', temperature: 0.1 },
  devops: { id: 'devops', role: 'DevOps', status: 'idle', tokenUsage: 0, latency: 40, activeTasks: [], confidence: 0.99, memoryUsage: 180, model: 'gemini-2.0-flash', temperature: 0.1 },
  strategist: { id: 'strategist', role: 'Strategist', status: 'idle', tokenUsage: 0, latency: 200, activeTasks: [], confidence: 0.94, memoryUsage: 300, model: 'gemini-1.5-pro', temperature: 0.7 },
};

export const useMissionStore = create<MissionStore>((set) => ({
  agents: INITIAL_AGENTS,
  messages: [],
  isSimulating: false,
  playbackSpeed: 1,
  currentTime: Date.now(),
  logs: [],

  setAgents: (agents) => set({ agents }),
  updateAgent: (id, updates) => set((state) => ({
    agents: {
      ...state.agents,
      [id]: { ...state.agents[id], ...updates }
    }
  })),
  addMessage: (message) => set((state) => ({ 
    messages: [...state.messages, message] 
  })),
  addLog: (log) => set((state) => ({ 
    logs: [log, ...state.logs].slice(0, 1000) 
  })),
  setSimulating: (isSimulating) => set({ isSimulating }),
  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
  setCurrentTime: (time) => set({ currentTime: time }),
  reset: () => set({ 
    agents: INITIAL_AGENTS, 
    messages: [], 
    logs: [], 
    isSimulating: false, 
    currentTime: Date.now() 
  }),
}));
