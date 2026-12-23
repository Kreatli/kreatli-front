import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useRouter } from 'next/router';
import React from 'react';

import { identifyUser } from '../lib/analytics';
import { requestSignIn } from '../services/auth';
import { requestCurrentUser } from '../services/user';
import { useApplicationLoader } from './useApplicationLoader';

/** The API turned the login itself down. Outages and dropped connections must not sign people out. */
const isLoginRejected = (error: unknown) => isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0);

const MAX_RETRIES = 2;

export const useSession = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const setIsLoading = useApplicationLoader((state) => state.setIsLoading);

  const signInMutation = useMutation({
    mutationFn: requestSignIn,
    onSuccess: ({ token, user }) => {
      localStorage.setItem('token', token);
      queryClient.setQueryData(['user'], user);
    },
  });

  const signOut = React.useCallback(() => {
    localStorage.removeItem('token');
    queryClient.setQueryData(['user'], null);
    router.push('/');
  }, [queryClient, router]);

  const { data, error, isLoading, isError } = useQuery({
    queryKey: ['user'],
    queryFn: requestCurrentUser,
    refetchOnMount: false,
    // For visitors this request always fails. Asking again whenever a component mounts sends the page back to loading.
    retryOnMount: false,
    retry: (failureCount, requestError) => !isLoginRejected(requestError) && failureCount < MAX_RETRIES,
  });

  React.useEffect(() => {
    if (data && !isLoading) {
      setIsLoading(false);
    }
  }, [data, isLoading, setIsLoading]);

  React.useEffect(() => {
    identifyUser(data);
  }, [data]);

  React.useEffect(() => {
    if (isError) {
      if (isLoginRejected(error)) {
        localStorage.removeItem('token');
      }

      setIsLoading(false);
    }
  }, [error, isError, setIsLoading]);

  return {
    isSignedIn: !!data,
    signInMutation,
    signOut,
    isLoading,
    currentUser: data,
    currentUserId: data?._id,
  };
};
