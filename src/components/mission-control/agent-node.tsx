"use client";

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Code2, 
  Search, 
  Palette, 
  Briefcase, 
  ShieldCheck, 
  CheckCircle2, 
  Cpu, 
  Activity,
  Zap,
  Clock,
  ArrowDownCircle,
  ArrowUpCircle
} from 'lucide-react';
import { Agent, AgentRole } from '@/types/mission';
import { cn } from '@/lib/utils';

const RoleIcon = ({ role, className }: { role?: AgentRole; className?: string }) => {
  if (!role) return <Activity className={className} />;
  switch (role) {
    case 'Engineer': return <Code2 className={className} />;
    case 'Research': return <Search className={className} />;
    case 'Designer': return <Palette className={className} />;
    case 'Product Manager': return <Briefcase className={className} />;
    case 'Security': return <ShieldCheck className={className} />;
    case 'QA': return <CheckCircle2 className={className} />;
    case 'DevOps': return <Cpu className={className} />;
    default: return <Activity className={className} />;
  }
};

const StatusBadge = ({ status }: { status?: Agent['status'] }) => {
  if (!status) return null;
  const colors: Record<Agent['status'], string> = {
    idle: 'bg-muted-foreground/20 text-muted-foreground',
    thinking: 'bg-blue-500/20 text-blue-400 animate-pulse',
    planning: 'bg-yellow-500/20 text-yellow-400',
    generating: 'bg-green-500/20 text-green-400 animate-pulse',
    blocked: 'bg-red-500/20 text-red-400',
    error: 'bg-red-600 text-white',
    completed: 'bg-emerald-500/20 text-emerald-400',
  };

  return (
    <span className={cn("px-1.5 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider", colors[status])}>
      {status}
    </span>
  );
};

export const AgentNode = memo(({ data }: { data: Agent }) => {
  const isBusy = data?.status && data.status !== 'idle' && data.status !== 'completed';

  return (
    <div className="relative group">
      {/* Visual Input Hub Indicator */}
      <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex flex-col items-center opacity-40 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
        <ArrowDownCircle className="w-4 h-4 text-accent animate-bounce" />
        <span className="text-[8px] font-bold text-accent uppercase tracking-tighter">Inbound Hub</span>
      </div>
      
      {/* Target handle (Inward) */}
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-accent shadow-[0_0_20px_rgba(77,244,244,0.8)] !w-5 !h-5 !-top-2.5 hover:!scale-150 transition-transform" 
      />
      
      <motion.div 
        layout
        className={cn(
          "w-64 glass-panel p-4 rounded-xl relative overflow-hidden transition-all duration-300",
          isBusy ? "border-primary/50 shadow-[0_0_20px_rgba(36,148,217,0.2)]" : "border-white/5",
          data?.status === 'error' && "border-destructive/50",
          "hover:border-primary/40"
        )}
      >
        <AnimatePresence>
          {isBusy && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-primary/5 pointer-events-none"
            />
          )}
        </AnimatePresence>

        <div className="flex items-start justify-between mb-3 relative z-10">
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-2 rounded-lg bg-secondary/50",
              isBusy && "bg-primary/20 text-primary shadow-[0_0_10px_rgba(36,148,217,0.3)]"
            )}>
              <RoleIcon role={data?.role} className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm leading-none mb-1">{data?.role || 'Unknown Agent'}</h3>
              <StatusBadge status={data?.status} />
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-muted-foreground uppercase font-medium tracking-tight">Model</div>
            <div className="text-[11px] font-mono text-primary/80">{data?.model || 'N/A'}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3 relative z-10">
          <div className="bg-secondary/30 rounded-md p-2">
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-1">
              <Zap className="w-3 h-3 text-yellow-500" />
              <span>TOKENS</span>
            </div>
            <div className="text-xs font-mono font-bold">{((data?.tokenUsage || 0) / 1000).toFixed(1)}k</div>
          </div>
          <div className="bg-secondary/30 rounded-md p-2">
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-1">
              <Clock className="w-3 h-3 text-blue-400" />
              <span>LATENCY</span>
            </div>
            <div className="text-xs font-mono font-bold">{data?.latency || 0}ms</div>
          </div>
        </div>

        <div className="space-y-2 relative z-10">
          <div className="flex justify-between items-center text-[10px] uppercase font-bold text-muted-foreground tracking-widest">
            <span>Orchestration Efficiency</span>
            <span className="text-primary">{((data?.confidence || 0) * 100).toFixed(0)}%</span>
          </div>
          <div className="h-1 bg-secondary rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(data?.confidence || 0) * 100}%` }}
              className="h-full bg-primary"
            />
          </div>
        </div>

        {data?.activeTasks && data.activeTasks.length > 0 && (
          <div className="mt-3 pt-3 border-t border-white/5 space-y-1 relative z-10">
            {data.activeTasks.slice(0, 1).map((task, i) => (
              <div key={i} className="text-[11px] text-primary/70 italic flex items-center gap-2">
                <div className="w-1 h-1 bg-primary rounded-full animate-ping" />
                <span className="truncate">{task}</span>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Visual Output Hub Indicator */}
      <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center opacity-60 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
        <span className="text-[9px] font-bold text-primary uppercase tracking-[0.2em] mb-1 glow-text">Pull String</span>
        <ArrowUpCircle className="w-4 h-4 text-primary animate-pulse" />
      </div>

      {/* Source handle (Outward) */}
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!bg-primary shadow-[0_0_20px_rgba(36,148,217,0.8)] !w-5 !h-5 !-bottom-2.5 hover:!scale-150 transition-transform" 
      />
    </div>
  );
});

AgentNode.displayName = "AgentNode";
