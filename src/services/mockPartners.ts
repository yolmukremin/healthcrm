/**
 * Realistic Mock Data for Partners
 * 
 * Bu dosya, sağlık turizmi sektörüne uygun gerçekçi partner verileri içerir.
 */

import { Partner } from '../schemas/partnerSchema';

export const REALISTIC_MOCK_PARTNERS: Partner[] = [
  // Hospitals
  {
    id: 'h1',
    name: 'Acibadem Maslak Hospital',
    type: 'HOSPITAL',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Dr. Mehmet Yilmaz',
    email: 'info@acibadem.com',
    phone: '+902123456789',
    location: 'Maslak, Istanbul',
    description: 'Leading private hospital with international accreditation',
    website: 'https://www.acibadem.com',
    createdAt: '2023-01-15T10:00:00Z',
    updatedAt: '2023-01-15T10:00:00Z',
    isActive: true
  },
  {
    id: 'h2',
    name: 'Memorial Sisli Hospital',
    type: 'HOSPITAL',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Dr. Ayse Demir',
    email: 'contact@memorial.com.tr',
    phone: '+902123456790',
    location: 'Sisli, Istanbul',
    description: 'JCI accredited hospital specializing in cosmetic surgery',
    website: 'https://www.memorial.com.tr',
    createdAt: '2023-01-20T10:00:00Z',
    updatedAt: '2023-01-20T10:00:00Z',
    isActive: true
  },
  {
    id: 'h3',
    name: 'Anadolu Medical Center',
    type: 'HOSPITAL',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Dr. Can Ozturk',
    email: 'info@anadolu.com.tr',
    phone: '+902123456791',
    location: 'Kocaeli',
    description: 'Modern medical facility with advanced technology',
    createdAt: '2023-02-01T10:00:00Z',
    updatedAt: '2023-02-01T10:00:00Z',
    isActive: true
  },
  // Hotels
  {
    id: 'hot1',
    name: 'Ritz Carlton Istanbul',
    type: 'HOTEL',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Ahmet Kaya',
    email: 'reservations@ritzcarlton.com',
    phone: '+902123456792',
    stars: 5,
    description: 'Luxury 5-star hotel overlooking the Bosphorus',
    website: 'https://www.ritzcarlton.com',
    createdAt: '2023-01-10T10:00:00Z',
    updatedAt: '2023-01-10T10:00:00Z',
    isActive: true
  },
  {
    id: 'hot2',
    name: 'Swissotel The Bosphorus',
    type: 'HOTEL',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Fatma Yildiz',
    email: 'istanbul@swissotel.com',
    phone: '+902123456793',
    stars: 5,
    description: '5-star hotel with spa and wellness center',
    website: 'https://www.swissotel.com',
    createdAt: '2023-01-12T10:00:00Z',
    updatedAt: '2023-01-12T10:00:00Z',
    isActive: true
  },
  {
    id: 'hot3',
    name: 'Four Seasons Hotel Istanbul',
    type: 'HOTEL',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Zeynep Aydin',
    email: 'istanbul@fourseasons.com',
    phone: '+902123456794',
    stars: 5,
    description: 'Historic luxury hotel in Sultanahmet',
    website: 'https://www.fourseasons.com',
    createdAt: '2023-01-18T10:00:00Z',
    updatedAt: '2023-01-18T10:00:00Z',
    isActive: true
  },
  // Doctors
  {
    id: 'd1',
    name: 'Dr. Mehmet Yilmaz',
    type: 'DOCTOR',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Dr. Mehmet Yilmaz',
    email: 'dr.yilmaz@acibadem.com',
    phone: '+905321234567',
    specialty: 'Rhinoplasty',
    description: 'Board-certified plastic surgeon with 15+ years experience',
    createdAt: '2023-01-05T10:00:00Z',
    updatedAt: '2023-01-05T10:00:00Z',
    isActive: true
  },
  {
    id: 'd2',
    name: 'Dr. Ayse Demir',
    type: 'DOCTOR',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Dr. Ayse Demir',
    email: 'dr.demir@memorial.com.tr',
    phone: '+905321234568',
    specialty: 'Hair Transplant',
    description: 'Expert in FUE and DHI hair transplant techniques',
    createdAt: '2023-01-08T10:00:00Z',
    updatedAt: '2023-01-08T10:00:00Z',
    isActive: true
  },
  {
    id: 'd3',
    name: 'Dr. Can Ozturk',
    type: 'DOCTOR',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Dr. Can Ozturk',
    email: 'dr.ozturk@anadolu.com.tr',
    phone: '+905321234569',
    specialty: 'Cosmetic Surgery',
    description: 'Specialized in breast augmentation and liposuction',
    createdAt: '2023-01-15T10:00:00Z',
    updatedAt: '2023-01-15T10:00:00Z',
    isActive: true
  },
  {
    id: 'd4',
    name: 'Dr. Sarah Smith',
    type: 'DOCTOR',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Dr. Sarah Smith',
    email: 'dr.smith@acibadem.com',
    phone: '+905321234570',
    specialty: 'Dental Implants',
    description: 'International dentist specializing in dental implants',
    createdAt: '2023-01-20T10:00:00Z',
    updatedAt: '2023-01-20T10:00:00Z',
    isActive: true
  },
  // Transport
  {
    id: 't1',
    name: 'Turkish Airlines',
    type: 'TRANSPORT',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Ali Veli',
    email: 'corporate@thy.com',
    phone: '+902123456795',
    transportType: 'AIRLINE',
    description: 'National flag carrier with extensive international network',
    website: 'https://www.turkishairlines.com',
    createdAt: '2023-01-01T10:00:00Z',
    updatedAt: '2023-01-01T10:00:00Z',
    isActive: true
  },
  {
    id: 't2',
    name: 'VIP Transfer Plus',
    type: 'TRANSPORT',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Mehmet Kaya',
    email: 'info@viptransfer.com',
    phone: '+905321234571',
    transportType: 'TRANSFER_VIP',
    description: 'Premium airport transfer service with luxury vehicles',
    website: 'https://www.viptransfer.com',
    createdAt: '2023-01-05T10:00:00Z',
    updatedAt: '2023-01-05T10:00:00Z',
    isActive: true
  },
  {
    id: 't3',
    name: 'Istanbul Airport Shuttle',
    type: 'TRANSPORT',
    city: 'Istanbul',
    country: 'Turkey',
    contactPerson: 'Zeynep Aydin',
    email: 'bookings@airportshuttle.com',
    phone: '+905321234572',
    transportType: 'TRANSFER_STANDARD',
    description: 'Reliable and affordable airport transfer service',
    createdAt: '2023-01-10T10:00:00Z',
    updatedAt: '2023-01-10T10:00:00Z',
    isActive: true
  }
];


