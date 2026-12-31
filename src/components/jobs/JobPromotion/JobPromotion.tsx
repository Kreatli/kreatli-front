import { Button, useDisclosure } from '@nextui-org/react';
import { useRouter } from 'next/router';
import React from 'react';

import { ARE_PROMOTIONS_OPEN, PROMOTION_MIN_APPLICATIONS, PROMOTION_PRICE_USD } from '../../../constants/promotion';
import { trackConversion } from '../../../lib/analytics';
import { Job } from '../../../typings/job';
import { formatDay } from '../../../utils/dates';
import { PromoteJobModal } from './PromoteJobModal';

interface Props {
  jobOffer: Pick<
  Job.Offer,
  '_id' | 'applicationsCount' | 'isExpired' | 'isPromoted' | 'promotedUntil' | 'promotionStats'
  >;
}

const Stat = ({ label, value }: { label: string; value: number }) => (
  <div>
    <dt className="text-sm text-foreground-500">{label}</dt>
    <dd className="text-2xl font-semibold">{value.toLocaleString('en')}</dd>
  </div>
);

/** For the job's owner: the offer to promote an open job, or how the promotion is going. */
export const JobPromotion = ({ jobOffer }: Props) => {
  const { _id: id, applicationsCount, isExpired, isPromoted, promotedUntil, promotionStats } = jobOffer;
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { query } = useRouter();
  // Back from the payment page, but the API hasn't confirmed the payment yet. Asking again could charge them twice.
  const isConfirmingPayment = query.promotion === 'paid' && query.job === id;

  if (isPromoted) {
    const applications = promotionStats?.applications ?? applicationsCount;

    return (
      <div className="flex flex-col gap-3 rounded-large bg-content1 p-4">
        <p className="font-semibold">Promoted{promotedUntil && ` until ${formatDay(promotedUntil)}`}</p>
        <dl className="flex gap-8">
          {promotionStats && <Stat label="Views" value={promotionStats.views} />}
          <Stat label="Applications" value={applications} />
        </dl>
        <p className="text-sm text-foreground-600">
          {promotionStats?.isExtended && 'These are your free extra days. '}
          {promotionStats?.isExtended === false &&
            applications < PROMOTION_MIN_APPLICATIONS &&
            `Fewer than ${PROMOTION_MIN_APPLICATIONS} applications by then? We extend it for free, once. `}
          Hiring a clipper closes the job, so if you want to work with several, message them instead.
        </p>
      </div>
    );
  }

  if (!ARE_PROMOTIONS_OPEN || isConfirmingPayment) {
    return null;
  }

  if (isExpired) {
    return <p className="text-sm text-foreground-600">Renew this job first if you want to promote it.</p>;
  }

  const handleOpen = () => {
    trackConversion('promotion_opened', { job_offer_id: id });
    onOpen();
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm text-foreground-600">Need more clippers? Show this job above the others.</p>
      <Button size="sm" color="secondary" onClick={handleOpen}>
        Promote this for ${PROMOTION_PRICE_USD}
      </Button>
      <PromoteJobModal jobOfferId={id} isOpen={isOpen} onClose={onClose} />
    </div>
  );
};
