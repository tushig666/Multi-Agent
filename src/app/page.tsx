
"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CollaborationGraph } from '@/components/mission-control/collaboration-graph';
import { TerminalPanel } from '@/components/mission-control/terminal-panel';
import { AgentInspector } from '@/components/mission-control/agent-inspector';
import { MetricsPanel } from '@/components/mission-control/metrics-panel';
import { PlaybackControls } from '@/components/mission-control/playback-controls';
import { GridBackground } from '@/components/mission-control/grid-background';
import { useSimulation } from '@/hooks/use-simulation';
import { 
  LayoutDashboard, 
  Settings, 
  Bell, 
  Cpu, 
  Globe, 
  Search,
  Box,
  Share2,
  Activity
} from 'lucide-react';
import { ReactFlowProvider } from 'reactflow';

export default function MissionControlPage() {
  // Initialize the simulation engine
  useSimulation();

  const [syncTime, setSyncTime] = useState<string>("");

  useEffect(() => {
    // Set the sync time on the client to avoid hydration mismatch
    setSyncTime(new Date().toLocaleTimeString());
  }, []);

  return (
    <main className="relative min-h-screen w-screen bg-background overflow-y-auto flex flex-col p-4 gap-4">
      <GridBackground />

      {/* Header Bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-3 glass-panel rounded-xl">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center border border-primary/30 shadow-[0_0_15px_rgba(36,148,217,0.3)]">
              <Cpu className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-bold uppercase tracking-[0.2em] glow-text">Multi-Agent Mission Control</h1>
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Orchestration Engine v4.2.0-Alpha
              </div>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-1 bg-secondary/50 p-1 rounded-lg">
            {[
              { icon: LayoutDashboard, label: 'Dashboard' },
              { icon: Globe, label: 'Nodes' },
              { icon: Box, label: 'Assets' },
              { icon: Share2, label: 'Topology' },
            ].map((item, i) => (
              <button 
                key={i}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-widest transition-all ${
                  i === 0 ? 'bg-primary text-white shadow-lg' : 'text-muted-foreground hover:bg-white/5'
                }`}
              >
                <item.icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Query agents..." 
              className="bg-secondary/50 border border-white/5 rounded-lg pl-10 pr-4 py-2 text-xs w-64 focus:outline-none focus:border-primary/50 transition-all font-mono"
            />
          </div>
          <button className="relative p-2 hover:bg-white/5 rounded-lg transition-colors text-muted-foreground">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background" />
          </button>
          <div className="w-px h-8 bg-white/5 mx-2" />
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs font-bold uppercase tracking-tighter">Candidate-01</div>
              <div className="text-[10px] text-primary font-mono">STAFF ENGINEER</div>
            </div>
            <div className="w-9 h-9 bg-primary/20 rounded-full border border-primary/30 flex items-center justify-center overflow-hidden">
              <img src="https://picsum.photos/seed/profile/100/100" alt="Profile" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Layout */}
      <div className="relative z-10 flex-1 grid grid-cols-12 auto-rows-min lg:grid-rows-6 gap-4 min-h-0">
        
        {/* Graph Canvas - Takes up bulk of space */}
        <section className="col-span-12 lg:col-span-8 row-span-4 glass-panel rounded-xl overflow-hidden relative min-h-[400px]">
          <ReactFlowProvider>
            <CollaborationGraph />
          </ReactFlowProvider>
          <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-none">
            <div className="px-3 py-1 bg-black/40 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-2">
              <Activity className="w-3 h-3 animate-pulse" />
              Live Visualization
            </div>
          </div>
        </section>

        {/* Sidebar - Agent Control */}
        <aside className="col-span-12 lg:col-span-4 row-span-4">
          <AgentInspector />
        </aside>

        {/* Terminal - Bottom Left */}
        <section className="col-span-12 lg:col-span-6 row-span-2 min-h-[250px]">
          <TerminalPanel />
        </section>

        {/* Metrics - Bottom Middle */}
        <section className="col-span-12 lg:col-span-3 row-span-2 min-h-[250px]">
          <MetricsPanel />
        </section>

        {/* Timeline & Controls - Bottom Right */}
        <section className="col-span-12 lg:col-span-3 row-span-2 min-h-[250px]">
          <PlaybackControls />
        </section>

      </div>

      {/* Footer Branding */}
      <footer className="relative z-10 flex items-center justify-between px-2 py-4 text-[10px] text-muted-foreground uppercase font-bold tracking-[0.3em] mt-auto">
        <div className="flex items-center gap-4">
          <span>&copy; 2025 Multi-Agent Systems Corp</span>
          <span className="w-px h-3 bg-white/10" />
          <span>Encrypted Protocol: TLS 1.3 / AES-256</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-primary/60">System Ready</span>
          <span className="w-px h-3 bg-white/10" />
          <span>Last Synchronization: {syncTime || "--:--:--"}</span>
        </div>
      </footer>
    </main>
  );
}
