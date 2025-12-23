/**
 * TanStack Query Hooks for Partners
 * 
 * Bu hook'lar, React Query kullanarak partner verilerini yönetir.
 * Loading, error ve success durumlarını otomatik olarak handle eder.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getPartners,
  getPartnerById,
  createPartner,
  updatePartner,
  deletePartner
} from '../services/partnerService';
import { CreatePartnerDTO, UpdatePartnerDTO, Partner } from '../schemas/partnerSchema';

// Query Keys
export const partnerKeys = {
  all: ['partners'] as const,
  lists: () => [...partnerKeys.all, 'list'] as const,
  list: (filters?: any) => [...partnerKeys.lists(), filters] as const,
  details: () => [...partnerKeys.all, 'detail'] as const,
  detail: (id: string) => [...partnerKeys.details(), id] as const,
};

/**
 * Get all partners with optional filters
 */
export const usePartners = (filters?: {
  type?: string;
  city?: string;
  country?: string;
}) => {
  return useQuery({
    queryKey: partnerKeys.list(filters),
    queryFn: () => getPartners(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Get a single partner by ID
 */
export const usePartner = (id: string | null) => {
  return useQuery({
    queryKey: partnerKeys.detail(id!),
    queryFn: () => getPartnerById(id!),
    enabled: !!id, // Only run query if id is provided
    staleTime: 1000 * 60 * 5,
  });
};

/**
 * Create a new partner
 */
export const useCreatePartner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePartnerDTO) => createPartner(data),
    onSuccess: () => {
      // Invalidate and refetch partners list
      queryClient.invalidateQueries({ queryKey: partnerKeys.lists() });
    },
  });
};

/**
 * Update an existing partner
 */
export const useUpdatePartner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePartnerDTO }) =>
      updatePartner(id, data),
    onSuccess: (updatedPartner) => {
      // Update the specific partner in cache
      queryClient.setQueryData(
        partnerKeys.detail(updatedPartner.id),
        updatedPartner
      );
      // Invalidate lists to refetch
      queryClient.invalidateQueries({ queryKey: partnerKeys.lists() });
    },
  });
};

/**
 * Delete a partner
 */
export const useDeletePartner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deletePartner(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: partnerKeys.lists() });
    },
  });
};


