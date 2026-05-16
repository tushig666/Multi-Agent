
"use client";

import { useEffect, useRef } from 'react';
import { useMissionStore } from '@/stores/mission-store';
import { useFirestore } from '@/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  serverTimestamp, 
  query, 
  where, 
  getDocs,
  updateDoc
} from 'firebase/firestore';
import { simulateAgentCollaboration } from '@/ai/flows/simulate-agent-collaboration-flow';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const AGENT_IDS = [
  'engineer', 'research', 'designer', 'product-manager', 
  'security', 'qa', 'devops', 'strategist'
];

export const useSimulation = () => {
  const db = useFirestore();
  const { 
    isSimulating, 
    playbackSpeed,
    agents 
  } = useMissionStore();

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isSimulating || !db) {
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

      const senderRef = doc(db, 'agents', senderId);
      const receiverRef = doc(db, 'agents', receiverId);

      try {
        // 1. Update sender status to 'thinking' in Firestore
        updateDoc(senderRef, { status: 'thinking' });

        // 2. Call Genkit Simulation Flow
        const result = await simulateAgentCollaboration({
          taskDescription: "Optimizing cross-node latency and synchronizing persistent orchestration logs.",
          numMessagesToGenerate: 3
        });

        const randomMsg = result.messages[0];
        const timestamp = Date.now();

        // 3. Simulate generation delay based on playback speed
        setTimeout(() => {
          // Update Agent state with task and usage
          updateDoc(senderRef, { 
            status: 'generating', 
            tokenUsage: (sender.tokenUsage || 0) + Math.floor(Math.random() * 500) + 100,
            activeTasks: [randomMsg.content]
          });

          // 4. Save Message to Firestore
          addDoc(collection(db, 'messages'), {
            senderId,
            receiverId,
            content: randomMsg.content,
            timestamp: serverTimestamp(),
            priority: Math.random() > 0.8 ? 'high' : 'medium'
          }).catch(async (e) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
              path: 'messages',
              operation: 'create',
              requestResourceData: { senderId, content: randomMsg.content }
            }));
          });

          // 5. Save Log to Firestore
          addDoc(collection(db, 'logs'), {
            timestamp: serverTimestamp(),
            agentId: senderId,
            role: sender.role,
            message: randomMsg.content,
            type: 'info'
          });

          // 6. Finalize transaction states
          setTimeout(() => {
            updateDoc(receiverRef, { 
              status: 'planning',
              latency: Math.floor(Math.random() * 200) + 20
            });
            
            setTimeout(() => {
              updateDoc(senderRef, { status: 'idle', activeTasks: [] });
              updateDoc(receiverRef, { status: 'idle' });
            }, 2000 / playbackSpeed);

          }, 1000 / playbackSpeed);

        }, 1500 / playbackSpeed);

      } catch (error) {
        updateDoc(senderRef, { status: 'error' });
        addDoc(collection(db, 'logs'), {
          timestamp: serverTimestamp(),
          agentId: senderId,
          role: sender.role,
          message: "Neural link disruption: Orchestration task failed.",
          type: 'error'
        });
      }
    };

    timerRef.current = setInterval(runSimulationStep, 8000 / playbackSpeed);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isSimulating, playbackSpeed, agents, db]);
};
