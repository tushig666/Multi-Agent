
"use client";

import React, { useState, useEffect } from 'react';
import { 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { Activity, Zap, Cpu, Server } from 'lucide-react';
import { useMissionStore } from '@/stores/mission-store';

type MetricData = {
  time: number;
  throughput: number;
  latency: number;
  utilization: number;
};

export const MetricsPanel = () => {
  const { agents } = useMissionStore();
  const [chartData, setChartData] = useState<MetricData[]>([]);
  
  useEffect(() => {
    // Generate initial dynamic data on client side only to avoid hydration mismatch
    const data = Array.from({ length: 20 }).map((_, i) => ({
      time: i,
      throughput: Math.floor(Math.random() * 50) + 10,
      latency: Math.floor(Math.random() * 100) + 40,
      utilization: Math.floor(Math.random() * 40) + 20,
    }));
    setChartData(data);
  }, []);

  const totalTokens = Object.values(agents).reduce((acc, a) => acc + a.tokenUsage, 0);
  const avgLatency = Object.values(agents).reduce((acc, a) => acc + a.latency, 0) / (Object.keys(agents).length || 1);

  return (
    <div className="glass-panel rounded-xl p-4 flex flex-col gap-6 h-full">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-secondary/30 p-3 rounded-lg border border-white/5">
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase mb-2">
            <Zap className="w-3.5 h-3.5 text-yellow-500" />
            <span>Throughput</span>
          </div>
          <div className="text-2xl font-mono font-bold">{(totalTokens / 1000).toFixed(1)}<span className="text-xs text-muted-foreground ml-1">k/s</span></div>
        </div>
        <div className="bg-secondary/30 p-3 rounded-lg border border-white/5">
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase mb-2">
            <Activity className="w-3.5 h-3.5 text-blue-400" />
            <span>Avg Latency</span>
          </div>
          <div className="text-2xl font-mono font-bold">{avgLatency.toFixed(0)}<span className="text-xs text-muted-foreground ml-1">ms</span></div>
        </div>
      </div>

      <div className="flex-1 space-y-4">
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[10px] uppercase font-bold text-muted-foreground">
            <span>Communication Density</span>
            <span className="text-primary font-mono">+12.4%</span>
          </div>
          <div className="h-[120px] w-full mt-2">
            {chartData.length > 0 && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorThr" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2494D9" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#2494D9" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a1d1e', border: '1px solid rgba(255,255,255,0.05)', fontSize: '10px' }}
                    itemStyle={{ color: '#4DF4F4' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="throughput" 
                    stroke="#2494D9" 
                    fillOpacity={1} 
                    fill="url(#colorThr)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-white/5">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Cpu className="w-3.5 h-3.5" />
              <span>CLUSTER LOAD</span>
            </div>
            <span className="text-emerald-400">OPTIMAL</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Server className="w-3.5 h-3.5" />
              <span>NODES ACTIVE</span>
            </div>
            <span className="text-primary">8/8 ONLINE</span>
          </div>
        </div>
      </div>
    </div>
  );
};
