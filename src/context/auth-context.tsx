'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { User } from 'firebase/auth'; // Keep type for compatibility
import type { UserProfile } from '@/types';
import { useRouter } from 'next/navigation';
import useLocalStorage from '@/hooks/use-local-storage';


interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
});

const FAKE_ADMIN_USER = {
    uid: 'admin-user-uid',
    email: 'admbataglin@gmail.com',
    displayName: 'Admin Bataglin',
} as User;

const FAKE_ADMIN_PROFILE: UserProfile = {
    uid: 'admin-user-uid',
    name: 'Admin',
    email: 'admbataglin@gmail.com',
    role: 'admin',
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useLocalStorage<User | null>('auth-user', null);
  const [userProfile, setUserProfile] = useLocalStorage<UserProfile | null>('auth-user-profile', null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();


  useEffect(() => {
    // Simulate auth check
    if (user && userProfile) {
        setUser(user);
        setUserProfile(userProfile);
    }
    setLoading(false);
  }, [user, userProfile]);
  
  const login = async (email: string, pass: string): Promise<void> => {
    setLoading(true);
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const adminEmail = process.env.ADMIN_EMAIL;
            const adminPass = process.env.ADMIN_PASSWORD;

            if (email === adminEmail && pass === adminPass) {
                setUser(FAKE_ADMIN_USER);
                setUserProfile(FAKE_ADMIN_PROFILE);
                setLoading(false);
                resolve();
            } else {
                setLoading(false);
                reject(new Error('Credenciais incorretas ou usuário não encontrado.'));
            }
        }, 500); // Simulate network delay
    });
  };

  const logout = async (): Promise<void> => {
    setUser(null);
    setUserProfile(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
