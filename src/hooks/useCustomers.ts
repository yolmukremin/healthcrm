/**
 * TanStack Query Hooks for Customers
 * 
 * Bu hook'lar, React Query kullanarak customer verilerini yönetir.
 * Loading, error ve success durumlarını otomatik olarak handle eder.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  bulkAssignCustomers,
  updateCustomerStage,
  updateCustomerDocuments,
  updateCustomerItems
} from '../services/customerService';
import { CreateCustomerDTO, UpdateCustomerDTO, Customer } from '../schemas/customerSchema';

// Query Keys
export const customerKeys = {
  all: ['customers'] as const,
  lists: () => [...customerKeys.all, 'list'] as const,
  list: (filters?: any) => [...customerKeys.lists(), filters] as const,
  details: () => [...customerKeys.all, 'detail'] as const,
  detail: (id: string) => [...customerKeys.details(), id] as const,
};

/**
 * Get all customers with optional filters
 */
export const useCustomers = (filters?: {
  agentId?: string;
  stage?: string;
  country?: string;
  dateFrom?: string;
  dateTo?: string;
}) => {
  return useQuery({
    queryKey: customerKeys.list(filters),
    queryFn: () => getCustomers(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Get a single customer by ID
 */
export const useCustomer = (id: string | null) => {
  return useQuery({
    queryKey: customerKeys.detail(id!),
    queryFn: () => getCustomerById(id!),
    enabled: !!id, // Only run query if id is provided
    staleTime: 1000 * 60 * 5,
  });
};

/**
 * Create a new customer
 */
export const useCreateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCustomerDTO) => createCustomer(data),
    onSuccess: () => {
      // Invalidate and refetch customers list
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
};

/**
 * Update an existing customer
 */
export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCustomerDTO }) =>
      updateCustomer(id, data),
    onSuccess: (updatedCustomer) => {
      // Update the specific customer in cache
      queryClient.setQueryData(
        customerKeys.detail(updatedCustomer.id),
        updatedCustomer
      );
      // Invalidate lists to refetch
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
};

/**
 * Delete a customer
 */
export const useDeleteCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCustomer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
};

/**
 * Bulk assign customers to an agent
 */
export const useBulkAssignCustomers = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ customerIds, agentId }: { customerIds: string[]; agentId: string }) =>
      bulkAssignCustomers(customerIds, agentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
};

/**
 * Update customer stage
 */
export const useUpdateCustomerStage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) =>
      updateCustomerStage(id, stage),
    onSuccess: (updatedCustomer) => {
      queryClient.setQueryData(
        customerKeys.detail(updatedCustomer.id),
        updatedCustomer
      );
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
};

/**
 * Update customer documents
 */
export const useUpdateCustomerDocuments = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, documents }: { id: string; documents: Customer['documents'] }) =>
      updateCustomerDocuments(id, documents),
    onSuccess: (updatedCustomer) => {
      queryClient.setQueryData(
        customerKeys.detail(updatedCustomer.id),
        updatedCustomer
      );
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
};

/**
 * Update customer items (treatments/services)
 */
export const useUpdateCustomerItems = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, items }: { id: string; items: Customer['items'] }) =>
      updateCustomerItems(id, items),
    onSuccess: (updatedCustomer) => {
      queryClient.setQueryData(
        customerKeys.detail(updatedCustomer.id),
        updatedCustomer
      );
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
};

