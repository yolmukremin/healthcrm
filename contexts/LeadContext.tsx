
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { Lead, LeadStage, LeadItem, CustomerDocument } from '../types';
import { MOCK_LEADS } from '../constants';
import { storage, STORAGE_KEYS } from '../utils/storage';

interface LeadContextType {
  leads: Lead[];
  updateLeadStage: (id: string, stage: string) => void;
  bulkAssignLeads: (ids: string[], agentId: string) => void;
  updateLeadItems: (id: string, items: LeadItem[]) => void;
  updateLeadDocuments: (id: string, documents: CustomerDocument[]) => void;
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

const LeadContext = createContext<LeadContextType | undefined>(undefined);

export const LeadProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = storage.get<Lead[]>(STORAGE_KEYS.LEADS, []);
    return saved.length > 0 ? saved : MOCK_LEADS;
  });

  useEffect(() => {
    storage.set(STORAGE_KEYS.LEADS, leads);
  }, [leads]);

  const updateLeadStage = (id: string, stage: string) => {
    setLeads(prev => prev.map(l => l.id === id ? { 
      ...l, 
      stage, 
      updatedAt: new Date().toISOString() 
    } : l));
  };

  const bulkAssignLeads = (ids: string[], agentId: string) => {
    setLeads(prev => prev.map(l => ids.includes(l.id) ? { 
      ...l, 
      assignedRepId: agentId, 
      updatedAt: new Date().toISOString() 
    } : l));
  };

  const updateLeadItems = (id: string, items: LeadItem[]) => {
    setLeads(prev => prev.map(l => {
      if (l.id === id) {
        const totalValue = items.reduce((sum, item) => sum + item.price, 0);
        return { 
          ...l, 
          items, 
          estimatedValue: totalValue, 
          updatedAt: new Date().toISOString() 
        };
      }
      return l;
    }));
  };

  const updateLeadDocuments = (id: string, documents: CustomerDocument[]) => {
    setLeads(prev => prev.map(l => {
      if (l.id === id) {
        return { 
          ...l, 
          documents, 
          updatedAt: new Date().toISOString() 
        };
      }
      return l;
    }));
  };

  const addLead = (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newLead: Lead = {
      ...leadData,
      id: 'lead_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setLeads(prev => [newLead, ...prev]);
    return newLead;
  };

  return (
    <LeadContext.Provider value={{ leads, updateLeadStage, bulkAssignLeads, updateLeadItems, updateLeadDocuments, addLead }}>
      {children}
    </LeadContext.Provider>
  );
};

export const useLeads = () => {
  const context = useContext(LeadContext);
  if (!context) throw new Error('useLeads must be used within LeadProvider');
  return context;
};
