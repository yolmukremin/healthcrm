import { z } from 'zod';

/**
 * Health Tourism CRM - Notification Schema
 * 
 * Bu şema, bildirim verilerinin validasyonu için kullanılır.
 * Zod şemasından TypeScript tipleri otomatik türetilir.
 */

// Notification Type Schema
export const NotificationTypeSchema = z.enum([
  'info',
  'success',
  'warning',
  'error'
]);

// Main Notification Schema
export const NotificationSchema = z.object({
  id: z.string(),
  userId: z.string().optional(), // Optional for global notifications
  type: NotificationTypeSchema,
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
  read: z.boolean().default(false),
  timestamp: z.string().datetime(),
  actionUrl: z.string().url().optional().or(z.literal(''))
});

// Create Notification DTO
export const CreateNotificationSchema = NotificationSchema.omit({
  id: true,
  read: true,
  timestamp: true
});

// Type exports (inferred from schemas)
export type NotificationType = z.infer<typeof NotificationTypeSchema>;
export type Notification = z.infer<typeof NotificationSchema>;
export type CreateNotificationDTO = z.infer<typeof CreateNotificationSchema>;

