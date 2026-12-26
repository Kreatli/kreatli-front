import { omit } from 'ramda';

import { DefaultValues } from '../components/jobs/JobCreation/constants';
import { PAYMENT_TYPES } from '../constants/payment';
import { Job } from '../typings/job';

/** Leaves out optional answers that are empty or no longer apply, like a clip count left over from monthly pay. */
export const getJobOfferPayload = (values: DefaultValues): Job.OfferPayload => {
  const { availabilityDuration, clipsPerMonth, hasTestClip, testClipPay, turnaround } = values;
  const isMonthly = values.paymentType === PAYMENT_TYPES.PER_MONTH;

  return {
    ...omit(['availabilityDuration', 'clipsPerMonth', 'hasTestClip', 'testClipPay', 'turnaround'], values),
    ...(availabilityDuration && { availabilityDuration }),
    ...(isMonthly && clipsPerMonth && { clipsPerMonth }),
    ...(isMonthly && turnaround && { turnaround }),
    ...(hasTestClip && testClipPay && { testClipPay }),
  };
};
