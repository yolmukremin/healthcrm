import { z } from 'zod';

/**
 * Health Tourism CRM - HR Request Schema
 * 
 * Bu şema, İK talep verilerinin validasyonu için kullanılır.
 * Zod şemasından TypeScript tipleri otomatik türetilir.
 */

// HR Request Type Schema
export const HRRequestTypeSchema = z.enum([
  'VACATION',
  'SALARY_ADVANCE',
  'EXPENSE',
  'OTHER'
]);

// HR Request Status Schema
export const HRRequestStatusSchema = z.enum([
  'PENDING',
  'APPROVED',
  'REJECTED'
]);

// Main HR Request Schema
export const HRRequestSchema = z.object({
  id: z.string(),
  requesterId: z.string().min(1, 'Requester ID is required'),
  type: HRRequestTypeSchema,
  description: z.string().min(1, 'Description is required'),
  status: HRRequestStatusSchema,
  date: z.string().datetime(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  approvedBy: z.string().optional(),
  approvedAt: z.string().datetime().optional(),
  rejectionReason: z.string().optional()
});

// Create HR Request DTO
export const CreateHRRequestSchema = HRRequestSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  approvedBy: true,
  approvedAt: true,
  rejectionReason: true
});

// Update HR Request DTO
export const UpdateHRRequestSchema = HRRequestSchema.partial().required({
  id: true
});

// Type exports (inferred from schemas)
export type HRRequestType = z.infer<typeof HRRequestTypeSchema>;
export type HRRequestStatus = z.infer<typeof HRRequestStatusSchema>;
export type HRRequest = z.infer<typeof HRRequestSchema>;
export type CreateHRRequestDTO = z.infer<typeof CreateHRRequestSchema>;
export type UpdateHRRequestDTO = z.infer<typeof UpdateHRRequestSchema>;


