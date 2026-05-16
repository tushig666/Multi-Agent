"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  FastForward, 
  Rewind, 
  Activity,
  ChevronUp
} from 'lucide-react';
import { useMissionStore } from '@/stores/mission-store';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

export const PlaybackControls = () => {
  const { 
    isSimulating, 
    setSimulating, 
    playbackSpeed, 
    setPlaybackSpeed,
    reset,
    messages
  } = useMissionStore();

  const [barHeights, setBarHeights] = useState<number[]>([]);

  useEffect(() => {
    // Generate random heights only on the client to avoid hydration mismatch
    setBarHeights(Array.from({ length: 120 }).map(() => Math.random() * 80 + 10));
  }, []);

  return (
    <div className="glass-panel rounded-xl p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <button 
              onClick={reset}
              className="p-2 hover:bg-secondary rounded-lg transition-colors text-muted-foreground"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button className="p-2 hover:bg-secondary rounded-lg transition-colors text-muted-foreground">
              <Rewind className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setSimulating(!isSimulating)}
              className={cn(
                "p-3 rounded-full transition-all duration-300 shadow-xl",
                isSimulating 
                  ? "bg-secondary text-primary border border-primary/30" 
                  : "bg-primary text-white scale-110 hover:scale-115"
              )}
            >
              {isSimulating ? <Pause className="w-5 h-5" fill="currentColor" /> : <Play className="w-5 h-5" fill="currentColor" />}
            </button>
            <button className="p-2 hover:bg-secondary rounded-lg transition-colors text-muted-foreground">
              <FastForward className="w-4 h-4" />
            </button>
          </div>

          <div className="h-8 w-px bg-white/5 mx-2" />

          <div className="flex items-center gap-4">
            <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Speed</div>
            <div className="flex bg-secondary/50 rounded-lg p-1 gap-1">
              {[0.5, 1, 2, 5].map((speed) => (
                <button
                  key={speed}
                  onClick={() => setPlaybackSpeed(speed)}
                  className={cn(
                    "px-2 py-1 rounded text-[10px] font-bold transition-all",
                    playbackSpeed === speed 
                      ? "bg-primary text-white shadow-lg" 
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[11px] font-mono text-primary/60">
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>COMM DENSITY: {Math.min(100, messages.length * 2)}%</span>
          </div>
          <div className="w-px h-4 bg-white/5" />
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>ESTABLISHED</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">
          <span>Session Timeline</span>
          <span className="text-primary font-mono">{messages.length} Events Logged</span>
        </div>
        <div className="relative h-12 bg-secondary/30 rounded-lg overflow-hidden border border-white/5">
          {/* Timeline segments visualization */}
          <div className="absolute inset-0 flex items-end gap-[2px] px-2 opacity-30">
            {barHeights.map((height, i) => (
              <div 
                key={i} 
                className="flex-1 bg-primary rounded-t-[1px]" 
                style={{ 
                  height: `${height}%`,
                  opacity: i < messages.length ? 1 : 0.2
                }}
              />
            ))}
          </div>
          {/* Progress bar */}
          <motion.div 
            className="absolute top-0 bottom-0 left-0 bg-primary/20 border-r-2 border-primary z-10"
            style={{ width: `${Math.min(100, messages.length)}%` }}
          >
            <div className="absolute top-0 right-0 -translate-y-full p-1">
              <ChevronUp className="w-3 h-3 text-primary" />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};