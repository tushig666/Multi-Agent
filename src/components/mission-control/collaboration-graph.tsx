"use client";

import React, { useCallback, useEffect, useState } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap, 
  useNodesState, 
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  MarkerType,
  Panel
} from 'reactflow';
import 'reactflow/dist/style.css';
import { AgentNode } from './agent-node';
import { useMissionStore } from '@/stores/mission-store';
import { Map, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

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

export const CollaborationGraph = () => {
  const { agents, messages } = useMissionStore();
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [showMiniMap, setShowMiniMap] = useState(false);

  useEffect(() => {
    setNodes((nds) => 
      nds.map((node) => ({
        ...node,
        data: agents[node.id] || {},
      }))
    );
  }, [agents, setNodes]);

  useEffect(() => {
    if (messages.length === 0) return;
    
    const lastMessage = messages[messages.length - 1];
    const newEdgeId = `edge-${lastMessage.senderId}-${lastMessage.receiverId}-${lastMessage.timestamp}`;
    
    const newEdge: Edge = {
      id: newEdgeId,
      source: lastMessage.senderId,
      target: lastMessage.receiverId,
      animated: true,
      style: { 
        stroke: '#4DF4F4', 
        strokeWidth: lastMessage.priority === 'high' ? 4 : 2,
        opacity: 0.6
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#4DF4F4',
      },
    };

    setEdges((eds) => {
      const limitedEds = eds.slice(-9);
      return addEdge(newEdge, limitedEds);
    });

    const timer = setTimeout(() => {
      setEdges((eds) => eds.filter(e => e.id !== newEdgeId));
    }, 4000);

    return () => clearTimeout(timer);
  }, [messages, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        className="bg-transparent"
      >
        <Background color="#ffffff05" gap={20} />
        <Controls 
          className="bg-secondary/80 border-white/5 rounded-lg fill-primary [&_button_svg]:fill-primary [&_button]:border-white/5 [&_button]:bg-transparent" 
          showInteractive={false}
        />
        
        <Panel position="bottom-right" className="flex flex-col items-end gap-2 p-2">
          <Button
            variant="outline"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              setShowMiniMap(!showMiniMap);
            }}
            className="bg-secondary/80 border-white/5 hover:bg-secondary text-muted-foreground hover:text-primary shadow-lg"
            title={showMiniMap ? "Hide MiniMap" : "Show MiniMap"}
          >
            {showMiniMap ? <EyeOff className="w-4 h-4" /> : <Map className="w-4 h-4" />}
          </Button>
          {showMiniMap && (
            <div className="bg-card/90 backdrop-blur-md border border-white/5 rounded-lg overflow-hidden shadow-2xl">
              <MiniMap 
                className="!m-0" 
                maskColor="rgba(0,0,0,0.3)"
                nodeColor={() => '#2494D9'}
              />
            </div>
          )}
        </Panel>
      </ReactFlow>
    </div>
  );
};
