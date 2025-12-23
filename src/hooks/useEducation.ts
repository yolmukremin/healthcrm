/**
 * TanStack Query Hooks for Education
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getEducationCategories,
  createEducationCategory,
  updateEducationCategory,
  deleteEducationCategory,
  getEducationItems,
  getEducationItemById,
  createEducationItem,
  updateEducationItem,
  deleteEducationItem
} from '../services/educationService';
import {
  CreateEducationCategoryDTO,
  UpdateEducationCategoryDTO,
  CreateEducationItemDTO,
  UpdateEducationItemDTO
} from '../schemas/educationSchema';

export const educationKeys = {
  all: ['education'] as const,
  categories: () => [...educationKeys.all, 'categories'] as const,
  category: (id: string) => [...educationKeys.categories(), id] as const,
  items: () => [...educationKeys.all, 'items'] as const,
  item: (id: string) => [...educationKeys.items(), id] as const,
  itemsByCategory: (categoryId: string) => [...educationKeys.items(), 'category', categoryId] as const,
};

export const useEducationCategories = () => {
  return useQuery({
    queryKey: educationKeys.categories(),
    queryFn: () => getEducationCategories(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateEducationCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateEducationCategoryDTO) => createEducationCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: educationKeys.categories() });
    },
  });
};

export const useUpdateEducationCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEducationCategoryDTO }) =>
      updateEducationCategory(id, data),
    onSuccess: (updated) => {
      queryClient.setQueryData(educationKeys.category(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: educationKeys.categories() });
    },
  });
};

export const useDeleteEducationCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteEducationCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: educationKeys.categories() });
    },
  });
};

export const useEducationItems = (categoryId?: string) => {
  return useQuery({
    queryKey: categoryId ? educationKeys.itemsByCategory(categoryId) : educationKeys.items(),
    queryFn: () => getEducationItems(categoryId),
    staleTime: 1000 * 60 * 5,
  });
};

export const useEducationItem = (id: string | null) => {
  return useQuery({
    queryKey: educationKeys.item(id!),
    queryFn: () => getEducationItemById(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateEducationItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateEducationItemDTO) => createEducationItem(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: educationKeys.items() });
    },
  });
};

export const useUpdateEducationItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEducationItemDTO }) =>
      updateEducationItem(id, data),
    onSuccess: (updated) => {
      queryClient.setQueryData(educationKeys.item(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: educationKeys.items() });
    },
  });
};

export const useDeleteEducationItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteEducationItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: educationKeys.items() });
    },
  });
};


