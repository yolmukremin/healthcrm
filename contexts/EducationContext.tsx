
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { EducationCategory, EducationItem, EducationDocument } from '../types';
import { MOCK_EDUCATION_CATEGORIES, MOCK_EDUCATION_ITEMS } from '../constants';

interface EducationContextType {
  categories: EducationCategory[];
  items: EducationItem[];
  addCategory: (cat: Omit<EducationCategory, 'id'>) => void;
  deleteCategory: (id: string) => void;
  addItem: (item: Omit<EducationItem, 'id'>) => void;
  updateItem: (id: string, item: Omit<EducationItem, 'id'>) => void;
  deleteItem: (id: string) => void;
}

const EducationContext = createContext<EducationContextType | undefined>(undefined);

export const EducationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [categories, setCategories] = useState<EducationCategory[]>(MOCK_EDUCATION_CATEGORIES);
  const [items, setItems] = useState<EducationItem[]>(MOCK_EDUCATION_ITEMS);

  const addCategory = (cat: Omit<EducationCategory, 'id'>) => {
    const newCat = { ...cat, id: Math.random().toString(36).substr(2, 9) };
    setCategories([...categories, newCat]);
  };

  const deleteCategory = (id: string) => setCategories(prev => prev.filter(c => c.id !== id));

  const addItem = (item: Omit<EducationItem, 'id'>) => {
    const newItem = { ...item, id: Math.random().toString(36).substr(2, 9) };
    setItems([...items, newItem]);
  };

  const updateItem = (id: string, item: Omit<EducationItem, 'id'>) => {
    setItems(prev => prev.map(i => i.id === id ? { ...item, id } : i));
  };

  const deleteItem = (id: string) => setItems(prev => prev.filter(i => i.id !== id));

  return (
    <EducationContext.Provider value={{ categories, items, addCategory, deleteCategory, addItem, updateItem, deleteItem }}>
      {children}
    </EducationContext.Provider>
  );
};

export const useEducation = () => {
  const context = useContext(EducationContext);
  if (!context) throw new Error('useEducation must be used within EducationProvider');
  return context;
};
