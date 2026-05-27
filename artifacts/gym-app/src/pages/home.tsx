import React from 'react';
import { Link, useLocation } from 'wouter';
import { useListTrainers } from '@workspace/api-client-react';
import { useAuth } from '@/contexts/AuthContext';
import { Dumbbell, Users, Video, Zap, ChevronRight, Play, Star } from 'lucide-react';
import { motion } from 'framer-motion';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const { data: trainers, isLoading } = useListTrainers();
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();

  return (
    <div className="flex flex-col w-full pb-2">

      {/* Hero banner */}
      <div
        className="relative overflow-hidden px-4 pt-6 pb-8"
        style={{
          background: 'linear-gradient(135deg, rgba(173,255,47,0.12) 0%, rgba(10,10,18,0) 60%)',
        }}
      >
        {/* glow blob */}
        <div
          className="absolute top-0 right-0 w-48 h-48 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(173,255,47,0.18) 0%, transparent 70%)',
            transform: 'translate(30%, -30%)',
          }}
        />

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <p className="text-sm text-muted-foreground font-medium mb-1">
            {getGreeting()}{isAuthenticated && user ? `, ${user.name.split(' ')[0]}` : ''} 👋
          </p>
          <h1 className="text-3xl font-black uppercase tracking-tight leading-tight">
            Push Your<br />
            <span style={{ color: 'hsl(73 100% 50%)' }}>Limits</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-2 max-w-xs leading-relaxed">
            Train with elite coaches. Stream workouts. Track progress.
          </p>

          <div className="flex gap-3 mt-5">
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => setLocation('/dashboard')}
                  className="flex-1 py-3 rounded-2xl font-bold text-sm uppercase tracking-wide text-primary-foreground"
                  style={{ background: 'hsl(73 100% 50%)' }}
                >
                  My Dashboard
                </button>
                <button
                  onClick={() => setLocation('/trainers')}
                  className="flex-1 py-3 rounded-2xl font-bold text-sm uppercase tracking-wide border"
                  style={{ borderColor: 'rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.06)' }}
                >
                  Browse Coaches
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setLocation('/register')}
                  className="flex-1 py-3 rounded-2xl font-bold text-sm uppercase tracking-wide text-primary-foreground"
                  style={{ background: 'hsl(73 100% 50%)' }}
                >
                  Start Free
                </button>
                <button
                  onClick={() => setLocation('/login')}
                  className="flex-1 py-3 rounded-2xl font-bold text-sm uppercase tracking-wide border"
                  style={{ borderColor: 'rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.06)' }}
                >
                  Log In
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick stats strip */}
      <div className="grid grid-cols-3 gap-3 px-4 mb-6">
        {[
          { icon: Users, label: 'Coaches', value: '50+' },
          { icon: Video, label: 'Workouts', value: '500+' },
          { icon: Zap, label: 'Members', value: '10K+' },
        ].map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="flex flex-col items-center justify-center py-3 rounded-2xl gap-1"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <Icon size={18} style={{ color: 'hsl(73 100% 50%)' }} />
            <span className="text-base font-black">{value}</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">{label}</span>
          </div>
        ))}
      </div>

      {/* Top Coaches — horizontal scroll */}
      <div className="mb-6">
        <div className="flex items-center justify-between px-4 mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider">Top Coaches</h2>
          <Link href="/trainers" className="flex items-center gap-0.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'hsl(73 100% 50%)' }}>
            See all <ChevronRight size={14} />
          </Link>
        </div>

        <div
          className="flex gap-3 overflow-x-auto pb-2 px-4"
          style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
        >
          {isLoading
            ? [1, 2, 3].map(i => (
                <div
                  key={i}
                  className="flex-shrink-0 w-40 h-52 rounded-3xl animate-pulse"
                  style={{ background: 'rgba(255,255,255,0.05)' }}
                />
              ))
            : trainers?.map((trainer, i) => (
                <motion.div
                  key={trainer.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex-shrink-0 w-40"
                >
                  <Link href={`/trainers/${trainer.id}`}>
                    <div
                      className="relative h-52 rounded-3xl overflow-hidden"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                    >
                      {trainer.avatarUrl ? (
                        <div
                          className="absolute inset-0 bg-cover bg-center"
                          style={{ backgroundImage: `url(${trainer.avatarUrl})` }}
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-5xl font-black text-white/10 uppercase">{trainer.name[0]}</span>
                        </div>
                      )}
                      <div
                        className="absolute inset-0"
                        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 50%, transparent 100%)' }}
                      />
                      {/* Play chip */}
                      <div
                        className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)' }}
                      >
                        <Play size={12} fill="white" className="ml-0.5" />
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <div
                          className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider mb-1"
                          style={{ background: 'rgba(173,255,47,0.2)', color: 'hsl(73 100% 50%)', border: '1px solid rgba(173,255,47,0.3)' }}
                        >
                          {trainer.specialization || 'Fitness'}
                        </div>
                        <p className="text-xs font-bold text-white leading-tight line-clamp-1">{trainer.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="flex items-center gap-0.5 text-[10px] text-white/60">
                            <Users size={9} /> {trainer.subscriberCount || 0}
                          </span>
                          <span className="flex items-center gap-0.5 text-[10px] text-white/60">
                            <Video size={9} /> {trainer.videoCount || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
        </div>
      </div>

      {/* Why FitCoach — compact list */}
      <div className="px-4 mb-4">
        <h2 className="text-sm font-bold uppercase tracking-wider mb-3">Why FitCoach</h2>
        <div
          className="rounded-3xl overflow-hidden divide-y"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
        >
          {[
            { icon: Video, title: 'HD Workouts', desc: 'Stream high-quality follow-along videos from top trainers' },
            { icon: Star, title: 'Structured Plans', desc: 'Monthly or quarterly plans tailored to your goals' },
            { icon: Dumbbell, title: 'Pro Coaches', desc: 'Learn from certified trainers and build your best body' },
          ].map(({ icon: Icon, title, desc }, i) => (
            <div key={title} className="flex items-center gap-4 px-4 py-4">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(173,255,47,0.1)', border: '1px solid rgba(173,255,47,0.2)' }}
              >
                <Icon size={18} style={{ color: 'hsl(73 100% 50%)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold leading-tight">{title}</p>
                <p className="text-xs text-muted-foreground leading-tight mt-0.5 line-clamp-2">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA for guests */}
      {!isAuthenticated && (
        <div className="px-4 mt-2">
          <div
            className="rounded-3xl p-5 text-center relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(173,255,47,0.15) 0%, rgba(173,255,47,0.04) 100%)',
              border: '1px solid rgba(173,255,47,0.25)',
            }}
          >
            <p className="font-black text-lg uppercase tracking-tight">Ready to train?</p>
            <p className="text-xs text-muted-foreground mt-1 mb-4">Join thousands of members achieving their fitness goals</p>
            <button
              onClick={() => setLocation('/register')}
              className="w-full py-3 rounded-2xl font-bold text-sm uppercase tracking-wide text-primary-foreground"
              style={{ background: 'hsl(73 100% 50%)' }}
            >
              Get Started Free
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
