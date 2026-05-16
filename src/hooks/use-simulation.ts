
"use client";

import { useEffect, useRef } from 'react';
import { useMissionStore } from '@/stores/mission-store';
import { AgentRole, AgentStatus } from '@/types/mission';
import { simulateAgentCollaboration } from '@/ai/flows/simulate-agent-collaboration-flow';

const AGENT_IDS = [
  'engineer', 'research', 'designer', 'product-manager', 
  'security', 'qa', 'devops', 'strategist'
];

export const useSimulation = () => {
  const { 
    isSimulating, 
    updateAgent, 
    addMessage, 
    addLog, 
    playbackSpeed,
    agents 
  } = useMissionStore();

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isSimulating) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const runSimulationStep = async () => {
      // Pick a random sender and receiver
      const senderId = AGENT_IDS[Math.floor(Math.random() * AGENT_IDS.length)];
      let receiverId = AGENT_IDS[Math.floor(Math.random() * AGENT_IDS.length)];
      while (receiverId === senderId) {
        receiverId = AGENT_IDS[Math.floor(Math.random() * AGENT_IDS.length)];
      }

      const sender = agents[senderId];
      const receiver = agents[receiverId];

      // Update sender state
      updateAgent(senderId, { status: 'thinking' });

      // Generate a collaboration message using Genkit (mocked simulation call)
      try {
        const result = await simulateAgentCollaboration({
          taskDescription: "Modernizing core orchestration layer to support multi-agent parallel execution.",
          numMessagesToGenerate: 5
        });

        const randomMsg = result.messages[0];
        const timestamp = Date.now();
        const msgId = `msg-${timestamp}`;

        // Simulate thinking time
        setTimeout(() => {
          updateAgent(senderId, { 
            status: 'generating', 
            tokenUsage: sender.tokenUsage + Math.floor(Math.random() * 500) + 100,
            activeTasks: [randomMsg.content]
          });

          // Send message
          addMessage({
            id: msgId,
            senderId,
            receiverId,
            content: randomMsg.content,
            timestamp,
            priority: Math.random() > 0.8 ? 'high' : 'medium'
          });

          addLog({
            id: `log-${timestamp}`,
            timestamp,
            agentId: senderId,
            role: sender.role,
            message: randomMsg.content,
            type: 'info'
          });

          // Update receiver state to reflect reception
          setTimeout(() => {
            updateAgent(receiverId, { 
              status: 'planning',
              latency: Math.floor(Math.random() * 200) + 20
            });
            
            // Clean up states
            setTimeout(() => {
              updateAgent(senderId, { status: 'idle', activeTasks: [] });
              updateAgent(receiverId, { status: 'idle' });
            }, 2000 / playbackSpeed);

          }, 1000 / playbackSpeed);

        }, 1500 / playbackSpeed);

      } catch (error) {
        console.error("Simulation Error:", error);
        updateAgent(senderId, { status: 'error' });
        addLog({
          id: `err-${Date.now()}`,
          timestamp: Date.now(),
          agentId: senderId,
          role: sender.role,
          message: "Failed to establish neural link for orchestration task.",
          type: 'error'
        });
      }
    };

    timerRef.current = setInterval(runSimulationStep, 6000 / playbackSpeed);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isSimulating, playbackSpeed, agents, updateAgent, addMessage, addLog]);
};
