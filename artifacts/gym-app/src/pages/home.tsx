import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useListTrainers } from '@workspace/api-client-react';
import { Dumbbell, ArrowRight, Activity, Users, Video } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const { data: trainers, isLoading } = useListTrainers();

  return (
    <div className="flex flex-col w-full relative">
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex flex-col justify-center overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=3270&auto=format&fit=crop')] bg-cover bg-center bg-no-repeat opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
        
        <div className="container mx-auto px-4 relative z-10 pt-20">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel text-sm text-primary font-medium mb-4">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              TRAIN WITH ELITE COACHES
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter uppercase leading-[1.1]">
              Push Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
                Limits
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed">
              Subscribe to premium workout plans from top trainers. Stream high-quality videos and track your progress all in one place.
            </p>
            
            <div className="flex flex-wrap gap-4 pt-4">
              <Link href="/register">
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 h-14 px-8 text-lg font-bold tracking-wide uppercase">
                  Start Training <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/trainers">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-bold tracking-wide uppercase glass-panel border-white/20 hover:bg-white/10 text-white">
                  Find a Coach
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Trainers */}
      <section className="py-24 container mx-auto px-4 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/2 h-1/2 bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="space-y-2">
            <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-tight">Elite <span className="text-primary">Coaches</span></h2>
            <p className="text-muted-foreground text-lg max-w-2xl">Learn from the best. Our trainers offer structured plans to help you achieve your goals.</p>
          </div>
          <Link href="/trainers" className="text-primary font-medium hover:underline inline-flex items-center gap-2">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-80 rounded-xl glass-panel animate-pulse bg-white/5" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {trainers?.slice(0, 3).map((trainer, i) => (
              <motion.div 
                key={trainer.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative h-96 rounded-2xl overflow-hidden glass-card flex flex-col justify-end p-6"
              >
                {trainer.avatarUrl && (
                  <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url(${trainer.avatarUrl})` }} />
                )}
                {!trainer.avatarUrl && (
                  <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 to-neutral-900" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/60 to-transparent" />
                
                <div className="relative z-10 space-y-3">
                  <div className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md border border-white/10 rounded-full text-xs font-semibold tracking-wider text-primary">
                    {trainer.specialization || 'General Fitness'}
                  </div>
                  <h3 className="text-2xl font-bold text-white uppercase">{trainer.name}</h3>
                  <div className="flex items-center gap-4 text-sm text-neutral-300">
                    <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {trainer.subscriberCount || 0}</span>
                    <span className="flex items-center gap-1"><Video className="h-4 w-4" /> {trainer.videoCount || 0} videos</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
      
      {/* Features */}
      <section className="py-24 border-t border-white/10 bg-black/40">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl glass-panel bg-primary/10 flex items-center justify-center text-primary mb-6 border-primary/20">
                <Video size={32} />
              </div>
              <h3 className="text-xl font-bold uppercase tracking-wide">HD Workouts</h3>
              <p className="text-muted-foreground">Stream high-quality follow-along workout videos from your favorite trainers, anywhere, anytime.</p>
            </div>
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl glass-panel bg-primary/10 flex items-center justify-center text-primary mb-6 border-primary/20">
                <Activity size={32} />
              </div>
              <h3 className="text-xl font-bold uppercase tracking-wide">Structured Plans</h3>
              <p className="text-muted-foreground">Subscribe to monthly or quarterly plans tailored to your specific fitness goals and experience level.</p>
            </div>
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl glass-panel bg-primary/10 flex items-center justify-center text-primary mb-6 border-primary/20">
                <Dumbbell size={32} />
              </div>
              <h3 className="text-xl font-bold uppercase tracking-wide">Pro Coaches</h3>
              <p className="text-muted-foreground">Trainers can monetize their content, manage subscribers, and build their independent fitness business.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
