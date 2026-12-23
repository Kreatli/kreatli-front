import { Button, Textarea } from '@nextui-org/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import React from 'react';
import { Control, FieldErrors, useForm } from 'react-hook-form';

import { VALIDATION_RULES } from '../../../constants/validationRules';
import { useNotifications } from '../../../hooks/useNotifications';
import { requestCurrentUserUpdate } from '../../../services/user';
import { User } from '../../../typings/user';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { ClipSampleFields, ClipSamplesFormValues, removeEmptySamples } from '../../profile/ClipSamples';
import { AvatarUploader } from '../../various/AvatarUploader';

interface Props {
  user: User.Professional;
  onCancel: () => void;
}

/** Asked once, before a clipper's first application, so signing up stays short. */
export const CompleteProfileForm = ({ user, onCancel }: Props) => {
  const queryClient = useQueryClient();
  const pushNotification = useNotifications((state) => state.pushNotification);
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
  } = useForm({
    defaultValues: {
      avatarUrl: user.avatarUrl ?? '',
      description: user.description ?? '',
      clipSamples: user.clipSamples?.length ? user.clipSamples : [{ url: '', title: '' }],
    },
    mode: 'onTouched',
  });

  const { mutate, isPending } = useMutation({
    mutationFn: requestCurrentUserUpdate,
    // The application form takes over once the refreshed user has a photo and a bio.
    onSuccess: () => queryClient.refetchQueries({ queryKey: ['user'] }),
    onError: (error) => pushNotification({ message: getErrorMessage(error), color: 'danger', icon: 'error' }),
  });

  const onSubmit = ({ clipSamples, ...values }: { avatarUrl: string; description: string } & ClipSamplesFormValues) => {
    mutate({ ...values, clipSamples: removeEmptySamples(clipSamples) });
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 pb-4">
      <p className="text-foreground-500">
        Before your first application, add what creators look at first. You only do this once.
      </p>
      <div className="flex items-start gap-4">
        <div>
          <AvatarUploader
            name="avatarUrl"
            label="photo"
            control={control}
            status={errors.avatarUrl && 'danger'}
            rules={{ required: 'Add a photo' }}
          />
          {errors.avatarUrl && <p className="mt-1 text-center text-tiny text-danger">{errors.avatarUrl.message}</p>}
        </div>
        <Textarea
          label="About you"
          placeholder="What you clip, the channels you've worked with and how fast you deliver"
          isInvalid={!!errors.description}
          errorMessage={errors.description?.message}
          {...register('description', VALIDATION_RULES.DESCRIPTION.MIN_100)}
        />
      </div>
      <div>
        <h3 className="font-semibold">Sample clips</h3>
        <p className="mb-2 text-sm text-foreground-500">
          Three to five clips in the niche you want to work in help most. Practice clips count.
        </p>
        <ClipSampleFields
          control={control as unknown as Control<ClipSamplesFormValues>}
          errors={errors as FieldErrors<ClipSamplesFormValues>}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="light" color="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" color="secondary" isLoading={isPending}>
          Save and continue
        </Button>
      </div>
    </form>
  );
};
