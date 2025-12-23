
import React from 'react';

export type Language = 'en' | 'tr' | 'de' | 'es' | 'fr' | 'it' | 'bs' | 'ru';

export enum Role {
  ADMIN = 'ADMIN',
  SALES = 'SALES',
  OPERATION = 'OPERATION',
  DOCTOR = 'DOCTOR',
  HR = 'HR',
  ACCOUNTANT = 'ACCOUNTANT',
  TEAM_LEADER = 'TEAM_LEADER',
  DRIVER = 'DRIVER'
}

export enum LeadStage {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  PHOTOS_REQUESTED = 'PHOTOS_REQUESTED',
  QUOTE_SENT = 'QUOTE_SENT',
  DEPOSIT_RECEIVED = 'DEPOSIT_RECEIVED',
  AWAITING_SURGERY = 'AWAITING_SURGERY',
  DISCHARGED = 'DISCHARGED'
}

export interface StageConfig {
  id: string;
  name: string;
  color: string;
}

export enum Currency {
  USD = 'USD',
  EUR = 'EUR',
  GBP = 'GBP',
  TRY = 'TRY'
}

export interface LeadItem {
  id: string;
  name: string;
  price: number;
  type: 'TREATMENT' | 'SERVICE';
}

// --- EDUCATION TYPES ---
export interface EducationCategory {
  id: string;
  name: string;
  description: string;
  icon?: string;
}

export interface EducationDocument {
  id: string;
  name: string;
  url: string;
}

export interface EducationItem {
  id: string;
  categoryId: string;
  title: string;
  content: string;
  imageUrl?: string;
  documents: EducationDocument[];
}

// --- PARTNER TYPES ---
export interface Hospital {
  id: string;
  name: string;
  location: string;
}

export interface Hotel {
  id: string;
  name: string;
  stars: number;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
}

export interface TransportPartner {
  id: string;
  name: string;
  type: 'AIRLINE' | 'TRANSFER_VIP';
}

export interface Patient {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  avatarUrl?: string;
}

export interface CustomerDocument {
  id: string;
  name: string;
  url: string;
  type: 'PASSPORT' | 'PDF' | 'IMAGE' | 'OTHER';
  uploadedAt: string;
  uploadedBy?: string;
}

export interface Lead {
  id: string;
  patient: Patient;
  stage: string;
  source: 'FACEBOOK_ADS' | 'INSTAGRAM' | 'WEB_FORM' | 'REFERRAL' | 'GOOGLE_ADS' | 'TIKTOK_ADS' | 'AUTOMATED_IMPORT';
  treatmentInterest: string;
  assignedRepId: string;
  estimatedValue: number;
  currency: Currency;
  createdAt: string;
  updatedAt: string;
  nextTask?: string;
  unreadMessages: number;
  items: LeadItem[];
  adCampaignId?: string;
  adAccountId?: string;
  documents?: CustomerDocument[];
}

export interface Logistics {
  id: string;
  leadId: string;
  airline?: string;
  flightNumber?: string;
  arrivalDate?: string;
  arrivalTime?: string;
  hotelId?: string;
  hotelName?: string;
  hospitalId?: string;
  hospital?: string;
  doctorId?: string;
  transferDriver?: string;
  transferStatus?: 'PENDING' | 'PICKED_UP' | 'COMPLETED';
  surgeryDate?: string;
}

export interface UserPermissions {
  leads?: { view?: boolean; create?: boolean; edit?: boolean; delete?: boolean };
  customers?: { view?: boolean; create?: boolean; edit?: boolean; delete?: boolean };
  partners?: { view?: boolean; create?: boolean; edit?: boolean; delete?: boolean };
  users?: { view?: boolean; create?: boolean; edit?: boolean; delete?: boolean };
  reports?: { view?: boolean; export?: boolean };
  finance?: { view?: boolean; create?: boolean; edit?: boolean };
  education?: { view?: boolean; create?: boolean; edit?: boolean; delete?: boolean };
  settings?: { view?: boolean; edit?: boolean };
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  officeLocation?: string;
  performanceGoal?: number;
  avatarUrl?: string;
  status: 'ACTIVE' | 'INACTIVE';
  customPermissions?: UserPermissions;
  languages?: string[]; // Languages the user can speak (e.g., ['en', 'tr', 'de'])
}

export interface HRRequest {
  id: string;
  requesterId: string;
  type: 'VACATION' | 'SALARY_ADVANCE' | 'EXPENSE' | 'OTHER';
  description: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  date: string;
}

export interface Expense {
  id: string;
  category: 'MARKETING' | 'OFFICE' | 'TRAVEL' | 'SALARIES' | 'SOFTWARE';
  amount: number;
  currency: Currency;
  description: string;
  date: string;
  status: 'PENDING' | 'APPROVED';
}

export interface PostOpTask {
  id: string;
  leadId: string;
  type: '1_MONTH' | '3_MONTH' | '6_MONTH' | '1_YEAR';
  dueDate: string;
  status: 'PENDING' | 'COMPLETED';
}

// --- AD INTEGRATION TYPES ---
export type AdPlatform = 'META' | 'GOOGLE' | 'TIKTOK';

export interface AdAccount {
  id: string;
  platform: AdPlatform;
  accountId: string;
  accountName: string;
  accessToken?: string;
  refreshToken?: string;
  isActive: boolean;
  connectedAt: string;
  lastSyncAt?: string;
  autoImport: boolean;
  defaultAgentId?: string;
}

export interface AdCampaign {
  id: string;
  accountId: string;
  platform: AdPlatform;
  campaignId: string;
  campaignName: string;
  status: 'ACTIVE' | 'PAUSED' | 'DELETED';
  createdAt: string;
}

export interface ImportedLead {
  id: string;
  platform: AdPlatform;
  accountId: string;
  campaignId?: string;
  formData: {
    name: string;
    email: string;
    phone: string;
    message?: string;
    treatmentInterest?: string;
  };
  importedAt: string;
  processed: boolean;
  leadId?: string;
}
