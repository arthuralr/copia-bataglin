'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { User, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import type { UserProfile } from '@/types';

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

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const loggedInUser = sessionStorage.getItem('loggedInUser');
      if (loggedInUser) {
        const { user, userProfile } = JSON.parse(loggedInUser);
        setUser(user);
        setUserProfile(userProfile);
      }
    } catch (error) {
        console.error("Failed to parse user from sessionStorage", error);
        sessionStorage.removeItem('loggedInUser');
    }
    setLoading(false);
  }, []);

  const login = (email: string, pass: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      setLoading(true);
      if (email === 'admbataglin@gmail.com' && pass === '12345678') {
        const adminProfile: UserProfile = {
          uid: 'hardcoded-admin-uid',
          name: 'Admin Padrão',
          email: 'admbataglin@gmail.com',
          role: 'admin',
        };
        const simulatedUser = { uid: adminProfile.uid, email: adminProfile.email } as User;
        
        setUser(simulatedUser);
        setUserProfile(adminProfile);
        
        try {
          sessionStorage.setItem('loggedInUser', JSON.stringify({ user: simulatedUser, userProfile: adminProfile }));
        } catch (error) {
          console.error("Failed to set user in sessionStorage", error);
        }

        setLoading(false);
        resolve();
      } else {
        setLoading(false);
        reject(new Error('Credenciais incorretas'));
      }
    });
  };

  const logout = async (): Promise<void> => {
    setUser(null);
    setUserProfile(null);
    try {
      sessionStorage.removeItem('loggedInUser');
      await signOut(auth); // Still sign out from firebase if a session exists
    } catch (err) {
      console.error("Logout error", err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);