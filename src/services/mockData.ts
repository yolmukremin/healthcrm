/**
 * Realistic Mock Data for Health Tourism CRM
 * 
 * Bu dosya, sağlık turizmi sektörüne uygun gerçekçi mock veriler içerir.
 * Arap, Alman, İngiliz isimleri ve gerçekçi tedavi türleri içerir.
 */

import { Customer } from '../schemas/customerSchema';

export const REALISTIC_MOCK_CUSTOMERS: Customer[] = [
  {
    id: 'lead_1',
    patient: {
      id: 'p1',
      fullName: 'Ahmed Al-Mansouri',
      email: 'ahmed.almansouri@example.com',
      phone: '+966501234567',
      country: 'Saudi Arabia',
      avatarUrl: 'https://i.pravatar.cc/150?u=ahmed'
    },
    stage: 'NEW',
    source: 'FACEBOOK_ADS',
    treatmentInterest: 'Hair Transplant',
    treatmentTypes: ['HAIR_TRANSPLANT'],
    assignedRepId: 'u2',
    estimatedValue: 3500,
    currency: 'EUR',
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    unreadMessages: 2,
    items: [
      { id: 'i1', name: 'FUE Hair Transplant (3000 grafts)', price: 3500, type: 'TREATMENT' }
    ],
    documents: [],
    depositAmount: 350,
    flightNumber: 'SV 123',
    hotelName: 'Four Seasons Hotel Riyadh',
    hospitalName: 'Acibadem Hospital',
    doctorName: 'Dr. Mehmet Yilmaz'
  },
  {
    id: 'lead_2',
    patient: {
      id: 'p2',
      fullName: 'Fatima Al-Zahra',
      email: 'fatima.zahra@example.com',
      phone: '+971501234567',
      country: 'UAE',
      avatarUrl: 'https://i.pravatar.cc/150?u=fatima'
    },
    stage: 'QUOTE_SENT',
    source: 'GOOGLE_ADS',
    treatmentInterest: 'Dental Veneers',
    treatmentTypes: ['DENTAL'],
    assignedRepId: 'u3',
    estimatedValue: 8500,
    currency: 'EUR',
    createdAt: '2024-01-10T14:20:00Z',
    updatedAt: '2024-01-12T09:15:00Z',
    unreadMessages: 0,
    items: [
      { id: 'i2', name: 'Porcelain Veneers (20 units)', price: 8500, type: 'TREATMENT' }
    ],
    documents: [],
    depositAmount: 850,
    hotelName: 'Burj Al Arab',
    hospitalName: 'Dental Clinic Istanbul'
  },
  {
    id: 'lead_3',
    patient: {
      id: 'p3',
      fullName: 'Klaus Mueller',
      email: 'klaus.mueller@example.de',
      phone: '+4915123456789',
      country: 'Germany',
      avatarUrl: 'https://i.pravatar.cc/150?u=klaus'
    },
    stage: 'DEPOSIT_RECEIVED',
    source: 'WEB_FORM',
    treatmentInterest: 'Rhinoplasty',
    treatmentTypes: ['RHINOPLASTY'],
    assignedRepId: 'u2',
    estimatedValue: 4200,
    currency: 'EUR',
    createdAt: '2024-01-05T08:00:00Z',
    updatedAt: '2024-01-18T16:45:00Z',
    unreadMessages: 1,
    items: [
      { id: 'i3', name: 'Rhinoplasty (Nose Job)', price: 4200, type: 'TREATMENT' }
    ],
    documents: [
      {
        id: 'doc1',
        name: 'Passport Copy',
        url: 'data:application/pdf;base64,',
        type: 'PASSPORT',
        uploadedAt: '2024-01-10T10:00:00Z',
        uploadedBy: 'u2'
      }
    ],
    depositAmount: 420,
    flightNumber: 'LH 1234',
    arrivalDate: '2024-02-01T14:30:00Z',
    hotelName: 'Swissotel The Bosphorus',
    hospitalName: 'Memorial Hospital',
    doctorName: 'Dr. Ayse Demir'
  },
  {
    id: 'lead_4',
    patient: {
      id: 'p4',
      fullName: 'Sarah Thompson',
      email: 'sarah.thompson@example.co.uk',
      phone: '+447700900123',
      country: 'UK',
      avatarUrl: 'https://i.pravatar.cc/150?u=sarah'
    },
    stage: 'CONTACTED',
    source: 'INSTAGRAM',
    treatmentInterest: 'Bariatric Surgery',
    treatmentTypes: ['BARIATRIC_SURGERY'],
    assignedRepId: 'u3',
    estimatedValue: 12000,
    currency: 'EUR',
    createdAt: '2024-01-20T11:00:00Z',
    updatedAt: '2024-01-20T11:00:00Z',
    unreadMessages: 0,
    items: [
      { id: 'i4', name: 'Gastric Sleeve Surgery', price: 12000, type: 'TREATMENT' }
    ],
    documents: [],
    nextTask: 'Send medical questionnaire'
  },
  {
    id: 'lead_5',
    patient: {
      id: 'p5',
      fullName: 'Mohammed Hassan',
      email: 'm.hassan@example.com',
      phone: '+201234567890',
      country: 'Egypt',
      avatarUrl: 'https://i.pravatar.cc/150?u=mohammed'
    },
    stage: 'PHOTOS_REQUESTED',
    source: 'TIKTOK_ADS',
    treatmentInterest: 'Hair Transplant',
    treatmentTypes: ['HAIR_TRANSPLANT'],
    assignedRepId: 'u2',
    estimatedValue: 2800,
    currency: 'EUR',
    createdAt: '2024-01-18T13:30:00Z',
    updatedAt: '2024-01-19T10:20:00Z',
    unreadMessages: 3,
    items: [
      { id: 'i5', name: 'FUE Hair Transplant (2500 grafts)', price: 2800, type: 'TREATMENT' }
    ],
    documents: []
  },
  {
    id: 'lead_6',
    patient: {
      id: 'p6',
      fullName: 'Emma Schneider',
      email: 'emma.schneider@example.de',
      phone: '+491701234567',
      country: 'Germany',
      avatarUrl: 'https://i.pravatar.cc/150?u=emma'
    },
    stage: 'AWAITING_SURGERY',
    source: 'REFERRAL',
    treatmentInterest: 'Cosmetic Surgery',
    treatmentTypes: ['COSMETIC_SURGERY'],
    assignedRepId: 'u3',
    estimatedValue: 6500,
    currency: 'EUR',
    createdAt: '2023-12-20T09:00:00Z',
    updatedAt: '2024-01-15T14:00:00Z',
    unreadMessages: 0,
    items: [
      { id: 'i6', name: 'Breast Augmentation', price: 4500, type: 'TREATMENT' },
      { id: 'i7', name: 'Liposuction', price: 2000, type: 'TREATMENT' }
    ],
    documents: [
      {
        id: 'doc2',
        name: 'Medical Report',
        url: 'data:application/pdf;base64,',
        type: 'PDF',
        uploadedAt: '2024-01-10T10:00:00Z',
        uploadedBy: 'u3'
      }
    ],
    depositAmount: 650,
    flightNumber: 'TK 1998',
    arrivalDate: '2024-01-25T12:00:00Z',
    hotelName: 'Ritz Carlton Istanbul',
    hospitalName: 'Acibadem Maslak',
    doctorName: 'Dr. Can Ozturk'
  },
  {
    id: 'lead_7',
    patient: {
      id: 'p7',
      fullName: 'James Wilson',
      email: 'james.wilson@example.co.uk',
      phone: '+447911123456',
      country: 'UK',
      avatarUrl: 'https://i.pravatar.cc/150?u=james'
    },
    stage: 'DISCHARGED',
    source: 'WEB_FORM',
    treatmentInterest: 'Dental Implants',
    treatmentTypes: ['DENTAL'],
    assignedRepId: 'u2',
    estimatedValue: 5500,
    currency: 'EUR',
    createdAt: '2023-11-15T10:00:00Z',
    updatedAt: '2024-01-10T16:00:00Z',
    unreadMessages: 0,
    items: [
      { id: 'i8', name: 'Dental Implants (4 units)', price: 5500, type: 'TREATMENT' }
    ],
    documents: []
  },
  {
    id: 'lead_8',
    patient: {
      id: 'p8',
      fullName: 'Aisha Al-Rashid',
      email: 'aisha.rashid@example.com',
      phone: '+966502345678',
      country: 'Saudi Arabia',
      avatarUrl: 'https://i.pravatar.cc/150?u=aisha'
    },
    stage: 'NEW',
    source: 'FACEBOOK_ADS',
    treatmentInterest: 'Fertility Treatment',
    treatmentTypes: ['FERTILITY_TREATMENT'],
    assignedRepId: 'u3',
    estimatedValue: 15000,
    currency: 'EUR',
    createdAt: '2024-01-22T15:00:00Z',
    updatedAt: '2024-01-22T15:00:00Z',
    unreadMessages: 1,
    items: [
      { id: 'i9', name: 'IVF Treatment Package', price: 15000, type: 'TREATMENT' }
    ],
    documents: [],
    nextTask: 'Schedule consultation call'
  },
  {
    id: 'lead_9',
    patient: {
      id: 'p9',
      fullName: 'Hans Bauer',
      email: 'hans.bauer@example.de',
      phone: '+491512345678',
      country: 'Germany',
      avatarUrl: 'https://i.pravatar.cc/150?u=hans'
    },
    stage: 'QUOTE_SENT',
    source: 'GOOGLE_ADS',
    treatmentInterest: 'Orthopedic Surgery',
    treatmentTypes: ['ORTHOPEDIC'],
    assignedRepId: 'u2',
    estimatedValue: 18000,
    currency: 'EUR',
    createdAt: '2024-01-12T08:30:00Z',
    updatedAt: '2024-01-17T11:00:00Z',
    unreadMessages: 0,
    items: [
      { id: 'i10', name: 'Knee Replacement Surgery', price: 18000, type: 'TREATMENT' }
    ],
    documents: []
  },
  {
    id: 'lead_10',
    patient: {
      id: 'p10',
      fullName: 'Olivia Brown',
      email: 'olivia.brown@example.co.uk',
      phone: '+447700123456',
      country: 'UK',
      avatarUrl: 'https://i.pravatar.cc/150?u=olivia'
    },
    stage: 'CONTACTED',
    source: 'INSTAGRAM',
    treatmentInterest: 'Ophthalmology',
    treatmentTypes: ['OPHTHALMOLOGY'],
    assignedRepId: 'u3',
    estimatedValue: 3200,
    currency: 'EUR',
    createdAt: '2024-01-19T12:00:00Z',
    updatedAt: '2024-01-19T12:00:00Z',
    unreadMessages: 0,
    items: [
      { id: 'i11', name: 'LASIK Eye Surgery', price: 3200, type: 'TREATMENT' }
    ],
    documents: []
  }
];

