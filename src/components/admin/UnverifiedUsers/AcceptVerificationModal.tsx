import { Button, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from '@nextui-org/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import React from 'react';

import { useNotifications } from '../../../hooks/useNotifications';
import { acceptUserVerification } from '../../../services/admin';
import { Common } from '../../../typings/common';
import { getErrorMessage } from '../../../utils/getErrorMessage';

interface Props {
  isOpen: boolean;
  userId?: Common.Id | null;
  onClose: () => void;
}

export const AcceptVerificationModal = ({ isOpen, userId, onClose }: Props) => {
  const { pushNotification } = useNotifications();
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: acceptUserVerification,
    onSuccess: () => {
      pushNotification({ message: 'The account has full access again', color: 'success', icon: 'success' });
      onClose();
      queryClient.invalidateQueries({ queryKey: ['unverifiedUsers'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['rejectedUsers'] });
    },
    onError: (error) => {
      pushNotification({
        message: getErrorMessage(error),
        color: 'danger',
        icon: 'error',
      });
    },
  });

  const handleClick = () => {
    if (userId) {
      mutate(userId);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalContent>
        <ModalHeader>Give this account full access again?</ModalHeader>
        <ModalBody>
          <p className="text-small text-foreground-500">
            They will get an email saying their account is active.
          </p>
        </ModalBody>
        <ModalFooter>
          <Button variant="light" color="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="flat" color="secondary" onClick={handleClick} isLoading={isPending}>Restore access</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
