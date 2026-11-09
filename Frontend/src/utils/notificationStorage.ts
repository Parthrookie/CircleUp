import type {
  Notification,
  NewNotification,
} from "../types/notification";

const NOTIFICATION_KEY = "circleUpNotifications";

const NOTIFICATION_EVENT = "circleUpNotificationsUpdated";

// Safely read notifications
export function getNotifications(
  recipientId?: string
): Notification[] {
  try {
    const stored = localStorage.getItem(NOTIFICATION_KEY);

    if (!stored) return [];

    const notifications: Notification[] = JSON.parse(stored);

    if (!Array.isArray(notifications)) return [];

    return recipientId
      ? notifications.filter(
          (notification) => notification.recipientId === recipientId
        )
      : notifications;
  } catch {
    return [];
  }
}

// Save notifications
function saveNotifications(notifications: Notification[]) {
  localStorage.setItem(
    NOTIFICATION_KEY,
    JSON.stringify(notifications)
  );

  window.dispatchEvent(new Event(NOTIFICATION_EVENT));
}

// Add notification
export function addNotification(
  notification: NewNotification
): Notification {
  const newNotification: Notification = {
    ...notification,
    id: crypto.randomUUID(),
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  const notifications = getNotifications();

  saveNotifications([newNotification, ...notifications]);

  return newNotification;
}

// Mark individual notification as read
export function markNotificationAsRead(id: string) {
  const notifications = getNotifications();

  const updatedNotifications = notifications.map((notification) =>
    notification.id === id
      ? { ...notification, isRead: true }
      : notification
  );

  saveNotifications(updatedNotifications);
}

// Mark all notifications as read
export function markAllNotificationsAsRead(recipientId: string) {
  const notifications = getNotifications();

  const updatedNotifications = notifications.map((notification) =>
    notification.recipientId === recipientId
      ? { ...notification, isRead: true }
      : notification
  );

  saveNotifications(updatedNotifications);
}

// Delete individual notification
export function deleteNotification(id: string) {
  const notifications = getNotifications();

  const updatedNotifications = notifications.filter(
    (notification) => notification.id !== id
  );

  saveNotifications(updatedNotifications);
}

// Get unread notification count
export function getUnreadNotificationCount(
  recipientId: string
): number {
  return getNotifications(recipientId).filter(
    (notification) => !notification.isRead
  ).length;
}

// Listen for notification updates
export function subscribeToNotifications(
  callback: () => void
) {
  window.addEventListener(NOTIFICATION_EVENT, callback);

  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(NOTIFICATION_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}