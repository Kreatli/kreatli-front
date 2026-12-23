import { Button, Input } from '@nextui-org/react';
import React from 'react';
import { Control, FieldErrors, useFieldArray } from 'react-hook-form';

import { MAX_CLIP_SAMPLES } from '../../../constants/clipping';
import { VALIDATION_RULES } from '../../../constants/validationRules';
import { User } from '../../../typings/user';
import { Icon } from '../../various/Icon';

export interface ClipSamplesFormValues {
  clipSamples: User.ClipSample[];
}

interface Props {
  control: Control<ClipSamplesFormValues>;
  errors: FieldErrors<ClipSamplesFormValues>;
}

/** Rows left empty are not an error, so take them out before saving. */
export const removeEmptySamples = (samples: User.ClipSample[]) => samples.filter(({ url }) => url);

export const ClipSampleFields = ({ control, errors }: Props) => {
  const { fields, append, remove } = useFieldArray({ control, name: 'clipSamples' });

  return (
    <div className="flex flex-col gap-4">
      {fields.map(({ id }, index) => (
        <div key={id} className="flex items-start gap-2">
          <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 gap-2">
            <Input
              label={`Clip ${index + 1} link`}
              size="sm"
              placeholder="https://youtube.com/shorts/..."
              isInvalid={!!errors.clipSamples?.[index]?.url}
              errorMessage={errors.clipSamples?.[index]?.url?.message}
              {...control.register(`clipSamples.${index}.url`, {
                ...VALIDATION_RULES.URL.OPTIONAL,
                maxLength: { value: 500, message: 'This link is too long' },
              })}
            />
            <Input
              label="What is it? (optional)"
              size="sm"
              placeholder="Gaming highlight, 1.2M views"
              isInvalid={!!errors.clipSamples?.[index]?.title}
              errorMessage={errors.clipSamples?.[index]?.title?.message}
              {...control.register(`clipSamples.${index}.title`, {
                maxLength: { value: 100, message: 'Keep it under 100 characters' },
              })}
            />
          </div>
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
        <div>
          <Button
            size="sm"
            radius="full"
            variant="flat"
            color="secondary"
            startContent={<Icon icon="plus" size={18} />}
            onClick={() => append({ url: '', title: '' }, { shouldFocus: false })}
          >
            {fields.length === 0 ? 'Add a sample clip' : 'Add another clip'}
          </Button>
        </div>
      )}
    </div>
  );
};
