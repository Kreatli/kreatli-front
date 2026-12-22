import { Button, Input } from '@nextui-org/react';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/router';
import React from 'react';
import { useForm } from 'react-hook-form';

import { VALIDATION_RULES } from '../../../constants/validationRules';
import { useGoogleSignUp } from '../../../hooks/useGoogleSignUp';
import { useNotifications } from '../../../hooks/useNotifications';
import { useStartSession } from '../../../hooks/useStartSession';
import { trackConversion } from '../../../lib/analytics';
import { requestGoogleSignUpCreator } from '../../../services/auth';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { consumePostAuthRedirect } from '../../../utils/postAuthRedirect';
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
  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm({ defaultValues: { youtubeUrl: '' }, mode: 'onTouched' });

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
      onSubmit={handleSubmit(({ youtubeUrl }) => mutate({ signUpToken: signUp.signUpToken, youtubeUrl }))}
    >
      <GoogleAccountNote />
      <Input
        type="url"
        label="YouTube channel"
        size="sm"
        className="my-4"
        isDisabled={isPending}
        placeholder="https://youtube.com/@mychannel"
        isInvalid={!!errors.youtubeUrl}
        errorMessage={errors.youtubeUrl?.message}
        {...register('youtubeUrl', VALIDATION_RULES.YOUTUBE_CHANNEL.REQUIRED)}
      />
      <Button type="submit" size="lg" color="secondary" fullWidth isLoading={isPending}>
        Create my account
      </Button>
    </form>
  );
};
