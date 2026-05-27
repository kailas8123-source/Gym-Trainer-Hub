export type NotificationType = "new_subscriber" | "new_video";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  avatarUrl: string | null;
  linkId: string | null;
  createdAt: string;
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const notifications: Notification[] = [];

// SSE clients: map of userId → set of response writers
type SseWriter = (data: string) => void;
const sseClients = new Map<string, Set<SseWriter>>();

export function registerSseClient(userId: string, writer: SseWriter): () => void {
  if (!sseClients.has(userId)) {
    sseClients.set(userId, new Set());
  }
  sseClients.get(userId)!.add(writer);

  return () => {
    sseClients.get(userId)?.delete(writer);
  };
}

function pushToUser(userId: string, notification: Notification) {
  const writers = sseClients.get(userId);
  if (writers && writers.size > 0) {
    const payload = `data: ${JSON.stringify(notification)}\n\n`;
    writers.forEach((w) => w(payload));
  }
}

export function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  avatarUrl?: string | null,
  linkId?: string | null
): Notification {
  const n: Notification = {
    id: uid(),
    userId,
    type,
    title,
    message,
    read: false,
    avatarUrl: avatarUrl ?? null,
    linkId: linkId ?? null,
    createdAt: new Date().toISOString(),
  };
  notifications.push(n);
  pushToUser(userId, n);
  return n;
}

export function notifyNewSubscriber(
  trainerId: string,
  clientName: string,
  clientAvatarUrl: string | null,
  plan: string
) {
  createNotification(
    trainerId,
    "new_subscriber",
    "New Subscriber",
    `${clientName} subscribed to your ${plan} plan`,
    clientAvatarUrl,
    null
  );
}

export function notifyNewVideo(
  clientId: string,
  trainerName: string,
  trainerAvatarUrl: string | null,
  videoTitle: string,
  videoId: string
) {
  createNotification(
    clientId,
    "new_video",
    "New Video from " + trainerName,
    `"${videoTitle}" is now available`,
    trainerAvatarUrl,
    videoId
  );
}
