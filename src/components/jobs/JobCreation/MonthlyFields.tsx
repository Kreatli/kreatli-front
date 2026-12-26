import { Input, SelectItem } from '@nextui-org/react';
import React from 'react';
import { Control, useController } from 'react-hook-form';
import { NumericFormat } from 'react-number-format';

import { TURNAROUND_OPTIONS } from '../../../constants/payment';
import { VALIDATION_RULES } from '../../../constants/validationRules';
import { SelectField } from '../../various/SelectField';
import { DefaultValues } from './constants';

interface Props {
  control: Control<DefaultValues>;
}

/** What a monthly budget buys, so clippers can compare monthly jobs. */
export const MonthlyFields = ({ control }: Props) => {
  const { field, fieldState } = useController({
    control,
    name: 'clipsPerMonth',
    rules: VALIDATION_RULES.CLIPS_PER_MONTH,
  });

  return (
    <>
      <NumericFormat
        value={field.value || ''}
        onValueChange={({ floatValue }) => field.onChange(floatValue)}
        onBlur={field.onBlur}
        customInput={Input}
        allowNegative={false}
        decimalScale={0}
        label="Clips per month"
        placeholder="For example, 30"
        fullWidth
        isInvalid={!!fieldState.error}
        errorMessage={fieldState.error?.message}
      />
      <SelectField
        control={control}
        name="turnaround"
        label="Turnaround time (optional)"
        placeholder="How fast you need each clip"
        isClearable
      >
        {TURNAROUND_OPTIONS.map(({ label, value }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectField>
    </>
  );
};
