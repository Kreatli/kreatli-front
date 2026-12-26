import { Input } from '@nextui-org/react';
import React from 'react';
import { useController, UseControllerProps } from 'react-hook-form';
import { NumericFormat } from 'react-number-format';

import { DefaultValues } from './constants';

type Props = Pick<
UseControllerProps<DefaultValues, 'paymentValue' | 'paymentValueTo' | 'testClipPay'>,
'control' | 'name' | 'rules'
> & {
  label: string;
  placeholder: string;
  suffix?: string;
};

/** A whole-dollar amount in the job form. */
export const MoneyField = ({ control, label, name, placeholder, rules, suffix }: Props) => {
  const { field, fieldState } = useController({ control, name, rules });

  return (
    <NumericFormat
      value={field.value || ''}
      onValueChange={({ floatValue }) => field.onChange(floatValue)}
      onBlur={field.onBlur}
      customInput={Input}
      allowNegative={false}
      thousandSeparator
      decimalScale={0}
      prefix="$"
      min={1}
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
