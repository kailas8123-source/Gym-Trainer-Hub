import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { useLogin } from '@workspace/api-client-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Dumbbell, ArrowRight, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLogin();
  
  const [email, setEmail] = useState('client@example.com');
  const [password, setPassword] = useState('password123');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(
      { data: { email, password } },
      {
        onSuccess: (data) => {
          login(data);
          toast({
            title: "Access Granted",
            description: `Welcome back, ${data.user.name}.`,
          });
          setLocation('/dashboard');
        },
        onError: (err: any) => {
          toast({
            title: "Access Denied",
            description: err.message || "Invalid credentials.",
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-4 relative overflow-hidden">
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass-panel p-8 rounded-2xl relative z-10"
      >
        <div className="flex justify-center mb-8">
          <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-lg shadow-primary/20">
            <Dumbbell size={24} />
          </div>
        </div>
        
        <div className="text-center mb-8 space-y-2">
          <h1 className="text-3xl font-bold uppercase tracking-tight">Login</h1>
          <p className="text-muted-foreground text-sm">Enter your credentials to access your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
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
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Password</Label>
              </div>
              <Input 
                id="password" 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="bg-black/50 border-white/10 h-12 focus-visible:ring-primary focus-visible:border-primary"
                required
              />
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-wide"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? <Loader2 className="animate-spin h-5 w-5" /> : "Sign In"}
          </Button>
        </form>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          Don't have an account? <Link href="/register" className="text-primary hover:underline font-semibold">Join FitCoach</Link>
        </div>
        
        <div className="mt-8 pt-6 border-t border-white/10">
          <p className="text-xs text-center text-muted-foreground uppercase font-bold tracking-wider mb-4">Demo Accounts</p>
          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" size="sm" className="glass-card text-xs border-white/10" onClick={() => { setEmail('trainer@example.com'); setPassword('password123'); }}>
              Trainer
            </Button>
            <Button variant="outline" size="sm" className="glass-card text-xs border-white/10" onClick={() => { setEmail('client@example.com'); setPassword('password123'); }}>
              Client
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
