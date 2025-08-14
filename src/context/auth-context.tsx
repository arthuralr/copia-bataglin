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
        // Simplified profile for hardcoded user
        const hardcodedProfile: UserProfile = {
            uid: user.uid,
            name: 'Admin Bataglin',
            email: user.email!,
            role: 'admin',
        };
        setUserProfile(hardcodedProfile);
        
        // Ensure profile exists in DB for other parts of the app if needed, but don't block loading
        const db = getDatabase(app);
        const userRef = ref(db, `users/${user.uid}`);
        set(userRef, hardcodedProfile);

        setLoading(false);
      } else {
        setUser(null);
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    // Hardcoded user check
    if (email === 'admbataglin@gmail.com' && pass === '12345678') {
        try {
            // We still use Firebase Auth to get a valid session `user` object
            const userCredential = await signInWithEmailAndPassword(auth, email, pass);
            return userCredential;
        } catch (error: any) {
            if (error.code === 'auth/user-not-found') {
                // If the user doesn't exist in Firebase Auth, create it.
                return await createUserWithEmailAndPassword(auth, email, pass);
            }
            // For other errors (like wrong password), re-throw
            setLoading(false);
            throw error;
        }
    } else {
        setLoading(false);
        // Throw an error for any other credentials
        throw new Error("Invalid credentials");
    }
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
