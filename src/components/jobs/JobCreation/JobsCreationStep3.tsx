import { Select, Selection, SelectItem, Switch } from '@nextui-org/react';
import React from 'react';
import { Control, FieldErrors, useController } from 'react-hook-form';

import {
  PAYMENT_PREFERENCE_OPTIONS,
  PAYMENT_TYPE_OPTIONS,
  PAYMENT_TYPE_SHORTS,
  PAYMENT_TYPES,
  TYPICAL_RATES,
} from '../../../constants/payment';
import { VALIDATION_RULES } from '../../../constants/validationRules';
import { SelectField } from '../../various/SelectField';
import { DefaultValues } from './constants';
import { MoneyField } from './MoneyField';
import { MonthlyFields } from './MonthlyFields';
import { PerViewFields } from './PerViewFields';

interface Props {
  control: Control<DefaultValues>;
  errors: FieldErrors<DefaultValues>;
}

export const JobsCreationStep3 = ({ control, errors }: Props) => {
  const { field: paymentTypeField } = useController({ control, name: 'paymentType' });
  const { field: paymentValueField } = useController({ control, name: 'paymentValue' });
  const { field: paymentValueToField } = useController({ control, name: 'paymentValueTo' });
  const { field: paymentPreferencesField } = useController({ control, name: 'paymentPreferences' });
  const { field: hasTestClipField } = useController({ control, name: 'hasTestClip' });

  const isPerView = paymentTypeField.value === PAYMENT_TYPES.PER_1000_VIEWS;
  const amountRules = isPerView ? VALIDATION_RULES.RATE_PER_1000_VIEWS : VALIDATION_RULES.NUMBER;
  const typicalRates = TYPICAL_RATES[paymentTypeField.value];

  // A rate per 1,000 views means nothing as a budget, and $1.50 would quietly become $2. Ask again instead.
  const wasPerView = React.useRef(isPerView);

  React.useEffect(() => {
    if (wasPerView.current !== isPerView) {
      wasPerView.current = isPerView;
      paymentValueField.onChange(0);
      paymentValueToField.onChange(0);
    }
  }, [isPerView, paymentValueField, paymentValueToField]);

  const handlePaymentPreferencesChange = (keys: Selection) => {
    paymentPreferencesField.onChange(Array.from(keys));
    paymentPreferencesField.onBlur();
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 items-start gap-4">
      <SelectField
        control={control}
        name="paymentType"
        rules={VALIDATION_RULES.REQUIRED}
        label="Payment type"
        placeholder="Select payment type"
      >
        {PAYMENT_TYPE_OPTIONS.map((paymentType) => (
          <SelectItem key={paymentType.value} value={paymentType.value}>
            {paymentType.label}
          </SelectItem>
        ))}
      </SelectField>
      <Select
        label="Payment preferences (optional)"
        placeholder="Select payment preferences"
        selectionMode="multiple"
        selectedKeys={paymentPreferencesField.value}
        isInvalid={!!errors.paymentPreferences}
        onSelectionChange={handlePaymentPreferencesChange}
      >
        {PAYMENT_PREFERENCE_OPTIONS.map((paymentPreference) => (
          <SelectItem key={paymentPreference.value} value={paymentPreference.value}>
            {paymentPreference.label}
          </SelectItem>
        ))}
      </Select>
      <MoneyField
        control={control}
        name="paymentValue"
        rules={amountRules}
        hasCents={isPerView}
        label={isPerView ? 'Rate from ($)' : 'Budget from ($)'}
        placeholder={isPerView ? 'For example, $1.50' : 'Specify your minimum budget'}
        suffix={PAYMENT_TYPE_SHORTS[paymentTypeField.value]}
      />
      <MoneyField
        control={control}
        name="paymentValueTo"
        rules={{
          ...amountRules,
          validate: (value, { paymentValue }) =>
            Number(value) >= paymentValue || 'Must be greater than or equal to the minimum budget',
        }}
        hasCents={isPerView}
        label={isPerView ? 'Rate to ($)' : 'Budget to ($)'}
        placeholder={isPerView ? 'The same amount if the rate is fixed' : 'Specify your maximum budget'}
        suffix={PAYMENT_TYPE_SHORTS[paymentTypeField.value]}
      />
      {typicalRates && <p className="sm:col-span-2 text-sm text-foreground-500">{typicalRates}</p>}
      {paymentTypeField.value === PAYMENT_TYPES.PER_MONTH && <MonthlyFields control={control} />}
      {isPerView && <PerViewFields control={control} />}
      <div className="sm:col-span-2">
        <Switch color="secondary" isSelected={hasTestClipField.value} onValueChange={hasTestClipField.onChange}>
          Pay for a test clip first
        </Switch>
        <p className="mt-1 text-sm text-foreground-500">
          Try a clipper on one clip before you commit. You pay them directly: Kreatli doesn&apos;t hold or guarantee the
          money.
        </p>
      </div>
      {hasTestClipField.value && (
        <MoneyField
          control={control}
          name="testClipPay"
          rules={VALIDATION_RULES.NUMBER}
          label="Pay for the test clip ($)"
          placeholder="For example, $25"
        />
      )}
    </div>
  );
};
