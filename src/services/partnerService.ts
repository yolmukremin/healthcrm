/**
 * Partner Service Layer
 * 
 * Bu servis katmanı, partner (hastane, otel, doktor, ulaşım) verilerinin yönetimi için kullanılır.
 * Şu anda localStorage kullanıyor, ancak gelecekte backend API'ye geçiş yapıldığında
 * sadece bu dosyadaki fonksiyonlar güncellenecek.
 * 
 * ÖNEMLİ: Tüm fonksiyonlar Promise döndürür ve network delay simülasyonu içerir.
 */

import { Partner, CreatePartnerDTO, UpdatePartnerDTO } from '../schemas/partnerSchema';
import { storage, STORAGE_KEYS } from '../../utils/storage';
import { REALISTIC_MOCK_PARTNERS } from './mockPartners';

// Simulate network delay (500-1000ms)
const delay = (ms: number = Math.random() * 500 + 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

/**
 * Get all partners
 * @param filters Optional filters (will be used for backend query params)
 */
export const getPartners = async (filters?: {
  type?: string;
  city?: string;
  country?: string;
}): Promise<Partner[]> => {
  await delay();
  
  // Try to get from localStorage first
  const saved = storage.get<Partner[]>(STORAGE_KEYS.PARTNERS, []);
  let partners: Partner[] = saved.length > 0 ? saved : REALISTIC_MOCK_PARTNERS;
  
  // Apply filters (simulating backend filtering)
  if (filters) {
    if (filters.type && filters.type !== 'all') {
      partners = partners.filter(p => p.type === filters.type);
    }
    if (filters.city && filters.city !== 'all') {
      partners = partners.filter(p => p.city === filters.city);
    }
    if (filters.country && filters.country !== 'all') {
      partners = partners.filter(p => p.country === filters.country);
    }
  }
  
  return partners;
};

/**
 * Get partner by ID
 */
export const getPartnerById = async (id: string): Promise<Partner | null> => {
  await delay();
  
  const saved = storage.get<Partner[]>(STORAGE_KEYS.PARTNERS, []);
  const partners: Partner[] = saved.length > 0 ? saved : REALISTIC_MOCK_PARTNERS;
  const partner = partners.find(p => p.id === id);
  
  return partner || null;
};

/**
 * Create a new partner
 */
export const createPartner = async (data: CreatePartnerDTO): Promise<Partner> => {
  await delay();
  
  const newPartner: Partner = {
    ...data,
    id: `partner_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isActive: data.isActive ?? true
  };
  
  // Get existing partners
  const saved = storage.get<Partner[]>(STORAGE_KEYS.PARTNERS, []);
  const partners: Partner[] = saved.length > 0 ? saved : REALISTIC_MOCK_PARTNERS;
  
  // Add new partner
  const updatedPartners = [newPartner, ...partners];
  storage.set(STORAGE_KEYS.PARTNERS, updatedPartners);
  
  return newPartner;
};

/**
 * Update an existing partner
 */
export const updatePartner = async (id: string, data: UpdatePartnerDTO): Promise<Partner> => {
  await delay();
  
  const saved = storage.get<Partner[]>(STORAGE_KEYS.PARTNERS, []);
  const partners: Partner[] = saved.length > 0 ? saved : REALISTIC_MOCK_PARTNERS;
  
  const partnerIndex = partners.findIndex(p => p.id === id);
  if (partnerIndex === -1) {
    throw new Error(`Partner with id ${id} not found`);
  }
  
  const updatedPartner: Partner = {
    ...partners[partnerIndex],
    ...data,
    id, // Ensure ID doesn't change
    updatedAt: new Date().toISOString()
  };
  
  partners[partnerIndex] = updatedPartner;
  storage.set(STORAGE_KEYS.PARTNERS, partners);
  
  return updatedPartner;
};

/**
 * Delete a partner
 */
export const deletePartner = async (id: string): Promise<void> => {
  await delay();
  
  const saved = storage.get<Partner[]>(STORAGE_KEYS.PARTNERS, []);
  const partners: Partner[] = saved.length > 0 ? saved : REALISTIC_MOCK_PARTNERS;
  
  const filteredPartners = partners.filter(p => p.id !== id);
  storage.set(STORAGE_KEYS.PARTNERS, filteredPartners);
};

