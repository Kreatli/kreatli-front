import {
  Button,
  Checkbox,
  Link,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Spinner,
} from '@nextui-org/react';
import { useMutation, useQuery } from '@tanstack/react-query';
import NextLink from 'next/link';
import React from 'react';

import {
  PROMOTION_DAYS,
  PROMOTION_MIN_APPLICATIONS,
  PROMOTION_PRICE_USD,
  PROMOTION_SLOTS,
} from '../../../constants/promotion';
import { useNotifications } from '../../../hooks/useNotifications';
import { useOnPageRestore } from '../../../hooks/useOnPageRestore';
import { trackConversion } from '../../../lib/analytics';
import { requestPromotionAvailability, requestPromotionCheckout } from '../../../services/promotion';
import { Common } from '../../../typings/common';
import { formatDay } from '../../../utils/dates';
import { getErrorMessage } from '../../../utils/getErrorMessage';

interface Props {
  jobOfferId: Common.Id;
  isOpen: boolean;
  onClose: () => void;
}

const BENEFITS = [
  `Shown above other jobs for ${PROMOTION_DAYS} days, with a "Promoted" label`,
  'Views and applications counted for you in My jobs',
  `Fewer than ${PROMOTION_MIN_APPLICATIONS} applications? It runs another ${PROMOTION_DAYS} days free, once`,
];

const RULES = [
  'Clippers never pay a fee, deposit or purchase to join',
  'The pay rule is in the post and will not change after someone posts a clip',
  'You have the right to use the videos and music',
  'No gambling, adult content or promises of income',
];

export const PromoteJobModal = ({ jobOfferId, isOpen, onClose }: Props) => {
  const [hasAcceptedRules, setHasAcceptedRules] = React.useState(false);
  const { pushNotification } = useNotifications();

  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ['promotion-availability'],
    queryFn: requestPromotionAvailability,
    enabled: isOpen,
    // Someone else may have taken the last spot since this was last opened.
    staleTime: 0,
  });

  const { mutate, isPending, isSuccess, reset } = useMutation({
    mutationFn: requestPromotionCheckout,
    onSuccess: ({ url }) => {
      trackConversion('promotion_checkout_started', { job_offer_id: jobOfferId });
      window.location.assign(url);
    },
    onError: (error) => {
      pushNotification({ message: getErrorMessage(error), color: 'danger', icon: 'error' });
      // The usual reason is that the last spot was just taken.
      refetch();
    },
  });

  // Back from the payment page with the browser's own button.
  useOnPageRestore(reset);

  const isLoading = isFetching && !data;
  const isSoldOut = !!data && data.slotsLeft === 0;
  const canPay = !!data && !isSoldOut;

  const renderBody = () => {
    if (isLoading) {
      return <Spinner color="secondary" className="py-10" label="Checking for a free spot" />;
    }

    if (isError && !data) {
      return <p>We couldn&apos;t check for a free spot. Your job is still live. Please try again in a moment.</p>;
    }

    if (isSoldOut) {
      return (
        <>
          <p>All {PROMOTION_SLOTS} promoted spots are taken right now, so you can&apos;t buy one yet.</p>
          <p>
            {data.nextFreeAt ? (
              <>
                The next one should open on <strong>{formatDay(data.nextFreeAt)}</strong>.
              </>
            ) : (
              'Someone is paying for the last one. Look again in half an hour, in case they change their mind.'
            )}{' '}
            Your job stays live in the normal list.
          </p>
        </>
      );
    }

    return (
      <>
        <ul className="list-disc pl-5 marker:text-secondary flex flex-col gap-1">
          {BENEFITS.map((benefit) => (
            <li key={benefit}>{benefit}</li>
          ))}
        </ul>
        <div className="rounded-large bg-default-100 p-4 text-sm">
          <p className="font-semibold mb-2">Promoted jobs must follow these rules</p>
          <ul className="list-disc pl-5 flex flex-col gap-1">
            {RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
        <Checkbox color="secondary" isSelected={hasAcceptedRules} onValueChange={setHasAcceptedRules}>
          <span className="text-sm">
            My job follows these rules and the{' '}
            <Link as={NextLink} href="/terms-and-conditions#promoted-jobs" target="_blank" color="secondary" underline="always" size="sm">
              terms
            </Link>
            . Kreatli can remove it without a refund if it doesn&apos;t.
          </span>
        </Checkbox>
        <p className="text-sm text-foreground-500">
          Closing the job or hiring a clipper for it ends the promotion. We don&apos;t refund the days you haven&apos;t
          used. To work with several clippers, message them instead of hiring.
        </p>
      </>
    );
  };

  return (
    <Modal backdrop="blur" scrollBehavior="inside" placement="center" size="lg" isOpen={isOpen} onClose={onClose}>
      <ModalContent>
        <ModalHeader>
          {isSoldOut ? 'No promoted spots left' : `Promote this job for $${PROMOTION_PRICE_USD}`}
        </ModalHeader>
        <ModalBody className="gap-4">{renderBody()}</ModalBody>
        <ModalFooter>
          <Button variant="light" color="secondary" onClick={onClose}>
            {canPay ? 'Not now' : 'Close'}
          </Button>
          {canPay && (
            <Button
              color="secondary"
              isDisabled={!hasAcceptedRules}
              // Stays on while the browser opens the payment page, so nobody pays twice.
              isLoading={isPending || isSuccess}
              onClick={() => mutate(jobOfferId)}
            >
              Pay ${PROMOTION_PRICE_USD}
            </Button>
          )}
          {isError && !data && (
            <Button color="secondary" isLoading={isFetching} onClick={() => refetch()}>
              Try again
            </Button>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
