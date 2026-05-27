import React from 'react';
import { Link } from 'wouter';
import { useListTrainers } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Video, ArrowRight, Search, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';

export default function Trainers() {
  const { data: trainers, isLoading } = useListTrainers();
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredTrainers = trainers?.filter(trainer => 
    trainer.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (trainer.specialization && trainer.specialization.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="container mx-auto p-4 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tight">Elite Coaches</h1>
          <p className="text-muted-foreground mt-1">Find the perfect trainer for your fitness goals</p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name or specialization..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 bg-black/50 border-white/10 focus-visible:ring-primary h-12"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-80 rounded-xl glass-panel animate-pulse bg-white/5" />
          ))}
        </div>
      ) : filteredTrainers?.length === 0 ? (
        <div className="text-center py-24 glass-panel rounded-2xl">
          <Users className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
          <h3 className="text-xl font-bold uppercase tracking-wide">No trainers found</h3>
          <p className="text-muted-foreground mt-2">Try adjusting your search terms</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrainers?.map((trainer, index) => (
            <motion.div
              key={trainer.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-card h-full flex flex-col overflow-hidden border-white/5 group">
                <div className="h-48 relative overflow-hidden bg-neutral-900">
                  {trainer.avatarUrl ? (
                    <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url(${trainer.avatarUrl})` }} />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-white/20 uppercase tracking-widest bg-gradient-to-br from-neutral-800 to-neutral-900">
                      {trainer.name.charAt(0)}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 inline-block px-3 py-1 bg-black/50 backdrop-blur-md border border-white/10 rounded-full text-xs font-semibold tracking-wider text-primary">
                    {trainer.specialization || 'General Fitness'}
                  </div>
                </div>
                
                <CardHeader className="pb-2">
                  <CardTitle className="text-2xl font-bold uppercase tracking-wide">{trainer.name}</CardTitle>
                </CardHeader>
                
                <CardContent className="flex-1 space-y-4">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {trainer.bio || 'Professional fitness coach offering premium workout plans.'}
                  </p>
                  
                  <div className="flex items-center gap-4 text-sm font-medium">
                    <span className="flex items-center gap-1.5 text-neutral-300">
                      <Users className="h-4 w-4 text-primary" /> {trainer.subscriberCount || 0}
                    </span>
                    <span className="flex items-center gap-1.5 text-neutral-300">
                      <Video className="h-4 w-4 text-primary" /> {trainer.videoCount || 0}
                    </span>
                  </div>
                </CardContent>
                
                <CardFooter className="pt-4 border-t border-white/10 bg-white/5">
                  <div className="flex items-center justify-between w-full">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Starting at</p>
                      <p className="text-lg font-bold">₹{trainer.plan?.monthlyPrice || 199}<span className="text-sm text-muted-foreground font-normal">/mo</span></p>
                    </div>
                    <Link href={`/trainers/${trainer.id}`}>
                      <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 uppercase font-bold tracking-wider">
                        View Profile
                      </Button>
                    </Link>
                  </div>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
