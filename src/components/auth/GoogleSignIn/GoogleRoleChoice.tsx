import { Button } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

import { GoogleAccountNote } from './GoogleAccountNote';
import { GoogleCreatorForm } from './GoogleCreatorForm';

interface Props {
  onClose: () => void;
}

/** Shown in the sign-in window when the Google account has no Kreatli account yet. */
export const GoogleRoleChoice = ({ onClose }: Props) => {
  const [isCreator, setIsCreator] = React.useState(false);

  if (isCreator) {
    return <GoogleCreatorForm onSuccess={onClose} />;
  }

  return (
    <div className="flex flex-col gap-4">
      <p>You don&apos;t have an account yet. What brings you here?</p>
      <Button size="lg" color="secondary" variant="flat" onClick={() => setIsCreator(true)}>
        I want to hire clippers
      </Button>
      <Button as={NextLink} href="/signup/professional" size="lg" color="secondary" variant="flat" onClick={onClose}>
        I make clips and want work
      </Button>
      <GoogleAccountNote />
    </div>
  );
};
