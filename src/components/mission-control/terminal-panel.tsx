"use client";

import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal as TerminalIcon, Search, Filter, Trash2 } from 'lucide-react';
import { useMissionStore } from '@/stores/mission-store';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export const TerminalPanel = ({ filter = '' }: { filter?: string }) => {
  const { logs, reset } = useMissionStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const filteredLogs = filter 
    ? logs.filter(log => 
        log.message.toLowerCase().includes(filter.toLowerCase()) || 
        log.role.toLowerCase().includes(filter.toLowerCase()) ||
        log.agentId.toLowerCase().includes(filter.toLowerCase())
      )
    : logs;

  return (
    <div className="flex flex-col h-full glass-panel rounded-xl overflow-hidden font-code">
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-black/20">
        <div className="flex items-center gap-2 text-primary">
          <TerminalIcon className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">System Logs</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            LIVE FEED
          </div>
          <button 
            onClick={reset}
            className="text-muted-foreground hover:text-destructive transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 p-4 overflow-y-auto space-y-1 scrollbar-hide bg-black/40"
      >
        <AnimatePresence initial={false}>
          {filteredLogs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-[12px] leading-relaxed group"
            >
              <span className="text-muted-foreground/60 mr-3 select-none">
                [{format(log.timestamp, 'HH:mm:ss.SSS')}]
              </span>
              <span className={cn(
                "font-bold mr-2 uppercase",
                log.agentId === 'engineer' && "text-blue-400",
                log.agentId === 'research' && "text-purple-400",
                log.agentId === 'designer' && "text-pink-400",
                log.agentId === 'product-manager' && "text-yellow-400",
                log.agentId === 'security' && "text-red-400",
                log.agentId === 'qa' && "text-green-400",
                log.agentId === 'devops' && "text-cyan-400",
                log.agentId === 'strategist' && "text-orange-400",
              )}>
                {log.role}:
              </span>
              <span className={cn(
                "group-hover:text-foreground transition-colors",
                log.type === 'error' ? "text-red-400" : 
                log.type === 'warn' ? "text-yellow-200" :
                log.type === 'success' ? "text-emerald-400" : "text-foreground/80"
              )}>
                {log.message}
              </span>
              {log.id === logs[0]?.id && (
                <span className="terminal-cursor inline-block w-2 h-4 align-middle ml-1" />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        
        {filteredLogs.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground/30 space-y-2">
            <TerminalIcon className="w-12 h-12 opacity-10" />
            <span className="text-sm italic">
              {filter ? 'No results for query...' : 'Initializing kernel...'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
