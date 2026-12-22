import { useTranslation } from 'next-i18next';
import React from 'react';

import { useGoogleSignUp } from '../../../hooks/useGoogleSignUp';
import { TextDivider } from '../../various/TextDivider';
import { GoogleButton, GoogleCreatorForm } from '../GoogleSignIn';
import { SignUpCreatorForm } from './SignUpCreatorForm';
import { SignUpCreatorSSO } from './SignUpCreatorSSO';

interface Props {
  /** The person is signed in. */
  onSignedIn: () => void;
  /** The person signed up by email and still has to confirm it. */
  onEmailSent: () => void;
}

/** Every way to create a creator account, fastest first. */
export const SignUpCreatorOptions = ({ onSignedIn, onEmailSent }: Props) => {
  const { t } = useTranslation(['common']);
  const isNewGoogleUser = useGoogleSignUp((state) => !!state.signUp);

  if (isNewGoogleUser) {
    return <GoogleCreatorForm onSuccess={onSignedIn} />;
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        <GoogleButton onSignedIn={onSignedIn} />
        <SignUpCreatorSSO onSuccess={onSignedIn} />
      </div>
      <TextDivider>{t('common:or')}</TextDivider>
      <SignUpCreatorForm onSuccess={onEmailSent} />
    </>
  );
};
