import { Button, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from '@nextui-org/react';
import React from 'react';

interface Props {
  isLoading: boolean;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

/** Closing a promoted job throws away days the creator paid for, so ask first. */
export const CloseJobModal = ({ isLoading, isOpen, onClose, onConfirm }: Props) => (
  <Modal backdrop="blur" placement="center" isOpen={isOpen} onClose={onClose}>
    <ModalContent>
      <ModalHeader>Close this promoted job?</ModalHeader>
      <ModalBody>
        <p>
          Its promotion ends too, and the days you haven&apos;t used aren&apos;t refunded. Clippers can no longer apply.
        </p>
      </ModalBody>
      <ModalFooter>
        <Button variant="light" color="secondary" onClick={onClose}>
          Keep it open
        </Button>
        <Button color="danger" isLoading={isLoading} onClick={onConfirm}>
          Close the job
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>
);
