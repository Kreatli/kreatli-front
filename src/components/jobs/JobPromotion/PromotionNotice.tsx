import { Button, useDisclosure } from '@nextui-org/react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/router';
import React from 'react';

import { ARE_PROMOTIONS_OPEN, PROMOTION_PRICE_USD } from '../../../constants/promotion';
import { trackConversion } from '../../../lib/analytics';
import { requestJobOffer } from '../../../services/job';
import { requestPromotionStatus } from '../../../services/promotion';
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
 * (?promotion=paid|canceled&job=id). Once the promotion is on, "paid" becomes "started".
 */
export const PromotionNotice = ({ onPromoted }: Props) => {
  const { isReady, pathname, query, replace } = useRouter();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [isTakingLong, setIsTakingLong] = React.useState(false);

  const jobOfferId = (query.posted ?? query.job) as Common.MaybeId;
  const isEnabled = ARE_PROMOTIONS_OPEN && !!jobOfferId;
  const isPaid = query.promotion === 'paid';

  // Asked for by id, because the job may not be on the page or tab of My jobs they are looking at.
  // The key starts with "creator", so whatever refreshes the list below also refreshes this.
  const { data: jobOffer } = useQuery({
    queryKey: ['creator', 'promotion-notice', jobOfferId],
    queryFn: () => requestJobOffer(jobOfferId as Common.Id),
    enabled: isEnabled && !isPaid,
  });

  // The API asks Stripe itself, so the first answer is usually the last.
  const { data: payment } = useQuery({
    queryKey: ['promotion-status', jobOfferId],
    queryFn: () => requestPromotionStatus(jobOfferId as Common.Id),
    enabled: isEnabled && isPaid,
    refetchInterval: ({ state }) =>
      (!isTakingLong && (!state.data || state.data.status === 'held') ? REFRESH_INTERVAL_MS : false), // prettier-ignore
  });
  const isWaiting = isEnabled && isPaid && (!payment || payment.status === 'held');
  const isRefundDue = isPaid && payment?.status === 'refund-due';
  const isStarted = isPaid && payment?.status === 'active';
  // An old link: that promotion is over by now, or there never was one.
  const isOutdated = isPaid && !!payment && !isWaiting && !isRefundDue && !isStarted;

  const setNotice = (params: Record<string, string>) => {
    replace({ pathname, query: { id: query.id, ...params } }, undefined, { shallow: true });
  };

  React.useEffect(() => {
    if (!isWaiting) {
      return undefined;
    }

    const timeout = setTimeout(() => setIsTakingLong(true), PATIENCE_MS);

    return () => clearTimeout(timeout);
  }, [isWaiting]);

  React.useEffect(() => {
    if (isStarted && jobOfferId) {
      trackConversion('promotion_started', { job_offer_id: jobOfferId });
      onPromoted();
      // Without this, reloading the page would count them again.
      setNotice({ promotion: 'started', job: jobOfferId });
    }

    if (isOutdated) {
      setNotice({});
    }
    // Once per answer. The rest changes together with the address.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStarted, isOutdated]);

  const isPromoted = !!jobOffer && hasActivePromotion(jobOffer);
  const canPromote = !isPaid && !!jobOffer && jobOffer.status === 'posted' && !jobOffer.isExpired && !isPromoted;

  const getContent = () => {
    if (isStarted || (query.promotion === 'started' && (isPromoted || !jobOffer))) {
      return { title: 'Your job is promoted', text: 'It now shows above other jobs. My jobs counts its views and applications.' };
    }

    if (isRefundDue) {
      return {
        title: 'We will refund you in full',
        text: 'Your payment arrived after the job was closed, so we did not promote it. You do not need to do anything.',
      };
    }

    if (isWaiting) {
      return isTakingLong
        ? {
          title: 'Your job is taking longer than usual to move up',
          text: 'You do not need to pay again. If it is not promoted in an hour, email support@kreatli.com.',
        }
        : { title: 'Thanks, we got your payment', text: 'We are moving your job to the top. This usually takes a few seconds.' };
    }

    // The job may have been closed or promoted since, and then there is nothing left to say.
    if (canPromote && query.promotion === 'canceled') {
      return { title: 'You were not charged', text: 'Your job is still live in the normal list. You can promote it any time.' };
    }

    if (canPromote && query.posted) {
      return {
        title: 'Your job is live',
        text: `Clippers can apply now. Need a lot of them? Show it above other jobs for $${PROMOTION_PRICE_USD}.`,
      };
    }

    return undefined;
  };

  const content = isEnabled && isReady ? getContent() : undefined;

  if (!content) {
    return null;
  }

  return (
    <div
      role="status"
      className="mb-4 flex flex-col justify-between gap-4 rounded-large bg-secondary-50 p-5 sm:flex-row sm:items-center"
    >
      <div>
        <p className="mb-1 font-semibold">{content.title}</p>
        <p className="text-foreground-600">{content.text}</p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button variant="light" color="secondary" onClick={() => setNotice({})}>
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
