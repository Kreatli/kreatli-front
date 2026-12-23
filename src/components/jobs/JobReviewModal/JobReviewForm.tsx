import { Button, Radio, RadioGroup, Textarea } from '@nextui-org/react';
import { useMutation } from '@tanstack/react-query';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';

import { VALIDATION_RULES } from '../../../constants/validationRules';
import { useNotifications } from '../../../hooks/useNotifications';
import { useSession } from '../../../hooks/useSession';
import { requestJobOfferComplete, requestJobOfferReview } from '../../../services/job';
import { Common } from '../../../typings/common';
import { Job } from '../../../typings/job';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { Rating } from '../../various/Rating';

interface Props {
  jobOfferId: Common.Id;
  jobOfferStatus: Job.Offer['status'];
  onCancel: () => void;
  onSuccess: () => void;
}

const DEFAULT_VALUES: Job.OfferReviewPayload = {
  comment: '',
  reason: '',
  rating: 0,
};

type DefaultValues = typeof DEFAULT_VALUES;

export const JobReviewForm = ({ jobOfferId, jobOfferStatus, onCancel, onSuccess }: Props) => {
  const { control, register, handleSubmit, formState: { errors } } = useForm({ defaultValues: DEFAULT_VALUES, mode: 'onTouched' });
  const { currentUser } = useSession();
  const isCreator = currentUser?.role === 'creator';
  const pushNotification = useNotifications((state) => state.pushNotification);

  const isCompleted = jobOfferStatus === 'completed';

  const { mutate, isPending } = useMutation({
    mutationFn: isCompleted
      ? requestJobOfferReview
      : requestJobOfferComplete,
    onSuccess: () => {
      const message = isCompleted
        ? 'The review was sent'
        : 'The collaboration was successfully finished';
      pushNotification({
        message,
        color: 'success',
        icon: 'success',
      });
      onSuccess();
    },
    onError: (error: any) => {
      pushNotification({
        message: getErrorMessage(error),
        color: 'danger',
        icon: 'error',
      });
    },
  });

  const onSubmit = (data: DefaultValues) => {
    mutate([jobOfferId, { ...data, rating: Number(data.rating) }]);
  };

  const textareaPlaceholder = isCreator
    ? 'Your thoughts on the clipper\'s performance and collaboration (optional)'
    : 'Your thoughts on the creator\'s performance and collaboration (optional)';

  const buttonCopy = isCompleted
    ? 'Leave feedback'
    : 'Finish collaboration';

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col justify-center gap-4">
        {!isCompleted && (
          // Radio passes its ref to the label, so register() can't read the choice and it was saved empty.
          <Controller
            name="reason"
            control={control}
            rules={VALIDATION_RULES.REQUIRED}
            render={({ field: { value, onBlur, onChange } }) => (
              <RadioGroup
                label="Reason"
                color="secondary"
                isInvalid={!!errors.reason}
                value={value}
                onBlur={onBlur}
                onValueChange={onChange}
              >
                <Radio value="satisfied">Successfully finished the collaboration</Radio>
                <Radio value="not-satisfied">Not satisfied with the collaboration</Radio>
              </RadioGroup>
            )}
          />
        )}
        <Rating label="Rate the collaboration" invalid={!!errors.rating} {...register('rating', VALIDATION_RULES.REQUIRED)} />
        <Textarea
          placeholder={textareaPlaceholder}
          aria-label={textareaPlaceholder}
          isDisabled={isPending}
          isInvalid={!!errors.comment}
          fullWidth
          {...register('comment')}
        />
        <div className="flex justify-center gap-2 mb-2">
          <Button variant="light" color="secondary" onClick={onCancel}>Cancel</Button>
          <Button type="submit" variant="flat" color="secondary" isLoading={isPending}>
            {buttonCopy}
          </Button>
        </div>
      </div>
    </form>
  );
};
