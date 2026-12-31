import { Button, Link } from '@nextui-org/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import React from 'react';

import { IS_PRO_OPEN, PRO_BOOSTS_PER_MONTH, PRO_PRICE_USD } from '../../constants/pro';
import { useNotifications } from '../../hooks/useNotifications';
import { useOnPageRestore } from '../../hooks/useOnPageRestore';
import { useSession } from '../../hooks/useSession';
import { trackConversion } from '../../lib/analytics';
import { requestProCheckout, requestProPortal } from '../../services/pro';
import { User } from '../../typings/user';
import { formatDay } from '../../utils/dates';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { GuestActions } from '../various/GuestActions';

const PATH = '/pro';
const REFRESH_INTERVAL_MS = 3000;
const PATIENCE_MS = 30000;

/** Opens a page on Stripe. The button keeps loading while the browser leaves, so nobody clicks twice. */
const useStripePage = (request: () => Promise<{ url: string }>, onOpen?: () => void) => {
  const queryClient = useQueryClient();
  const pushNotification = useNotifications((state) => state.pushNotification);
  const { mutate, isPending, isSuccess, reset } = useMutation({
    mutationFn: request,
    onSuccess: ({ url }) => {
      onOpen?.();
      window.location.assign(url);
    },
    onError: (error) => {
      pushNotification({ message: getErrorMessage(error), color: 'danger', icon: 'error' });
      // The plan may have changed in another tab.
      queryClient.refetchQueries({ queryKey: ['user'] });
    },
  });

  // Back from Stripe with the browser's own button.
  useOnPageRestore(reset);

  return { open: () => mutate(), isOpening: isPending || isSuccess };
};

const Box = ({ title, children, actions }: { title: string; children: React.ReactNode; actions?: React.ReactNode }) => (
  <div role="status" className="flex flex-col gap-4 rounded-large bg-secondary-50 p-5 text-base text-foreground-600">
    <div>
      <p className="mb-1 font-semibold text-foreground">{title}</p>
      {children}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
);

const getMemberText = ({ boostsLeft, currentPeriodEnd, endsAt }: User.Pro) => {
  const boosts = `You have ${boostsLeft} of ${PRO_BOOSTS_PER_MONTH} boosts left this month.`;

  if (endsAt) {
    return `${boosts} You canceled, so Pro ends on ${formatDay(endsAt)}. You won't be charged again.`;
  }

  return currentPeriodEnd ? `${boosts} Your plan renews on ${formatDay(currentPeriodEnd)}.` : boosts;
};

/** The buy button, or how a member's plan is going. Also what people see when they come back from the payment page. */
export const ProPlan = () => {
  const { currentUser } = useSession();
  const { query, replace } = useRouter();
  const queryClient = useQueryClient();
  const [isTakingLong, setIsTakingLong] = React.useState(false);

  const checkout = useStripePage(requestProCheckout, () => trackConversion('pro_checkout_started'));
  const portal = useStripePage(requestProPortal);

  const pro = currentUser?.role === 'professional' ? currentUser.pro : undefined;
  const isActive = pro?.status === 'active';
  const hasPaid = query.checkout === 'paid';
  // Stripe tells the API about the payment separately, so Pro can take a few seconds to turn on.
  const isConfirmingPayment = hasPaid && !!pro && !isActive;

  React.useEffect(() => {
    if (!isConfirmingPayment) {
      return undefined;
    }

    const interval = setInterval(() => queryClient.refetchQueries({ queryKey: ['user'] }), REFRESH_INTERVAL_MS);
    const timeout = setTimeout(() => setIsTakingLong(true), PATIENCE_MS);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [isConfirmingPayment, queryClient]);

  React.useEffect(() => {
    if (hasPaid && isActive) {
      trackConversion('pro_started');
      // Without this, reloading the page would count them again.
      replace(PATH, undefined, { shallow: true });
    }
  }, [hasPaid, isActive, replace]);

  if (isConfirmingPayment) {
    return isTakingLong ? (
      <Box title="Pro is taking longer than usual to turn on">
        <p>You don&apos;t need to pay again. If it isn&apos;t on in an hour, email support@kreatli.com.</p>
      </Box>
    ) : (
      <Box title="Thanks, we got your payment">
        <p>We are turning on Clipper Pro. This usually takes a few seconds.</p>
      </Box>
    );
  }

  if (isActive) {
    return (
      <Box
        title="You have Clipper Pro"
        actions={
          <>
            <Button as={NextLink} href="/jobs" color="secondary">
              Find jobs to boost
            </Button>
            <Button variant="flat" color="secondary" isLoading={portal.isOpening} onClick={portal.open}>
              Manage plan
            </Button>
          </>
        }
      >
        <p>{getMemberText(pro)}</p>
      </Box>
    );
  }

  if (pro?.status === 'past_due') {
    return (
      <Box
        title="Your last payment didn't go through"
        actions={
          <Button color="secondary" isLoading={portal.isOpening} onClick={portal.open}>
            Update your card
          </Button>
        }
      >
        <p>Your boosts are paused. Update your card to keep Clipper Pro, or cancel it on the same page.</p>
      </Box>
    );
  }

  const price = <p className="text-small">${PRO_PRICE_USD} a month. Cancel any time. Applying stays free.</p>;

  if (!IS_PRO_OPEN) {
    return (
      <div className="flex flex-wrap items-center gap-4">
        <Button isDisabled color="secondary" size="lg">
          Not open yet
        </Button>
        {price}
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex flex-wrap items-center gap-4">
        <GuestActions label="Sign up free to get Pro" accountType="professional" returnTo={PATH} />
        {price}
      </div>
    );
  }

  if (currentUser.role !== 'professional') {
    return <p className="text-base">Clipper Pro is for clippers. Your account is for hiring them.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {query.checkout === 'canceled' && (
        <Box title="You were not charged">
          <p>You can get Clipper Pro any time. Applying is still free.</p>
        </Box>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <Button
          color="secondary"
          size="lg"
          isDisabled={!currentUser.isVerified}
          isLoading={checkout.isOpening}
          onClick={checkout.open}
        >
          {pro?.status === 'canceled' ? 'Get Clipper Pro again' : 'Get Clipper Pro'}
        </Button>
        {price}
      </div>
      <p className="text-small">
        Renews every month until you cancel. No refunds, unless the law where you live gives you that right. By getting
        Pro you agree to the{' '}
        <Link as={NextLink} href="/terms-and-conditions#clipper-pro" size="sm" color="secondary" underline="always">
          Clipper Pro terms
        </Link>
        .
      </p>
      {!currentUser.isVerified && (
        <p className="text-base">
          Your account has limited access, so you can&apos;t get Pro yet.{' '}
          <Link as={NextLink} href="/contact" color="secondary" underline="always">
            Contact us
          </Link>{' '}
          to fix that.
        </p>
      )}
    </div>
  );
};
