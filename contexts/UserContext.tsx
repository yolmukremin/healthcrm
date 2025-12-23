
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { User, Role, UserPermissions } from '../types';
import { MOCK_USERS } from '../constants';

interface UserContextType {
  users: User[];
  addUser: (userData: Partial<User> & { password?: string }) => void;
  updateUser: (id: string, userData: Partial<User>) => void;
  deleteUser: (id: string) => void;
  changePassword: (id: string, newPass: string) => void;
  updateUserPermissions: (userId: string, permissions: UserPermissions) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(MOCK_USERS);

  const addUser = (userData: any) => {
    const newUser: User = {
      ...userData,
      id: 'u' + (users.length + 1),
      status: 'ACTIVE',
      avatarUrl: `https://i.pravatar.cc/150?u=${users.length + 1}`
    };
    setUsers([...users, newUser]);
  };

  const updateUser = (id: string, userData: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...userData } : u));
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const changePassword = (id: string, newPass: string) => {
    console.log(`Password changed for user ${id} to ${newPass}`);
    // In a real app, you would send this to the backend
  };

  const updateUserPermissions = (userId: string, permissions: UserPermissions) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, customPermissions: permissions } : u));
  };

  return (
    <UserContext.Provider value={{ users, addUser, updateUser, deleteUser, changePassword, updateUserPermissions }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUsers = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUsers must be used within UserProvider');
  return context;
};
