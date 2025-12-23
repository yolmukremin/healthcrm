/**
 * Realistic Mock Data for Expenses
 */

import { Expense } from '../schemas/expenseSchema';

export const REALISTIC_MOCK_EXPENSES: Expense[] = [
  {
    id: 'e1',
    category: 'MARKETING',
    amount: 5000,
    currency: 'EUR',
    description: 'Facebook Ads November Campaign',
    date: '2023-11-01T00:00:00Z',
    status: 'APPROVED',
    approvedBy: 'u1',
    approvedAt: '2023-11-02T10:00:00Z',
    createdAt: '2023-11-01T10:00:00Z',
    updatedAt: '2023-11-02T10:00:00Z'
  },
  {
    id: 'e2',
    category: 'OFFICE',
    amount: 1500,
    currency: 'EUR',
    description: 'Office supplies and equipment',
    date: '2023-11-02T00:00:00Z',
    status: 'PENDING',
    createdAt: '2023-11-02T10:00:00Z',
    updatedAt: '2023-11-02T10:00:00Z'
  },
  {
    id: 'e3',
    category: 'TRAVEL',
    amount: 2500,
    currency: 'EUR',
    description: 'Business trip to Dubai - Flight and accommodation',
    date: '2023-11-10T00:00:00Z',
    status: 'APPROVED',
    approvedBy: 'u1',
    approvedAt: '2023-11-11T10:00:00Z',
    createdAt: '2023-11-10T10:00:00Z',
    updatedAt: '2023-11-11T10:00:00Z'
  },
  {
    id: 'e4',
    category: 'SOFTWARE',
    amount: 1200,
    currency: 'EUR',
    description: 'CRM Software subscription (annual)',
    date: '2023-11-15T00:00:00Z',
    status: 'APPROVED',
    approvedBy: 'u1',
    approvedAt: '2023-11-16T10:00:00Z',
    createdAt: '2023-11-15T10:00:00Z',
    updatedAt: '2023-11-16T10:00:00Z'
  }
];


