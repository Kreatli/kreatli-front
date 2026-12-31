import { Input } from '@nextui-org/react';
import React from 'react';
import { Control, useController } from 'react-hook-form';
import { NumericFormat } from 'react-number-format';

import { DefaultValues } from './constants';
import { MoneyField } from './MoneyField';

interface Props {
  control: Control<DefaultValues>;
}

/** The limits on per-view pay, so clippers know what a clip can really earn. */
export const PerViewFields = ({ control }: Props) => {
  const { field } = useController({ control, name: 'minViews' });

  return (
    <>
      <NumericFormat
        value={field.value || ''}
        onValueChange={({ floatValue }) => field.onChange(floatValue)}
        onBlur={field.onBlur}
        customInput={Input}
        allowNegative={false}
        thousandSeparator
        decimalScale={0}
        label="Views a clip needs before it pays (optional)"
        placeholder="For example, 2,000"
        fullWidth
      />
      <MoneyField
        control={control}
        name="maxPayPerClip"
        label="Most you pay for one clip (optional)"
        placeholder="For example, $250"
      />
      <p className="sm:col-span-2 text-sm text-foreground-500">
        Kreatli lists your job, but doesn&apos;t count views or handle payments. In the description, say whose account
        the clips go on, how you&apos;ll check the views and when you&apos;ll pay.
      </p>
    </>
  );
};
