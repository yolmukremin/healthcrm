
import React from 'react';
import { Lead, LeadStage, Currency, Logistics, User, Role, HRRequest, Expense, EducationCategory, EducationItem } from './types';

// Icons as components
export const Icons = {
  LayoutDashboard: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" /><rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" /></svg>
  ),
  Kanban: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M3 3h18v18H3zM9 3v18M15 3v18" /></svg>
  ),
  Users: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
  ),
  Plane: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M2 12h20" /><path d="M13 19l8-7-8-7" /><path d="M11 5l-7 7 7 7" /></svg>
  ),
  Wallet: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" /><path d="M3 5v14a2 2 0 0 0 2 2h16v-5" /><path d="M18 12a2 2 0 0 0 0 4h4v-4Z" /></svg>
  ),
  MessageCircle: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg>
  ),
  ShieldCheck: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" /><path d="m9 12 2 2 4-4" /></svg>
  ),
  Plus: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M5 12h14" /><path d="M12 5v14" /></svg>
  ),
  Search: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
  ),
  MoreHorizontal: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></svg>
  ),
  Activity: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
  ),
  Settings: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
  ),
  BarChart: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="20" x2="12" y2="10" /><line x1="18" y1="20" x2="18" y2="4" /><line x1="6" y1="20" x2="6" y2="16" /></svg>
  ),
  FileText: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>
  ),
  Briefcase: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
  ),
  Shield: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
  ),
  Sun: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
  ),
  Moon: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
  ),
  Trash: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
  ),
  BookOpen: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
  ),
  AlertCircle: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
  ),
  Calendar: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
  ),
  CheckCircle: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
  ),
  TrendingUp: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
  ),
  Phone: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
  ),
  Mail: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
  )
};

export const MOCK_LEADS: Lead[] = [
  {
    id: '1',
    patient: {
      id: 'p1',
      fullName: 'Sarah Jenkins',
      email: 'sarah.j@example.com',
      phone: '+44 7700 900077',
      country: 'UK',
      avatarUrl: 'https://picsum.photos/100/100?random=1'
    },
    stage: LeadStage.NEW,
    source: 'INSTAGRAM',
    treatmentInterest: 'Rhinoplasty',
    assignedRepId: 'sales1',
    estimatedValue: 4100,
    currency: Currency.EUR,
    createdAt: '2023-10-25T10:00:00Z',
    updatedAt: '2023-11-05T12:00:00Z',
    unreadMessages: 1,
    items: [{ id: 'i1', name: 'Rhinoplasty', price: 4100, type: 'TREATMENT' }]
  },
  {
    id: '2',
    patient: {
      id: 'p2',
      fullName: 'Michael Weber',
      email: 'm.weber@example.de',
      phone: '+49 151 12345678',
      country: 'Germany',
      avatarUrl: 'https://picsum.photos/100/100?random=2'
    },
    stage: LeadStage.CONTACTED,
    source: 'WEB_FORM',
    treatmentInterest: 'Hair Transplant',
    assignedRepId: 'sales2',
    estimatedValue: 2200,
    currency: Currency.EUR,
    createdAt: '2023-10-24T14:30:00Z',
    updatedAt: '2023-10-24T14:30:00Z',
    nextTask: 'Follow up on WhatsApp',
    unreadMessages: 0,
    items: [{ id: 'i2', name: 'Hair Transplant', price: 2200, type: 'TREATMENT' }]
  },
  {
    id: '3',
    patient: {
      id: 'p3',
      fullName: 'Elena Rossini',
      email: 'elena.r@example.it',
      phone: '+39 333 1234567',
      country: 'Italy',
      avatarUrl: 'https://picsum.photos/100/100?random=3'
    },
    stage: LeadStage.PHOTOS_REQUESTED,
    source: 'FACEBOOK_ADS',
    treatmentInterest: 'Breast Augmentation',
    assignedRepId: 'sales1',
    estimatedValue: 4500,
    currency: Currency.EUR,
    createdAt: '2023-10-20T09:15:00Z',
    updatedAt: '2023-10-28T09:15:00Z',
    unreadMessages: 2,
    items: [{ id: 'i3', name: 'Breast Augmentation', price: 4500, type: 'TREATMENT' }]
  },
  {
    id: '4',
    patient: {
      id: 'p4',
      fullName: 'John Smith',
      email: 'john.smith@example.us',
      phone: '+1 555 0199',
      country: 'USA',
      avatarUrl: 'https://picsum.photos/100/100?random=4'
    },
    stage: LeadStage.DEPOSIT_RECEIVED,
    source: 'REFERRAL',
    treatmentInterest: 'Full Veneers',
    assignedRepId: 'sales2',
    estimatedValue: 5500,
    currency: Currency.EUR,
    createdAt: '2023-10-15T11:00:00Z',
    updatedAt: '2023-11-01T11:00:00Z',
    unreadMessages: 0,
    items: [{ id: 'i4', name: 'Full Veneers', price: 5500, type: 'TREATMENT' }]
  },
   {
    id: '5',
    patient: {
      id: 'p5',
      fullName: 'Fatima Al-Sayed',
      email: 'fatima@example.ae',
      phone: '+971 50 123 4567',
      country: 'UAE',
      avatarUrl: 'https://picsum.photos/100/100?random=5'
    },
    stage: LeadStage.AWAITING_SURGERY,
    source: 'INSTAGRAM',
    treatmentInterest: 'Gastric Sleeve',
    assignedRepId: 'sales1',
    estimatedValue: 3800,
    currency: Currency.EUR,
    createdAt: '2023-10-10T16:45:00Z',
    updatedAt: '2023-11-02T16:45:00Z',
    unreadMessages: 0,
    items: [{ id: 'i5', name: 'Gastric Sleeve', price: 3800, type: 'TREATMENT' }]
  }
];

export const MOCK_EDUCATION_CATEGORIES: EducationCategory[] = [
  { id: 'cat1', name: 'Plastic Surgery', description: 'Cosmetic and reconstructive procedures for the face and body.', icon: 'Activity' },
  { id: 'cat2', name: 'Dental Treatments', description: 'Advanced dental care including veneers, implants, and whitening.', icon: 'ShieldCheck' },
  { id: 'cat3', name: 'Hair Restoration', description: 'FUE and DHI hair transplant technologies.', icon: 'Users' }
];

export const MOCK_EDUCATION_ITEMS: EducationItem[] = [
  { id: 'ed1', categoryId: 'cat1', title: 'Rhinoplasty (Nose Job)', content: 'Rhinoplasty is a surgery that changes the shape of the nose. The motivation for rhinoplasty may be to change the appearance of the nose, improve breathing or both. The procedure involves modifying the bone and cartilage of the nose.', imageUrl: 'https://picsum.photos/800/400?random=10', documents: [{ id: 'doc1', name: 'Procedure Protocol', url: '#' }] },
  { id: 'ed2', categoryId: 'cat1', title: 'Breast Augmentation', content: 'Breast augmentation involves using breast implants or fat transfer to increase the size of your breasts. This procedure can also restore breast volume lost after weight reduction or pregnancy.', imageUrl: 'https://picsum.photos/800/400?random=11', documents: [{ id: 'doc2', name: 'Recovery Guide', url: '#' }] },
  { id: 'ed3', categoryId: 'cat2', title: 'Porcelain Veneers', content: 'Veneers are thin, custom-made shells that cover the front surface of teeth to improve their appearance. They are often used to treat teeth that are discolored, worn down, chipped or misaligned.', imageUrl: 'https://picsum.photos/800/400?random=12', documents: [{ id: 'doc3', name: 'Materials Info', url: '#' }] }
];

export const MOCK_LOGISTICS: Logistics[] = [
  {
    id: 'l1',
    leadId: '4',
    flightNumber: 'TK 1998',
    arrivalDate: '2023-11-15T14:30:00Z',
    hotelName: 'Ritz Carlton Istanbul',
    transferDriver: 'Mehmet Y.',
    surgeryDate: '2023-11-16T08:00:00Z',
    hospital: 'Acibadem Maslak'
  },
  {
    id: 'l2',
    leadId: '5',
    flightNumber: 'EK 123',
    arrivalDate: '2023-11-20T10:00:00Z',
    hotelName: 'Swissotel The Bosphorus',
    transferDriver: 'Ali K.',
    surgeryDate: '2023-11-21T09:00:00Z',
    hospital: 'Memorial Sisli'
  }
];

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Jane Doe', email: 'jane@healthtour.com', role: Role.ADMIN, status: 'ACTIVE', avatarUrl: 'https://i.pravatar.cc/150?u=1' },
  { id: 'u2', name: 'Ahmed Yilmaz', email: 'ahmed@healthtour.com', role: Role.SALES, officeLocation: 'Istanbul', performanceGoal: 50000, status: 'ACTIVE', avatarUrl: 'https://i.pravatar.cc/150?u=2' },
  { id: 'u3', name: 'Emily Brown', email: 'emily@healthtour.com', role: Role.SALES, officeLocation: 'London', performanceGoal: 60000, status: 'ACTIVE', avatarUrl: 'https://i.pravatar.cc/150?u=3' },
  { id: 'u4', name: 'Dr. Kerem', email: 'kerem@healthtour.com', role: Role.DOCTOR, status: 'ACTIVE', avatarUrl: 'https://i.pravatar.cc/150?u=4' },
];

export const MOCK_HR_REQUESTS: HRRequest[] = [
  { id: 'hr1', requesterId: 'u2', type: 'VACATION', description: 'Annual leave for 1 week in Dec', status: 'PENDING', date: '2023-11-01' },
  { id: 'hr2', requesterId: 'u3', type: 'SALARY_ADVANCE', description: 'Emergency car repair', status: 'APPROVED', date: '2023-10-28' },
];

export const MOCK_EXPENSES: Expense[] = [
  { id: 'e1', category: 'MARKETING', amount: 5000, currency: Currency.EUR, description: 'Facebook Ads November', date: '2023-11-01', status: 'APPROVED' },
  { id: 'e2', category: 'OFFICE', amount: 1500, currency: Currency.EUR, description: 'Office supplies', date: '2023-11-02', status: 'PENDING' },
];
