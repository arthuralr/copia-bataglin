'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { User, signOut, signInWithEmailAndPassword, onAuthStateChanged, createUserWithEmailAndPassword } from 'firebase/auth';
import { app, auth } from '@/lib/firebase';
import type { UserProfile } from '@/types';
import { getDatabase, ref, get, set } from 'firebase/database';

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
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        const db = getDatabase(app);
        const userRef = ref(db, `users/${user.uid}`);
        const snapshot = await get(userRef);
        if (snapshot.exists()) {
          setUserProfile({ uid: user.uid, ...snapshot.val() });
        } else {
           // Handle case where user exists in Auth but not in DB
           setUserProfile(null);
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string): Promise<void> => {
    setLoading(true);
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, pass);
        const loggedInUser = userCredential.user;
        
        const db = getDatabase(app);
        const userRef = ref(db, `users/${loggedInUser.uid}`);
        const snapshot = await get(userRef);

        if (snapshot.exists()) {
            setUser(loggedInUser);
            setUserProfile({ uid: loggedInUser.uid, ...snapshot.val() });
        } else {
            // If user has auth but no profile in DB, treat as error
            await signOut(auth);
            throw new Error("Perfil de usuário não encontrado no banco de dados.");
        }
    } catch (error: any) {
        // Special case: If admin login fails, try to create the admin user once.
        if (error.code === 'auth/user-not-found' && email === 'admbataglin@gmail.com') {
          try {
            const adminCredential = await createUserWithEmailAndPassword(auth, email, pass);
            const adminUser = adminCredential.user;
            const db = getDatabase(app);
            const userRef = ref(db, `users/${adminUser.uid}`);
            const adminProfile: Omit<UserProfile, 'uid'> = { name: 'Admin', email, role: 'admin'};
            await set(userRef, adminProfile);
            setUser(adminUser);
            setUserProfile({ uid: adminUser.uid, ...adminProfile});
            return; // Successfully created and logged in
          } catch (creationError) {
             console.error("Admin user creation failed:", creationError);
             throw new Error('Falha ao criar o usuário administrador inicial.');
          } finally {
            setLoading(false);
          }
        }
        
        console.error("Login failed:", error);
        throw new Error('Credenciais incorretas ou usuário não encontrado.');
    } finally {
        setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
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
