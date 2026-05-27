import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  useGetTrainerStats, 
  useGetClientStats,
  useUpdateTrainerPlan,
  getGetTrainerStatsQueryKey
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Users, Video, DollarSign, Activity, Settings, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { isTrainer } = useAuth();
  
  if (isTrainer) {
    return <TrainerDashboard />;
  }
  
  return <ClientDashboard />;
}

function TrainerDashboard() {
  const { data: stats, isLoading } = useGetTrainerStats();
  const updatePlan = useUpdateTrainerPlan();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [monthlyPrice, setMonthlyPrice] = useState(199);
  const [quarterlyPrice, setQuarterlyPrice] = useState(299);
  const [isEditingPlan, setIsEditingPlan] = useState(false);

  const handleUpdatePlan = () => {
    updatePlan.mutate(
      { data: { monthlyPrice, quarterlyPrice } },
      {
        onSuccess: () => {
          setIsEditingPlan(false);
          toast({ title: "Plans updated successfully" });
          queryClient.invalidateQueries({ queryKey: getGetTrainerStatsQueryKey() });
        },
        onError: () => {
          toast({ title: "Failed to update plans", variant: "destructive" });
        }
      }
    );
  };

  if (isLoading) {
    return <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  }

  return (
    <div className="container mx-auto p-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your coaching business</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass-card border-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Total Subscribers</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalSubscribers || 0}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="glass-card border-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Video Library</CardTitle>
              <Video className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalVideos || 0}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="glass-card border-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Monthly MRR</CardTitle>
              <DollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">₹{stats?.monthlyRevenue || 0}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="glass-card border-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Quarterly MRR</CardTitle>
              <DollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">₹{stats?.quarterlyRevenue || 0}</div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="col-span-1 lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold uppercase tracking-tight">Recent Subscribers</h2>
          <Card className="glass-panel border-none bg-black/20">
            <CardContent className="p-0">
              {stats?.recentSubscribers && stats.recentSubscribers.length > 0 ? (
                <div className="divide-y divide-white/10">
                  {stats.recentSubscribers.map((sub: any) => (
                    <div key={sub.id} className="flex items-center gap-4 p-4 hover:bg-white/5 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
                        {sub.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold">{sub.name}</p>
                        <p className="text-sm text-muted-foreground">{sub.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  <Users className="mx-auto h-8 w-8 mb-3 opacity-50" />
                  <p>No subscribers yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold uppercase tracking-tight">Subscription Plan</h2>
            <Button variant="ghost" size="icon" onClick={() => setIsEditingPlan(!isEditingPlan)} className="text-muted-foreground hover:text-white">
              <Settings className="w-5 h-5" />
            </Button>
          </div>
          
          <Card className="glass-panel border-none bg-primary/5">
            <CardContent className="p-6 space-y-6">
              {isEditingPlan ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="uppercase text-xs font-bold tracking-wider">Monthly Price (₹)</Label>
                    <Input 
                      type="number" 
                      value={monthlyPrice} 
                      onChange={e => setMonthlyPrice(Number(e.target.value))}
                      className="bg-black/50 border-white/10 focus-visible:ring-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-xs font-bold tracking-wider">Quarterly Price (₹)</Label>
                    <Input 
                      type="number" 
                      value={quarterlyPrice} 
                      onChange={e => setQuarterlyPrice(Number(e.target.value))}
                      className="bg-black/50 border-white/10 focus-visible:ring-primary"
                    />
                  </div>
                  <Button 
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase"
                    onClick={handleUpdatePlan}
                    disabled={updatePlan.isPending}
                  >
                    {updatePlan.isPending ? <Loader2 className="animate-spin h-4 w-4" /> : "Save Changes"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1">Monthly Plan</p>
                    <p className="text-3xl font-black">₹{monthlyPrice}<span className="text-lg text-muted-foreground font-normal">/mo</span></p>
                  </div>
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1">Quarterly Plan</p>
                    <p className="text-3xl font-black">₹{quarterlyPrice}<span className="text-lg text-muted-foreground font-normal">/qtr</span></p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ClientDashboard() {
  const { data: stats, isLoading } = useGetClientStats();

  if (isLoading) {
    return <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  }

  return (
    <div className="container mx-auto p-4 py-8 space-y-8">
      <div>
        <h1 className="text-4xl font-black uppercase tracking-tight">Overview</h1>
        <p className="text-muted-foreground mt-1">Your training activity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass-card border-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Active Trainers</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.activeSubscriptions || 0}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="glass-card border-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Total Subscriptions</CardTitle>
              <Activity className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalSubscriptions || 0}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="glass-card border-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Available Videos</CardTitle>
              <Video className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalVideosAvailable || 0}</div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
