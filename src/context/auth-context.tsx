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
        
        // Base system user bypasses database check
        if (user.email === 'admin@gmail.com') {
          setUserProfile({
            uid: user.uid,
            name: 'Admin',
            email: user.email,
            role: 'admin',
          });
          setLoading(false);
          return;
        }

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
    if (email === 'admin@gmail.com' && pass === '12345678') {
      try {
        // Attempt to sign in first
        return await signInWithEmailAndPassword(auth, email, pass);
      } catch (error: any) {
        // If the user does not exist, create it
        if (error.code === 'auth/user-not-found') {
          return await createUserWithEmailAndPassword(auth, email, pass);
        }
        // For other errors (like wrong password), re-throw the error
        throw error;
      }
    }
    // For any other user, just attempt to sign in
    return signInWithEmailAndPassword(auth, email, pass);
  };

  const logout = () => {
    return signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
