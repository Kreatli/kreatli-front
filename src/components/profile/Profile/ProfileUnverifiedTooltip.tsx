import { Tooltip } from '@nextui-org/react';
import React from 'react';

import { useSession } from '../../../hooks/useSession';

interface Props {
  children: React.ReactNode;
  /** Set when this action doesn't need an approved profile. */
  isAllowed?: boolean;
}

export const ProfileUnverifiedTooltip = ({ children, isAllowed = false }: Props) => {
  const { currentUser } = useSession();
  const isVerified = currentUser?.isVerified ?? false;

  if (isVerified || isAllowed) {
    // eslint-disable-next-line react/jsx-no-useless-fragment
    return children;
  }

  return (
    <Tooltip
      content={(
        <>
          You cannot perform this action - your profile is being verified. <br />
          You will have full access to the platform once it&apos;s completed.
        </>
      )}
    >
      <span>{children}</span>
    </Tooltip>
  );
};
