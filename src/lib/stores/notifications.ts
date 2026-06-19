import { writable, derived } from 'svelte/store';
import type { NotificationAlert } from '../types';
import { mockNotifications } from './db';

// Writable store for alerts feed
export const notifications = writable<NotificationAlert[]>(mockNotifications);

// Derived store tracking unread count
export const unreadCount = derived(notifications, $notifications => {
  return $notifications.filter(n => !n.read).length;
});

/**
 * Marks a specific notification alert as read
 */
export function markAsRead(id: string) {
  notifications.update(list => {
    return list.map(item => {
      if (item.id === id) {
        return { ...item, read: true };
      }
      return item;
    });
  });
}

/**
 * Marks all notifications as read
 */
export function markAllAsRead() {
  notifications.update(list => {
    return list.map(item => ({ ...item, read: true }));
  });
}

/**
 * Adds a new security notification to the feed
 */
export function addNotification(alert: Omit<NotificationAlert, 'id' | 'timestamp' | 'read'>) {
  notifications.update(list => {
    const newAlert: NotificationAlert = {
      ...alert,
      id: `ntf-${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false
    };
    return [newAlert, ...list];
  });
}
