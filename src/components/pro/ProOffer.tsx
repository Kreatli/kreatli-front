import { Button } from '@nextui-org/react';
import cx from 'classnames';
import NextLink from 'next/link';
import React from 'react';

import { PRO_BOOSTS_PER_MONTH, PRO_PRICE_USD } from '../../constants/pro';
import { trackConversion } from '../../lib/analytics';
import { Icon } from '../various/Icon';
import { useIsProOffered } from './useIsProOffered';

interface Props {
  /** Where the offer is, so we can see which spots bring in members. */
  placement: 'home' | 'clipping_jobs' | 'jobs' | 'feed' | 'dashboard' | 'my_applications';
  /** Stacks everything, for side columns. */
  isNarrow?: boolean;
  className?: string;
}

/** Advertises Clipper Pro. Shows nothing to creators and to members. */
export const ProOffer = ({ placement, isNarrow, className }: Props) => {
  const isOffered = useIsProOffered();

  if (!isOffered) {
    return null;
  }

  return (
    <aside
      aria-label="Clipper Pro"
      className={cx(
        'flex flex-col gap-4 rounded-large border border-secondary-200 bg-gradient-to-br from-secondary-100 to-secondary-50 p-5',
        { 'sm:flex-row sm:items-center sm:justify-between': !isNarrow },
        className,
      )}
    >
      <div>
        <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-secondary-600">
          <Icon icon="star" size={16} />
          Clipper Pro
        </p>
        <p className="text-lg font-semibold">Get your applications seen first</p>
        <p className="text-sm text-foreground-600">
          Boost {PRO_BOOSTS_PER_MONTH} applications a month above the others and get a Pro badge. ${PRO_PRICE_USD} a
          month, cancel any time.
        </p>
      </div>
      <Button
        as={NextLink}
        href="/pro"
        color="secondary"
        className={isNarrow ? 'w-full' : 'shrink-0'}
        onClick={() => trackConversion('pro_offer_clicked', { placement })}
      >
        See Clipper Pro
      </Button>
    </aside>
  );
};
