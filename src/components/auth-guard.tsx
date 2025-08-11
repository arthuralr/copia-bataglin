'use client';

import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from './ui/skeleton';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();

  const isAuthenticated = !!user;

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
    // Special case for system admin, as it won't have a real user profile from firebase
     if (!loading && user?.email === 'admin@gmail.com' && !userProfile) {
        return;
    }

  }, [isAuthenticated, loading, router, user, userProfile]);

  if (loading || !isAuthenticated) {
    return (
       <div className="flex flex-col items-center justify-center min-h-screen">
         <Skeleton className="h-12 w-1/2 mb-4" />
         <Skeleton className="w-full max-w-4xl h-96" />
       </div>
    )
  }
  
  if (!userProfile && user?.email !== 'admin@gmail.com') {
     return (
       <div className="flex flex-col items-center justify-center min-h-screen">
         <Skeleton className="h-12 w-1/2 mb-4" />
         <p>Carregando perfil do usuário...</p>
         <Skeleton className="w-full max-w-4xl h-96" />
       </div>
    )
  }

  return <>{children}</>;
}
