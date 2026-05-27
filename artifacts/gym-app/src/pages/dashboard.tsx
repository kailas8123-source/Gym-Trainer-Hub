import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  useGetTrainerStats,
  useGetClientStats,
  useUpdateTrainerPlan,
  getGetTrainerStatsQueryKey
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Users, Video, DollarSign, Activity, Settings, Loader2, TrendingUp, ChevronRight, Edit3 } from 'lucide-react';
import { motion } from 'framer-motion';

function StatCard({ icon: Icon, label, value, delay = 0 }: { icon: React.ElementType; label: string; value: string | number; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="rounded-2xl p-4 flex flex-col gap-2"
      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center"
        style={{ background: 'rgba(173,255,47,0.1)' }}
      >
        <Icon size={16} style={{ color: 'hsl(73 100% 50%)' }} />
      </div>
      <div className="text-2xl font-black">{value}</div>
      <div className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium leading-tight">{label}</div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { isTrainer } = useAuth();
  return isTrainer ? <TrainerDashboard /> : <ClientDashboard />;
}

function TrainerDashboard() {
  const { user } = useAuth();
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
          toast({ title: 'Plans updated' });
          queryClient.invalidateQueries({ queryKey: getGetTrainerStatsQueryKey() });
        },
        onError: () => {
          toast({ title: 'Failed to update', variant: 'destructive' });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center py-24">
        <Loader2 className="animate-spin text-primary w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="px-4 py-5 space-y-5">
      {/* Greeting */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Trainer Dashboard</p>
        <h1 className="text-2xl font-black uppercase tracking-tight mt-0.5">
          {user?.name?.split(' ')[0] ?? 'Coach'}'s Studio
        </h1>
      </motion.div>

      {/* 2x2 Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={Users} label="Subscribers" value={stats?.totalSubscribers ?? 0} delay={0.05} />
        <StatCard icon={Video} label="Videos" value={stats?.totalVideos ?? 0} delay={0.1} />
        <StatCard icon={DollarSign} label="Monthly ₹" value={`₹${stats?.monthlyRevenue ?? 0}`} delay={0.15} />
        <StatCard icon={TrendingUp} label="Quarterly ₹" value={`₹${stats?.quarterlyRevenue ?? 0}`} delay={0.2} />
      </div>

      {/* Subscription Plan card */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <div
          className="rounded-3xl overflow-hidden"
          style={{ background: 'rgba(173,255,47,0.05)', border: '1px solid rgba(173,255,47,0.15)' }}
        >
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom: '1px solid rgba(173,255,47,0.1)' }}
          >
            <div className="flex items-center gap-2">
              <Settings size={15} style={{ color: 'hsl(73 100% 50%)' }} />
              <span className="text-sm font-bold uppercase tracking-wider">Subscription Plans</span>
            </div>
            <button
              onClick={() => setIsEditingPlan(!isEditingPlan)}
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide"
              style={{ color: 'hsl(73 100% 50%)' }}
            >
              <Edit3 size={12} />
              {isEditingPlan ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {isEditingPlan ? (
            <div className="p-4 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Monthly Price (₹)</label>
                <Input
                  type="number"
                  value={monthlyPrice}
                  onChange={e => setMonthlyPrice(Number(e.target.value))}
                  className="rounded-xl h-11 text-sm"
                  style={{ background: 'rgba(0,0,0,0.4)', borderColor: 'rgba(255,255,255,0.1)' }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Quarterly Price (₹)</label>
                <Input
                  type="number"
                  value={quarterlyPrice}
                  onChange={e => setQuarterlyPrice(Number(e.target.value))}
                  className="rounded-xl h-11 text-sm"
                  style={{ background: 'rgba(0,0,0,0.4)', borderColor: 'rgba(255,255,255,0.1)' }}
                />
              </div>
              <button
                onClick={handleUpdatePlan}
                disabled={updatePlan.isPending}
                className="w-full py-3 rounded-2xl font-bold text-sm uppercase tracking-wide text-primary-foreground flex items-center justify-center gap-2"
                style={{ background: 'hsl(73 100% 50%)' }}
              >
                {updatePlan.isPending ? <Loader2 className="animate-spin w-4 h-4" /> : 'Save Changes'}
              </button>
            </div>
          ) : (
            <div className="flex"  >
              <div className="flex-1 px-4 py-4">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-1">Monthly</p>
                <p className="text-2xl font-black">₹{monthlyPrice}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">per month</p>
              </div>
              <div className="flex-1 px-4 py-4" style={{ borderLeft: '1px solid rgba(173,255,47,0.1)' }}>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-1">Quarterly</p>
                <p className="text-2xl font-black">₹{quarterlyPrice}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">per quarter</p>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Recent Subscribers */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider">Recent Subscribers</h2>
        </div>
        <div
          className="rounded-3xl overflow-hidden divide-y"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
        >
          {stats?.recentSubscribers && stats.recentSubscribers.length > 0 ? (
            (stats.recentSubscribers as Array<{ id: string; name: string; email: string }>).map((sub) => (
              <div
                key={sub.id}
                className="flex items-center gap-3 px-4 py-3"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
              >
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm flex-shrink-0"
                  style={{ background: 'rgba(173,255,47,0.15)', color: 'hsl(73 100% 50%)' }}
                >
                  {sub.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold leading-tight truncate">{sub.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{sub.email}</p>
                </div>
                <ChevronRight size={14} className="text-muted-foreground flex-shrink-0" />
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
              <Users size={28} className="mb-2 opacity-30" />
              <p className="text-sm">No subscribers yet</p>
              <p className="text-xs opacity-60 mt-0.5">Share your profile to get clients</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function ClientDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading } = useGetClientStats();

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center py-24">
        <Loader2 className="animate-spin text-primary w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="px-4 py-5 space-y-5">
      {/* Greeting */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Member Dashboard</p>
        <h1 className="text-2xl font-black uppercase tracking-tight mt-0.5">
          {user?.name?.split(' ')[0] ?? 'Athlete'}'s Progress
        </h1>
      </motion.div>

      {/* Stats — 3 across */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard icon={Users} label="Active Trainers" value={stats?.activeSubscriptions ?? 0} delay={0.05} />
        <StatCard icon={Activity} label="Subscriptions" value={stats?.totalSubscriptions ?? 0} delay={0.1} />
        <StatCard icon={Video} label="Videos" value={stats?.totalVideosAvailable ?? 0} delay={0.15} />
      </div>

      {/* Activity prompt */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div
          className="rounded-3xl p-5 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(173,255,47,0.12) 0%, rgba(173,255,47,0.03) 100%)',
            border: '1px solid rgba(173,255,47,0.2)',
          }}
        >
          <div
            className="absolute top-0 right-0 w-24 h-24 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(173,255,47,0.15) 0%, transparent 70%)',
              transform: 'translate(30%,-30%)',
            }}
          />
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-1">Today's goal</p>
          <p className="font-black text-lg uppercase tracking-tight">Keep it up! 💪</p>
          <p className="text-xs text-muted-foreground mt-1">
            {stats?.activeSubscriptions
              ? `You're subscribed to ${stats.activeSubscriptions} coach${stats.activeSubscriptions > 1 ? 'es' : ''}. Check your feed for new workouts.`
              : 'Subscribe to a trainer to start your fitness journey.'}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
