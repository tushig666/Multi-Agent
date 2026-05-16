
"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Settings2, Zap, Thermometer, Database, UserCheck, Shield } from 'lucide-react';
import { useMissionStore } from '@/stores/mission-store';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const AgentInspector = () => {
  const { agents, updateAgent } = useMissionStore();
  const [selectedId, setSelectedId] = React.useState('engineer');
  
  const agent = agents[selectedId];

  if (!agent) return null;

  return (
    <div className="glass-panel rounded-xl p-5 flex flex-col gap-6 h-full overflow-y-auto">
      <div className="flex items-center gap-2 text-primary">
        <Settings2 className="w-5 h-5" />
        <h2 className="text-sm font-bold uppercase tracking-widest">Agent Control Center</h2>
      </div>

      <div className="space-y-2">
        <Label className="text-[10px] uppercase text-muted-foreground font-bold tracking-widest">Select Agent Instance</Label>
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
            onValueChange={([val]) => updateAgent(selectedId, { temperature: val })}
            className="cursor-pointer"
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-[11px] font-medium text-foreground/80 flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-yellow-500" />
              Token Limit
            </Label>
            <span className="text-[11px] font-mono font-bold text-primary">{(agent.tokenUsage / 1000).toFixed(0)}k</span>
          </div>
          <Slider defaultValue={[80]} max={128} step={4} />
        </div>

        <div className="h-px bg-white/5" />

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-[11px] font-medium flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                Autonomous Mode
              </Label>
              <p className="text-[10px] text-muted-foreground">Allow agent to self-correct</p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-[11px] font-medium flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-blue-400" />
                Vector Context
              </Label>
              <p className="text-[10px] text-muted-foreground">Access mission memory</p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-[11px] font-medium flex items-center gap-2">
                <UserCheck className="w-3.5 h-3.5 text-purple-400" />
                Human-in-the-loop
              </Label>
              <p className="text-[10px] text-muted-foreground">Require approval for high-risk actions</p>
            </div>
            <Switch />
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-white/5">
        <button className="w-full bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all">
          Deploy Configuration
        </button>
      </div>
    </div>
  );
};
