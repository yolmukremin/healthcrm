/**
 * TanStack Query Hooks for Status/Stages
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getStages,
  getStageById,
  createStage,
  updateStage,
  deleteStage
} from '../services/statusService';
import { CreateStageDTO, UpdateStageDTO, Stage } from '../schemas/statusSchema';

export const statusKeys = {
  all: ['status'] as const,
  lists: () => [...statusKeys.all, 'list'] as const,
  details: () => [...statusKeys.all, 'detail'] as const,
  detail: (id: string) => [...statusKeys.details(), id] as const,
};

export const useStages = () => {
  return useQuery({
    queryKey: statusKeys.lists(),
    queryFn: () => getStages(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useStage = (id: string | null) => {
  return useQuery({
    queryKey: statusKeys.detail(id!),
    queryFn: () => getStageById(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateStage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateStageDTO) => createStage(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: statusKeys.lists() });
    },
  });
};

export const useUpdateStage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateStageDTO }) => updateStage(id, data),
    onSuccess: (updatedStage) => {
      queryClient.setQueryData(statusKeys.detail(updatedStage.id), updatedStage);
      queryClient.invalidateQueries({ queryKey: statusKeys.lists() });
    },
  });
};

export const useDeleteStage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteStage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: statusKeys.lists() });
    },
  });
};


