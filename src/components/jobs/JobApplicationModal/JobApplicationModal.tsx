import { Modal, ModalBody, ModalContent, ModalHeader } from '@nextui-org/react';
import React from 'react';

import { useSession } from '../../../hooks/useSession';
import { Common } from '../../../typings/common';
import { CompleteProfileForm } from './CompleteProfileForm';
import { JobApplicationForm } from './JobApplicationForm';

interface Props {
  jobOfferId: Common.Id;
  title: string;
  shortDescription: string;
  boostSlotsLeft?: number;
  isOpen: boolean;
  onClose: () => void;
}

export const JobApplicationModal = ({
  jobOfferId,
  title,
  shortDescription,
  boostSlotsLeft,
  isOpen,
  onClose,
}: Props) => {
  const { currentUser } = useSession();
  const incompleteUser =
    currentUser?.role === 'professional' && !(currentUser.avatarUrl && currentUser.description) ? currentUser : null;

  return (
    <Modal
      placement="center"
      backdrop="blur"
      size="xl"
      scrollBehavior="inside"
      isDismissable={false}
      isOpen={isOpen}
      onClose={onClose}
    >
      <ModalContent>
        <ModalHeader>{incompleteUser ? 'Finish your profile to apply' : `Apply: ${title}`}</ModalHeader>
        <ModalBody>
          {incompleteUser ? (
            <CompleteProfileForm user={incompleteUser} onCancel={onClose} />
          ) : (
            <>
              <p className="text-foreground-500">{shortDescription}</p>
              <JobApplicationForm
                jobOfferId={jobOfferId}
                boostSlotsLeft={boostSlotsLeft}
                onSuccess={onClose}
                onCancel={onClose}
              />
            </>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};
