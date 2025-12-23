/**
 * Status/Stage Service Layer
 */

import { Stage, CreateStageDTO, UpdateStageDTO } from '../schemas/statusSchema';
import { storage, STORAGE_KEYS } from '../../utils/storage';

const delay = (ms: number = Math.random() * 500 + 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

const DEFAULT_STAGES: Stage[] = [
  { id: '1', name: 'NEW', color: '#6366f1' },
  { id: '2', name: 'CONTACTED', color: '#0ea5e9' },
  { id: '3', name: 'PHOTOS_REQUESTED', color: '#a855f7' },
  { id: '4', name: 'QUOTE_SENT', color: '#f59e0b' },
  { id: '5', name: 'DEPOSIT_RECEIVED', color: '#10b981' },
  { id: '6', name: 'AWAITING_SURGERY', color: '#f43f5e' },
  { id: '7', name: 'DISCHARGED', color: '#64748b' }
];

export const getStages = async (): Promise<Stage[]> => {
  await delay();
  
  const saved = storage.get<Stage[]>(STORAGE_KEYS.STATUS_STAGES, []);
  return saved.length > 0 ? saved : DEFAULT_STAGES;
};

export const getStageById = async (id: string): Promise<Stage | null> => {
  await delay();
  
  const stages = await getStages();
  return stages.find(s => s.id === id) || null;
};

export const createStage = async (data: CreateStageDTO): Promise<Stage> => {
  await delay();
  
  const stages = await getStages();
  const newStage: Stage = {
    ...data,
    id: `stage_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: data.name.toUpperCase().replace(/\s+/g, '_'),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  const updatedStages = [...stages, newStage];
  storage.set(STORAGE_KEYS.STATUS_STAGES, updatedStages);
  
  return newStage;
};

export const updateStage = async (id: string, data: UpdateStageDTO): Promise<Stage> => {
  await delay();
  
  const stages = await getStages();
  const stageIndex = stages.findIndex(s => s.id === id);
  
  if (stageIndex === -1) {
    throw new Error(`Stage with id ${id} not found`);
  }
  
  const updatedStage: Stage = {
    ...stages[stageIndex],
    ...data,
    id,
    name: data.name ? data.name.toUpperCase().replace(/\s+/g, '_') : stages[stageIndex].name,
    updatedAt: new Date().toISOString()
  };
  
  stages[stageIndex] = updatedStage;
  storage.set(STORAGE_KEYS.STATUS_STAGES, stages);
  
  return updatedStage;
};

export const deleteStage = async (id: string): Promise<void> => {
  await delay();
  
  const stages = await getStages();
  const filteredStages = stages.filter(s => s.id !== id);
  storage.set(STORAGE_KEYS.STATUS_STAGES, filteredStages);
};


