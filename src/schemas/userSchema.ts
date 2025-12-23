import { z } from 'zod';

/**
 * Health Tourism CRM - User Schema
 * 
 * Bu şema, kullanıcı verilerinin validasyonu için kullanılır.
 * Zod şemasından TypeScript tipleri otomatik türetilir.
 */

// Role Schema
export const RoleSchema = z.enum([
  'ADMIN',
  'SALES',
  'DOCTOR',
  'LOGISTICS',
  'ACCOUNTING'
]);

// User Status Schema
export const UserStatusSchema = z.enum(['ACTIVE', 'INACTIVE']);

// Language Schema
export const LanguageSchema = z.enum(['en', 'tr', 'de', 'es', 'fr', 'it', 'bs', 'ru']);

// User Permissions Schema
export const UserPermissionsSchema = z.object({
  leads: z.object({
    view: z.boolean().optional(),
    create: z.boolean().optional(),
    edit: z.boolean().optional(),
    delete: z.boolean().optional()
  }).optional(),
  customers: z.object({
    view: z.boolean().optional(),
    create: z.boolean().optional(),
    edit: z.boolean().optional(),
    delete: z.boolean().optional()
  }).optional(),
  partners: z.object({
    view: z.boolean().optional(),
    create: z.boolean().optional(),
    edit: z.boolean().optional(),
    delete: z.boolean().optional()
  }).optional(),
  users: z.object({
    view: z.boolean().optional(),
    create: z.boolean().optional(),
    edit: z.boolean().optional(),
    delete: z.boolean().optional()
  }).optional(),
  reports: z.object({
    view: z.boolean().optional(),
    export: z.boolean().optional()
  }).optional(),
  finance: z.object({
    view: z.boolean().optional(),
    create: z.boolean().optional(),
    edit: z.boolean().optional()
  }).optional(),
  education: z.object({
    view: z.boolean().optional(),
    create: z.boolean().optional(),
    edit: z.boolean().optional(),
    delete: z.boolean().optional()
  }).optional(),
  settings: z.object({
    view: z.boolean().optional(),
    edit: z.boolean().optional()
  }).optional()
});

// Main User Schema
export const UserSchema = z.object({
  id: z.string(),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  role: RoleSchema,
  officeLocation: z.string().optional(),
  performanceGoal: z.number().nonnegative().optional(),
  avatarUrl: z.string().url().optional().or(z.literal('')),
  status: UserStatusSchema,
  customPermissions: UserPermissionsSchema.optional(),
  languages: z.array(LanguageSchema).optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional()
});

// Create User DTO (without id, createdAt, updatedAt, but with password)
export const CreateUserSchema = UserSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
}).extend({
  password: z.string().min(6, 'Password must be at least 6 characters')
});

// Update User DTO (all fields optional except id)
export const UpdateUserSchema = UserSchema.partial().required({
  id: true
});

// Change Password DTO
export const ChangePasswordSchema = z.object({
  userId: z.string(),
  newPassword: z.string().min(6, 'Password must be at least 6 characters')
});

// Type exports (inferred from schemas)
export type Role = z.infer<typeof RoleSchema>;
export type UserStatus = z.infer<typeof UserStatusSchema>;
export type Language = z.infer<typeof LanguageSchema>;
export type UserPermissions = z.infer<typeof UserPermissionsSchema>;
export type User = z.infer<typeof UserSchema>;
export type CreateUserDTO = z.infer<typeof CreateUserSchema>;
export type UpdateUserDTO = z.infer<typeof UpdateUserSchema>;
export type ChangePasswordDTO = z.infer<typeof ChangePasswordSchema>;


