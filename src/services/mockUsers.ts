/**
 * Realistic Mock Data for Users
 */

import { User } from '../schemas/userSchema';

export const REALISTIC_MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Jane Doe',
    email: 'jane@healthtour.com',
    role: 'ADMIN',
    status: 'ACTIVE',
    avatarUrl: 'https://i.pravatar.cc/150?u=1',
    languages: ['en', 'tr'],
    createdAt: '2023-01-01T10:00:00Z',
    updatedAt: '2023-01-01T10:00:00Z'
  },
  {
    id: 'u2',
    name: 'Ahmed Yilmaz',
    email: 'ahmed@healthtour.com',
    role: 'SALES',
    officeLocation: 'Istanbul',
    performanceGoal: 50000,
    status: 'ACTIVE',
    avatarUrl: 'https://i.pravatar.cc/150?u=2',
    languages: ['tr', 'en', 'ar'],
    createdAt: '2023-01-05T10:00:00Z',
    updatedAt: '2023-01-05T10:00:00Z'
  },
  {
    id: 'u3',
    name: 'Emily Brown',
    email: 'emily@healthtour.com',
    role: 'SALES',
    officeLocation: 'London',
    performanceGoal: 60000,
    status: 'ACTIVE',
    avatarUrl: 'https://i.pravatar.cc/150?u=3',
    languages: ['en', 'de'],
    createdAt: '2023-01-10T10:00:00Z',
    updatedAt: '2023-01-10T10:00:00Z'
  },
  {
    id: 'u4',
    name: 'Dr. Kerem',
    email: 'kerem@healthtour.com',
    role: 'DOCTOR',
    status: 'ACTIVE',
    avatarUrl: 'https://i.pravatar.cc/150?u=4',
    languages: ['tr', 'en'],
    createdAt: '2023-01-15T10:00:00Z',
    updatedAt: '2023-01-15T10:00:00Z'
  }
];


