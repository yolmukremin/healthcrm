/**
 * Education Service Layer
 */

import { EducationCategory, EducationItem, CreateEducationCategoryDTO, UpdateEducationCategoryDTO, CreateEducationItemDTO, UpdateEducationItemDTO } from '../schemas/educationSchema';
import { storage, STORAGE_KEYS } from '../../utils/storage';
import { REALISTIC_MOCK_EDUCATION_CATEGORIES, REALISTIC_MOCK_EDUCATION_ITEMS } from './mockEducation';

const delay = (ms: number = Math.random() * 500 + 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

// Categories
export const getEducationCategories = async (): Promise<EducationCategory[]> => {
  await delay();
  const saved = storage.get<EducationCategory[]>(STORAGE_KEYS.EDUCATION + '_categories', []);
  return saved.length > 0 ? saved : REALISTIC_MOCK_EDUCATION_CATEGORIES;
};

export const createEducationCategory = async (data: CreateEducationCategoryDTO): Promise<EducationCategory> => {
  await delay();
  const categories = await getEducationCategories();
  const newCategory: EducationCategory = {
    ...data,
    id: `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  const updated = [...categories, newCategory];
  storage.set(STORAGE_KEYS.EDUCATION + '_categories', updated);
  return newCategory;
};

export const updateEducationCategory = async (id: string, data: UpdateEducationCategoryDTO): Promise<EducationCategory> => {
  await delay();
  const categories = await getEducationCategories();
  const index = categories.findIndex(c => c.id === id);
  if (index === -1) throw new Error(`Category with id ${id} not found`);
  const updated: EducationCategory = { ...categories[index], ...data, id, updatedAt: new Date().toISOString() };
  categories[index] = updated;
  storage.set(STORAGE_KEYS.EDUCATION + '_categories', categories);
  return updated;
};

export const deleteEducationCategory = async (id: string): Promise<void> => {
  await delay();
  const categories = await getEducationCategories();
  const filtered = categories.filter(c => c.id !== id);
  storage.set(STORAGE_KEYS.EDUCATION + '_categories', filtered);
};

// Items
export const getEducationItems = async (categoryId?: string): Promise<EducationItem[]> => {
  await delay();
  const saved = storage.get<EducationItem[]>(STORAGE_KEYS.EDUCATION + '_items', []);
  let items = saved.length > 0 ? saved : REALISTIC_MOCK_EDUCATION_ITEMS;
  if (categoryId) items = items.filter(i => i.categoryId === categoryId);
  return items;
};

export const getEducationItemById = async (id: string): Promise<EducationItem | null> => {
  await delay();
  const items = await getEducationItems();
  return items.find(i => i.id === id) || null;
};

export const createEducationItem = async (data: CreateEducationItemDTO): Promise<EducationItem> => {
  await delay();
  const items = await getEducationItems();
  const newItem: EducationItem = {
    ...data,
    id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    documents: data.documents || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  const updated = [...items, newItem];
  storage.set(STORAGE_KEYS.EDUCATION + '_items', updated);
  return newItem;
};

export const updateEducationItem = async (id: string, data: UpdateEducationItemDTO): Promise<EducationItem> => {
  await delay();
  const items = await getEducationItems();
  const index = items.findIndex(i => i.id === id);
  if (index === -1) throw new Error(`Item with id ${id} not found`);
  const updated: EducationItem = { ...items[index], ...data, id, updatedAt: new Date().toISOString() };
  items[index] = updated;
  storage.set(STORAGE_KEYS.EDUCATION + '_items', items);
  return updated;
};

export const deleteEducationItem = async (id: string): Promise<void> => {
  await delay();
  const items = await getEducationItems();
  const filtered = items.filter(i => i.id !== id);
  storage.set(STORAGE_KEYS.EDUCATION + '_items', filtered);
};


