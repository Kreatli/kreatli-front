import { useRouter } from 'next/router';
import React from 'react';

import { useSession } from './useSession';

export const useProtectedPage = (isProtected = true) => {
  const router = useRouter();
  const { isSignedIn, isLoading } = useSession();

  React.useEffect(() => {
    if (isProtected && !isLoading && !isSignedIn) {
      router.replace('/');
    }
  }, [isLoading, isProtected, isSignedIn, router]);

  return {
    isSignedIn,
  };
};
