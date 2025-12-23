import { z } from 'zod';

/**
 * Health Tourism CRM - Education Schema
 * 
 * Bu şema, eğitim materyalleri (kategori ve içerik) verilerinin validasyonu için kullanılır.
 * Zod şemasından TypeScript tipleri otomatik türetilir.
 */

// Education Document Schema
export const EducationDocumentSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Document name is required'),
  url: z.string().url('Invalid document URL')
});

// Education Category Schema
export const EducationCategorySchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Category name is required'),
  description: z.string().optional(),
  icon: z.string().optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional()
});

// Education Item Schema
export const EducationItemSchema = z.object({
  id: z.string(),
  categoryId: z.string().min(1, 'Category ID is required'),
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Content is required'),
  imageUrl: z.string().url('Invalid image URL').optional().or(z.literal('')),
  documents: z.array(EducationDocumentSchema).default([]),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional()
});

// Create Category DTO
export const CreateEducationCategorySchema = EducationCategorySchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

// Update Category DTO
export const UpdateEducationCategorySchema = EducationCategorySchema.partial().required({
  id: true
});

// Create Item DTO
export const CreateEducationItemSchema = EducationItemSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

// Update Item DTO
export const UpdateEducationItemSchema = EducationItemSchema.partial().required({
  id: true
});

// Type exports (inferred from schemas)
export type EducationDocument = z.infer<typeof EducationDocumentSchema>;
export type EducationCategory = z.infer<typeof EducationCategorySchema>;
export type EducationItem = z.infer<typeof EducationItemSchema>;
export type CreateEducationCategoryDTO = z.infer<typeof CreateEducationCategorySchema>;
export type UpdateEducationCategoryDTO = z.infer<typeof UpdateEducationCategorySchema>;
export type CreateEducationItemDTO = z.infer<typeof CreateEducationItemSchema>;
export type UpdateEducationItemDTO = z.infer<typeof UpdateEducationItemSchema>;


