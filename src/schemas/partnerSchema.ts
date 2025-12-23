import { z } from 'zod';

/**
 * Health Tourism CRM - Partner Schema
 * 
 * Bu şema, partner (hastane, otel, doktor, ulaşım) verilerinin validasyonu için kullanılır.
 * Zod şemasından TypeScript tipleri otomatik türetilir.
 */

// Partner Type Schema
export const PartnerTypeSchema = z.enum([
  'HOSPITAL',
  'HOTEL',
  'DOCTOR',
  'TRANSPORT'
]);

// Transport Type Schema (for TRANSPORT partners)
export const TransportTypeSchema = z.enum([
  'AIRLINE',
  'TRANSFER_VIP',
  'TRANSFER_STANDARD',
  'OTHER'
]);

// Main Partner Schema
export const PartnerSchema = z.object({
  id: z.string(),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  type: PartnerTypeSchema,
  city: z.string().min(1, 'City is required'),
  country: z.string().min(2, 'Country is required'),
  contactPerson: z.string().optional(),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format (E.164)').optional().or(z.literal('')),
  // Type-specific fields
  location: z.string().optional(), // For HOSPITAL
  stars: z.number().int().min(1).max(5).optional(), // For HOTEL
  specialty: z.string().optional(), // For DOCTOR
  transportType: TransportTypeSchema.optional(), // For TRANSPORT
  // Additional metadata
  description: z.string().optional(),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  isActive: z.boolean().default(true)
});

// Create Partner DTO (without id, createdAt, updatedAt)
export const CreatePartnerSchema = PartnerSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

// Update Partner DTO (all fields optional except id)
export const UpdatePartnerSchema = PartnerSchema.partial().required({
  id: true
});

// Type exports (inferred from schemas)
export type PartnerType = z.infer<typeof PartnerTypeSchema>;
export type TransportType = z.infer<typeof TransportTypeSchema>;
export type Partner = z.infer<typeof PartnerSchema>;
export type CreatePartnerDTO = z.infer<typeof CreatePartnerSchema>;
export type UpdatePartnerDTO = z.infer<typeof UpdatePartnerSchema>;


