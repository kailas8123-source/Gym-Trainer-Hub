import React from 'react';
import { Link } from 'wouter';
import { useListTrainers } from '@workspace/api-client-react';
import { Users, Video, Search, Loader2, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

const CATEGORIES = ['All', 'Strength', 'Cardio', 'Yoga', 'HIIT', 'CrossFit', 'Pilates', 'Boxing'];

export default function Trainers() {
  const { data: trainers, isLoading } = useListTrainers();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState('All');

  const filteredTrainers = trainers?.filter(trainer => {
    const matchSearch = trainer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (trainer.specialization && trainer.specialization.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchCat = activeCategory === 'All' ||
      (trainer.specialization && trainer.specialization.toLowerCase().includes(activeCategory.toLowerCase()));
    return matchSearch && matchCat;
  });

  return (
    <div className="flex flex-col w-full pb-2">
      {/* Header */}
      <div className="px-4 pt-5 pb-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Browse</p>
        <h1 className="text-2xl font-black uppercase tracking-tight mt-0.5">Elite Coaches</h1>
      </div>

      {/* Search bar */}
      <div className="px-4 mb-4">
        <div
          className="flex items-center gap-3 px-4 rounded-2xl h-12"
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <Search size={16} className="text-muted-foreground flex-shrink-0" />
          <input
            type="text"
            placeholder="Search coaches..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Category pills — horizontal scroll */}
      <div
        className="flex gap-2 overflow-x-auto pb-1 px-4 mb-4"
        style={{ scrollbarWidth: 'none' }}
      >
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className="flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide transition-all"
            style={
              activeCategory === cat
                ? { background: 'hsl(73 100% 50%)', color: 'hsl(240 10% 4%)' }
                : { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.1)' }
            }
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Trainer list */}
      <div className="px-4 space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-3xl animate-pulse"
              style={{ background: 'rgba(255,255,255,0.04)' }}
            />
          ))
        ) : filteredTrainers?.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 rounded-3xl"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <Users size={32} className="mb-3 opacity-30" />
            <p className="text-sm font-bold uppercase tracking-wide">No coaches found</p>
            <p className="text-xs text-muted-foreground mt-1">Try a different search or category</p>
          </div>
        ) : (
          filteredTrainers?.map((trainer, i) => (
            <motion.div
              key={trainer.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <Link href={`/trainers/${trainer.id}`}>
                <div
                  className="flex items-center gap-4 p-3 rounded-3xl active:scale-[0.98] transition-transform"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
                >
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div
                      className="w-16 h-16 rounded-2xl overflow-hidden"
                      style={{ background: 'rgba(255,255,255,0.08)' }}
                    >
                      {trainer.avatarUrl ? (
                        <img src={trainer.avatarUrl} alt={trainer.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-2xl font-black text-white/20 uppercase">{trainer.name[0]}</span>
                        </div>
                      )}
                    </div>
                    {/* Online dot */}
                    <div
                      className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center"
                      style={{ background: 'hsl(73 100% 50%)', borderColor: 'hsl(240 10% 6%)' }}
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-bold leading-tight truncate">{trainer.name}</p>
                    </div>
                    <div
                      className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide mb-1.5"
                      style={{ background: 'rgba(173,255,47,0.1)', color: 'hsl(73 100% 50%)' }}
                    >
                      {trainer.specialization || 'Fitness'}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Users size={10} /> {trainer.subscriberCount || 0}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Video size={10} /> {trainer.videoCount || 0}
                      </span>
                      <span className="text-[11px] font-bold" style={{ color: 'hsl(73 100% 50%)' }}>
                        ₹{trainer.plan?.monthlyPrice || 199}/mo
                      </span>
                    </div>
                  </div>

                  <ChevronRight size={16} className="text-muted-foreground flex-shrink-0" />
                </div>
              </Link>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
