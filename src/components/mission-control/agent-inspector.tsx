
"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings2, Zap, Thermometer, Database, UserCheck, Shield, Loader2 } from 'lucide-react';
import { useMissionStore } from '@/stores/mission-store';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';

export const AgentInspector = () => {
  const db = useFirestore();
  const { toast } = useToast();
  const { agents } = useMissionStore();
  const [selectedId, setSelectedId] = useState('engineer');
  const [isDeploying, setIsDeploying] = useState(false);
  
  const agent = agents[selectedId];

  if (!agent) return null;

  const handleDeploy = async () => {
    if (!db) return;
    setIsDeploying(true);
    try {
      const agentRef = doc(db, 'agents', selectedId);
      await updateDoc(agentRef, {
        temperature: agent.temperature,
        // In a real system we'd sync all fields here
        updatedAt: new Date().getTime()
      });
      toast({
        title: "Agent Configuration Deployed",
        description: `Neural parameters updated for ${agent.role}.`,
      });
    } catch (e) {
      toast({
        title: "Deployment Failed",
        description: "Firestore permission denied or network error.",
        variant: "destructive"
      });
    } finally {
      setIsDeploying(false);
    }
  };

  const updateLocalAgent = (id: string, updates: any) => {
    // We update the store which then gets overwritten by Firestore sync, 
    // but this gives immediate UI feedback.
    useMissionStore.getState().updateAgent(id, updates);
  };

  return (
    <div className="glass-panel rounded-xl p-5 flex flex-col gap-6 h-full overflow-y-auto">
      <div className="flex items-center gap-2 text-primary">
        <Settings2 className="w-5 h-5" />
        <h2 className="text-sm font-bold uppercase tracking-widest">Agent Control Center</h2>
      </div>

      <div className="space-y-2">
        <Select value={selectedId} onValueChange={setSelectedId}>
          <SelectTrigger className="bg-secondary/50 border-white/5">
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
            <span className="text-[11px] font-mono font-bold text-primary">{(agent.tokenUsage / 1000).toFixed(1)}k</span>
          </div>
          <div className="h-1 bg-secondary rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-yellow-500"
              animate={{ width: `${Math.min(100, (agent.tokenUsage / 10000) * 100)}%` }}
            />
          </div>
        </div>

        <div className="h-px bg-white/5" />

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-[11px] font-medium flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                Autonomous Mode
              </Label>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-[11px] font-medium flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-blue-400" />
                Vector Context
              </Label>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-[11px] font-medium flex items-center gap-2">
                <UserCheck className="w-3.5 h-3.5 text-purple-400" />
                Human-in-the-loop
              </Label>
            </div>
            <Switch />
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-white/5">
        <button 
          onClick={handleDeploy}
          disabled={isDeploying}
          className="w-full bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
        >
          {isDeploying ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Deploy Configuration'}
        </button>
      </div>
    </div>
  );
};
