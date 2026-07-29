import { mockNotifications } from '../data/mockData';
import type { Notification } from '../types';
import { mockDelay } from './apiClient';

// GET /api/notifications
export async function getNotifications(): Promise<Notification[]> {
  return mockDelay(mockNotifications);
}

// PATCH /api/notifications/:id/read
export async function markAsRead(_id: string): Promise<{ success: boolean }> {
  return mockDelay({ success: true }, 200);
}

// DELETE /api/notifications/:id
export async function clearNotification(_id: string): Promise<{ success: boolean }> {
  return mockDelay({ success: true }, 200);
}
