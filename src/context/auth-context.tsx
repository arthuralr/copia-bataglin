'use client';

import { createContext, useContext, useEffect, useState, Dispatch, SetStateAction } from 'react';
import { onAuthStateChanged, User, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth, app } from '@/lib/firebase';
import useLocalStorage from '@/hooks/use-local-storage';
import { getDatabase, ref, onValue, set } from 'firebase/database';
import type { UserProfile } from '@/types';


interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<any>;
  logout: () => Promise<any>;
  testUser: boolean;
  setTestUser?: Dispatch<SetStateAction<boolean>>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
  testUser: false,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [testUser, setTestUser] = useLocalStorage('testUser', false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // User is signed in, get their profile from Realtime DB
        const db = getDatabase(app);
        const userRef = ref(db, `users/${user.uid}`);
        onValue(userRef, (snapshot) => {
          const profile = snapshot.val();
          if (profile) {
            setUserProfile({ uid: user.uid, ...profile });
          } else {
            // Handle case where user exists in Auth but not in DB (e.g., first login for default admin)
            const defaultProfile = {
              name: user.email?.split('@')[0] || 'Admin',
              email: user.email!,
              role: 'admin', // Default to admin if not found, important for initial setup
            };
            set(userRef, defaultProfile);
            setUserProfile({ uid: user.uid, ...defaultProfile });
          }
          setLoading(false);
        });
      } else {
        // User is signed out
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    if (email === 'admin@gmail.com' && pass === '12345678') {
      try {
        return await signInWithEmailAndPassword(auth, email, pass);
      } catch (error: any) {
        if (error.code === 'auth/user-not-found') {
          // If default admin doesn't exist, create it
          return await auth.createUserWithEmailAndPassword(email, pass);
        }
        throw error;
      }
    }
    return signInWithEmailAndPassword(auth, email, pass);
  };

  const logout = () => {
    setTestUser(false);
    return signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, login, logout, testUser, setTestUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
