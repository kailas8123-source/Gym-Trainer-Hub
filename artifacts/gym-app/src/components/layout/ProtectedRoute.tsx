import React, { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';

export function ProtectedRoute({ children, requireRole }: { children: React.ReactNode, requireRole?: 'trainer' | 'client' }) {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/login');
    } else if (requireRole && user?.role !== requireRole) {
      setLocation('/dashboard');
    }
  }, [isAuthenticated, user, requireRole, setLocation]);

  if (!isAuthenticated || (requireRole && user?.role !== requireRole)) {
    return null;
  }

  return <>{children}</>;
}
