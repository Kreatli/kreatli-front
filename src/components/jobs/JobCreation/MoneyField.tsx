import { Input } from '@nextui-org/react';
import React from 'react';
import { useController, UseControllerProps } from 'react-hook-form';
import { NumericFormat } from 'react-number-format';

import { DefaultValues } from './constants';

type Props = Pick<
UseControllerProps<DefaultValues, 'maxPayPerClip' | 'paymentValue' | 'paymentValueTo' | 'testClipPay'>,
'control' | 'name' | 'rules'
> & {
  label: string;
  placeholder: string;
  suffix?: string;
  /** Per-view rates are often under a dollar or two, so they need cents. */
  hasCents?: boolean;
};

/** An amount in the job form, in whole dollars unless it needs cents. */
export const MoneyField = ({ control, hasCents = false, label, name, placeholder, rules, suffix }: Props) => {
  const { field, fieldState } = useController({ control, name, rules });

  return (
    <NumericFormat
      value={field.value || ''}
      onValueChange={({ floatValue }, { source }) => {
        // It also reports its own rounding, which would overwrite the amount when the pay type changes.
        if (String(source) === 'event') {
          field.onChange(floatValue);
        }
      }}
      onBlur={field.onBlur}
      customInput={Input}
      allowNegative={false}
      thousandSeparator
      decimalScale={hasCents ? 2 : 0}
      prefix="$"
      min={hasCents ? 0.01 : 1}
      label={label}
      placeholder={placeholder}
      endContent={
        suffix && (
          <span className="pointer-events-none whitespace-nowrap text-small text-foreground-500">{suffix}</span>
        )
      }
      fullWidth
      isInvalid={!!fieldState.error}
      errorMessage={fieldState.error?.message}
    />
  );
};
