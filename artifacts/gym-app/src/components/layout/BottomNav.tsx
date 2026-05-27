import React from 'react';
import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { Home, LayoutDashboard, Users, Video, PlusSquare, UserCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

type Tab = {
  label: string;
  href: string;
  icon: React.ElementType;
};

const TRAINER_TABS: Tab[] = [
  { label: 'Home',      href: '/',              icon: Home },
  { label: 'Dashboard', href: '/dashboard',     icon: LayoutDashboard },
  { label: 'Videos',    href: '/videos',        icon: Video },
  { label: 'Upload',    href: '/videos/upload', icon: PlusSquare },
  { label: 'Profile',   href: '/profile',       icon: UserCircle },
];

const CLIENT_TABS: Tab[] = [
  { label: 'Home',     href: '/',          icon: Home },
  { label: 'Dashboard',href: '/dashboard', icon: LayoutDashboard },
  { label: 'Trainers', href: '/trainers',  icon: Users },
  { label: 'Feed',     href: '/videos',    icon: Video },
  { label: 'Profile',  href: '/profile',   icon: UserCircle },
];

const GUEST_TABS: Tab[] = [
  { label: 'Home',     href: '/',          icon: Home },
  { label: 'Trainers', href: '/trainers',  icon: Users },
];

export function BottomNav() {
  const { isAuthenticated, isTrainer, isClient } = useAuth();
  const [location] = useLocation();

  const tabs = isTrainer ? TRAINER_TABS : isClient ? CLIENT_TABS : GUEST_TABS;

  const isActive = (href: string) => {
    if (href === '/') return location === '/';
    return location.startsWith(href);
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{
        background: 'rgba(10, 10, 18, 0.75)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 -4px 32px rgba(0,0,0,0.4)',
      }}
    >
      <div className="flex items-stretch justify-around h-16 max-w-lg mx-auto px-2">
        {tabs.map((tab) => {
          const active = isActive(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex flex-col items-center justify-center flex-1 gap-1 relative py-2 select-none"
              aria-label={tab.label}
            >
              {active && (
                <motion.div
                  layoutId="bottomnav-indicator"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full"
                  style={{ background: 'hsl(73 100% 50%)' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <motion.div
                animate={active ? { y: -2 } : { y: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              >
                <Icon
                  size={22}
                  strokeWidth={active ? 2.2 : 1.6}
                  style={{
                    color: active ? 'hsl(73 100% 50%)' : 'rgba(255,255,255,0.45)',
                    filter: active ? 'drop-shadow(0 0 8px hsl(73 100% 50% / 0.8))' : 'none',
                    transition: 'color 0.2s, filter 0.2s',
                  }}
                />
              </motion.div>
              <span
                className="text-[10px] font-medium leading-none tracking-wide"
                style={{
                  color: active ? 'hsl(73 100% 50%)' : 'rgba(255,255,255,0.4)',
                  transition: 'color 0.2s',
                }}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>

      {/* iOS-style safe area padding */}
      <div className="h-safe-bottom" style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
    </nav>
  );
}
