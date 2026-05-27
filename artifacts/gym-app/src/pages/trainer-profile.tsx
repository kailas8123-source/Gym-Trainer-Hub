import React, { useState } from 'react';
import { useRoute } from 'wouter';
import { useGetTrainer, useCreateSubscription, useGetMe, getGetClientStatsQueryKey, getGetTrainerQueryKey } from '@workspace/api-client-react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Users, Video, Clock, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useQueryClient } from '@tanstack/react-query';

export default function TrainerProfile() {
  const [, params] = useRoute('/trainers/:id');
  const trainerId = params?.id || '';
  const { data: trainer, isLoading } = useGetTrainer(trainerId);
  const { isClient, isAuthenticated } = useAuth();
  
  if (isLoading) {
    return <div className="p-8 flex justify-center min-h-[50vh] items-center"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;
  }

  if (!trainer) {
    return <div className="p-8 text-center text-xl font-bold uppercase">Trainer not found</div>;
  }

  return (
    <div className="flex flex-col w-full pb-24">
      {/* Hero Header */}
      <section className="relative h-[40vh] min-h-[300px] flex flex-col justify-end">
        <div className="absolute inset-0 bg-neutral-900">
          {trainer.avatarUrl && (
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${trainer.avatarUrl})` }} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 pb-8">
          <Link href="/trainers" className="inline-flex items-center gap-2 text-muted-foreground hover:text-white mb-6 transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to Coaches
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md border border-white/10 rounded-full text-xs font-semibold tracking-wider text-primary mb-4">
                {trainer.specialization || 'General Fitness'}
              </div>
              <h1 className="text-5xl md:text-6xl font-black uppercase tracking-tighter">{trainer.name}</h1>
              
              <div className="flex flex-wrap items-center gap-6 mt-6 text-sm font-medium">
                <span className="flex items-center gap-2 text-neutral-300">
                  <Users className="h-5 w-5 text-primary" /> {trainer.subscriberCount || 0} Athletes
                </span>
                <span className="flex items-center gap-2 text-neutral-300">
                  <Video className="h-5 w-5 text-primary" /> {trainer.videoCount || 0} Workouts
                </span>
              </div>
            </div>
            
            {isClient && isAuthenticated && (
              <SubscriptionModal trainer={trainer} />
            )}
            {!isAuthenticated && (
              <Link href="/login">
                <Button size="lg" className="bg-primary text-primary-foreground font-bold uppercase tracking-wide px-8 h-14">
                  Login to Subscribe
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          {/* Bio Section */}
          <section className="space-y-4">
            <h2 className="text-2xl font-bold uppercase tracking-tight">About Coach</h2>
            <div className="prose prose-invert max-w-none">
              <p className="text-lg leading-relaxed text-neutral-300 whitespace-pre-wrap">
                {trainer.bio || 'No biography provided.'}
              </p>
            </div>
          </section>

          {/* Videos Preview */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold uppercase tracking-tight">Workout Library</h2>
            </div>
            
            {trainer.videos && trainer.videos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {trainer.videos.map((video, idx) => (
                  <motion.div key={video.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
                    <Card className="glass-card overflow-hidden border-white/5 group h-full">
                      <div className="aspect-video relative bg-neutral-900 overflow-hidden">
                        {video.thumbnailUrl ? (
                          <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url(${video.thumbnailUrl})` }} />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Video className="h-12 w-12 text-white/20" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors duration-500" />
                        
                        <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md px-2 py-1 rounded text-xs font-mono font-bold flex items-center gap-1 border border-white/10">
                          <Clock className="w-3 h-3 text-primary" /> {video.duration || '10:00'}
                        </div>
                      </div>
                      <CardContent className="p-5">
                        <div className="text-xs text-primary font-bold uppercase tracking-wider mb-2">{video.category || 'Workout'}</div>
                        <h3 className="font-bold text-lg leading-tight mb-2 line-clamp-1">{video.title}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">{video.description}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="glass-panel p-12 text-center rounded-2xl">
                <Video className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
                <p className="text-lg font-medium">No videos uploaded yet</p>
                <p className="text-muted-foreground mt-1">Check back later for new content.</p>
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="sticky top-24">
            <Card className="glass-panel border-primary/20">
              <CardContent className="p-6 space-y-6">
                <h3 className="text-xl font-bold uppercase tracking-wide border-b border-white/10 pb-4">Training Plans</h3>
                
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors">
                    <p className="text-sm font-bold text-primary uppercase tracking-wider mb-1">Monthly Access</p>
                    <p className="text-3xl font-black mb-2">₹{trainer.plan?.monthlyPrice || 199}<span className="text-sm text-muted-foreground font-normal">/mo</span></p>
                    <ul className="space-y-2 mt-4 text-sm text-neutral-300">
                      <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5" /> Full video library access</li>
                      <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5" /> New weekly content</li>
                      <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5" /> Cancel anytime</li>
                    </ul>
                  </div>
                  
                  <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-bl-lg">Save 25%</div>
                    <p className="text-sm font-bold text-primary uppercase tracking-wider mb-1">Quarterly Access</p>
                    <p className="text-3xl font-black mb-2">₹{trainer.plan?.quarterlyPrice || 299}<span className="text-sm text-muted-foreground font-normal">/qtr</span></p>
                    <ul className="space-y-2 mt-4 text-sm text-neutral-300">
                      <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5" /> All monthly benefits</li>
                      <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5" /> Priority support</li>
                    </ul>
                  </div>
                </div>

                {isClient && isAuthenticated && (
                  <SubscriptionModal trainer={trainer} fullWidth />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function SubscriptionModal({ trainer, fullWidth = false }: { trainer: any, fullWidth?: boolean }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'plan' | 'payment' | 'success'>('plan');
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'quarterly'>('monthly');
  const createSub = useCreateSubscription();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleSubscribe = () => {
    createSub.mutate(
      { data: { trainerId: trainer.id, plan: selectedPlan } },
      {
        onSuccess: () => {
          setStep('success');
          queryClient.invalidateQueries({ queryKey: getGetClientStatsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetTrainerQueryKey(trainer.id) });
        },
        onError: (err: any) => {
          toast({ title: "Subscription failed", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  const resetAndClose = () => {
    setOpen(false);
    setTimeout(() => setStep('plan'), 300);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size={fullWidth ? "default" : "lg"} className={`bg-primary text-primary-foreground font-bold uppercase tracking-wide ${fullWidth ? 'w-full h-12' : 'px-8 h-14'}`}>
          Join Team
        </Button>
      </DialogTrigger>
      <DialogContent className="glass-panel border-white/20 sm:max-w-md">
        {step === 'plan' && (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase tracking-tight">Select Plan</DialogTitle>
              <DialogDescription className="text-neutral-400">
                Choose a subscription plan for {trainer.name}'s content.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div 
                className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedPlan === 'monthly' ? 'border-primary bg-primary/10' : 'border-white/10 hover:border-white/30'}`}
                onClick={() => setSelectedPlan('monthly')}
              >
                <div className="flex justify-between items-center mb-1">
                  <p className="font-bold uppercase tracking-wide">Monthly</p>
                  <p className="text-xl font-bold">₹{trainer.plan?.monthlyPrice || 199}</p>
                </div>
                <p className="text-sm text-muted-foreground">Billed every month</p>
              </div>
              <div 
                className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedPlan === 'quarterly' ? 'border-primary bg-primary/10' : 'border-white/10 hover:border-white/30'}`}
                onClick={() => setSelectedPlan('quarterly')}
              >
                <div className="flex justify-between items-center mb-1">
                  <p className="font-bold uppercase tracking-wide">Quarterly</p>
                  <p className="text-xl font-bold">₹{trainer.plan?.quarterlyPrice || 299}</p>
                </div>
                <p className="text-sm text-muted-foreground">Billed every 3 months</p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button className="w-full bg-primary text-primary-foreground font-bold uppercase h-12" onClick={() => setStep('payment')}>
                Continue to Payment
              </Button>
            </div>
          </>
        )}

        {step === 'payment' && (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase tracking-tight">Complete Payment</DialogTitle>
              <DialogDescription className="text-neutral-400">
                Mock payment gateway integration.
              </DialogDescription>
            </DialogHeader>
            <div className="py-8 space-y-6 text-center">
              <div className="bg-black/40 border border-white/10 rounded-xl p-6">
                <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Total Amount</p>
                <p className="text-4xl font-black text-primary">₹{selectedPlan === 'monthly' ? (trainer.plan?.monthlyPrice || 199) : (trainer.plan?.quarterlyPrice || 299)}</p>
              </div>
              <Button 
                className="w-full h-14 text-lg bg-[#3395ff] hover:bg-[#2b80db] text-white font-bold tracking-wide relative overflow-hidden" 
                onClick={handleSubscribe}
                disabled={createSub.isPending}
              >
                {createSub.isPending ? <Loader2 className="animate-spin" /> : "Pay with Razorpay (Demo)"}
              </Button>
            </div>
          </>
        )}

        {step === 'success' && (
          <div className="py-8 text-center space-y-6">
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight text-white mb-2">Payment Successful!</h2>
              <p className="text-muted-foreground">You are now subscribed to {trainer.name}.</p>
            </div>
            <Button className="w-full bg-primary text-primary-foreground font-bold uppercase h-12" onClick={resetAndClose}>
              Start Training
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
