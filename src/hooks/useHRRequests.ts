/**
 * TanStack Query Hooks for HR Requests
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getHRRequests,
  getHRRequestById,
  createHRRequest,
  updateHRRequest,
  deleteHRRequest
} from '../services/hrRequestService';
import { CreateHRRequestDTO, UpdateHRRequestDTO } from '../schemas/hrRequestSchema';

export const hrRequestKeys = {
  all: ['hrRequests'] as const,
  lists: () => [...hrRequestKeys.all, 'list'] as const,
  list: (filters?: any) => [...hrRequestKeys.lists(), filters] as const,
  details: () => [...hrRequestKeys.all, 'detail'] as const,
  detail: (id: string) => [...hrRequestKeys.details(), id] as const,
};

export const useHRRequests = (filters?: {
  requesterId?: string;
  type?: string;
  status?: string;
}) => {
  return useQuery({
    queryKey: hrRequestKeys.list(filters),
    queryFn: () => getHRRequests(filters),
    staleTime: 1000 * 60 * 5,
  });
};

export const useHRRequest = (id: string | null) => {
  return useQuery({
    queryKey: hrRequestKeys.detail(id!),
    queryFn: () => getHRRequestById(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateHRRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateHRRequestDTO) => createHRRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrRequestKeys.lists() });
    },
  });
};

export const useUpdateHRRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateHRRequestDTO }) =>
      updateHRRequest(id, data),
    onSuccess: (updated) => {
      queryClient.setQueryData(hrRequestKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: hrRequestKeys.lists() });
    },
  });
};

export const useDeleteHRRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteHRRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrRequestKeys.lists() });
    },
  });
};


