import { z } from 'zod';

/**
 * Health Tourism CRM - Expense Schema
 * 
 * Bu şema, gider verilerinin validasyonu için kullanılır.
 * Zod şemasından TypeScript tipleri otomatik türetilir.
 */

// Expense Category Schema
export const ExpenseCategorySchema = z.enum([
  'MARKETING',
  'OFFICE',
  'TRAVEL',
  'SALARIES',
  'SOFTWARE',
  'UTILITIES',
  'RENT',
  'OTHER'
]);

// Currency Schema
export const CurrencySchema = z.enum(['EUR', 'USD', 'GBP', 'TRY', 'SAR', 'AED']);

// Expense Status Schema
export const ExpenseStatusSchema = z.enum([
  'PENDING',
  'APPROVED',
  'REJECTED'
]);

// Main Expense Schema
export const ExpenseSchema = z.object({
  id: z.string(),
  category: ExpenseCategorySchema,
  amount: z.number().nonnegative('Amount must be non-negative'),
  currency: CurrencySchema,
  description: z.string().min(1, 'Description is required'),
  date: z.string().datetime(),
  status: ExpenseStatusSchema,
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  approvedBy: z.string().optional(),
  approvedAt: z.string().datetime().optional(),
  receiptUrl: z.string().url().optional().or(z.literal(''))
});

// Create Expense DTO
export const CreateExpenseSchema = ExpenseSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  approvedBy: true,
  approvedAt: true
});

// Update Expense DTO
export const UpdateExpenseSchema = ExpenseSchema.partial().required({
  id: true
});

// Type exports (inferred from schemas)
export type ExpenseCategory = z.infer<typeof ExpenseCategorySchema>;
export type Currency = z.infer<typeof CurrencySchema>;
export type ExpenseStatus = z.infer<typeof ExpenseStatusSchema>;
export type Expense = z.infer<typeof ExpenseSchema>;
export type CreateExpenseDTO = z.infer<typeof CreateExpenseSchema>;
export type UpdateExpenseDTO = z.infer<typeof UpdateExpenseSchema>;


