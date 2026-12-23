import { Button, Card, CardBody, Input } from '@nextui-org/react';
import { useMutation } from '@tanstack/react-query';
import React from 'react';
import { useForm } from 'react-hook-form';

import { VALIDATION_RULES } from '../../../constants/validationRules';
import { useNotifications } from '../../../hooks/useNotifications';
import { requestJobAlert } from '../../../services/jobAlerts';
import { getErrorMessage } from '../../../utils/getErrorMessage';

interface Props {
  /** Filled in for people who are signed in. */
  email?: string;
}

/** Brings clippers back when there is something new, so a short job list isn't a dead end. */
export const JobAlertForm = ({ email = '' }: Props) => {
  const pushNotification = useNotifications((state) => state.pushNotification);
  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm({ defaultValues: { email }, mode: 'onSubmit' });

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: requestJobAlert,
    onError: (error) => pushNotification({ message: getErrorMessage(error), color: 'danger', icon: 'error' }),
  });

  return (
    <Card shadow="none" className="bg-secondary-50">
      <CardBody className="p-5" aria-live="polite">
        {isSuccess ? (
          <>
            <p className="font-semibold">Check your inbox</p>
            <p className="text-sm text-foreground-600">Confirm your email and we&apos;ll send you new jobs, once a day at most.</p>
          </>
        ) : (
          <form
            noValidate
            onSubmit={handleSubmit((values) => mutate(values))}
            className="flex flex-col md:flex-row md:items-center gap-4"
          >
            <div className="flex-1">
              <p className="font-semibold">Get new jobs by email</p>
              <p className="text-sm text-foreground-600">Once a day at most, only when there is something new.</p>
            </div>
            <div className="flex flex-1 items-start gap-2">
              <Input
                type="email"
                aria-label="Email for job alerts"
                placeholder="you@example.com"
                labelPlacement="outside"
                isDisabled={isPending}
                isInvalid={!!errors.email}
                errorMessage={errors.email?.message}
                {...register('email', VALIDATION_RULES.EMAIL)}
              />
              <Button type="submit" color="secondary" className="shrink-0" isLoading={isPending}>
                Email me jobs
              </Button>
            </div>
          </form>
        )}
      </CardBody>
    </Card>
  );
};
