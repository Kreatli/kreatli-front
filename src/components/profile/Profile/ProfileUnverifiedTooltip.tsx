import { Tooltip } from '@nextui-org/react';
import React from 'react';

import { useSession } from '../../../hooks/useSession';

interface Props {
  children: React.ReactNode;
  /** Set when this action is open to accounts with limited access. */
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
          Your account has limited access. <br />
          Contact us to use this feature.
        </>
      )}
    >
      <span>{children}</span>
    </Tooltip>
  );
};
