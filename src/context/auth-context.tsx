'use client';

import { createContext, useContext, useEffect, useState, Dispatch, SetStateAction } from 'react';
import { onAuthStateChanged, User, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, app } from '@/lib/firebase';
import { getDatabase, ref, onValue, set } from 'firebase/database';
import type { UserProfile } from '@/types';


interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<any>;
  logout: () => Promise<any>;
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
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      if (user) {
        setUser(user);
        const db = getDatabase(app);
        const userRef = ref(db, `users/${user.uid}`);
        
        onValue(userRef, (snapshot) => {
          const profile = snapshot.val();
          if (profile) {
            setUserProfile({ uid: user.uid, ...profile });
          } else {
             // This case handles user creation via Auth but not yet in RTDB.
             // e.g. first-time admin login.
             const defaultAdminProfile: Omit<UserProfile, 'uid'> = {
                name: user.email?.split('@')[0] || 'Admin User',
                email: user.email!,
                role: 'admin'
             };
             set(userRef, defaultAdminProfile);
             setUserProfile({uid: user.uid, ...defaultAdminProfile});
          }
          setLoading(false);
        }, (error) => {
            console.error("Error fetching user profile:", error);
            setLoading(false);
        });

      } else {
        setUser(null);
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    // Special case for the system base admin
    if (email === 'admin@gmail.com' && pass === '12345678') {
      setUser({ email } as User); // Mock user object
      setUserProfile({
        uid: 'system-admin',
        name: 'Admin',
        email: email,
        role: 'admin',
      });
      setLoading(false);
      return Promise.resolve(); // Bypass Firebase
    }
    
    // For any other user, just attempt to sign in
    return signInWithEmailAndPassword(auth, email, pass);
  };

  const logout = () => {
    // If it was the special admin, just clear the state
    if (user?.email === 'admin@gmail.com' && !user.uid) {
        setUser(null);
        setUserProfile(null);
        return Promise.resolve();
    }
    return signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
