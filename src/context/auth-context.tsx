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
          } else if (user.email === 'admin@gmail.com') {
             // This case handles the special admin user if their profile isn't in RTDB
             const adminProfile = {
                uid: user.uid,
                name: 'Admin',
                email: user.email,
                role: 'admin' as const,
             };
             // Ensure the profile is in the database for consistency
             set(userRef, adminProfile);
             setUserProfile(adminProfile);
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
        const adminProfile = {
            uid: 'admin-special-id',
            name: 'Admin',
            email: 'admin@gmail.com',
            role: 'admin' as const,
        };
        setUser({ email: 'admin@gmail.com' } as User); // Mock user object
        setUserProfile(adminProfile);
        setLoading(false);
        return Promise.resolve(); // Bypass Firebase and return a resolved promise
    }
    
    // For any other user, attempt to sign in or create if not exists.
    try {
        return await signInWithEmailAndPassword(auth, email, pass);
    } catch (error: any) {
        if (error.code === 'auth/user-not-found') {
            return await createUserWithEmailAndPassword(auth, email, pass);
        }
        throw error;
    }
  };

  const logout = () => {
     // Handle special admin user logout locally
    if (user?.email === 'admin@gmail.com' && !user.uid.startsWith('firebase-auth')) {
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
