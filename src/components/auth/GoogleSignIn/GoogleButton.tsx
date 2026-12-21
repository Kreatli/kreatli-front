import { Button } from '@nextui-org/react';
import { useGoogleLogin } from '@react-oauth/google';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/router';
import React from 'react';

import { useGoogleSignUp } from '../../../hooks/useGoogleSignUp';
import { useNotifications } from '../../../hooks/useNotifications';
import { useStartSession } from '../../../hooks/useStartSession';
import { requestGoogleSignIn } from '../../../services/auth';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { consumePostAuthRedirect } from '../../../utils/postAuthRedirect';
import { Icon } from '../../various/Icon';

interface Props {
  /** Called when an existing member is signed in. New people are stored in useGoogleSignUp instead. */
  onSignedIn?: () => void;
}

export const GoogleButton = ({ onSignedIn }: Props) => {
  const router = useRouter();
  const startSession = useStartSession();
  const setSignUp = useGoogleSignUp((state) => state.setSignUp);
  const pushNotification = useNotifications((state) => state.pushNotification);

  const showError = (message: string) => pushNotification({ message, color: 'danger', icon: 'error' });

  const { mutate, isPending } = useMutation({
    mutationFn: requestGoogleSignIn,
    onSuccess: (data) => {
      if ('signUpToken' in data) {
        setSignUp(data);

        return;
      }

      startSession(data);
      onSignedIn?.();
      router.push(consumePostAuthRedirect(data.user.role, `/profile/${data.user._id}`));
    },
    onError: (error) => showError(getErrorMessage(error)),
  });

  const login = useGoogleLogin({
    onSuccess: ({ access_token }) => mutate({ access_token }),
    onError: () => showError('Google sign-in failed. Please try again.'),
  });

  return (
    <Button variant="bordered" fullWidth isLoading={isPending} onClick={() => login()}>
      {!isPending && <Icon icon="google" size={18} />}
      Continue with Google
    </Button>
  );
};
