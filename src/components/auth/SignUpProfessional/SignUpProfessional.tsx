import { Accordion, AccordionItem, Button, Progress, Selection } from '@nextui-org/react';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'next-i18next';
import { omit } from 'ramda';
import React from 'react';
import { useForm } from 'react-hook-form';

import { useGoogleSignUp } from '../../../hooks/useGoogleSignUp';
import { useNotifications } from '../../../hooks/useNotifications';
import { useStartSession } from '../../../hooks/useStartSession';
import { trackConversion } from '../../../lib/analytics';
import { requestGoogleSignUpProfessional, requestSignUpProfessional } from '../../../services/auth';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { AccordionContent } from '../../various/AccordionContent';
import { Icon } from '../../various/Icon';
import { TextDivider } from '../../various/TextDivider';
import { GoogleAccountNote, GoogleButton } from '../GoogleSignIn';
import { DEFAULT_VALUES, DefaultValues } from './constants';
import { SignUpProfessionalStep1 } from './SignUpProfessionalStep1';
import { SignUpProfessionalStep2 } from './SignUpProfessionalStep2';
import { SignUpProfessionalStep3 } from './SignUpProfessionalStep3';
import { SignUpProfessionalStep4 } from './SignUpProfessionalStep4';
import { SignUpProfessionalStep5 } from './SignUpProfessionalStep5';

const FIELDS_BY_STEP = [
  ['email', 'password', 'name', 'country'],
  ['avatarUrl', 'description', 'portfolioUrl', 'twitterUrl', 'discordUsername', 'instagramUsername'],
  ['skills', 'skillLevels'],
  ['experiences'],
  ['certificates'],
] as const;

export const SignUpProfessional = () => {
  const { t } = useTranslation(['common']);
  const [selectedKeys, setSelectedKeys] = React.useState<Set<string | number>>(new Set(['0']));
  const [isFilledByStep, setIsFilledByStep] = React.useState([false, false, false]);

  const { signUp: googleSignUp, setSignUp: setGoogleSignUp } = useGoogleSignUp();
  const pushNotification = useNotifications((state) => state.pushNotification);
  const {
    control,
    formState: { errors },
    handleSubmit,
    getValues,
    register,
    setValue,
    trigger,
  } = useForm({ defaultValues: { ...DEFAULT_VALUES, name: googleSignUp?.name ?? '' }, mode: 'onBlur' });

  const startSession = useStartSession();
  // The inputs only read a value set from code when they mount, so remount them after filling in the name.
  const [step1Key, setStep1Key] = React.useState(0);

  React.useEffect(() => {
    if (googleSignUp?.name && !getValues('name')) {
      setValue('name', googleSignUp.name);
      setStep1Key((key) => key + 1);
    }
  }, [getValues, googleSignUp, setValue]);

  const isValidByStep = FIELDS_BY_STEP.map((fields) => !fields.some((field) => errors[field]));

  const handleSelectionChange = (keys: Selection) => {
    if (keys !== 'all') {
      setSelectedKeys(keys);
    }
  };

  const handleNext = () => {
    const index = Number(selectedKeys.values().next().value);

    trigger(FIELDS_BY_STEP[index]).then((isValid) => {
      if (isValid) {
        setSelectedKeys(new Set([(index + 1).toString()]));
        setIsFilledByStep(Object.assign([], isFilledByStep, { [index]: true }));
      }
    });
  };

  const handleBack = () => {
    const index = Number(selectedKeys.values().next().value);

    setSelectedKeys(new Set([(index - 1).toString()]));
  };

  const progressValue = React.useMemo(() => {
    const filledStepsLength = isFilledByStep.reduce((acc, isFilled) => acc + Number(isFilled), 0);

    return Math.min(((filledStepsLength + 1) / FIELDS_BY_STEP.length) * 100, 100);
  }, [isFilledByStep]);

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: requestSignUpProfessional,
    onSuccess: () => {
      pushNotification({
        message: 'Great! Check your inbox to complete the registration',
        color: 'success',
        icon: 'success',
      });
      handleNext();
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
        message: "Welcome! We're reviewing your profile. You can apply for jobs once it's approved.",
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
        setSelectedKeys(new Set(['0']));
      }

      pushNotification({ message: getErrorMessage(error), color: 'danger', icon: 'error' });
    },
  });

  const onSubmit = (data: DefaultValues) => {
    const dataWithoutIds = {
      ...data,
      certificates: data.certificates.map(({ id: _, ...rest }) => rest),
      experiences: data.experiences.map(({ id: _, ...rest }) => rest),
    };

    if (googleSignUp) {
      mutateWithGoogle({ ...omit(['email', 'password'], dataWithoutIds), signUpToken: googleSignUp.signUpToken });

      return;
    }

    mutate(dataWithoutIds);
  };

  const steps = [
    {
      title: 'Step 1 - Basic Information',
      subtitle: googleSignUp
        ? 'Check your name and choose your country'
        : 'Fill out a form that includes i.a. your name, email, and password to create an account on the platform',
      render: (
        <SignUpProfessionalStep1 key={step1Key} register={register} errors={errors} isGoogle={!!googleSignUp} />
      ),
    },
    {
      title: 'Step 2 - Creating a Profile',
      subtitle:
        'Introduce yourself to the Kreatli Marketplace community. This information helps you stand out and make great connections especially with YouTube creators looking to hire professionals',
      render: <SignUpProfessionalStep2 control={control} register={register} errors={errors} />,
    },
    {
      title: 'Step 3 - Qualifications',
      subtitle:
        'Provide information about the skills you possess and their level. Be sure to accurately represent your qualifications and skill level to build trust with potential clients. You can select up to 3 qualifications',
      render: <SignUpProfessionalStep3 control={control} register={register} errors={errors} />,
    },
    {
      title: 'Step 4 - Experience (optional)',
      subtitle:
        'Add past projects and clients if you have them. New to clipping? Skip this step and let your portfolio do the talking',
      render: <SignUpProfessionalStep4 control={control} errors={errors} />,
    },
    {
      title: 'Step 5 - Certifications and Licenses (optional)',
      subtitle:
        'Provide information about any relevant certifications or licenses you hold. This information helps YouTube creators understand your level of expertise. Keep in mind that we manually verify information you provide!',
      render: <SignUpProfessionalStep5 control={control} errors={errors} />,
    },
  ];

  const description =
    'Join Kreatli Marketplace as a clipper and get hired by streamers, YouTubers and podcasters to turn their long videos into Shorts, TikToks and Reels. No paid experience needed: a photo, a short bio and a few sample clips are enough to start.';
  const disabledKeys = new Set(
    steps
      .map((_, index) => index)
      .filter((index) => isSuccess || isPending || isGooglePending || (index > 0 && !isFilledByStep[index - 1]))
      .map((index) => index.toString()),
  );

  return (
    <div className="container max-w-screen-lg mx-auto px-6">
      <h2 className="text-3xl text-secondary font-bold mb-4">Sign up</h2>
      <p className="mb-6">{description}</p>
      <div className="mb-8">
        {googleSignUp ? (
          <GoogleAccountNote />
        ) : (
          <div className="max-w-sm flex flex-col gap-4">
            <GoogleButton />
            <TextDivider>or fill in the form with your email</TextDivider>
          </div>
        )}
      </div>
      <Progress className="mb-10" value={progressValue} color="secondary" />
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <Accordion
          className="gap-4 p-0"
          itemClasses={{ title: 'font-semibold', subtitle: 'text-gray-400' }}
          variant="splitted"
          selectedKeys={selectedKeys}
          disabledKeys={disabledKeys}
          keepContentMounted
          onSelectionChange={handleSelectionChange}
        >
          {steps.map(({ title, subtitle, render }, index) => (
            <AccordionItem
              key={`${index}`}
              title={title}
              subtitle={subtitle}
              startContent={!isValidByStep[index] && <Icon className="fill-danger" icon="error" />}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <AccordionContent>
                {render}
                <div className="flex gap-2 mt-6">
                  {index > 0 && (
                    <Button variant="light" color="secondary" onClick={handleBack}>
                      {t('common:back')}
                    </Button>
                  )}
                  {index !== steps.length - 1 && (
                    <Button variant="flat" color="secondary" onClick={handleNext}>
                      {t('common:next')}
                    </Button>
                  )}
                  {index === steps.length - 1 && (
                    <Button type="submit" color="secondary" isLoading={isPending || isGooglePending}>
                      Create profile
                    </Button>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </form>
    </div>
  );
};
