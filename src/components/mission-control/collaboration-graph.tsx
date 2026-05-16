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
import { Map, EyeOff, Activity, Link as LinkIcon, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFirestore, useCollection, useUser } from '@/firebase';
import { collection, query, orderBy, limit, addDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { motion } from 'framer-motion';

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

// Internal component for the graph-specific pulsing dots
const GraphDataNodes = () => {
  const [dots, setDots] = useState<{ x: number; y: number; delay: number; duration: number; size: number }[]>([]);

  useEffect(() => {
    // Rich density of 100 points for a deep neural aesthetic
    const newDots = Array.from({ length: 100 }).map(() => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5, 
      duration: Math.random() * 4 + 4, // Balanced, steady pulse
      size: Math.random() * 2.5 + 1,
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
            backgroundColor: '#0ea5e9', // Lighter electric blue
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
  
  const messagesQuery = useMemo(() => 
    query(collection(db, 'messages'), orderBy('timestamp', 'desc'), limit(15))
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
    if (!firebaseMessages || firebaseMessages.length === 0) return;
    
    const newEdges = firebaseMessages.map((msg: any) => ({
      id: `edge-${msg.id}`,
      source: msg.senderId,
      target: msg.receiverId,
      animated: true,
      style: { 
        stroke: msg.priority === 'high' ? '#4DF4F4' : '#2494D9', 
        strokeWidth: msg.priority === 'high' ? 4 : 3,
        opacity: 0.9,
        filter: 'drop-shadow(0 0 8px #4DF4F4)'
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: msg.priority === 'high' ? '#4DF4F4' : '#2494D9',
      },
    }));

    setEdges(newEdges);
  }, [firebaseMessages, setEdges]);

  const onConnect = useCallback(
    (params: any) => {
      if (!db || !user || !params.source || !params.target) return;

      const messageData = {
        senderId: params.source,
        receiverId: params.target,
        content: "Manual linkage established by Operator.",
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
    },
    [db, user]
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
        snapGrid={[10, 10]}
        connectionMode={ConnectionMode.Loose}
        connectionLineType="smoothstep"
        connectionLineStyle={{ 
          stroke: '#4DF4F4', 
          strokeWidth: 4, 
          strokeDasharray: '8, 4',
        }}
        className="bg-transparent"
      >
        <Background color="#ffffff03" gap={20} />
        <Controls 
          className="[&_button]:!bg-secondary/80 [&_button]:!border-white/5 [&_button_svg]:!fill-primary" 
          showInteractive={false}
        />
        
        <Panel position="top-right" className="p-4 pointer-events-none">
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-accent/10 border border-accent/30 rounded-lg backdrop-blur-md">
              <Share2 className="w-3.5 h-3.5 text-accent animate-pulse" />
              <span className="text-[10px] font-bold text-accent uppercase tracking-widest">
                Drag Strings to Orchestrate
              </span>
            </div>
          </div>
        </Panel>

        <Panel position="bottom-right" className="flex flex-col items-end gap-2 p-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowMiniMap(!showMiniMap)}
            className="bg-secondary/80 border-white/5 hover:bg-secondary text-muted-foreground hover:text-primary shadow-lg"
          >
            {showMiniMap ? <EyeOff className="w-4 h-4" /> : <Map className="w-4 h-4" />}
          </Button>
          {showMiniMap && (
            <div className="bg-card/90 backdrop-blur-md border border-white/5 rounded-lg overflow-hidden shadow-2xl">
              <MiniMap 
                className="!m-0 bg-secondary/50" 
                maskColor="rgba(0,0,0,0.3)"
                nodeColor={(n) => n.id === 'engineer' ? '#2494D9' : '#ffffff20'}
              />
            </div>
          )}
        </Panel>
      </ReactFlow>
    </div>
  );
};
