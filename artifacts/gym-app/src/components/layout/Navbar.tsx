import React from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Dumbbell, User as UserIcon, LogOut, Menu, Video, Home, TrendingUp, Users } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, isAuthenticated, isTrainer, isClient, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation('/login');
  };

  return (
    <nav className="sticky top-0 z-50 w-full glass-panel border-b-0 border-white/10">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold">
            <Dumbbell size={20} className="group-hover:scale-110 transition-transform" />
          </div>
          <span className="font-bold text-xl tracking-tight uppercase">FitCoach</span>
        </Link>

        {isAuthenticated ? (
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-4 text-sm font-medium text-muted-foreground">
              {isTrainer && (
                <>
                  <Link href="/dashboard" className="hover:text-primary transition-colors flex items-center gap-2">
                    <TrendingUp size={16} /> Dashboard
                  </Link>
                  <Link href="/videos" className="hover:text-primary transition-colors flex items-center gap-2">
                    <Video size={16} /> My Videos
                  </Link>
                  <Link href="/videos/upload" className="hover:text-primary transition-colors flex items-center gap-2">
                    <TrendingUp size={16} /> Upload
                  </Link>
                </>
              )}
              {isClient && (
                <>
                  <Link href="/dashboard" className="hover:text-primary transition-colors flex items-center gap-2">
                    <Home size={16} /> Dashboard
                  </Link>
                  <Link href="/trainers" className="hover:text-primary transition-colors flex items-center gap-2">
                    <Users size={16} /> Browse Trainers
                  </Link>
                  <Link href="/videos" className="hover:text-primary transition-colors flex items-center gap-2">
                    <Video size={16} /> My Feed
                  </Link>
                </>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0 rounded-full border border-white/10 bg-white/5 hover:bg-white/10">
                  <UserIcon size={16} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 glass-panel border-white/10">
                <div className="px-2 py-2.5">
                  <p className="text-sm font-medium leading-none">{user?.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{user?.email}</p>
                  <p className="text-xs text-primary mt-1 uppercase font-bold tracking-wider">{user?.role}</p>
                </div>
                <div className="h-px bg-white/10 my-1" />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:bg-destructive/10 cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Button variant="ghost" className="text-white hover:bg-white/10 hover:text-white" onClick={() => setLocation('/login')}>
              Log in
            </Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold uppercase tracking-wider" onClick={() => setLocation('/register')}>
              Join Now
            </Button>
          </div>
        )}
      </div>
    </nav>
  );
}
