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
  ConnectionMode,
  addEdge,
  Connection
} from 'reactflow';
import 'reactflow/dist/style.css';
import { AgentNode } from './agent-node';
import { useMissionStore } from '@/stores/mission-store';
import { Map as MapIcon, EyeOff, Activity, Share2, Zap } from 'lucide-react';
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
    // Generate dots on client mount only to fix hydration
    const newDots = Array.from({ length: 120 }).map(() => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 4, 
      duration: Math.random() * 8 + 6, // Slower pulse duration
      size: Math.random() * 2 + 1, // Lighter, smaller dots
    }));
    setDots(newDots);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
      {dots.map((dot, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ 
            opacity: [0, 1, 0], // Reached full opacity 1 at peak
            scale: [0.3, 1.1, 0.3],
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
            backgroundColor: '#bae6fd', // Brighter, lighter blue (sky-200)
            borderRadius: '50%',
            boxShadow: '0 0 10px #bae6fd, 0 0 20px #7dd3fc', // Lighter electric blue glow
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
    query(collection(db, 'messages'), orderBy('timestamp', 'desc'), limit(40))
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
    
    const newEdges = firebaseMessages.map((msg: any) => ({
      id: `edge-${msg.id}`,
      source: msg.senderId,
      target: msg.receiverId,
      animated: true,
      style: { 
        stroke: msg.priority === 'high' ? '#4DF4F4' : '#2494D9', 
        strokeWidth: 5,
        filter: 'drop-shadow(0 0 12px rgba(36, 148, 217, 0.8))'
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: msg.priority === 'high' ? '#4DF4F4' : '#2494D9',
        width: 30,
        height: 30,
      },
    }));

    // Merge with existing edges to maintain manual connections optimistically
    // We use native Map here, so MapIcon should not shadow it.
    setEdges((currentEdges) => {
      const edgeMap = new Map();
      [...currentEdges, ...newEdges].forEach(e => edgeMap.set(`${e.source}-${e.target}`, e));
      return Array.from(edgeMap.values());
    });
  }, [firebaseMessages, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      if (!db || !params.source || !params.target) return;

      if (!user) {
        toast({
          title: "Authorization Required",
          description: "Sign in to establish manual orchestration links.",
          variant: "destructive"
        });
        return;
      }

      // Optimistic UI update - Like n8n, show the link immediately
      const newEdge: Edge = {
        id: `manual-edge-${Date.now()}`,
        source: params.source,
        target: params.target,
        animated: true,
        style: { 
          stroke: '#4DF4F4', 
          strokeWidth: 6,
          filter: 'drop-shadow(0 0 20px #4DF4F4)'
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#4DF4F4',
          width: 30,
          height: 30,
        },
      };

      setEdges((eds) => addEdge(newEdge, eds));

      const messageData = {
        senderId: params.source,
        receiverId: params.target,
        content: `Manual linkage established. Topology sync in progress.`,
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
        title: "Orchestration Link established",
        description: "Neural string locked. Propagating context...",
      });
    },
    [db, user, toast, setEdges]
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
        connectionLineType="default" // BEZIER curves like n8n
        className="bg-transparent"
        defaultEdgeOptions={{
          type: 'default',
          animated: true,
        }}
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
              className="flex items-center gap-2 px-4 py-2 bg-primary/20 border border-primary/40 rounded-full backdrop-blur-md shadow-[0_0_30px_rgba(36,148,217,0.3)]"
            >
              <Zap className="w-4 h-4 text-primary animate-pulse" />
              <span className="text-[11px] font-black text-primary uppercase tracking-[0.2em]">
                Pull Strings to Orchestrate
              </span>
            </motion.div>
          </div>
        </Panel>

        <Panel position="bottom-right" className="flex flex-col items-end gap-2 p-2 pointer-events-auto">
          {showMiniMap && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="w-48 h-32 bg-card/95 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-2xl mb-2"
            >
              <MiniMap 
                className="!m-0 bg-secondary/50" 
                maskColor="rgba(0,0,0,0.5)"
                nodeColor={(n) => n.id === 'engineer' ? '#2494D9' : '#ffffff20'}
              />
            </motion.div>
          )}
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowMiniMap(!showMiniMap)}
            className="bg-secondary/90 border-white/10 hover:bg-secondary text-muted-foreground hover:text-primary shadow-2xl rounded-full w-12 h-12"
          >
            {showMiniMap ? <EyeOff className="w-5 h-5" /> : <MapIcon className="w-5 h-5" />}
          </Button>
        </Panel>
      </ReactFlow>
    </div>
  );
};