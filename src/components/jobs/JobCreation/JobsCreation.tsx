import { Accordion, AccordionItem, Button, Progress, Selection } from '@nextui-org/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { omit } from 'ramda';
import React from 'react';
import { useForm } from 'react-hook-form';

import { useNotifications } from '../../../hooks/useNotifications';
import { useSession } from '../../../hooks/useSession';
import { trackConversion } from '../../../lib/analytics';
import { requestJobOfferCreation } from '../../../services/job';
import { canPostJobs } from '../../../utils/canPostJobs';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { clearJobDraft, getJobDraft, saveJobDraft } from '../../../utils/jobDraft';
import { AccordionContent } from '../../various/AccordionContent';
import { Icon } from '../../various/Icon';
import { CLIPPING_JOB_TEMPLATE, DEFAULT_VALUES, DefaultValues } from './constants';
import { ActionNotice, RejectedNotice } from './JobsCreationNotices';
import { JobsCreationStep1 } from './JobsCreationStep1';
import { JobsCreationStep2 } from './JobsCreationStep2';
import { JobsCreationStep3 } from './JobsCreationStep3';
import { JobsCreationStep4 } from './JobsCreationStep4';
import { JobsCreationStep5 } from './JobsCreationStep5';

const FIELDS_BY_STEP = [
  ['title', 'shortDescription', 'description'],
  ['skills'],
  ['paymentType', 'paymentPreferences', 'paymentValue', 'paymentValueTo'],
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
  // The selects and skill tags only read their value when they mount, so remount them after a reset.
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

  const isTextEmpty = !watch(['title', 'shortDescription', 'description']).some((value) => value.trim());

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

  const handleUseTemplate = () => {
    const values = { ...getValues(), ...CLIPPING_JOB_TEMPLATE };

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
    onSuccess: () => {
      pushNotification({
        message: 'Job posting was created!',
        color: 'success',
        icon: 'success',
      });
      trackConversion('job_created');

      if (currentUserId) {
        clearJobDraft(currentUserId);
      }

      queryClient.refetchQueries({ queryKey: ['user'] });
      router.push(`/profile/${currentUserId}/jobs`);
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
    mutate(data.availabilityDuration ? data : omit(['availabilityDuration'], data));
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
      title: 'Step 2 - Required qualifications',
      subtitle: 'Choose the qualifications required for the job. Feel free to choose multiple options up to 3 skills',
      render: <JobsCreationStep2 control={control} errors={errors} />,
    },
    {
      title: 'Step 3 - Payment and Budget',
      subtitle:
        "Be transparent about the budget for the job, whether it's a flat rate or an hourly rate. Specify how payment will be made and when it will be paid",
      render: <JobsCreationStep3 register={register} control={control} errors={errors} />,
    },
    {
      title: 'Step 4 - Availability and Location',
      subtitle: 'Please provide the availability you require from professionals and specify the location',
      render: <JobsCreationStep4 register={register} control={control} errors={errors} />,
    },
    {
      title: 'Step 5 - Additional information (optional)',
      subtitle: 'Any comments or additional information you want to include in your job posting',
      render: <JobsCreationStep5 register={register} errors={errors} />,
    },
  ];

  const description =
    'Create a job posting to attract and hire the most relevant professionals. Make it unique so that it stands out!';
  const disabledKeys = steps
    .map((_, index) => index)
    .filter((index) => isSuccess || isPending || (index > 0 && !isFilledByStep[index - 1]))
    .map((index) => index.toString());

  return (
    <>
      <h2 className="text-3xl text-secondary font-bold mb-4">Create job posting</h2>
      <p className="mb-6">{description}</p>
      {isRejected && <RejectedNotice />}
      {draft && (
        <ActionNotice
          title="We kept your draft"
          text="Pick up where you left off, or start with an empty form."
          buttonLabel="Start over"
          onClick={handleStartOver}
        />
      )}
      {isTextEmpty && (
        <ActionNotice
          title="Hiring a clipper?"
          text="Start from a ready-made clipping job, change what you like and add your budget."
          buttonLabel="Use the clipping template"
          onClick={handleUseTemplate}
        />
      )}
      <Progress className="mb-10" aria-label="Job posting progress" value={progressValue} color="secondary" />
      <form key={formKey} noValidate onSubmit={handleSubmit(onSubmit)}>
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
                      {isRejected ? 'Posting is off' : 'Create job posting'}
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
