import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PersonRef } from '../types/Wizard';

interface DirectoryUser {
  userId: string;
  handle?: string;
  name: string;
  email?: string;
  phone?: string;
  ipi?: string;
  pro?: string;
  publisher?: string;
}

interface DirectoryStore {
  users: DirectoryUser[];
  
  // Actions
  search: (query: string) => PersonRef[];
  getByUserId: (userId: string) => PersonRef | undefined;
  addUser: (user: DirectoryUser) => void;
}

// Seed data for testing
const seedUsers: DirectoryUser[] = [
  {
    userId: 'user-1',
    handle: '@johndoe',
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1-555-0123',
    ipi: '123456789',
    pro: 'ASCAP',
    publisher: 'Universal Music Publishing',
  },
  {
    userId: 'user-2',
    handle: '@jansmith',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    phone: '+1-555-0456',
    ipi: '987654321',
    pro: 'BMI',
  },
  {
    userId: 'user-3',
    handle: '@mikemusic',
    name: 'Mike Johnson',
    email: 'mike.johnson@musicco.com',
    ipi: '456789123',
    pro: 'SESAC',
    publisher: 'Sony Music Publishing',
  },
  {
    userId: 'user-4',
    name: 'Sarah Williams',
    email: 'sarah.w@indie.com',
    phone: '+1-555-0789',
  },
  {
    userId: 'user-5',
    handle: '@alexbeat',
    name: 'Alex Thompson',
    phone: '+44-20-7946-0958',
    ipi: '789123456',
  },
];

const normalizeQuery = (query: string): string => {
  return query.toLowerCase().trim();
};

const normalizePhone = (phone: string): string => {
  return phone.replace(/\D/g, '');
};

const normalizeIpi = (ipi: string): string => {
  return ipi.toUpperCase().trim();
};

export const useDirectoryStore = create<DirectoryStore>()(
  persist(
    (set, get) => ({
      users: seedUsers,
      
      search: (query: string): PersonRef[] => {
        const { users } = get();
        const normalizedQuery = normalizeQuery(query);
        
        if (!normalizedQuery) return [];
        
        const results = users.filter(user => {
          // Handle search (@handle)
          if (normalizedQuery.startsWith('@')) {
            return user.handle && normalizeQuery(user.handle).includes(normalizedQuery);
          }
          
          // Email search (contains @ and .)
          if (normalizedQuery.includes('@') && normalizedQuery.includes('.')) {
            return user.email && normalizeQuery(user.email).includes(normalizedQuery);
          }
          
          // Phone search (10+ digits)
          const queryDigits = normalizePhone(normalizedQuery);
          if (queryDigits.length >= 10) {
            return user.phone && normalizePhone(user.phone).includes(queryDigits);
          }
          
          // IPI search (9-11 alphanumeric)
          if (/^[a-zA-Z0-9]{9,11}$/.test(normalizedQuery)) {
            return user.ipi && normalizeIpi(user.ipi).includes(normalizeIpi(normalizedQuery));
          }
          
          // Name search (default)
          return normalizeQuery(user.name).includes(normalizedQuery);
        });
        
        // Convert to PersonRef format
        return results.map(user => ({
          kind: 'user' as const,
          userId: user.userId,
          handle: user.handle,
          name: user.name,
          email: user.email,
          phone: user.phone,
          ipi: user.ipi,
          pro: user.pro,
          publisher: user.publisher,
        }));
      },
      
      getByUserId: (userId: string): PersonRef | undefined => {
        const { users } = get();
        const user = users.find(u => u.userId === userId);
        
        if (!user) return undefined;
        
        return {
          kind: 'user',
          userId: user.userId,
          handle: user.handle,
          name: user.name,
          email: user.email,
          phone: user.phone,
          ipi: user.ipi,
          pro: user.pro,
          publisher: user.publisher,
        };
      },
      
      addUser: (user: DirectoryUser) => {
        set(state => ({
          users: [...state.users, user],
        }));
      },
    }),
    {
      name: 'directory-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);