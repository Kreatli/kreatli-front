import { SelectItem } from '@nextui-org/react';
import React from 'react';
import { Control, useController } from 'react-hook-form';

import { AVAILABILITY_OPTIONS, DURATION_OPTIONS } from '../../../constants/availability';
import { LOCATION_OPTIONS } from '../../../constants/location';
import { VALIDATION_RULES } from '../../../constants/validationRules';
import { SelectField } from '../../various/SelectField';
import { DefaultValues } from './constants';

interface Props {
  control: Control<DefaultValues>;
}

export const JobsCreationStep4 = ({ control }: Props) => {
  const { field: availabilityField } = useController({ control, name: 'availability' });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 items-start gap-4">
      <SelectField
        control={control}
        name="availability"
        rules={VALIDATION_RULES.REQUIRED}
        label="Availability"
      >
        {AVAILABILITY_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectField>
      {availabilityField.value === 'project-base' && (
        <SelectField
          control={control}
          name="availabilityDuration"
          rules={VALIDATION_RULES.REQUIRED}
          label="Duration"
        >
          {DURATION_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectField>
      )}
      <div className="col-span-2">
        <SelectField
          control={control}
          name="location"
          rules={VALIDATION_RULES.REQUIRED}
          label="Location"
        >
          {LOCATION_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectField>
      </div>
    </div>
  );
};
