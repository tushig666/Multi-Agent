
"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings2, Zap, Thermometer, Database, UserCheck, Shield, Loader2, Info } from 'lucide-react';
import { useMissionStore } from '@/stores/mission-store';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export const AgentInspector = () => {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const { agents } = useMissionStore();
  const [selectedId, setSelectedId] = useState('engineer');
  const [isDeploying, setIsDeploying] = useState(false);
  
  const agent = agents[selectedId];

  if (!agent) return null;

  const handleDeploy = () => {
    if (!db) return;
    if (!user) {
      toast({
        title: "Access Denied",
        description: "Please sign in to modify agent parameters.",
        variant: "destructive"
      });
      return;
    }

    setIsDeploying(true);
    const agentRef = doc(db, 'agents', selectedId);
    
    // Using setDoc with merge to ensure doc exists and follow non-blocking pattern
    setDoc(agentRef, {
      temperature: agent.temperature,
      updatedAt: serverTimestamp()
    }, { merge: true })
    .then(() => {
      toast({
        title: "Configuration Deployed",
        description: `Neural parameters synchronized for ${agent.role}.`,
      });
    })
    .catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: agentRef.path,
        operation: 'update',
        requestResourceData: { temperature: agent.temperature }
      });
      errorEmitter.emit('permission-error', permissionError);
      
      toast({
        title: "Deployment Failed",
        description: "Verify your security clearance level.",
        variant: "destructive"
      });
    })
    .finally(() => {
      setIsDeploying(false);
    });
  };

  const updateLocalAgent = (id: string, updates: any) => {
    useMissionStore.getState().updateAgent(id, updates);
  };

  return (
    <div className="glass-panel rounded-xl p-5 flex flex-col gap-6 h-full overflow-y-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-primary">
          <Settings2 className="w-5 h-5" />
          <h2 className="text-sm font-bold uppercase tracking-widest">Agent Control Center</h2>
        </div>
        <div className="px-2 py-0.5 rounded bg-primary/10 border border-primary/20 text-[9px] font-mono text-primary font-bold">
          INSTANCE: {selectedId.toUpperCase()}
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Target Agent Node</Label>
        <Select value={selectedId} onValueChange={setSelectedId}>
          <SelectTrigger className="bg-secondary/50 border-white/5 h-10">
            <SelectValue placeholder="Select Agent" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-white/5">
            {Object.values(agents).map((a) => (
              <SelectItem key={a.id} value={a.id}>{a.role}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-[11px] font-medium text-foreground/80 flex items-center gap-2">
              <Thermometer className="w-3.5 h-3.5 text-orange-400" />
              Temperature
            </Label>
            <span className="text-[11px] font-mono font-bold text-primary">{agent.temperature}</span>
          </div>
          <Slider 
            value={[agent.temperature]} 
            max={1} 
            step={0.05} 
            onValueChange={([val]) => updateLocalAgent(selectedId, { temperature: val })}
            className="cursor-pointer"
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-[11px] font-medium text-foreground/80 flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-yellow-500" />
              Token Usage
            </Label>
            <span className="text-[11px] font-mono font-bold text-primary">{Math.floor(agent.tokenUsage / 1000)}k</span>
          </div>
          <div className="h-1 bg-secondary rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-yellow-500"
              animate={{ width: `${Math.min(100, (agent.tokenUsage / 50000) * 100)}%` }}
            />
          </div>
        </div>

        <div className="h-px bg-white/5" />

        <div className="space-y-4">
          <div className="flex items-center justify-between group">
            <div className="space-y-0.5">
              <Label className="text-[11px] font-medium flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                Autonomous Mode
              </Label>
              <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Allow agent self-correction</p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-[11px] font-medium flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-blue-400" />
                Vector Context
              </Label>
              <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Access mission memory</p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-[11px] font-medium flex items-center gap-2">
                <UserCheck className="w-3.5 h-3.5 text-purple-400" />
                Human-in-the-loop
              </Label>
              <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Require approval for risk</p>
            </div>
            <Switch />
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-white/5 space-y-3">
        <div className="p-3 bg-secondary/30 rounded-lg border border-white/5 flex gap-3">
          <Info className="w-4 h-4 text-primary shrink-0" />
          <p className="text-[10px] text-muted-foreground leading-tight">
            Deploying configuration will propagate neural changes to all distributed nodes in real-time via Firestore.
          </p>
        </div>
        <button 
          onClick={handleDeploy}
          disabled={isDeploying}
          className="w-full bg-primary text-white py-3 rounded-lg text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(36,148,217,0.4)] hover:shadow-[0_0_20px_rgba(36,148,217,0.6)]"
        >
          {isDeploying ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Deploy Configuration'}
        </button>
      </div>
    </div>
  );
};
