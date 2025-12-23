/**
 * Notification Service Layer
 */

import { Notification, CreateNotificationDTO } from '../schemas/notificationSchema';
import { storage, STORAGE_KEYS } from '../../utils/storage';

const delay = (ms: number = Math.random() * 500 + 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

export const getNotifications = async (userId?: string): Promise<Notification[]> => {
  await delay();
  
  const saved = storage.get<Notification[]>(STORAGE_KEYS.NOTIFICATIONS || 'notifications', []);
  let notifications = saved;
  
  if (userId) {
    notifications = notifications.filter(n => !n.userId || n.userId === userId);
  }
  
  return notifications;
};

export const createNotification = async (data: CreateNotificationDTO): Promise<Notification> => {
  await delay();
  
  const newNotification: Notification = {
    ...data,
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    read: false,
    timestamp: new Date().toISOString()
  };
  
  const saved = storage.get<Notification[]>(STORAGE_KEYS.NOTIFICATIONS || 'notifications', []);
  const updated = [newNotification, ...saved];
  storage.set(STORAGE_KEYS.NOTIFICATIONS || 'notifications', updated);
  
  return newNotification;
};

export const markNotificationAsRead = async (id: string): Promise<Notification> => {
  await delay();
  
  const saved = storage.get<Notification[]>(STORAGE_KEYS.NOTIFICATIONS || 'notifications', []);
  const index = saved.findIndex(n => n.id === id);
  
  if (index === -1) {
    throw new Error(`Notification with id ${id} not found`);
  }
  
  const updated: Notification = {
    ...saved[index],
    read: true
  };
  
  saved[index] = updated;
  storage.set(STORAGE_KEYS.NOTIFICATIONS || 'notifications', saved);
  
  return updated;
};

export const deleteNotification = async (id: string): Promise<void> => {
  await delay();
  
  const saved = storage.get<Notification[]>(STORAGE_KEYS.NOTIFICATIONS || 'notifications', []);
  const filtered = saved.filter(n => n.id !== id);
  storage.set(STORAGE_KEYS.NOTIFICATIONS || 'notifications', filtered);
};

export const clearNotifications = async (userId: string): Promise<void> => {
  await delay();
  
  const saved = storage.get<Notification[]>(STORAGE_KEYS.NOTIFICATIONS || 'notifications', []);
  const filtered = saved.filter(n => n.userId !== userId);
  storage.set(STORAGE_KEYS.NOTIFICATIONS || 'notifications', filtered);
};

