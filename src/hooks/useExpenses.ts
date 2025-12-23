/**
 * TanStack Query Hooks for Expenses
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense
} from '../services/expenseService';
import { CreateExpenseDTO, UpdateExpenseDTO } from '../schemas/expenseSchema';

export const expenseKeys = {
  all: ['expenses'] as const,
  lists: () => [...expenseKeys.all, 'list'] as const,
  list: (filters?: any) => [...expenseKeys.lists(), filters] as const,
  details: () => [...expenseKeys.all, 'detail'] as const,
  detail: (id: string) => [...expenseKeys.details(), id] as const,
};

export const useExpenses = (filters?: {
  category?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}) => {
  return useQuery({
    queryKey: expenseKeys.list(filters),
    queryFn: () => getExpenses(filters),
    staleTime: 1000 * 60 * 5,
  });
};

export const useExpense = (id: string | null) => {
  return useQuery({
    queryKey: expenseKeys.detail(id!),
    queryFn: () => getExpenseById(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateExpense = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateExpenseDTO) => createExpense(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.lists() });
    },
  });
};

export const useUpdateExpense = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateExpenseDTO }) =>
      updateExpense(id, data),
    onSuccess: (updated) => {
      queryClient.setQueryData(expenseKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: expenseKeys.lists() });
    },
  });
};

export const useDeleteExpense = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteExpense(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.lists() });
    },
  });
};


