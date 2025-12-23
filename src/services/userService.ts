/**
 * User Service Layer
 */

import { User, CreateUserDTO, UpdateUserDTO, ChangePasswordDTO } from '../schemas/userSchema';
import { storage, STORAGE_KEYS } from '../../utils/storage';
import { REALISTIC_MOCK_USERS } from './mockUsers';

const delay = (ms: number = Math.random() * 500 + 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

export const getUsers = async (filters?: {
  role?: string;
  status?: string;
}): Promise<User[]> => {
  await delay();
  
  const saved = storage.get<User[]>(STORAGE_KEYS.USERS, []);
  let users: User[] = saved.length > 0 ? saved : REALISTIC_MOCK_USERS;
  
  if (filters) {
    if (filters.role && filters.role !== 'all') {
      users = users.filter(u => u.role === filters.role);
    }
    if (filters.status && filters.status !== 'all') {
      users = users.filter(u => u.status === filters.status);
    }
  }
  
  return users;
};

export const getUserById = async (id: string): Promise<User | null> => {
  await delay();
  
  const saved = storage.get<User[]>(STORAGE_KEYS.USERS, []);
  const users: User[] = saved.length > 0 ? saved : REALISTIC_MOCK_USERS;
  const user = users.find(u => u.id === id);
  
  return user || null;
};

export const createUser = async (data: CreateUserDTO): Promise<User> => {
  await delay();
  
  const newUser: User = {
    ...data,
    id: `u${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    status: data.status || 'ACTIVE',
    avatarUrl: data.avatarUrl || `https://i.pravatar.cc/150?u=${data.email}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  const saved = storage.get<User[]>(STORAGE_KEYS.USERS, []);
  const users: User[] = saved.length > 0 ? saved : REALISTIC_MOCK_USERS;
  
  const updatedUsers = [newUser, ...users];
  storage.set(STORAGE_KEYS.USERS, updatedUsers);
  
  return newUser;
};

export const updateUser = async (id: string, data: UpdateUserDTO): Promise<User> => {
  await delay();
  
  const saved = storage.get<User[]>(STORAGE_KEYS.USERS, []);
  const users: User[] = saved.length > 0 ? saved : REALISTIC_MOCK_USERS;
  
  const userIndex = users.findIndex(u => u.id === id);
  if (userIndex === -1) {
    throw new Error(`User with id ${id} not found`);
  }
  
  const updatedUser: User = {
    ...users[userIndex],
    ...data,
    id,
    updatedAt: new Date().toISOString()
  };
  
  users[userIndex] = updatedUser;
  storage.set(STORAGE_KEYS.USERS, users);
  
  return updatedUser;
};

export const deleteUser = async (id: string): Promise<void> => {
  await delay();
  
  const saved = storage.get<User[]>(STORAGE_KEYS.USERS, []);
  const users: User[] = saved.length > 0 ? saved : REALISTIC_MOCK_USERS;
  
  const filteredUsers = users.filter(u => u.id !== id);
  storage.set(STORAGE_KEYS.USERS, filteredUsers);
};

export const changePassword = async (data: ChangePasswordDTO): Promise<void> => {
  await delay();
  // In a real app, this would call the backend API
  console.log(`Password changed for user ${data.userId}`);
};

export const updateUserPermissions = async (
  userId: string,
  permissions: User['customPermissions']
): Promise<User> => {
  return updateUser(userId, { customPermissions: permissions });
};


