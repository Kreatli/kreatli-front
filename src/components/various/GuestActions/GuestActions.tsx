import { Button, Link } from '@nextui-org/react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import React from 'react';

import { useSignUpCreatorModal } from '../../../hooks/useSignUpCreatorModal';
import { setPostAuthRedirect } from '../../../utils/postAuthRedirect';
import { LazySignInModal } from '../../auth/SignInModal/LazySignInModal';

interface Props {
  label: string;
  /** Which kind of account the visitor needs for this action. */
  accountType: 'creator' | 'professional';
  /** Where to bring them back once they are signed in, even after confirming their email. */
  returnTo?: string;
}

/** Sign-up button and sign-in link for signed-out visitors.  */
export const GuestActions = ({ label, accountType, returnTo }: Props) => {
  const router = useRouter();
  const [isSignInOpen, setIsSignInOpen] = React.useState(false);
  const { open: openSignUpCreatorModal } = useSignUpCreatorModal();

  const rememberPage = () => {
    if (returnTo) {
      setPostAuthRedirect(returnTo);
    }
  };

  const handleSignIn = () => {
    rememberPage();
    setIsSignInOpen(true);
  };

  const handleCreatorSignUp = () => {
    rememberPage();
    openSignUpCreatorModal();
  };

  // The activation page sends people back with ?signin=1 so they can sign in straight away.
  React.useEffect(() => {
    if (returnTo && router.isReady && router.query.signin) {
      setIsSignInOpen(true);
    }
  }, [returnTo, router.isReady, router.query.signin]);

  return (
    <div className="flex flex-col items-center gap-2">
      {accountType === 'professional' ? (
        <Button as={NextLink} href="/signup/professional" color="secondary" onClick={rememberPage}>
          {label}
        </Button>
      ) : (
        <Button color="secondary" onClick={handleCreatorSignUp}>
          {label}
        </Button>
      )}
      <Link as="button" type="button" size="sm" color="secondary" onClick={handleSignIn}>
        I have an account
      </Link>
      <LazySignInModal isOpen={isSignInOpen} onClose={() => setIsSignInOpen(false)} />
    </div>
  );
};
