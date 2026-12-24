import { Button, Card, CardBody, Link } from '@nextui-org/react';
import { useMutation } from '@tanstack/react-query';
import React from 'react';
import { useForm } from 'react-hook-form';

import { useGoogleSignUp } from '../../../hooks/useGoogleSignUp';
import { useNotifications } from '../../../hooks/useNotifications';
import { useStartSession } from '../../../hooks/useStartSession';
import { trackConversion } from '../../../lib/analytics';
import { requestGoogleSignUpProfessional, requestSignUpProfessional } from '../../../services/auth';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { TextDivider } from '../../various/TextDivider';
import { GoogleAccountNote, GoogleButton } from '../GoogleSignIn';
import { LazySignInModal } from '../SignInModal/LazySignInModal';
import { DEFAULT_VALUES, DefaultValues } from './constants';
import { SignUpProfessionalStep1 } from './SignUpProfessionalStep1';
import { SignUpProfessionalStep3 } from './SignUpProfessionalStep3';

export const SignUpProfessional = () => {
  const [isSignInOpen, setIsSignInOpen] = React.useState(false);
  const { signUp: googleSignUp, setSignUp: setGoogleSignUp } = useGoogleSignUp();
  const pushNotification = useNotifications((state) => state.pushNotification);
  const {
    control,
    formState: { errors },
    handleSubmit,
    getValues,
    register,
    setValue,
  } = useForm({ defaultValues: { ...DEFAULT_VALUES, name: googleSignUp?.name ?? '' }, mode: 'onTouched' });

  const startSession = useStartSession();
  // The inputs only read a value set from code when they mount, so remount them after filling in the name.
  const [step1Key, setStep1Key] = React.useState(0);

  React.useEffect(() => {
    if (googleSignUp?.name && !getValues('name')) {
      setValue('name', googleSignUp.name);
      setStep1Key((key) => key + 1);
    }
  }, [getValues, googleSignUp, setValue]);

  const {
    mutate,
    isPending,
    isSuccess: isEmailSent,
  } = useMutation({
    mutationFn: requestSignUpProfessional,
    onSuccess: () => {
      window.scrollTo({ top: 0 });
      window.rdt?.('track', 'SignUp');
      trackConversion('signup_completed', { role: 'professional', method: 'email' });
    },
    onError: (error) => {
      pushNotification({
        message: getErrorMessage(error),
        color: 'danger',
        icon: 'error',
      });
    },
  });

  const { mutate: mutateWithGoogle, isPending: isGooglePending } = useMutation({
    mutationFn: requestGoogleSignUpProfessional,
    onSuccess: (data) => {
      window.rdt?.('track', 'SignUp');
      trackConversion('signup_completed', { role: 'professional', method: 'google' });
      pushNotification({
        message: 'Welcome! Your account is ready. You can apply for jobs now.',
        color: 'success',
        icon: 'success',
      });
      // The page moves signed-in people on.
      startSession(data);
      setGoogleSignUp(null);
    },
    onError: (error: any) => {
      // The Google confirmation expired. What they typed stays in the form.
      if (error?.response?.status === 401) {
        setGoogleSignUp(null);
      }

      pushNotification({ message: getErrorMessage(error), color: 'danger', icon: 'error' });
    },
  });

  const onSubmit = ({ email, password, ...profile }: DefaultValues) => {
    if (googleSignUp) {
      mutateWithGoogle({ ...profile, signUpToken: googleSignUp.signUpToken });

      return;
    }

    mutate({ ...profile, email, password });
  };

  const signInModal = <LazySignInModal isOpen={isSignInOpen} onClose={() => setIsSignInOpen(false)} />;

  if (isEmailSent) {
    return (
      <div className="container max-w-screen-sm mx-auto px-6 py-8 text-center">
        <h1 className="text-3xl font-semibold mb-3">Check your inbox</h1>
        <p className="mb-6 text-foreground-500">
          We sent a link to <span className="font-semibold text-foreground break-all">{getValues('email')}</span>. Open it
          in this browser to confirm your email, then sign in and apply.
        </p>
        <Button color="secondary" variant="flat" onClick={() => setIsSignInOpen(true)}>
          I&apos;ve confirmed my email, sign in
        </Button>
        {signInModal}
      </div>
    );
  }

  return (
    <div className="container max-w-screen-md mx-auto px-6">
      <h1 className="text-3xl font-semibold mb-3">Join as a clipper</h1>
      <p className="mb-6 text-foreground-500">
        Get hired by streamers, YouTubers and podcasters to turn their long videos into Shorts, TikToks and Reels. No
        paid experience needed. It takes about a minute: you add your photo, bio and sample clips when you apply for
        your first job.
      </p>
      <Card shadow="sm">
        <CardBody className="p-6">
          {googleSignUp ? (
            <div className="mb-6">
              <GoogleAccountNote />
            </div>
          ) : (
            <div className="mb-6 flex flex-col gap-4">
              <GoogleButton />
              <TextDivider>or use your email</TextDivider>
            </div>
          )}
          <form noValidate onSubmit={handleSubmit(onSubmit)}>
            <SignUpProfessionalStep1
              key={step1Key}
              control={control}
              register={register}
              errors={errors}
              isGoogle={!!googleSignUp}
            />
            <h2 className="mt-6 mb-1 text-lg font-semibold">What do you do?</h2>
            <p className="mb-3 text-sm text-foreground-500">Pick up to 3 skills and how good you are at each.</p>
            <SignUpProfessionalStep3 control={control} errors={errors} />
            <Button
              type="submit"
              size="lg"
              color="secondary"
              className="mt-8 w-full sm:w-auto"
              isLoading={isPending || isGooglePending}
            >
              Create my clipper account
            </Button>
          </form>
        </CardBody>
      </Card>
      <p className="mt-6 text-center text-foreground-500">
        Already have an account?{' '}
        <Link as="button" type="button" color="secondary" onClick={() => setIsSignInOpen(true)}>
          Sign in
        </Link>
      </p>
      {signInModal}
    </div>
  );
};
