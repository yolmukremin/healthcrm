/**
 * HR Request Service Layer
 */

import { HRRequest, CreateHRRequestDTO, UpdateHRRequestDTO } from '../schemas/hrRequestSchema';
import { storage, STORAGE_KEYS } from '../../utils/storage';
import { REALISTIC_MOCK_HR_REQUESTS } from './mockHRRequests';

const delay = (ms: number = Math.random() * 500 + 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

export const getHRRequests = async (filters?: {
  requesterId?: string;
  type?: string;
  status?: string;
}): Promise<HRRequest[]> => {
  await delay();
  
  const saved = storage.get<HRRequest[]>(STORAGE_KEYS.HR_REQUESTS, []);
  let requests: HRRequest[] = saved.length > 0 ? saved : REALISTIC_MOCK_HR_REQUESTS;
  
  if (filters) {
    if (filters.requesterId) {
      requests = requests.filter(r => r.requesterId === filters.requesterId);
    }
    if (filters.type && filters.type !== 'all') {
      requests = requests.filter(r => r.type === filters.type);
    }
    if (filters.status && filters.status !== 'all') {
      requests = requests.filter(r => r.status === filters.status);
    }
  }
  
  return requests;
};

export const getHRRequestById = async (id: string): Promise<HRRequest | null> => {
  await delay();
  
  const saved = storage.get<HRRequest[]>(STORAGE_KEYS.HR_REQUESTS, []);
  const requests: HRRequest[] = saved.length > 0 ? saved : REALISTIC_MOCK_HR_REQUESTS;
  return requests.find(r => r.id === id) || null;
};

export const createHRRequest = async (data: CreateHRRequestDTO): Promise<HRRequest> => {
  await delay();
  
  const newRequest: HRRequest = {
    ...data,
    id: `hr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  const saved = storage.get<HRRequest[]>(STORAGE_KEYS.HR_REQUESTS, []);
  const requests: HRRequest[] = saved.length > 0 ? saved : REALISTIC_MOCK_HR_REQUESTS;
  
  const updated = [newRequest, ...requests];
  storage.set(STORAGE_KEYS.HR_REQUESTS, updated);
  
  return newRequest;
};

export const updateHRRequest = async (id: string, data: UpdateHRRequestDTO): Promise<HRRequest> => {
  await delay();
  
  const saved = storage.get<HRRequest[]>(STORAGE_KEYS.HR_REQUESTS, []);
  const requests: HRRequest[] = saved.length > 0 ? saved : REALISTIC_MOCK_HR_REQUESTS;
  
  const index = requests.findIndex(r => r.id === id);
  if (index === -1) {
    throw new Error(`HR Request with id ${id} not found`);
  }
  
  const updated: HRRequest = {
    ...requests[index],
    ...data,
    id,
    updatedAt: new Date().toISOString()
  };
  
  requests[index] = updated;
  storage.set(STORAGE_KEYS.HR_REQUESTS, requests);
  
  return updated;
};

export const deleteHRRequest = async (id: string): Promise<void> => {
  await delay();
  
  const saved = storage.get<HRRequest[]>(STORAGE_KEYS.HR_REQUESTS, []);
  const requests: HRRequest[] = saved.length > 0 ? saved : REALISTIC_MOCK_HR_REQUESTS;
  
  const filtered = requests.filter(r => r.id !== id);
  storage.set(STORAGE_KEYS.HR_REQUESTS, filtered);
};


