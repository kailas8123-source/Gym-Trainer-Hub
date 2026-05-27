import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { useRegister, RegisterInputRole } from '@workspace/api-client-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Dumbbell, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Register() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegister();
  
  const [role, setRole] = useState<RegisterInputRole>('client');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [bio, setBio] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(
      { 
        data: { 
          name, 
          email, 
          password, 
          role,
          ...(role === 'trainer' ? { specialization, bio } : {})
        } 
      },
      {
        onSuccess: (data) => {
          login(data);
          toast({
            title: "Account Created",
            description: `Welcome to FitCoach, ${data.user.name}!`,
          });
          setLocation('/dashboard');
        },
        onError: (err: any) => {
          toast({
            title: "Registration Failed",
            description: err.message || "An error occurred.",
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] py-12 px-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg glass-panel p-8 rounded-2xl relative z-10"
      >
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-lg shadow-primary/20">
            <Dumbbell size={24} />
          </div>
        </div>
        
        <div className="text-center mb-8 space-y-2">
          <h1 className="text-3xl font-bold uppercase tracking-tight">Join FitCoach</h1>
          <p className="text-muted-foreground text-sm">Create an account to start your journey</p>
        </div>

        <div className="flex p-1 bg-black/50 rounded-lg mb-8 border border-white/5">
          <button 
            type="button"
            onClick={() => setRole('client')}
            className={`flex-1 py-2.5 text-sm font-bold uppercase tracking-wider rounded-md transition-all ${role === 'client' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-white'}`}
          >
            Athlete
          </button>
          <button 
            type="button"
            onClick={() => setRole('trainer')}
            className={`flex-1 py-2.5 text-sm font-bold uppercase tracking-wider rounded-md transition-all ${role === 'trainer' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-white'}`}
          >
            Coach
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name" className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Full Name</Label>
            <Input 
              id="name" 
              value={name}
              onChange={e => setName(e.target.value)}
              className="bg-black/50 border-white/10 h-12 focus-visible:ring-primary focus-visible:border-primary"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email" className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Email</Label>
            <Input 
              id="email" 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="bg-black/50 border-white/10 h-12 focus-visible:ring-primary focus-visible:border-primary"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password" className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Password</Label>
            <Input 
              id="password" 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="bg-black/50 border-white/10 h-12 focus-visible:ring-primary focus-visible:border-primary"
              required
            />
          </div>

          {role === 'trainer' && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-5 overflow-hidden">
              <div className="space-y-2 pt-2">
                <Label htmlFor="specialization" className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Specialization</Label>
                <Input 
                  id="specialization" 
                  placeholder="e.g. Strength Training, HIIT, Yoga"
                  value={specialization}
                  onChange={e => setSpecialization(e.target.value)}
                  className="bg-black/50 border-white/10 h-12 focus-visible:ring-primary"
                  required={role === 'trainer'}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio" className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Bio</Label>
                <Textarea 
                  id="bio" 
                  placeholder="Tell clients about your experience..."
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  className="bg-black/50 border-white/10 min-h-[100px] resize-none focus-visible:ring-primary"
                />
              </div>
            </motion.div>
          )}

          <Button 
            type="submit" 
            className="w-full h-12 mt-4 bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-wide"
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending ? <Loader2 className="animate-spin h-5 w-5" /> : "Create Account"}
          </Button>
        </form>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          Already have an account? <Link href="/login" className="text-primary hover:underline font-semibold">Log in</Link>
        </div>
      </motion.div>
    </div>
  );
}
