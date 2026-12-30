import { Checkbox, Link } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

import { IS_PRO_OPEN, PRO_BOOSTS_PER_JOB, PRO_BOOSTS_PER_MONTH, PRO_PRICE_USD } from '../../../constants/pro';
import { trackConversion } from '../../../lib/analytics';
import { User } from '../../../typings/user';
import { formatDay } from '../../../utils/dates';

interface Props {
  pro: User.Pro;
  slotsLeft: number;
  isSelected: boolean;
  isDisabled: boolean;
  onChange: (isSelected: boolean) => void;
}

export const getCanBoost = (pro?: User.Pro, slotsLeft = 0) => pro?.status === 'active' && pro.boostsLeft > 0 && slotsLeft > 0;

// Opens in a new tab, so a half-written application isn't lost.
const ProLink = ({ children, onClick }: { children: string; onClick?: () => void }) => (
  <Link as={NextLink} href="/pro" target="_blank" color="secondary" underline="always" size="sm" onClick={onClick}>
    {children}
  </Link>
);

const getNote = ({ status, currentPeriodEnd, endsAt }: User.Pro, slotsLeft: number) => {
  if (status === 'past_due') {
    return (
      <>
        Your boosts are paused because your last payment didn&apos;t go through. <ProLink>Update your card</ProLink>
      </>
    );
  }

  if (slotsLeft === 0) {
    // Nothing to sell here: nobody can boost this job any more.
    return status === 'active'
      ? `All ${PRO_BOOSTS_PER_JOB} boosts for this job are taken. You can still apply, and you keep your boost.`
      : null;
  }

  if (status === 'active') {
    return currentPeriodEnd && !endsAt
      ? `You've used all your boosts. You get ${PRO_BOOSTS_PER_MONTH} new ones on ${formatDay(currentPeriodEnd)}.`
      : 'You\'ve used all your boosts.';
  }

  return IS_PRO_OPEN ? (
    <>
      <strong className="text-foreground">Want the creator to see you sooner?</strong> Clipper Pro
      lets you boost {PRO_BOOSTS_PER_MONTH} applications a month above the others. It costs ${PRO_PRICE_USD} a month.{' '}
      <ProLink onClick={() => trackConversion('pro_offer_clicked', { placement: 'application_form' })}>
        See Clipper Pro
      </ProLink>
    </>
  ) : null;
};

/** Lets a Pro member use a boost on this application, or says why they can't. */
export const BoostField = ({ pro, slotsLeft, isSelected, isDisabled, onChange }: Props) => {
  if (getCanBoost(pro, slotsLeft)) {
    return (
      <div className="mt-6 rounded-large bg-secondary-50 p-4">
        <Checkbox color="secondary" isSelected={isSelected} isDisabled={isDisabled} onValueChange={onChange}>
          <span className="font-semibold">Boost this application</span>
        </Checkbox>
        <p className="mt-1 text-sm text-foreground-600">
          It shows above the others, with a &quot;Boosted&quot; label. You have {pro.boostsLeft} of{' '}
          {PRO_BOOSTS_PER_MONTH} boosts left. You don&apos;t get a boost back if you cancel your application.
        </p>
      </div>
    );
  }

  const note = getNote(pro, slotsLeft);

  return note ? <p className="mt-6 rounded-large bg-secondary-50 p-4 text-sm text-foreground-600">{note}</p> : null;
};
