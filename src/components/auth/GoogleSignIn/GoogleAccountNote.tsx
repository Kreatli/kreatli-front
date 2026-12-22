import { Link } from '@nextui-org/react';
import React from 'react';

import { useGoogleSignUp } from '../../../hooks/useGoogleSignUp';

/** Shows which Google account is being used, with a way out. */
export const GoogleAccountNote = () => {
  const { signUp, setSignUp } = useGoogleSignUp();

  return signUp ? (
    <p className="text-sm text-foreground-500">
      Signing up as <span className="font-semibold text-foreground break-all">{signUp.email}</span>.{' '}
      <Link as="button" type="button" size="sm" color="secondary" onClick={() => setSignUp(null)}>
        Use another way
      </Link>
    </p>
  ) : null;
};
