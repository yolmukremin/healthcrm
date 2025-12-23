/**
 * Expense Service Layer
 */

import { Expense, CreateExpenseDTO, UpdateExpenseDTO } from '../schemas/expenseSchema';
import { storage, STORAGE_KEYS } from '../../utils/storage';
import { REALISTIC_MOCK_EXPENSES } from './mockExpenses';

const delay = (ms: number = Math.random() * 500 + 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

export const getExpenses = async (filters?: {
  category?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<Expense[]> => {
  await delay();
  
  const saved = storage.get<Expense[]>(STORAGE_KEYS.EXPENSES, []);
  let expenses: Expense[] = saved.length > 0 ? saved : REALISTIC_MOCK_EXPENSES;
  
  if (filters) {
    if (filters.category && filters.category !== 'all') {
      expenses = expenses.filter(e => e.category === filters.category);
    }
    if (filters.status && filters.status !== 'all') {
      expenses = expenses.filter(e => e.status === filters.status);
    }
    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      expenses = expenses.filter(e => new Date(e.date) >= fromDate);
    }
    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo);
      toDate.setHours(23, 59, 59, 999);
      expenses = expenses.filter(e => new Date(e.date) <= toDate);
    }
  }
  
  return expenses;
};

export const getExpenseById = async (id: string): Promise<Expense | null> => {
  await delay();
  
  const saved = storage.get<Expense[]>(STORAGE_KEYS.EXPENSES, []);
  const expenses: Expense[] = saved.length > 0 ? saved : REALISTIC_MOCK_EXPENSES;
  return expenses.find(e => e.id === id) || null;
};

export const createExpense = async (data: CreateExpenseDTO): Promise<Expense> => {
  await delay();
  
  const newExpense: Expense = {
    ...data,
    id: `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    status: data.status || 'PENDING',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  const saved = storage.get<Expense[]>(STORAGE_KEYS.EXPENSES, []);
  const expenses: Expense[] = saved.length > 0 ? saved : REALISTIC_MOCK_EXPENSES;
  
  const updated = [newExpense, ...expenses];
  storage.set(STORAGE_KEYS.EXPENSES, updated);
  
  return newExpense;
};

export const updateExpense = async (id: string, data: UpdateExpenseDTO): Promise<Expense> => {
  await delay();
  
  const saved = storage.get<Expense[]>(STORAGE_KEYS.EXPENSES, []);
  const expenses: Expense[] = saved.length > 0 ? saved : REALISTIC_MOCK_EXPENSES;
  
  const index = expenses.findIndex(e => e.id === id);
  if (index === -1) {
    throw new Error(`Expense with id ${id} not found`);
  }
  
  const updated: Expense = {
    ...expenses[index],
    ...data,
    id,
    updatedAt: new Date().toISOString()
  };
  
  expenses[index] = updated;
  storage.set(STORAGE_KEYS.EXPENSES, expenses);
  
  return updated;
};

export const deleteExpense = async (id: string): Promise<void> => {
  await delay();
  
  const saved = storage.get<Expense[]>(STORAGE_KEYS.EXPENSES, []);
  const expenses: Expense[] = saved.length > 0 ? saved : REALISTIC_MOCK_EXPENSES;
  
  const filtered = expenses.filter(e => e.id !== id);
  storage.set(STORAGE_KEYS.EXPENSES, filtered);
};


