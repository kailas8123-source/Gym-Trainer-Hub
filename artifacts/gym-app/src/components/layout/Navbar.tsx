import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/hooks/use-notifications';
import { Button } from '@/components/ui/button';
import {
  Dumbbell, User as UserIcon, LogOut, Video,
  TrendingUp, Users, Bell, Home, Check, CheckCheck,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from 'framer-motion';
import type { Notification } from '@workspace/api-client-react';

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function NotificationItem({
  n,
  onMarkRead,
}: {
  n: Notification;
  onMarkRead: (id: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      className={`flex gap-3 px-3 py-2.5 rounded-lg transition-colors cursor-pointer group ${
        n.read ? 'opacity-60' : 'bg-white/5 hover:bg-white/10'
      }`}
      onClick={() => !n.read && onMarkRead(n.id)}
      data-testid={`notification-item-${n.id}`}
    >
      {n.avatarUrl ? (
        <img
          src={n.avatarUrl}
          alt=""
          className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-0.5 ring-1 ring-white/10"
        />
      ) : (
        <div className="w-8 h-8 rounded-full flex-shrink-0 bg-primary/20 flex items-center justify-center mt-0.5">
          <Bell size={14} className="text-primary" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-foreground leading-tight truncate">{n.title}</p>
        <p className="text-xs text-muted-foreground leading-tight mt-0.5 line-clamp-2">{n.message}</p>
        <p className="text-xs text-primary/70 mt-1">{timeAgo(n.createdAt)}</p>
      </div>
      {!n.read && (
        <div className="flex-shrink-0 mt-1.5">
          <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_6px] shadow-primary" />
        </div>
      )}
    </motion.div>
  );
}

export function Navbar() {
  const { user, isAuthenticated, isTrainer, isClient, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { notifications, unreadCount, liveNotification, handleMarkRead, handleMarkAllRead } =
    useNotifications(isAuthenticated);

  // Flash effect on new notification
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    if (liveNotification) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 1200);
      return () => clearTimeout(t);
    }
  }, [liveNotification]);

  const handleLogout = () => {
    logout();
    setLocation('/login');
  };

  const recentNotifs = [...notifications].slice(0, 8);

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
          <div className="flex items-center gap-4">
            {/* Nav links */}
            <div className="hidden md:flex items-center gap-4 text-sm font-medium text-muted-foreground">
              {isTrainer && (
                <>
                  <Link href="/dashboard" className="hover:text-primary transition-colors flex items-center gap-1.5">
                    <TrendingUp size={15} /> Dashboard
                  </Link>
                  <Link href="/videos" className="hover:text-primary transition-colors flex items-center gap-1.5">
                    <Video size={15} /> My Videos
                  </Link>
                  <Link href="/videos/upload" className="hover:text-primary transition-colors flex items-center gap-1.5">
                    <TrendingUp size={15} /> Upload
                  </Link>
                </>
              )}
              {isClient && (
                <>
                  <Link href="/dashboard" className="hover:text-primary transition-colors flex items-center gap-1.5">
                    <Home size={15} /> Dashboard
                  </Link>
                  <Link href="/trainers" className="hover:text-primary transition-colors flex items-center gap-1.5">
                    <Users size={15} /> Browse Trainers
                  </Link>
                  <Link href="/videos" className="hover:text-primary transition-colors flex items-center gap-1.5">
                    <Video size={15} /> My Feed
                  </Link>
                </>
              )}
            </div>

            {/* Notification Bell */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`relative h-9 w-9 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition-all ${
                    flash ? 'ring-2 ring-primary shadow-[0_0_12px] shadow-primary' : ''
                  }`}
                  data-testid="button-notifications"
                >
                  <Bell size={16} />
                  <AnimatePresence>
                    {unreadCount > 0 && (
                      <motion.span
                        key="badge"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center px-1 shadow-[0_0_8px] shadow-primary"
                        data-testid="badge-unread-count"
                      >
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-80 glass-panel border border-white/10 p-0 overflow-hidden"
                sideOffset={8}
              >
                {/* Header */}
                <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/10">
                  <span className="text-sm font-semibold">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
                      data-testid="button-mark-all-read"
                    >
                      <CheckCheck size={12} />
                      Mark all read
                    </button>
                  )}
                </div>

                {/* List */}
                <div className="max-h-80 overflow-y-auto py-1.5 px-1.5 space-y-0.5">
                  {recentNotifs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                      <Bell size={24} className="mb-2 opacity-30" />
                      <p className="text-xs">No notifications yet</p>
                    </div>
                  ) : (
                    recentNotifs.map((n) => (
                      <NotificationItem key={n.id} n={n} onMarkRead={handleMarkRead} />
                    ))
                  )}
                </div>

                {/* Footer */}
                {notifications.length > 8 && (
                  <div className="border-t border-white/10 px-3 py-2 text-center">
                    <p className="text-xs text-muted-foreground">{notifications.length - 8} older notifications</p>
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-9 w-9 p-0 rounded-full border border-white/10 bg-white/5 hover:bg-white/10"
                  data-testid="button-profile-menu"
                >
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <UserIcon size={16} />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 glass-panel border-white/10">
                <div className="px-2 py-2.5">
                  <p className="text-sm font-medium leading-none">{user?.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{user?.email}</p>
                  <p className="text-xs text-primary mt-1 uppercase font-bold tracking-wider">{user?.role}</p>
                </div>
                <div className="h-px bg-white/10 my-1" />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-destructive focus:bg-destructive/10 cursor-pointer"
                  data-testid="button-logout"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              className="text-white hover:bg-white/10 hover:text-white"
              onClick={() => setLocation('/login')}
              data-testid="button-login"
            >
              Log in
            </Button>
            <Button
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold uppercase tracking-wider"
              onClick={() => setLocation('/register')}
              data-testid="button-join"
            >
              Join Now
            </Button>
          </div>
        )}
      </div>
    </nav>
  );
}
