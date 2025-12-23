/**
 * Realistic Mock Data for HR Requests
 */

import { HRRequest } from '../schemas/hrRequestSchema';

export const REALISTIC_MOCK_HR_REQUESTS: HRRequest[] = [
  {
    id: 'hr1',
    requesterId: 'u2',
    type: 'VACATION',
    description: 'Annual leave for 1 week in December',
    status: 'PENDING',
    date: '2023-12-01T00:00:00Z',
    createdAt: '2023-11-01T10:00:00Z',
    updatedAt: '2023-11-01T10:00:00Z'
  },
  {
    id: 'hr2',
    requesterId: 'u3',
    type: 'SALARY_ADVANCE',
    description: 'Emergency car repair',
    status: 'APPROVED',
    date: '2023-10-28T00:00:00Z',
    approvedBy: 'u1',
    approvedAt: '2023-10-29T10:00:00Z',
    createdAt: '2023-10-28T10:00:00Z',
    updatedAt: '2023-10-29T10:00:00Z'
  },
  {
    id: 'hr3',
    requesterId: 'u2',
    type: 'EXPENSE',
    description: 'Business trip to Dubai - Hotel and flight expenses',
    status: 'PENDING',
    date: '2023-11-15T00:00:00Z',
    createdAt: '2023-11-10T10:00:00Z',
    updatedAt: '2023-11-10T10:00:00Z'
  }
];


