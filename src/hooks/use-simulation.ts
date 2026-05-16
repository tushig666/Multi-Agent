
"use client";

import { useEffect, useRef } from 'react';
import { useMissionStore } from '@/stores/mission-store';
import { useFirestore } from '@/firebase';
import { 
  collection, 
  doc, 
  addDoc, 
  serverTimestamp, 
  updateDoc,
  increment,
  setDoc
} from 'firebase/firestore';
import { simulateAgentCollaboration } from '@/ai/flows/simulate-agent-collaboration-flow';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const AGENT_IDS = [
  'engineer', 'research', 'designer', 'product-manager', 
  'security', 'qa', 'devops', 'strategist'
];

const AGENT_ROLES: Record<string, string> = {
  engineer: 'Engineer',
  research: 'Research',
  designer: 'Designer',
  'product-manager': 'Product Manager',
  security: 'Security',
  qa: 'QA',
  devops: 'DevOps',
  strategist: 'Strategist'
};

export const useSimulation = () => {
  const db = useFirestore();
  const { isSimulating, playbackSpeed } = useMissionStore();

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutsRef = useRef<NodeJS.Timeout[]>([]);

  const clearAllTimers = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  };

  useEffect(() => {
    // Only run simulation if active and database is available
    if (!isSimulating || !db) {
      clearAllTimers();
      return;
    }

    const runSimulationStep = async () => {
      // Pick a random sender and receiver
      const senderId = AGENT_IDS[Math.floor(Math.random() * AGENT_IDS.length)];
      let receiverId = AGENT_IDS[Math.floor(Math.random() * AGENT_IDS.length)];
      while (receiverId === senderId) {
        receiverId = AGENT_IDS[Math.floor(Math.random() * AGENT_IDS.length)];
      }

      const senderRef = doc(db, 'agents', senderId);
      const receiverRef = doc(db, 'agents', receiverId);

      try {
        // Step 1: Thinking
        setDoc(senderRef, { status: 'thinking' }, { merge: true });

        // Call Genkit Simulation Flow
        const result = await simulateAgentCollaboration({
          taskDescription: "Cross-cluster orchestration and neural memory pruning.",
          numMessagesToGenerate: 1
        });

        const randomMsg = result.messages[0];
        const tokensGenerated = Math.floor(Math.random() * 500) + 100;

        // Step 2: Generating
        const t1 = setTimeout(() => {
          updateDoc(senderRef, { 
            status: 'generating', 
            tokenUsage: increment(tokensGenerated),
            activeTasks: [randomMsg.content]
          });

          // Save Message & Log
          const msgData = {
            senderId,
            receiverId,
            content: randomMsg.content,
            timestamp: serverTimestamp(),
            priority: Math.random() > 0.8 ? 'high' : 'medium'
          };

          addDoc(collection(db, 'messages'), msgData).catch(async () => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
              path: 'messages',
              operation: 'create',
              requestResourceData: msgData
            }));
          });

          addDoc(collection(db, 'logs'), {
            timestamp: serverTimestamp(),
            agentId: senderId,
            role: AGENT_ROLES[senderId],
            message: randomMsg.content,
            type: 'info'
          });

          // Step 3: Shift focus to receiver
          const t2 = setTimeout(() => {
            setDoc(receiverRef, { 
              status: 'planning',
              latency: Math.floor(Math.random() * 200) + 20
            }, { merge: true });
            
            // Step 4: Reset states after some time
            const t3 = setTimeout(() => {
              updateDoc(senderRef, { status: 'idle', activeTasks: [] });
              updateDoc(receiverRef, { status: 'idle' });
            }, 2000 / playbackSpeed);

            timeoutsRef.current.push(t3);

          }, 1000 / playbackSpeed);

          timeoutsRef.current.push(t2);

        }, 1500 / playbackSpeed);

        timeoutsRef.current.push(t1);

      } catch (error) {
        console.error("Simulation step failed:", error);
        updateDoc(senderRef, { status: 'error' }).catch(() => {});
      }
    };

    // Run first step immediately, then on interval
    runSimulationStep();
    timerRef.current = setInterval(runSimulationStep, 10000 / playbackSpeed);

    return () => clearAllTimers();
    // Removed 'agents' from dependency array to break the infinite loop
    // where agent updates trigger effect re-runs which trigger more agent updates.
  }, [isSimulating, playbackSpeed, db]);
};
