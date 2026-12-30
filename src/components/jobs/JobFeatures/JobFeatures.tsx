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
    | 'maxPayPerClip'
    | 'minViews'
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
// Per-view rates have cents, so "$1.50" and not "$1.5".
const rateFormatter = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' });

export const JobFeatures = ({ jobOffer }: Props) => {
  const {
    availability,
    availabilityDuration,
    clipsPerMonth,
    location,
    maxPayPerClip,
    minViews,
    niches,
    paymentType,
    paymentValue,
    paymentValueTo,
    platforms,
    testClipPay,
    turnaround,
  } = jobOffer;

  const hasCents = !Number.isInteger(paymentValue) || !Number.isInteger(paymentValueTo);
  const amountFormatter = hasCents ? rateFormatter : paymentFormatter;
  const payment =
    paymentValue === paymentValueTo
      ? amountFormatter.format(paymentValue)
      : amountFormatter.formatRange(paymentValue, paymentValueTo);

  const availabilityTitle = availabilityDuration
    ? `${AVAILABILITY_LABELS[availability]} (${DURATION_LABELS[availabilityDuration]})`
    : AVAILABILITY_LABELS[availability];

  const paymentDetails = [
    clipsPerMonth && `${clipsPerMonth} ${clipsPerMonth === 1 ? 'clip' : 'clips'}`,
    turnaround && `${TURNAROUND_LABELS[turnaround]} turnaround`,
    maxPayPerClip && `up to ${paymentFormatter.format(maxPayPerClip)} a clip`,
    minViews && `pays from ${minViews.toLocaleString('en')} views`,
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
