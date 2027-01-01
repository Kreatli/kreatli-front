import { Accordion, AccordionItem, Button, Progress, Selection } from '@nextui-org/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import React from 'react';
import { useForm } from 'react-hook-form';

import { IS_PER_VIEW_PAY_OPEN } from '../../../constants/payment';
import { ARE_PROMOTIONS_OPEN } from '../../../constants/promotion';
import { useNotifications } from '../../../hooks/useNotifications';
import { useSession } from '../../../hooks/useSession';
import { trackConversion } from '../../../lib/analytics';
import { requestJobOfferCreation } from '../../../services/job';
import { canPostJobs } from '../../../utils/canPostJobs';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { getJobOfferPayload } from '../../../utils/getJobOfferPayload';
import { clearJobDraft, getJobDraft, saveJobDraft } from '../../../utils/jobDraft';
import { AccordionContent } from '../../various/AccordionContent';
import { Icon } from '../../various/Icon';
import { canUseTemplate, DEFAULT_VALUES, DefaultValues, JOB_TEMPLATES } from './constants';
import { ActionNotice, RejectedNotice } from './JobsCreationNotices';
import { JobsCreationStep1 } from './JobsCreationStep1';
import { JobsCreationStep2 } from './JobsCreationStep2';
import { JobsCreationStep3 } from './JobsCreationStep3';
import { JobsCreationStep4 } from './JobsCreationStep4';
import { JobsCreationStep5 } from './JobsCreationStep5';

const FIELDS_BY_STEP = [
  ['title', 'shortDescription', 'description'],
  ['skills', 'platforms', 'niches'],
  [
    'paymentType',
    'paymentPreferences',
    'paymentValue',
    'paymentValueTo',
    'clipsPerMonth',
    'turnaround',
    'testClipPay',
    'maxPayPerClip',
    'minViews',
  ],
  ['availability', 'availabilityDuration', 'location'],
  ['additionalInformation'],
] as const;

export const JobsCreation = () => {
  const { t } = useTranslation(['common']);
  const [selectedKeys, setSelectedKeys] = React.useState(['0']);
  const [isFilledByStep, setIsFilledByStep] = React.useState<boolean[]>([]);

  const { currentUser, currentUserId } = useSession();
  const isRejected = currentUser?.role === 'creator' && !canPostJobs(currentUser);
  const [draft, setDraft] = React.useState(() => (currentUserId ? getJobDraft(currentUserId) : null));
  // The text fields and skill tags only read their value when they mount, so remount them after a reset.
  const [formKey, setFormKey] = React.useState(0);
  const router = useRouter();
  const queryClient = useQueryClient();
  const pushNotification = useNotifications((state) => state.pushNotification);

  const {
    control,
    formState: { errors },
    getValues,
    handleSubmit,
    register,
    reset,
    trigger,
    watch,
  } = useForm<DefaultValues>({ defaultValues: draft ?? DEFAULT_VALUES, mode: 'onTouched' });

  // Stays until they edit the text, so picking the wrong template is easy to undo.
  const areTemplatesShown = canUseTemplate(watch());

  React.useEffect(() => {
    trackConversion('job_form_started', { is_approved: !!currentUser?.isVerified, has_draft: !!draft });
    // Once per visit to the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (!currentUserId) {
      return undefined;
    }

    const subscription = watch((values) => saveJobDraft(currentUserId, values as DefaultValues));

    return () => subscription.unsubscribe();
  }, [currentUserId, watch]);

  const resetForm = (values: DefaultValues) => {
    reset(values);
    setDraft(null);
    setSelectedKeys(['0']);
    setIsFilledByStep([]);
    setFormKey((key) => key + 1);
  };

  const handleUseTemplate = (template: Partial<DefaultValues>) => {
    const values = { ...getValues(), ...template };

    resetForm(values);

    if (currentUserId) {
      saveJobDraft(currentUserId, values);
    }
  };

  const handleStartOver = () => {
    resetForm(DEFAULT_VALUES);

    if (currentUserId) {
      clearJobDraft(currentUserId);
    }
  };

  const isValidByStep = FIELDS_BY_STEP.map((fields) => !fields.some((field) => errors[field]));

  const handleSelectionChange = (keys: Selection) => {
    if (keys !== 'all') {
      setSelectedKeys(Array.from(keys) as string[]);
    }
  };

  const handleNext = () => {
    const index = Number(selectedKeys.values().next().value);

    trigger(FIELDS_BY_STEP[index]).then((isValid) => {
      if (isValid) {
        setSelectedKeys([(index + 1).toString()]);
        setIsFilledByStep(Object.assign([], isFilledByStep, { [index]: true }));
        trackConversion('job_form_step_completed', { step: index + 1 });
      }
    });
  };

  const handleBack = () => {
    const index = Number(selectedKeys.values().next().value);

    setSelectedKeys([(index - 1).toString()]);
  };

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: requestJobOfferCreation,
    onSuccess: (jobOffer) => {
      pushNotification({
        message: 'Your job is live for the next 30 days',
        color: 'success',
        icon: 'success',
      });
      trackConversion('job_created');

      if (currentUserId) {
        clearJobDraft(currentUserId);
      }

      queryClient.refetchQueries({ queryKey: ['user'] });
      router.push({
        pathname: `/profile/${currentUserId}/jobs`,
        // My jobs offers to promote the job they just posted.
        query: ARE_PROMOTIONS_OPEN ? { posted: jobOffer._id } : {},
      });
    },
    onError: (error) => {
      trackConversion('job_create_failed', { reason: getErrorMessage(error) });
      pushNotification({
        message: getErrorMessage(error),
        color: 'danger',
        icon: 'error',
      });
    },
  });

  const onSubmit = (data: DefaultValues) => {
    mutate(getJobOfferPayload(data));
  };

  const progressValue = React.useMemo(() => {
    const filledStepsLength = isFilledByStep.reduce((acc, isFilled) => acc + Number(isFilled), 0);

    return (filledStepsLength / FIELDS_BY_STEP.length) * 100;
  }, [isFilledByStep]);

  const steps = [
    {
      title: 'Step 1 - Job title and description',
      subtitle:
        "Clearly describe the job you're hiring for and the responsibilities that come with it. Be specific about the skills and experience you're looking for",
      render: <JobsCreationStep1 register={register} errors={errors} />,
    },
    {
      title: 'Step 2 - Skills, platform and niche',
      subtitle: 'Choose up to 3 skills, and say where your videos come from so the right clippers find you',
      render: <JobsCreationStep2 control={control} errors={errors} />,
    },
    {
      title: 'Step 3 - Payment and Budget',
      subtitle: `Be transparent about the budget for the job, whether you pay per clip, per project, ${IS_PER_VIEW_PAY_OPEN ? 'per 1,000 views, ' : ''}by the hour or by the month`,
      render: <JobsCreationStep3 control={control} errors={errors} />,
    },
    {
      title: 'Step 4 - Availability and Location',
      subtitle: 'How much time you need from the clipper, and where they should be',
      render: <JobsCreationStep4 control={control} />,
    },
    {
      title: 'Step 5 - Additional information (optional)',
      subtitle: 'Any comments or additional information you want to include in your job',
      render: <JobsCreationStep5 register={register} errors={errors} />,
    },
  ];

  const description =
    'It takes a few minutes and it is free. Your job stays open for 30 days, and you can renew it.';
  const disabledKeys = steps
    .map((_, index) => index)
    .filter((index) => isSuccess || isPending || (index > 0 && !isFilledByStep[index - 1]))
    .map((index) => index.toString());

  return (
    <>
      <h1 className="text-3xl font-semibold mb-3">Post a job</h1>
      <p className="mb-6">{description}</p>
      {isRejected && <RejectedNotice />}
      {draft && (
        <ActionNotice
          title="We kept your draft"
          text="Pick up where you left off, or start with an empty form."
          actions={[{ label: 'Start over', onClick: handleStartOver }]}
        />
      )}
      {areTemplatesShown && (
        <ActionNotice
          title="Start from a ready-made job"
          text="Pick one to fill in the form, change what you like and add your budget."
          actions={JOB_TEMPLATES.map(({ label, values }) => ({ label, onClick: () => handleUseTemplate(values) }))}
        />
      )}
      <Progress className="mb-10" aria-label="Progress" value={progressValue} color="secondary" />
      <form key={formKey} noValidate onSubmit={handleSubmit(onSubmit)}>
        <Accordion
          className="gap-4 p-0"
          itemClasses={{ title: 'font-semibold', subtitle: 'text-foreground-500' }}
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
              aria-label={title}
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
                    <Button
                      type="submit"
                      color="secondary"
                      isDisabled={currentUser?.role === 'admin' || isRejected}
                      isLoading={isPending}
                    >
                      {isRejected ? 'Posting is off' : 'Post this job'}
                    </Button>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </form>
    </>
  );
};
