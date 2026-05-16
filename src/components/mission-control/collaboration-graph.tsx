
"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap, 
  useNodesState, 
  useEdgesState,
  Edge,
  MarkerType,
  Panel,
  ConnectionMode
} from 'reactflow';
import 'reactflow/dist/style.css';
import { AgentNode } from './agent-node';
import { useMissionStore } from '@/stores/mission-store';
import { Map, EyeOff, Activity, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFirestore, useCollection, useUser } from '@/firebase';
import { collection, query, orderBy, limit, addDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';

const nodeTypes = {
  agentNode: AgentNode,
};

const initialNodes = [
  { id: 'engineer', type: 'agentNode', position: { x: 400, y: 300 }, data: {} },
  { id: 'research', type: 'agentNode', position: { x: 100, y: 150 }, data: {} },
  { id: 'designer', type: 'agentNode', position: { x: 700, y: 150 }, data: {} },
  { id: 'product-manager', type: 'agentNode', position: { x: 400, y: 50 }, data: {} },
  { id: 'security', type: 'agentNode', position: { x: 100, y: 450 }, data: {} },
  { id: 'qa', type: 'agentNode', position: { x: 700, y: 450 }, data: {} },
  { id: 'devops', type: 'agentNode', position: { x: 400, y: 550 }, data: {} },
  { id: 'strategist', type: 'agentNode', position: { x: 850, y: 300 }, data: {} },
];

const initialEdges: Edge[] = [];

const GraphDataNodes = () => {
  const [dots, setDots] = useState<{ x: number; y: number; delay: number; duration: number; size: number }[]>([]);

  useEffect(() => {
    const newDots = Array.from({ length: 120 }).map(() => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 3, 
      duration: Math.random() * 3 + 3,
      size: Math.random() * 3 + 1.5,
    }));
    setDots(newDots);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-100">
      {dots.map((dot, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ 
            opacity: [0, 1, 0],
            scale: [0.5, 1, 0.5],
          }}
          transition={{
            duration: dot.duration,
            repeat: Infinity,
            delay: dot.delay,
            ease: "easeInOut"
          }}
          style={{
            position: 'absolute',
            left: `${dot.x}%`,
            top: `${dot.y}%`,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            backgroundColor: '#87CEEB',
            borderRadius: '50%',
            boxShadow: '0 0 15px #0ea5e9, 0 0 30px #38bdf8',
          }}
        />
      ))}
    </div>
  );
};

export const CollaborationGraph = () => {
  const db = useFirestore();
  const { user } = useUser();
  const { agents } = useMissionStore();
  const { toast } = useToast();
  
  const messagesQuery = useMemo(() => 
    query(collection(db, 'messages'), orderBy('timestamp', 'desc'), limit(30))
  , [db]);
  const { data: firebaseMessages } = useCollection(messagesQuery);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [showMiniMap, setShowMiniMap] = useState(false);

  useEffect(() => {
    setNodes((nds) => 
      nds.map((node) => ({
        ...node,
        data: agents[node.id] || { id: node.id, status: 'idle', role: node.id },
      }))
    );
  }, [agents, setNodes]);

  useEffect(() => {
    if (!firebaseMessages) return;
    
    if (firebaseMessages.length === 0) {
      setEdges([]);
      return;
    }

    const newEdges = firebaseMessages.map((msg: any) => ({
      id: `edge-${msg.id}`,
      source: msg.senderId,
      target: msg.receiverId,
      animated: true,
      style: { 
        stroke: msg.priority === 'high' ? '#4DF4F4' : '#2494D9', 
        strokeWidth: msg.priority === 'high' ? 4 : 2,
        opacity: 1,
        filter: 'drop-shadow(0 0 12px rgba(77, 244, 244, 0.8))'
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: msg.priority === 'high' ? '#4DF4F4' : '#2494D9',
        width: 20,
        height: 20,
      },
    }));

    setEdges(newEdges);
  }, [firebaseMessages, setEdges]);

  const onConnect = useCallback(
    (params: any) => {
      if (!db || !params.source || !params.target) return;

      if (!user) {
        toast({
          title: "Authorization Required",
          description: "Sign in to establish manual orchestration links.",
          variant: "destructive"
        });
        return;
      }

      const messageData = {
        senderId: params.source,
        receiverId: params.target,
        content: `Manual linkage established between ${params.source} and ${params.target}.`,
        timestamp: serverTimestamp(),
        priority: 'high'
      };

      addDoc(collection(db, 'messages'), messageData)
        .catch(async () => {
          const permissionError = new FirestorePermissionError({
            path: 'messages',
            operation: 'create',
            requestResourceData: messageData
          });
          errorEmitter.emit('permission-error', permissionError);
        });
        
      toast({
        title: "Link Established",
        description: "Synchronizing orchestration string across nodes...",
      });
    },
    [db, user, toast]
  );

  return (
    <div className="w-full h-full relative">
      <GraphDataNodes />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid={true}
        snapGrid={[20, 20]}
        connectionMode={ConnectionMode.Loose}
        connectionLineType="smoothstep"
        connectionLineStyle={{ 
          stroke: '#4DF4F4', 
          strokeWidth: 4, 
          strokeDasharray: '8, 4',
          filter: 'drop-shadow(0 0 10px #4DF4F4)'
        }}
        className="bg-transparent"
      >
        <Background color="#ffffff05" gap={20} />
        <Controls 
          className="[&_button]:!bg-secondary/90 [&_button]:!border-white/10 [&_button_svg]:!fill-primary" 
          showInteractive={false}
        />
        
        <Panel position="top-right" className="p-4 pointer-events-none">
          <div className="flex flex-col items-end gap-2">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 px-3 py-2 bg-accent/20 border border-accent/40 rounded-lg backdrop-blur-md shadow-[0_0_20px_rgba(77,244,244,0.2)]"
            >
              <Share2 className="w-4 h-4 text-accent animate-pulse" />
              <span className="text-[11px] font-black text-accent uppercase tracking-widest">
                Drag Strings to Sync Nodes
              </span>
            </motion.div>
          </div>
        </Panel>

        <Panel position="bottom-right" className="flex flex-col items-end gap-2 p-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowMiniMap(!showMiniMap)}
            className="bg-secondary/90 border-white/10 hover:bg-secondary text-muted-foreground hover:text-primary shadow-2xl"
          >
            {showMiniMap ? <EyeOff className="w-4 h-4" /> : <Map className="w-4 h-4" />}
          </Button>
          {showMiniMap && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card/95 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-2xl"
            >
              <MiniMap 
                className="!m-0 bg-secondary/50" 
                maskColor="rgba(0,0,0,0.5)"
                nodeColor={(n) => n.id === 'engineer' ? '#2494D9' : '#ffffff20'}
              />
            </motion.div>
          )}
        </Panel>
      </ReactFlow>
    </div>
  );
};
