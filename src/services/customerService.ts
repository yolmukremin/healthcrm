/**
 * Customer Service Layer
 * 
 * Bu servis katmanı, müşteri verilerinin yönetimi için kullanılır.
 * Şu anda localStorage kullanıyor, ancak gelecekte backend API'ye geçiş yapıldığında
 * sadece bu dosyadaki fonksiyonlar güncellenecek.
 * 
 * ÖNEMLİ: Tüm fonksiyonlar Promise döndürür ve network delay simülasyonu içerir.
 */

import { Customer, CreateCustomerDTO, UpdateCustomerDTO } from '../schemas/customerSchema';
import { storage, STORAGE_KEYS } from '../../utils/storage';
import { REALISTIC_MOCK_CUSTOMERS } from './mockData';

// Simulate network delay (500-1000ms)
const delay = (ms: number = Math.random() * 500 + 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

/**
 * Get all customers/leads
 * @param filters Optional filters (will be used for backend query params)
 */
export const getCustomers = async (filters?: {
  agentId?: string;
  stage?: string;
  country?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<Customer[]> => {
  await delay();
  
  // Try to get from localStorage first
  const saved = storage.get<Customer[]>(STORAGE_KEYS.LEADS, []);
  let customers: Customer[] = saved.length > 0 ? saved : REALISTIC_MOCK_CUSTOMERS;
  
  // Apply filters (simulating backend filtering)
  if (filters) {
    if (filters.agentId && filters.agentId !== 'all') {
      customers = customers.filter(c => c.assignedRepId === filters.agentId);
    }
    if (filters.stage && filters.stage !== 'all') {
      customers = customers.filter(c => c.stage === filters.stage);
    }
    if (filters.country && filters.country !== 'all') {
      customers = customers.filter(c => c.patient.country === filters.country);
    }
    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      customers = customers.filter(c => new Date(c.createdAt) >= fromDate);
    }
    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo);
      toDate.setHours(23, 59, 59, 999);
      customers = customers.filter(c => new Date(c.createdAt) <= toDate);
    }
  }
  
  return customers;
};

/**
 * Get customer by ID
 */
export const getCustomerById = async (id: string): Promise<Customer | null> => {
  await delay();
  
  const saved = storage.get<Customer[]>(STORAGE_KEYS.LEADS, []);
  const customers: Customer[] = saved.length > 0 ? saved : REALISTIC_MOCK_CUSTOMERS;
  const customer = customers.find(c => c.id === id);
  
  return customer || null;
};

/**
 * Create a new customer/lead
 */
export const createCustomer = async (data: CreateCustomerDTO): Promise<Customer> => {
  await delay();
  
  const newCustomer: Customer = {
    ...data,
    id: `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    unreadMessages: data.unreadMessages ?? 0,
    items: data.items ?? [],
    documents: data.documents ?? []
  };
  
  // Get existing customers
  const saved = storage.get<Customer[]>(STORAGE_KEYS.LEADS, []);
  const customers: Customer[] = saved.length > 0 ? saved : REALISTIC_MOCK_CUSTOMERS;
  
  // Add new customer
  const updatedCustomers = [newCustomer, ...customers];
  storage.set(STORAGE_KEYS.LEADS, updatedCustomers);
  
  return newCustomer;
};

/**
 * Update an existing customer/lead
 */
export const updateCustomer = async (id: string, data: UpdateCustomerDTO): Promise<Customer> => {
  await delay();
  
  const saved = storage.get<Customer[]>(STORAGE_KEYS.LEADS, []);
  const customers: Customer[] = saved.length > 0 ? saved : REALISTIC_MOCK_CUSTOMERS;
  
  const customerIndex = customers.findIndex(c => c.id === id);
  if (customerIndex === -1) {
    throw new Error(`Customer with id ${id} not found`);
  }
  
  const updatedCustomer: Customer = {
    ...customers[customerIndex],
    ...data,
    id, // Ensure ID doesn't change
    updatedAt: new Date().toISOString()
  };
  
  customers[customerIndex] = updatedCustomer;
  storage.set(STORAGE_KEYS.LEADS, customers);
  
  return updatedCustomer;
};

/**
 * Delete a customer/lead
 */
export const deleteCustomer = async (id: string): Promise<void> => {
  await delay();
  
  const saved = storage.get<Customer[]>(STORAGE_KEYS.LEADS, []);
  const customers: Customer[] = saved.length > 0 ? saved : REALISTIC_MOCK_CUSTOMERS;
  
  const filteredCustomers = customers.filter(c => c.id !== id);
  storage.set(STORAGE_KEYS.LEADS, filteredCustomers);
};

/**
 * Bulk assign customers to an agent
 */
export const bulkAssignCustomers = async (
  customerIds: string[],
  agentId: string
): Promise<Customer[]> => {
  await delay();
  
  const saved = storage.get<Customer[]>(STORAGE_KEYS.LEADS, []);
  const customers: Customer[] = saved.length > 0 ? saved : REALISTIC_MOCK_CUSTOMERS;
  
  const updatedCustomers = customers.map(customer => {
    if (customerIds.includes(customer.id)) {
      return {
        ...customer,
        assignedRepId: agentId,
        updatedAt: new Date().toISOString()
      };
    }
    return customer;
  });
  
  storage.set(STORAGE_KEYS.LEADS, updatedCustomers);
  
  return updatedCustomers.filter(c => customerIds.includes(c.id));
};

/**
 * Update customer stage
 */
export const updateCustomerStage = async (
  id: string,
  stage: string
): Promise<Customer> => {
  return updateCustomer(id, { stage });
};

/**
 * Update customer documents
 */
export const updateCustomerDocuments = async (
  id: string,
  documents: Customer['documents']
): Promise<Customer> => {
  return updateCustomer(id, { documents });
};

/**
 * Update customer items (treatments/services)
 */
export const updateCustomerItems = async (
  id: string,
  items: Customer['items']
): Promise<Customer> => {
  // Recalculate estimated value
  const totalValue = items.reduce((sum, item) => sum + item.price, 0);
  
  return updateCustomer(id, { 
    items,
    estimatedValue: totalValue
  });
};

