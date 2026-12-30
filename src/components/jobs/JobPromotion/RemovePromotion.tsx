import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Textarea,
  useDisclosure,
} from '@nextui-org/react';
import { useMutation } from '@tanstack/react-query';
import React from 'react';

import { useNotifications } from '../../../hooks/useNotifications';
import { requestPromotionRemove } from '../../../services/promotion';
import { Common } from '../../../typings/common';
import { getErrorMessage } from '../../../utils/getErrorMessage';

interface Props {
  jobOfferId: Common.Id;
}

/** For admins. Nobody checks a job before it is promoted, so taking a bad one off the top has to be quick. */
export const RemovePromotion = ({ jobOfferId }: Props) => {
  const [reason, setReason] = React.useState('');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { pushNotification } = useNotifications();

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: () => requestPromotionRemove(jobOfferId, reason),
    onSuccess: () => {
      onClose();
      pushNotification({ message: 'The promotion was removed', color: 'success', icon: 'success' });
    },
    onError: (error) => pushNotification({ message: getErrorMessage(error), color: 'danger', icon: 'error' }),
  });

  return (
    <>
      <Button size="sm" color="danger" variant="flat" isDisabled={isSuccess} onClick={onOpen}>
        {isSuccess ? 'Promotion removed' : 'Remove promotion'}
      </Button>
      <Modal backdrop="blur" placement="center" isOpen={isOpen} onClose={onClose}>
        <ModalContent>
          <ModalHeader>Remove this promotion?</ModalHeader>
          <ModalBody>
            <p>
              The job leaves the top right away but stays open. This doesn&apos;t refund it. You can do that in Stripe.
            </p>
            <Textarea
              label="Reason"
              description="The creator gets this by email."
              maxLength={1000}
              value={reason}
              onValueChange={setReason}
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="light" color="secondary" onClick={onClose}>
              Keep it
            </Button>
            <Button color="danger" isDisabled={!reason.trim()} isLoading={isPending} onClick={() => mutate()}>
              Remove promotion
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};
