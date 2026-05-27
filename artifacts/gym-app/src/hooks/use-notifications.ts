import { useState, useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useListNotifications,
  useGetUnreadCount,
  useMarkNotificationRead,
  useMarkAllRead,
  getListNotificationsQueryKey,
  getGetUnreadCountQueryKey,
  type Notification,
} from '@workspace/api-client-react';

export function useNotifications(isAuthenticated: boolean) {
  const queryClient = useQueryClient();
  const esRef = useRef<EventSource | null>(null);
  const [liveNotification, setLiveNotification] = useState<Notification | null>(null);

  const { data: notifications = [], isLoading } = useListNotifications({
    query: { enabled: isAuthenticated, queryKey: getListNotificationsQueryKey() },
  });

  const { data: unreadData } = useGetUnreadCount({
    query: { enabled: isAuthenticated, queryKey: getGetUnreadCountQueryKey() },
  });

  const unreadCount = unreadData?.count ?? 0;

  const markRead = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllRead();

  const handleMarkRead = useCallback(
    (id: string) => {
      markRead.mutate(
        { notificationId: id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetUnreadCountQueryKey() });
          },
        }
      );
    },
    [markRead, queryClient]
  );

  const handleMarkAllRead = useCallback(() => {
    markAllReadMutation.mutate(
      undefined as unknown as void,
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetUnreadCountQueryKey() });
        },
      }
    );
  }, [markAllReadMutation, queryClient]);

  // SSE connection for real-time notifications
  useEffect(() => {
    if (!isAuthenticated) return;

    const token = localStorage.getItem('fitcoach_token');
    if (!token) return;

    const url = `/api/notifications/stream?token=${encodeURIComponent(token)}`;
    const es = new EventSource(url);
    esRef.current = es;

    es.onmessage = (event) => {
      try {
        const notification: Notification = JSON.parse(event.data);
        setLiveNotification(notification);
        // Refresh the notifications list and unread count
        queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetUnreadCountQueryKey() });
      } catch {
        // Ignore parse errors (e.g. heartbeat comments)
      }
    };

    es.onerror = () => {
      // SSE will auto-reconnect; just log silently
    };

    return () => {
      es.close();
      esRef.current = null;
    };
  }, [isAuthenticated, queryClient]);

  return {
    notifications,
    unreadCount,
    isLoading,
    liveNotification,
    handleMarkRead,
    handleMarkAllRead,
  };
}
