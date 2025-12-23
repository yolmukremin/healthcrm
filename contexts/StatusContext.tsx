
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { StageConfig, LeadStage } from '../types';

interface StatusContextType {
  stages: StageConfig[];
  addStage: (name: string, color: string) => void;
  updateStage: (id: string, name: string, color: string) => void;
  deleteStage: (id: string) => void;
  getStageColor: (name: string) => string;
}

const DEFAULT_STAGES: StageConfig[] = [
  { id: '1', name: LeadStage.NEW, color: '#6366f1' }, // Indigo
  { id: '2', name: LeadStage.CONTACTED, color: '#0ea5e9' }, // Sky
  { id: '3', name: LeadStage.PHOTOS_REQUESTED, color: '#a855f7' }, // Purple
  { id: '4', name: LeadStage.QUOTE_SENT, color: '#f59e0b' }, // Amber
  { id: '5', name: LeadStage.DEPOSIT_RECEIVED, color: '#10b981' }, // Emerald
  { id: '6', name: LeadStage.AWAITING_SURGERY, color: '#f43f5e' }, // Rose
  { id: '7', name: LeadStage.DISCHARGED, color: '#64748b' }, // Slate
];

const StatusContext = createContext<StatusContextType | undefined>(undefined);

export const StatusProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [stages, setStages] = useState<StageConfig[]>(DEFAULT_STAGES);

  const addStage = (name: string, color: string) => {
    const newStage: StageConfig = {
      id: Math.random().toString(36).substr(2, 9),
      name: name.toUpperCase().replace(/\s+/g, '_'),
      color
    };
    setStages([...stages, newStage]);
  };

  const updateStage = (id: string, name: string, color: string) => {
    setStages(prev => prev.map(s => s.id === id ? { ...s, name: name.toUpperCase().replace(/\s+/g, '_'), color } : s));
  };

  const deleteStage = (id: string) => {
    setStages(prev => prev.filter(s => s.id !== id));
  };

  const getStageColor = (name: string) => {
    return stages.find(s => s.name === name)?.color || '#6366f1';
  };

  return (
    <StatusContext.Provider value={{ stages, addStage, updateStage, deleteStage, getStageColor }}>
      {children}
    </StatusContext.Provider>
  );
};

export const useStatus = () => {
  const context = useContext(StatusContext);
  if (context === undefined) {
    throw new Error('useStatus must be used within a StatusProvider');
  }
  return context;
};
