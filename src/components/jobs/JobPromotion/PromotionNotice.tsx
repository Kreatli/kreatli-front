import { Button, useDisclosure } from '@nextui-org/react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/router';
import React from 'react';

import { ARE_PROMOTIONS_OPEN, PROMOTION_PRICE_USD } from '../../../constants/promotion';
import { trackConversion } from '../../../lib/analytics';
import { requestJobOffer } from '../../../services/job';
import { Common } from '../../../typings/common';
import { hasActivePromotion } from '../../../utils/promotedJobs';
import { PromoteJobModal } from './PromoteJobModal';

interface Props {
  /** The job has just been promoted, so the list below is out of date. */
  onPromoted: () => void;
}

const REFRESH_INTERVAL_MS = 3000;
const PATIENCE_MS = 30000;

/**
 * What people see in My jobs right after posting a job (?posted=id) or coming back from the payment page
 * (?promotion=paid|canceled&job=id).
 */
export const PromotionNotice = ({ onPromoted }: Props) => {
  const { isReady, pathname, query, replace } = useRouter();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [isTakingLong, setIsTakingLong] = React.useState(false);

  const jobOfferId = (query.posted ?? query.job) as Common.MaybeId;
  const isPaid = query.promotion === 'paid';

  // Asked for by id, because the job may not be on the page or tab of My jobs they are looking at.
  // Stripe tells the API about the payment separately, so a paid job can take a few seconds to change.
  const { data: jobOffer } = useQuery({
    queryKey: ['job-offer', jobOfferId],
    queryFn: () => requestJobOffer(jobOfferId as Common.Id),
    enabled: ARE_PROMOTIONS_OPEN && !!jobOfferId,
    refetchInterval: ({ state }) =>
      (isPaid && !(state.data && hasActivePromotion(state.data)) ? REFRESH_INTERVAL_MS : false), // prettier-ignore
  });
  const isPromoted = !!jobOffer && hasActivePromotion(jobOffer);

  React.useEffect(() => {
    if (!isPaid || isPromoted) {
      return undefined;
    }

    const timeout = setTimeout(() => setIsTakingLong(true), PATIENCE_MS);

    return () => clearTimeout(timeout);
  }, [isPaid, isPromoted]);

  React.useEffect(() => {
    if (isPaid && isPromoted && jobOfferId) {
      trackConversion('promotion_started', { job_offer_id: jobOfferId });
      onPromoted();
    }
  }, [isPaid, isPromoted, jobOfferId, onPromoted]);

  if (!ARE_PROMOTIONS_OPEN || !isReady || !jobOfferId) {
    return null;
  }

  const handleDismiss = () => {
    replace({ pathname, query: { id: query.id } }, undefined, { shallow: true });
  };

  const getContent = () => {
    if (isPaid && isPromoted) {
      return { title: 'Your job is promoted', text: 'It now shows above other jobs. My jobs counts its views and applications.' };
    }

    if (isPaid && !isTakingLong) {
      return { title: 'Thanks, we got your payment', text: 'We are moving your job to the top. This usually takes a few seconds.' };
    }

    if (isPaid) {
      return {
        title: 'Your job is taking longer than usual to move up',
        text: 'You do not need to pay again. If it is not promoted in an hour, email support@kreatli.com.',
      };
    }

    if (query.promotion === 'canceled') {
      return { title: 'You were not charged', text: 'Your job is still live in the normal list. You can promote it any time.' };
    }

    return {
      title: 'Your job is live',
      text: `Clippers can apply now. Need a lot of them? Show it above other jobs for $${PROMOTION_PRICE_USD}.`,
    };
  };

  const { title, text } = getContent();
  const canPromote = !isPaid && !isPromoted && jobOffer?.status === 'posted' && !jobOffer.isExpired;

  return (
    <div
      role="status"
      className="mb-4 flex flex-col justify-between gap-4 rounded-large bg-secondary-50 p-5 sm:flex-row sm:items-center"
    >
      <div>
        <p className="mb-1 font-semibold">{title}</p>
        <p className="text-foreground-600">{text}</p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button variant="light" color="secondary" onClick={handleDismiss}>
          {canPromote ? 'Not now' : 'Close'}
        </Button>
        {canPromote && (
          <Button color="secondary" onClick={onOpen}>
            Promote this for ${PROMOTION_PRICE_USD}
          </Button>
        )}
      </div>
      {canPromote && <PromoteJobModal jobOfferId={jobOffer._id} isOpen={isOpen} onClose={onClose} />}
    </div>
  );
};
