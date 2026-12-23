import { Button } from '@nextui-org/react';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/router';
import React from 'react';
import { useForm } from 'react-hook-form';

import { useGoogleSignUp } from '../../../hooks/useGoogleSignUp';
import { useNotifications } from '../../../hooks/useNotifications';
import { useStartSession } from '../../../hooks/useStartSession';
import { trackConversion } from '../../../lib/analytics';
import { requestGoogleSignUpCreator } from '../../../services/auth';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { consumePostAuthRedirect } from '../../../utils/postAuthRedirect';
import { ChannelFields, ChannelFieldValues, getChannelPayload } from '../ChannelFields';
import { GoogleAccountNote } from './GoogleAccountNote';

interface Props {
  onSuccess?: () => void;
}

/** Last step for creators who continued with Google: we only still need their channel. */
export const GoogleCreatorForm = ({ onSuccess }: Props) => {
  const router = useRouter();
  const startSession = useStartSession();
  const { signUp, setSignUp } = useGoogleSignUp();
  const pushNotification = useNotifications((state) => state.pushNotification);
  const form = useForm<ChannelFieldValues>({
    defaultValues: { channelUrl: '', name: signUp?.name ?? '' },
    mode: 'onTouched',
  });

  const { mutate, isPending } = useMutation({
    mutationFn: requestGoogleSignUpCreator,
    onSuccess: (data) => {
      startSession(data);
      window.rdt?.('track', 'Purchase');
      trackConversion('signup_completed', { role: 'creator', method: 'google' });
      onSuccess?.();
      setSignUp(null);
      router.push(consumePostAuthRedirect(data.user.role, '/jobs/create'));
    },
    onError: (error: any) => {
      // The Google confirmation expired, so go back to the button.
      if (error?.response?.status === 401) {
        setSignUp(null);
      }

      pushNotification({ message: getErrorMessage(error), color: 'danger', icon: 'error' });
    },
  });

  if (!signUp) {
    return null;
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) =>
        mutate({ signUpToken: signUp.signUpToken, ...getChannelPayload(values) }))}
    >
      <GoogleAccountNote />
      <div className="my-4 flex flex-col gap-4">
        <ChannelFields form={form} isDisabled={isPending} />
      </div>
      <Button type="submit" size="lg" color="secondary" fullWidth isLoading={isPending}>
        Create my account
      </Button>
    </form>
  );
};
