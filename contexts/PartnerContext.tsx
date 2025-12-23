
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Hospital, Hotel, Doctor, TransportPartner } from '../types';

interface PartnerContextType {
  hospitals: Hospital[];
  hotels: Hotel[];
  doctors: Doctor[];
  transports: TransportPartner[];
  addPartner: (type: 'hospital' | 'hotel' | 'doctor' | 'transport', data: any) => void;
  updatePartner: (type: 'hospital' | 'hotel' | 'doctor' | 'transport', id: string, data: any) => void;
  deletePartner: (type: 'hospital' | 'hotel' | 'doctor' | 'transport', id: string) => void;
}

const PartnerContext = createContext<PartnerContextType | undefined>(undefined);

export const PartnerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [hospitals, setHospitals] = useState<Hospital[]>([
    { id: 'h1', name: 'Acibadem Maslak', location: 'Istanbul' },
    { id: 'h2', name: 'Memorial Sisli', location: 'Istanbul' }
  ]);
  const [hotels, setHotels] = useState<Hotel[]>([
    { id: 'hot1', name: 'Ritz Carlton', stars: 5 },
    { id: 'hot2', name: 'Swissotel Bosphorus', stars: 5 }
  ]);
  const [doctors, setDoctors] = useState<Doctor[]>([
    { id: 'd1', name: 'Dr. Ahmet Yilmaz', specialty: 'Rhinoplasty' },
    { id: 'd2', name: 'Dr. Sarah Smith', specialty: 'Hair Transplant' }
  ]);
  const [transports, setTransports] = useState<TransportPartner[]>([
    { id: 't1', name: 'Turkish Airlines', type: 'AIRLINE' },
    { id: 't2', name: 'VIP Transfer Plus', type: 'TRANSFER_VIP' }
  ]);

  const addPartner = (type: string, data: any) => {
    const newPartner = { ...data, id: Math.random().toString(36).substr(2, 9) };
    if (type === 'hospital') setHospitals([...hospitals, newPartner]);
    if (type === 'hotel') setHotels([...hotels, newPartner]);
    if (type === 'doctor') setDoctors([...doctors, newPartner]);
    if (type === 'transport') setTransports([...transports, newPartner]);
  };

  const updatePartner = (type: string, id: string, data: any) => {
    if (type === 'hospital') setHospitals(hospitals.map(p => p.id === id ? { ...p, ...data } : p));
    if (type === 'hotel') setHotels(hotels.map(p => p.id === id ? { ...p, ...data } : p));
    if (type === 'doctor') setDoctors(doctors.map(p => p.id === id ? { ...p, ...data } : p));
    if (type === 'transport') setTransports(transports.map(p => p.id === id ? { ...p, ...data } : p));
  };

  const deletePartner = (type: string, id: string) => {
    if (type === 'hospital') setHospitals(hospitals.filter(p => p.id !== id));
    if (type === 'hotel') setHotels(hotels.filter(p => p.id !== id));
    if (type === 'doctor') setDoctors(doctors.filter(p => p.id !== id));
    if (type === 'transport') setTransports(transports.filter(p => p.id !== id));
  };

  return (
    <PartnerContext.Provider value={{ hospitals, hotels, doctors, transports, addPartner, updatePartner, deletePartner }}>
      {children}
    </PartnerContext.Provider>
  );
};

export const usePartners = () => {
  const context = useContext(PartnerContext);
  if (!context) throw new Error('usePartners must be used within PartnerProvider');
  return context;
};
