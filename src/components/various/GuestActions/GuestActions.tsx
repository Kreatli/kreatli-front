import { Button, Link } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

import { useSignUpCreatorModal } from '../../../hooks/useSignUpCreatorModal';
import { LazySignInModal } from '../../auth/SignInModal/LazySignInModal';

interface Props {
  label: string;
  /** Which kind of account the visitor needs for this action. */
  accountType: 'creator' | 'professional';
}

/** Sign-up button and sign-in link for signed-out visitors. Signing in keeps them on the same page. */
export const GuestActions = ({ label, accountType }: Props) => {
  const [isSignInOpen, setIsSignInOpen] = React.useState(false);
  const { open: openSignUpCreatorModal } = useSignUpCreatorModal();

  return (
    <div className="flex flex-col items-center gap-2">
      {accountType === 'professional' ? (
        <Button as={NextLink} href="/signup/professional" color="secondary">
          {label}
        </Button>
      ) : (
        <Button color="secondary" onClick={openSignUpCreatorModal}>
          {label}
        </Button>
      )}
      <Link as="button" type="button" size="sm" color="secondary" onClick={() => setIsSignInOpen(true)}>
        I have an account
      </Link>
      <LazySignInModal isOpen={isSignInOpen} onClose={() => setIsSignInOpen(false)} />
    </div>
  );
};
