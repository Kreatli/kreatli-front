import { Button, Input, Textarea } from '@nextui-org/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import React from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

import { MAX_CLIP_SAMPLES } from '../../../constants/clipping';
import { VALIDATION_RULES } from '../../../constants/validationRules';
import { useNotifications } from '../../../hooks/useNotifications';
import { useSession } from '../../../hooks/useSession';
import { trackConversion } from '../../../lib/analytics';
import { requestJobApplicationCreation } from '../../../services/job';
import { Common } from '../../../typings/common';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { Icon } from '../../various/Icon';
import { BoostField, getCanBoost } from './BoostField';

interface Props {
  jobOfferId: Common.Id;
  /** Boosts still free on this job. Missing until the API supports them. */
  boostSlotsLeft?: number;
  onCancel: () => void;
  onSuccess: () => void;
}

// eslint-disable-next-line max-len
const COVER_LETTER_PLACEHOLDER = `Introduce yourself, answer/ask questions, provide valuable information, clarify the requirements, etc.
Make your application stand out!`;

const DEFAULT_VALUES = {
  coverLetter: '',
  // useFieldArray needs objects, so each link gets its own.
  sampleClips: [] as { url: string }[],
};

type DefaultValues = typeof DEFAULT_VALUES;

export const JobApplicationForm = ({ jobOfferId, boostSlotsLeft, onCancel, onSuccess }: Props) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
  } = useForm({ defaultValues: DEFAULT_VALUES, mode: 'onTouched' });
  const { fields, append, remove } = useFieldArray({ control, name: 'sampleClips' });
  const { currentUser } = useSession();
  const profileClipsCount = currentUser?.role === 'professional' ? currentUser.clipSamples?.length ?? 0 : 0;
  const pro = currentUser?.role === 'professional' ? currentUser.pro : undefined;
  const [wantsBoost, setWantsBoost] = React.useState(false);
  const isBoosted = wantsBoost && getCanBoost(pro, boostSlotsLeft);
  const pushNotification = useNotifications((state) => state.pushNotification);

  const queryClient = useQueryClient();
  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: requestJobApplicationCreation,
    onSuccess: (jobOffer, [, application]) => {
      pushNotification({
        message: application.isBoosted
          ? 'You applied with a boost. The creator sees it above the others.'
          : 'You applied. The creator can now see your profile and message you.',
        color: 'success',
        icon: 'success',
      });
      trackConversion('clipper_applied', { job_offer_id: jobOfferId, is_boosted: !!application.isBoosted });
      queryClient.refetchQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['job-offers'] });
      // The reply has no boost count. Keeping it stops the boost box vanishing while the form closes.
      queryClient.setQueryData(['job-offer', jobOfferId], { ...jobOffer, boostSlotsLeft });
      onSuccess();
    },
    onError: (error: any) => {
      pushNotification({
        message: getErrorMessage(error),
        color: 'danger',
        icon: 'error',
      });

      if (isBoosted) {
        // Someone may have just taken the last boost, or it was used in another tab.
        setWantsBoost(false);
        queryClient.refetchQueries({ queryKey: ['user'] });
        queryClient.refetchQueries({ queryKey: ['job-offer', jobOfferId] });
      }
    },
  });

  const onSubmit = ({ coverLetter, sampleClips }: DefaultValues) => {
    mutate([
      jobOfferId,
      { coverLetter, sampleClips: sampleClips.map(({ url }) => url).filter(Boolean), ...(isBoosted && { isBoosted }) },
    ]);
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <Textarea
        label="Cover letter"
        placeholder={COVER_LETTER_PLACEHOLDER}
        isDisabled={isPending}
        isInvalid={!!errors.coverLetter}
        fullWidth
        errorMessage={errors.coverLetter?.message}
        {...register('coverLetter', VALIDATION_RULES.DESCRIPTION.MIN_100)}
      />
      <h3 className="mt-6 font-semibold">Clips for this job (optional)</h3>
      <p className="mb-2 text-sm text-foreground-500">
        {profileClipsCount > 0
          ? 'The creator already sees the sample clips on your profile. Add others that fit this job.'
          : 'Add links to clips like the ones this creator needs.'}
      </p>
      <div className="flex flex-col items-start gap-2">
        {fields.map(({ id }, index) => (
          <div key={id} className="flex w-full items-start gap-2">
            <Input
              size="sm"
              label={`Clip ${index + 1} link`}
              isDisabled={isPending}
              isInvalid={!!errors.sampleClips?.[index]?.url}
              errorMessage={errors.sampleClips?.[index]?.url?.message}
              {...register(`sampleClips.${index}.url`, {
                ...VALIDATION_RULES.URL.OPTIONAL,
                maxLength: { value: 500, message: 'This link is too long' },
              })}
            />
            <Button
              isIconOnly
              variant="light"
              color="danger"
              aria-label={`Remove clip ${index + 1}`}
              onClick={() => remove(index)}
            >
              <Icon icon="trash" size={18} />
            </Button>
          </div>
        ))}
        {fields.length < MAX_CLIP_SAMPLES && (
          <Button
            size="sm"
            radius="full"
            variant="flat"
            color="secondary"
            startContent={<Icon icon="plus" size={18} />}
            onClick={() => append({ url: '' }, { shouldFocus: false })}
          >
            Add a clip link
          </Button>
        )}
      </div>
      {pro && boostSlotsLeft !== undefined && (
        <BoostField
          pro={pro}
          slotsLeft={boostSlotsLeft}
          isSelected={isBoosted}
          isDisabled={isPending || isSuccess}
          onChange={setWantsBoost}
        />
      )}
      <div className="flex justify-end gap-2 mt-6 mb-2">
        <Button variant="light" color="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" color="secondary" isLoading={isPending}>
          Send application
        </Button>
      </div>
    </form>
  );
};
