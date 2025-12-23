import { z } from 'zod';

/**
 * Health Tourism CRM - Status/Stage Schema
 * 
 * Bu şema, pipeline stage (durum) verilerinin validasyonu için kullanılır.
 * Zod şemasından TypeScript tipleri otomatik türetilir.
 */

// Main Stage Schema
export const StageSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Stage name is required').transform(val => val.toUpperCase().replace(/\s+/g, '_')),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex color (e.g., #6366f1)'),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  order: z.number().int().nonnegative().optional()
});

// Create Stage DTO (without id, createdAt, updatedAt)
export const CreateStageSchema = StageSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

// Update Stage DTO (all fields optional except id)
export const UpdateStageSchema = StageSchema.partial().required({
  id: true
});

// Type exports (inferred from schemas)
export type Stage = z.infer<typeof StageSchema>;
export type CreateStageDTO = z.infer<typeof CreateStageSchema>;
export type UpdateStageDTO = z.infer<typeof UpdateStageSchema>;


