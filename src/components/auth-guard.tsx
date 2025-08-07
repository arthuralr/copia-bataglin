'use client';

import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from './ui/skeleton';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, userProfile, loading, testUser } = useAuth();
  const router = useRouter();

  const isAuthenticated = !!user || testUser;

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [user, testUser, loading, router, isAuthenticated]);

  if (loading || !isAuthenticated || !userProfile) {
    return (
       <div className="flex flex-col items-center justify-center min-h-screen">
         <Skeleton className="h-12 w-1/2 mb-4" />
         <Skeleton className="w-full max-w-4xl h-96" />
       </div>
    )
  }

  return <>{children}</>;
}
