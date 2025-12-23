import { z } from 'zod';

/**
 * Health Tourism CRM - Customer/Lead Schema
 * 
 * Bu şema, müşteri (lead) verilerinin validasyonu için kullanılır.
 * Zod şemasından TypeScript tipleri otomatik türetilir.
 */

// Treatment Types (Sağlık Turizmi Tedavi Türleri)
export const TreatmentTypeSchema = z.enum([
  'HAIR_TRANSPLANT',
  'DENTAL',
  'RHINOPLASTY',
  'BARIATRIC_SURGERY',
  'CARDIAC_SURGERY',
  'ORTHOPEDIC',
  'OPHTHALMOLOGY',
  'COSMETIC_SURGERY',
  'FERTILITY_TREATMENT',
  'ONCOLOGY',
  'OTHER'
]);

// Lead Source Schema
export const LeadSourceSchema = z.enum([
  'FACEBOOK_ADS',
  'INSTAGRAM',
  'WEB_FORM',
  'REFERRAL',
  'GOOGLE_ADS',
  'TIKTOK_ADS',
  'AUTOMATED_IMPORT'
]);

// Currency Schema
export const CurrencySchema = z.enum(['EUR', 'USD', 'GBP', 'TRY', 'SAR', 'AED']);

// Lead Stage Schema
export const LeadStageSchema = z.enum([
  'NEW',
  'CONTACTED',
  'PHOTOS_REQUESTED',
  'QUOTE_SENT',
  'DEPOSIT_RECEIVED',
  'AWAITING_SURGERY',
  'DISCHARGED'
]);

// Document Type Schema
export const DocumentTypeSchema = z.enum(['PASSPORT', 'PDF', 'IMAGE', 'OTHER']);

// Patient Schema
export const PatientSchema = z.object({
  id: z.string(),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format (E.164)'),
  country: z.string().min(2, 'Country code required'),
  avatarUrl: z.string().url().optional().or(z.literal(''))
});

// Lead Item Schema (Treatment/Service)
export const LeadItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Item name is required'),
  price: z.number().nonnegative('Price must be non-negative'),
  type: z.enum(['TREATMENT', 'SERVICE'])
});

// Customer Document Schema
export const CustomerDocumentSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Document name is required'),
  url: z.string().url('Invalid document URL'),
  type: DocumentTypeSchema,
  uploadedAt: z.string().datetime(),
  uploadedBy: z.string().optional()
});

// Main Customer/Lead Schema
export const CustomerSchema = z.object({
  id: z.string(),
  patient: PatientSchema,
  stage: LeadStageSchema,
  source: LeadSourceSchema,
  treatmentInterest: z.string().min(1, 'Treatment interest is required'),
  // Multiple treatment types support
  treatmentTypes: z.array(TreatmentTypeSchema).optional(),
  assignedRepId: z.string(),
  estimatedValue: z.number().nonnegative('Estimated value must be non-negative'),
  currency: CurrencySchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  nextTask: z.string().optional(),
  unreadMessages: z.number().int().nonnegative().default(0),
  items: z.array(LeadItemSchema).default([]),
  documents: z.array(CustomerDocumentSchema).optional().default([]),
  // Ad campaign tracking
  adCampaignId: z.string().optional(),
  adAccountId: z.string().optional(),
  // Health tourism specific fields
  depositAmount: z.number().nonnegative().optional(),
  flightNumber: z.string().optional(),
  arrivalDate: z.string().datetime().optional(),
  hotelName: z.string().optional(),
  hospitalName: z.string().optional(),
  doctorName: z.string().optional()
});

// Create Customer DTO (without id, createdAt, updatedAt)
export const CreateCustomerSchema = CustomerSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

// Update Customer DTO (all fields optional except id)
export const UpdateCustomerSchema = CustomerSchema.partial().required({
  id: true
});

// Type exports (inferred from schemas)
export type TreatmentType = z.infer<typeof TreatmentTypeSchema>;
export type LeadSource = z.infer<typeof LeadSourceSchema>;
export type Currency = z.infer<typeof CurrencySchema>;
export type LeadStage = z.infer<typeof LeadStageSchema>;
export type DocumentType = z.infer<typeof DocumentTypeSchema>;
export type Patient = z.infer<typeof PatientSchema>;
export type LeadItem = z.infer<typeof LeadItemSchema>;
export type CustomerDocument = z.infer<typeof CustomerDocumentSchema>;
export type Customer = z.infer<typeof CustomerSchema>;
export type CreateCustomerDTO = z.infer<typeof CreateCustomerSchema>;
export type UpdateCustomerDTO = z.infer<typeof UpdateCustomerSchema>;

