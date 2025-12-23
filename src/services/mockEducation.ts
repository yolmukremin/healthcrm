/**
 * Realistic Mock Data for Education
 */

import { EducationCategory, EducationItem } from '../schemas/educationSchema';

export const REALISTIC_MOCK_EDUCATION_CATEGORIES: EducationCategory[] = [
  {
    id: 'cat1',
    name: 'Cosmetic Surgery',
    description: 'Procedures and information about cosmetic surgeries',
    icon: '💉',
    createdAt: '2023-01-01T10:00:00Z',
    updatedAt: '2023-01-01T10:00:00Z'
  },
  {
    id: 'cat2',
    name: 'Dental Procedures',
    description: 'Dental treatments and implant procedures',
    icon: '🦷',
    createdAt: '2023-01-01T10:00:00Z',
    updatedAt: '2023-01-01T10:00:00Z'
  },
  {
    id: 'cat3',
    name: 'Hair Transplant',
    description: 'Hair restoration techniques and procedures',
    icon: '💇',
    createdAt: '2023-01-01T10:00:00Z',
    updatedAt: '2023-01-01T10:00:00Z'
  }
];

export const REALISTIC_MOCK_EDUCATION_ITEMS: EducationItem[] = [
  {
    id: 'ed1',
    categoryId: 'cat1',
    title: 'Rhinoplasty (Nose Job)',
    content: 'Rhinoplasty is a surgery that changes the shape of the nose. The motivation for rhinoplasty may be to change the appearance of the nose, improve breathing or both. The procedure involves modifying the bone and cartilage of the nose.',
    imageUrl: 'https://picsum.photos/800/400?random=10',
    documents: [{ id: 'doc1', name: 'Procedure Protocol', url: 'data:application/pdf;base64,' }],
    createdAt: '2023-01-05T10:00:00Z',
    updatedAt: '2023-01-05T10:00:00Z'
  },
  {
    id: 'ed2',
    categoryId: 'cat1',
    title: 'Breast Augmentation',
    content: 'Breast augmentation involves using breast implants or fat transfer to increase the size of your breasts. This procedure can also restore breast volume lost after weight reduction or pregnancy.',
    imageUrl: 'https://picsum.photos/800/400?random=11',
    documents: [{ id: 'doc2', name: 'Recovery Guide', url: 'data:application/pdf;base64,' }],
    createdAt: '2023-01-10T10:00:00Z',
    updatedAt: '2023-01-10T10:00:00Z'
  },
  {
    id: 'ed3',
    categoryId: 'cat2',
    title: 'Porcelain Veneers',
    content: 'Veneers are thin, custom-made shells that cover the front surface of teeth to improve their appearance. They are often used to treat teeth that are discolored, worn down, chipped or misaligned.',
    imageUrl: 'https://picsum.photos/800/400?random=12',
    documents: [{ id: 'doc3', name: 'Materials Info', url: 'data:application/pdf;base64,' }],
    createdAt: '2023-01-15T10:00:00Z',
    updatedAt: '2023-01-15T10:00:00Z'
  }
];


