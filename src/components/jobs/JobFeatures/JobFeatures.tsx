/* eslint-disable @typescript-eslint/indent */
import React from 'react';

import { AVAILABILITY_LABELS, DURATION_LABELS } from '../../../constants/availability';
import { NICHE_LABELS, PLATFORM_LABELS } from '../../../constants/clipping';
import { COUNTRY_LABELS } from '../../../constants/countries';
import { PAYMENT_TYPE_SHORTS, TURNAROUND_LABELS } from '../../../constants/payment';
import { Job } from '../../../typings/job';
import { JobFeature } from './JobFeature';
import styles from './JobFeatures.module.scss';

interface Props {
  jobOffer: Pick<
    Job.Offer,
    | 'availability'
    | 'availabilityDuration'
    | 'clipsPerMonth'
    | 'location'
    | 'niches'
    | 'paymentType'
    | 'paymentValue'
    | 'paymentValueTo'
    | 'platforms'
    | 'testClipPay'
    | 'turnaround'
  >;
}

// Budgets are whole dollars, so "$1 – $130" and not "$1.00 – $130.00".
const paymentFormatter = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 });

export const JobFeatures = ({ jobOffer }: Props) => {
  const {
    availability,
    availabilityDuration,
    clipsPerMonth,
    location,
    niches,
    paymentType,
    paymentValue,
    paymentValueTo,
    platforms,
    testClipPay,
    turnaround,
  } = jobOffer;

  const payment =
    paymentValue === paymentValueTo
      ? paymentFormatter.format(paymentValue)
      : paymentFormatter.formatRange(paymentValue, paymentValueTo);

  const availabilityTitle = availabilityDuration
    ? `${AVAILABILITY_LABELS[availability]} (${DURATION_LABELS[availabilityDuration]})`
    : AVAILABILITY_LABELS[availability];

  const paymentDetails = [
    clipsPerMonth && `${clipsPerMonth} ${clipsPerMonth === 1 ? 'clip' : 'clips'}`,
    turnaround && `${TURNAROUND_LABELS[turnaround]} turnaround`,
  ].filter(Boolean);

  const source = [
    ...(platforms ?? []).map((platform) => PLATFORM_LABELS[platform]),
    ...(niches ?? []).map((niche) => NICHE_LABELS[niche]),
  ].join(', ');

  return (
    <div className={styles.features}>
      <p className={styles.payment}>
        {[`${payment} ${PAYMENT_TYPE_SHORTS[paymentType]}`, ...paymentDetails].join(' · ')}
      </p>
      {!!testClipPay && <JobFeature icon="dollar" title={`Paid test clip: ${paymentFormatter.format(testClipPay)}`} />}
      {source && <JobFeature icon="addVideo" title={source} />}
      <JobFeature icon="location" title={COUNTRY_LABELS[location] ?? 'Remote'} />
      <JobFeature icon="calendar" title={availabilityTitle} />
    </div>
  );
};
