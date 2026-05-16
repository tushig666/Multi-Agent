"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CollaborationGraph } from '@/components/mission-control/collaboration-graph';
import { TerminalPanel } from '@/components/mission-control/terminal-panel';
import { AgentInspector } from '@/components/mission-control/agent-inspector';
import { MetricsPanel } from '@/components/mission-control/metrics-panel';
import { PlaybackControls } from '@/components/mission-control/playback-controls';
import { GridBackground } from '@/components/mission-control/grid-background';
import { useSimulation } from '@/hooks/use-simulation';
import { useMissionStore } from '@/stores/mission-store';
import { 
  LayoutDashboard, 
  Settings, 
  Bell, 
  Cpu, 
  Globe, 
  Search,
  Box,
  Share2,
  Activity,
  LogOut,
  User,
  Shield,
  HelpCircle,
  LogIn,
  UserCircle,
  Check,
  Loader2
} from 'lucide-react';
import { ReactFlowProvider } from 'reactflow';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useUser, useFirestore, useCollection, useAuth } from '@/firebase';
import { collection, query, orderBy, limit, doc, setDoc } from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider, signOut, updateProfile } from 'firebase/auth';

export default function MissionControlPage() {
  const { user, loading: authLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const { setAgents, isSimulating } = useMissionStore();
  const { toast } = useToast();
  
  // Real-time sync for agents from Firestore
  const agentsQuery = useMemo(() => collection(db, 'agents'), [db]);
  const { data: remoteAgents } = useCollection(agentsQuery);

  useEffect(() => {
    if (remoteAgents && remoteAgents.length > 0) {
      const agentMap = remoteAgents.reduce((acc: any, agent: any) => {
        acc[agent.id] = agent;
        return acc;
      }, {});
      setAgents(agentMap);
    }
  }, [remoteAgents, setAgents]);

  // Global Simulation Logic
  useSimulation();

  const [syncTime, setSyncTime] = useState<string>("");
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [hasNotifications, setHasNotifications] = useState(true);
  
  // Profile Modal State
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [newDisplayName, setNewDisplayName] = useState('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  useEffect(() => {
    if (user?.displayName) {
      setNewDisplayName(user.displayName);
    }
  }, [user]);

  useEffect(() => {
    setSyncTime(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setSyncTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      toast({ title: "Welcome", description: "Identity verified. Access granted." });
    } catch (e) {
      toast({ title: "Auth Failed", variant: "destructive" });
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    toast({ title: "Logged Out", description: "Your session has been terminated safely." });
  };

  const handleUpdateProfile = async () => {
    if (!auth.currentUser) return;
    setIsUpdatingProfile(true);
    try {
      await updateProfile(auth.currentUser, {
        displayName: newDisplayName
      });
      toast({ title: "Profile Updated", description: "Operational profile has been synchronized." });
      setIsProfileOpen(false);
    } catch (e) {
      toast({ title: "Update Failed", variant: "destructive" });
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleNavClick = (label: string) => {
    setActiveTab(label);
    if (label !== 'Dashboard') {
      toast({
        title: `${label} Module Syncing`,
        description: "Accessing auxiliary topology nodes...",
      });
    }
  };

  return (
    <main className="relative min-h-screen w-full bg-background flex flex-col p-4 gap-4 overflow-y-auto">
      <GridBackground />

      <header className="relative z-10 flex items-center justify-between px-6 py-3 glass-panel rounded-xl">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center border border-primary/30 shadow-[0_0_15px_rgba(36,148,217,0.3)]">
              <Cpu className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-bold uppercase tracking-[0.2em] glow-text">Multi-Agent Mission Control</h1>
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase font-bold">
                <span className={`w-2 h-2 rounded-full ${isSimulating ? 'bg-emerald-500 animate-pulse' : 'bg-muted-foreground'}`} />
                {isSimulating ? 'Active Mission' : 'Standby Mode'}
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
                onClick={() => handleNavClick(item.label)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-widest transition-all ${
                  activeTab === item.label 
                    ? 'bg-primary text-white shadow-lg' 
                    : 'text-muted-foreground hover:bg-white/5'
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
              placeholder="Filter logs/agents..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-secondary/50 border border-white/5 rounded-lg pl-10 pr-4 py-2 text-xs w-64 focus:outline-none focus:border-primary/50 transition-all font-mono"
            />
          </div>
          
          <button 
            onClick={() => { setHasNotifications(false); toast({ title: "Alerts Acknowledged" }); }}
            className="relative p-2 hover:bg-white/5 rounded-lg transition-colors text-muted-foreground"
          >
            <Bell className="w-5 h-5" />
            {hasNotifications && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background" />
            )}
          </button>

          <div className="w-px h-8 bg-white/5 mx-2" />
          
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 hover:bg-white/5 p-1.5 rounded-lg transition-all group">
                  <div className="text-right hidden sm:block">
                    <div className="text-xs font-bold uppercase tracking-tighter truncate max-w-[120px]">
                      {user.displayName || 'Authorized Personnel'}
                    </div>
                    <div className="text-[10px] text-primary font-mono uppercase">
                      SEC-Level 4
                    </div>
                  </div>
                  <div className="w-9 h-9 bg-primary/20 rounded-full border border-primary/30 flex items-center justify-center overflow-hidden ring-0 group-hover:ring-2 ring-primary/30 transition-all">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <UserCircle className="w-6 h-6 text-primary/60" />
                    )}
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-popover border-white/5 w-64 p-2 shadow-2xl">
                <DropdownMenuLabel className="text-xs uppercase font-bold tracking-widest px-2 py-3 flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-primary" />
                  Operator Profile
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/5" />
                <div className="px-2 py-4 space-y-1">
                  <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Current Identity</div>
                  <div className="text-sm font-bold truncate">{user.displayName || 'Anonymous'}</div>
                  <div className="text-[11px] text-muted-foreground truncate">{user.email}</div>
                </div>
                <DropdownMenuSeparator className="bg-white/5" />
                <DropdownMenuItem 
                  onClick={() => setIsProfileOpen(true)}
                  className="text-xs flex items-center gap-2 cursor-pointer py-2.5 hover:bg-primary/10 hover:text-primary transition-colors"
                >
                  <User className="w-3.5 h-3.5" /> Profile Settings
                </DropdownMenuItem>
                <DropdownMenuItem className="text-xs flex items-center gap-2 cursor-pointer py-2.5 hover:bg-primary/10 hover:text-primary transition-colors">
                  <Shield className="w-3.5 h-3.5" /> Security Protocol
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/5" />
                <DropdownMenuItem 
                  onClick={handleLogout}
                  className="text-xs flex items-center gap-2 text-destructive cursor-pointer hover:bg-destructive/10 py-2.5"
                >
                  <LogOut className="w-3.5 h-3.5" /> Terminate Session
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <button 
              onClick={handleLogin}
              className="flex items-center gap-2 px-6 py-2 bg-primary text-white border border-primary/30 rounded-lg text-[12px] font-bold uppercase tracking-widest hover:bg-primary/80 transition-all shadow-[0_0_15px_rgba(36,148,217,0.3)]"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Profile Dialog */}
      <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
        <DialogContent className="bg-popover border-white/5 sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <UserCircle className="w-5 h-5 text-primary" />
              Operator Information
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Update your public operational handle within the mission cluster.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name" className="text-xs font-bold uppercase text-muted-foreground">Display Name</Label>
              <Input
                id="name"
                value={newDisplayName}
                onChange={(e) => setNewDisplayName(e.target.value)}
                className="bg-secondary/50 border-white/5 font-mono text-sm h-11"
                placeholder="Enter new handle..."
              />
            </div>
            <div className="grid gap-2 opacity-50 select-none">
              <Label className="text-xs font-bold uppercase text-muted-foreground">Email Address</Label>
              <Input
                disabled
                value={user?.email || ''}
                className="bg-secondary/30 border-white/5 font-mono text-sm h-11"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              type="submit" 
              onClick={handleUpdateProfile}
              disabled={isUpdatingProfile}
              className="w-full bg-primary hover:bg-primary/80 font-bold uppercase tracking-widest text-xs h-11"
            >
              {isUpdatingProfile ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  Synchronize Profile
                </div>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="relative z-10 flex-1 grid grid-cols-12 auto-rows-min lg:grid-rows-6 gap-4 min-h-0">
        <section className="col-span-12 lg:col-span-8 row-span-4 glass-panel rounded-xl overflow-hidden relative min-h-[500px]">
          <ReactFlowProvider>
            <CollaborationGraph />
          </ReactFlowProvider>
          <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-none z-10">
            <div className="px-3 py-1 bg-black/40 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-2">
              <Activity className="w-3 h-3 animate-pulse" />
              Live Topology Feed
            </div>
          </div>
        </section>

        <aside className="col-span-12 lg:col-span-4 row-span-4">
          <AgentInspector />
        </aside>

        <section className="col-span-12 lg:col-span-6 row-span-2 min-h-[300px]">
          <TerminalPanel filter={searchQuery} />
        </section>

        <section className="col-span-12 lg:col-span-3 row-span-2 min-h-[300px]">
          <MetricsPanel />
        </section>

        <section className="col-span-12 lg:col-span-3 row-span-2 min-h-[300px]">
          <PlaybackControls />
        </section>
      </div>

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