import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from '@nextui-org/react';
import { useTranslation } from 'next-i18next';
import React from 'react';

import { useSession } from '../../../hooks/useSession';
import { useSignUpCreatorModal } from '../../../hooks/useSignUpCreatorModal';
import { SignUpCreatorOptions } from './SignUpCreatorOptions';

export const SignUpCreatorModal = () => {
  const { t } = useTranslation(['signUp']);
  const { isSignedIn } = useSession();
  const { isOpen, close } = useSignUpCreatorModal();

  if (isSignedIn) {
    return null;
  }

  return (
    <Modal placement="center" isOpen={isOpen} onClose={close}>
      <ModalContent>
        <ModalHeader>{t('signUp:join_as_creator')}</ModalHeader>
        <ModalBody className="gap-6">
          <SignUpCreatorOptions onSignedIn={close} onEmailSent={close} />
        </ModalBody>
        <ModalFooter />
      </ModalContent>
    </Modal>
  );
};
