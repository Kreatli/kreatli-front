import { useQueryClient } from '@tanstack/react-query';
import React from 'react';

import { identifyUser } from '../lib/analytics';
import { User } from '../typings/user';

/** Signs the person in with the session the API returned. */
export const useStartSession = () => {
  const queryClient = useQueryClient();

  return React.useCallback(
    ({ token, user }: { token: string; user: User.Type }) => {
      identifyUser(user);
      localStorage.setItem('token', token);
      queryClient.setQueryData(['user'], user);
    },
    [queryClient],
  );
};
