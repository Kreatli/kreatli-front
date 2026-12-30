import { omit } from 'ramda';

import { DefaultValues } from '../components/jobs/JobCreation/constants';
import { PAYMENT_TYPES } from '../constants/payment';
import { Job } from '../typings/job';

/** Leaves out optional answers that are empty or no longer apply, like a clip count left over from monthly pay. */
export const getJobOfferPayload = (values: DefaultValues): Job.OfferPayload => {
  const { availabilityDuration, clipsPerMonth, hasTestClip, maxPayPerClip, minViews, testClipPay, turnaround } = values;
  const isMonthly = values.paymentType === PAYMENT_TYPES.PER_MONTH;
  const isPerView = values.paymentType === PAYMENT_TYPES.PER_1000_VIEWS;

  return {
    ...omit(
      ['availabilityDuration', 'clipsPerMonth', 'hasTestClip', 'maxPayPerClip', 'minViews', 'testClipPay', 'turnaround'],
      values,
    ),
    ...(availabilityDuration && { availabilityDuration }),
    ...(isMonthly && clipsPerMonth && { clipsPerMonth }),
    ...(isMonthly && turnaround && { turnaround }),
    ...(isPerView && maxPayPerClip && { maxPayPerClip }),
    ...(isPerView && minViews && { minViews }),
    ...(hasTestClip && testClipPay && { testClipPay }),
  };
};
