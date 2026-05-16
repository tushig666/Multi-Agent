
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Shield, 
  ChevronLeft, 
  Lock, 
  Eye, 
  ShieldCheck, 
  Activity, 
  Fingerprint,
  Key,
  Terminal as TerminalIcon,
  AlertTriangle
} from 'lucide-react';
import { GridBackground } from '@/components/mission-control/grid-background';
import { Button } from '@/components/ui/button';
import { useUser } from '@/firebase';

export default function SecurityClearancesPage() {
  const router = useRouter();
  const { user } = useUser();
  const [syncTime, setSyncTime] = useState<string>("");

  useEffect(() => {
    setSyncTime(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setSyncTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const clearances = [
    { level: 1, name: "PUBLIC_ACCESS", status: "GRANTED", color: "text-emerald-400" },
    { level: 2, name: "AGENT_TELEMETRY", status: "GRANTED", color: "text-emerald-400" },
    { level: 3, name: "MISSION_CONFIG", status: "GRANTED", color: "text-emerald-400" },
    { level: 4, name: "CORE_ORCHESTRATOR", status: "DENIED", color: "text-red-400" },
    { level: 5, name: "NEURAL_OVERRIDE", status: "RESTRICTED", color: "text-orange-400" },
  ];

  return (
    <main className="relative min-h-screen w-full bg-background flex flex-col p-8 gap-8 overflow-y-auto">
      <GridBackground />

      <header className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => router.push('/')}
            className="hover:bg-white/5 text-muted-foreground"
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center border border-primary/30">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold uppercase tracking-[0.2em] glow-text">Security Clearances</h1>
              <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">
                Personnel Authentication & Authorization Protocol
              </p>
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Operator Identity</div>
          <div className="text-sm font-mono font-bold text-primary">
            {user?.displayName || user?.email?.split('@')[0] || 'GUEST_OPERATOR'}
          </div>
        </div>
      </header>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Column: Personnel ID */}
        <section className="md:col-span-4 glass-panel rounded-xl p-6 flex flex-col gap-6">
          <div className="flex items-center gap-2 text-primary">
            <Fingerprint className="w-5 h-5" />
            <h2 className="text-sm font-bold uppercase tracking-widest">Biometric Identity</h2>
          </div>

          <div className="flex flex-col items-center gap-4 py-8">
            <div className="w-32 h-32 rounded-full border-2 border-primary/30 p-1 relative">
              <div className="w-full h-full rounded-full bg-secondary/50 flex items-center justify-center overflow-hidden">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="Biometric" className="w-full h-full object-cover" />
                ) : (
                  <ShieldCheck className="w-16 h-16 text-primary/40" />
                )}
              </div>
              <motion.div 
                animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 border-2 border-primary rounded-full"
              />
            </div>
            <div className="text-center">
              <div className="text-lg font-bold font-mono">{user?.displayName || 'OPERATOR_NAN'}</div>
              <div className="text-[10px] text-muted-foreground font-bold tracking-widest">UID: {user?.uid?.slice(0, 12) || '0x000000000000'}</div>
            </div>
          </div>

          <div className="space-y-4 pt-6 border-t border-white/5">
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">Clearance Status</span>
              <span className="text-[10px] uppercase font-bold text-emerald-400">Verified</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">Session Integrity</span>
              <span className="text-[10px] uppercase font-bold text-primary">99.9%</span>
            </div>
          </div>
        </section>

        {/* Middle Column: Permissions List */}
        <section className="md:col-span-8 glass-panel rounded-xl p-6 flex flex-col gap-6">
          <div className="flex items-center gap-2 text-primary">
            <Lock className="w-5 h-5" />
            <h2 className="text-sm font-bold uppercase tracking-widest">Authorization Matrix</h2>
          </div>

          <div className="space-y-3">
            {clearances.map((c) => (
              <div key={c.level} className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg border border-white/5 hover:border-primary/30 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded bg-black/40 flex items-center justify-center text-[10px] font-mono font-bold text-primary">
                    L{c.level}
                  </div>
                  <div>
                    <div className="text-xs font-bold font-mono tracking-tight">{c.name}</div>
                    <div className="text-[9px] text-muted-foreground font-bold tracking-tighter uppercase">Access Level Protocol</div>
                  </div>
                </div>
                <div className={`text-[10px] font-bold uppercase tracking-widest ${c.color}`}>
                  {c.status}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex gap-4 items-center">
            <AlertTriangle className="w-6 h-6 text-red-400 shrink-0" />
            <div>
              <div className="text-xs font-bold text-red-400 uppercase">Warning: Restricted Area</div>
              <p className="text-[10px] text-muted-foreground leading-tight">
                Attempting to access Level 4 or Level 5 nodes without proper neural credentials will trigger a localized system lockout.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom Area: Access Logs */}
        <section className="md:col-span-12 glass-panel rounded-xl p-6 flex flex-col gap-4 min-h-[200px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-primary">
              <Key className="w-5 h-5" />
              <h2 className="text-sm font-bold uppercase tracking-widest">Access Authentication Logs</h2>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase font-bold">
              <Activity className="w-3 h-3 animate-pulse" />
              Live Monitoring
            </div>
          </div>

          <div className="font-mono text-[11px] space-y-2 opacity-70">
            <div className="flex gap-4">
              <span className="text-muted-foreground">[{syncTime}]</span>
              <span className="text-emerald-400">OK</span>
              <span>AUTH_HANDSHAKE: Google Provider - Verification Success</span>
            </div>
            <div className="flex gap-4">
              <span className="text-muted-foreground">[{syncTime}]</span>
              <span className="text-primary">INFO</span>
              <span>SESSION_INIT: Encryption Layer AES-256 Enabled</span>
            </div>
            <div className="flex gap-4">
              <span className="text-muted-foreground">[{syncTime}]</span>
              <span className="text-red-400">DENY</span>
              <span>RESOURCE_ACCESS: Path /admin/system-override - Insufficient Credentials</span>
            </div>
          </div>
        </section>
      </div>

      <footer className="relative z-10 flex items-center justify-between text-[10px] text-muted-foreground uppercase font-bold tracking-[0.3em] mt-auto pt-8">
        <div>&copy; 2025 Security Protocol / Multi-Agent Corp</div>
        <div className="flex items-center gap-4">
          <span className="text-primary/60">Encrypted AES-256-GCM</span>
          <span className="w-px h-3 bg-white/10" />
          <span>Last Security Audit: {syncTime}</span>
        </div>
      </footer>
    </main>
  );
}
