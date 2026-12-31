import { Button, Chip, Divider, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, useDisclosure } from '@nextui-org/react';
import { useMutation } from '@tanstack/react-query';
import React from 'react';

import { JOB_OFFER_STATUS_COLORS, JOB_OFFER_STATUS_LABELS } from '../../../constants/job';
import { useNotifications } from '../../../hooks/useNotifications';
import { requestJobOfferCancel, requestJobOfferRenew } from '../../../services/job';
import { Job } from '../../../typings/job';
import { formatDay } from '../../../utils/dates';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { Icon } from '../../various/Icon';
import { Rating } from '../../various/Rating';
import { JobApplications } from '../JobApplications';
import { JobCard } from '../JobCard';
import { CloseJobModal, JobPromotion } from '../JobPromotion';
import { JobReviewModal } from '../JobReviewModal';

interface Props {
  jobOffer: Job.Offer;
  onHire?: () => void;
  onReject?: () => void;
  onComplete?: () => void;
  onCancel?: () => void;
  onRenew?: () => void;
}

export const MyJobsOffer = ({ jobOffer, onCancel, onComplete, onHire, onReject, onRenew }: Props) => {
  const isPosted = jobOffer.status === 'posted';
  const isExpired = isPosted && !!jobOffer.isExpired;
  const isOngoing = jobOffer.status === 'ongoing';
  const isCompleted = jobOffer.status === 'completed';
  const hasLeftReview = !!jobOffer.reviews.creator;
  const professionalReview = jobOffer.reviews.professional;
  const hiredApplication = jobOffer.applications.find(({ professional }) => (
    professional._id === jobOffer.hiredProfessional
  ));
  const hiredProfessional = hiredApplication?.professional;
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isCloseOpen, onOpen: onCloseOpen, onClose: onCloseClose } = useDisclosure();
  const { pushNotification } = useNotifications();

  const { mutate: mutateCancel, isPending: isCanceling } = useMutation({
    mutationFn: requestJobOfferCancel,
    onSuccess: () => {
      onCloseClose();
      onCancel?.();
      pushNotification({
        message: 'The job was closed',
        color: 'success',
        icon: 'success',
      });
    },
    onError: (error: any) => {
      pushNotification({
        message: getErrorMessage(error),
        color: 'danger',
        icon: 'error',
      });
    },
  });

  const { mutate: mutateRenew, isPending: isRenewing } = useMutation({
    mutationFn: requestJobOfferRenew,
    onSuccess: ({ expiresAt }) => {
      onRenew?.();
      pushNotification({
        // Not always 30 days from now: a promoted job can already be open for longer.
        message: expiresAt ? `Your job is open until ${formatDay(expiresAt)}` : 'Your job is open for another 30 days',
        color: 'success',
        icon: 'success',
      });
    },
    onError: (error: any) => pushNotification({ message: getErrorMessage(error), color: 'danger', icon: 'error' }),
  });

  const handleAction = () => {
    if (isPosted) {
      return jobOffer.isPromoted ? onCloseOpen() : mutateCancel(jobOffer._id);
    }

    onOpen();
  };

  const dropdownMenu = [
    ...(isPosted ? [{
      label: 'Close this job',
      icon: 'cross' as const,
      className: 'text-danger',
      color: 'danger' as const,
    }] : []),
    ...(isOngoing ? [{
      label: 'Finish collaboration',
      icon: 'check' as const,
      color: 'default' as const,
    }] : []),
    ...((isCompleted && !hasLeftReview) ? [{
      label: 'Leave feedback',
      size: 18,
      icon: 'chat' as const,
      color: 'default' as const,
    }] : []),
  ];

  const cardHeader = (
    <div className="flex items-center justify-between h-[32px] -mt-2">
      <Chip
        variant="flat"
        size="sm"
        radius="sm"
        color={isExpired ? 'warning' : JOB_OFFER_STATUS_COLORS[jobOffer.status]}
      >
        {isExpired ? 'Expired' : JOB_OFFER_STATUS_LABELS[jobOffer.status]}
      </Chip>
      {dropdownMenu.length > 0 && (
        <Dropdown isDisabled={isCanceling}>
          <DropdownTrigger>
            <Button aria-label="Job options" variant="flat" radius="full" size="sm" isIconOnly>
              <Icon icon="dots" />
            </Button>
          </DropdownTrigger>
          <DropdownMenu variant="flat" onAction={handleAction}>
            {dropdownMenu.map(({ icon, color, label, size, className }) => (
              <DropdownItem
                key={label}
                className={className}
                startContent={<Icon icon={icon} size={size} />}
                color={color}
              >
                {label}
              </DropdownItem>
            ))}
          </DropdownMenu>
        </Dropdown>
      )}
    </div>
  );

  const cardFooter = (
    <div className="flex flex-col w-full gap-4">
      {isPosted && jobOffer.expiresAt && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-foreground-600">
            {isExpired
              ? 'Clippers no longer see this job.'
              : `Open until ${new Date(jobOffer.expiresAt).toLocaleDateString('en', { day: 'numeric', month: 'long' })}.`}
          </p>
          <Button
            size="sm"
            color="secondary"
            variant={isExpired ? 'solid' : 'flat'}
            isLoading={isRenewing}
            onClick={() => mutateRenew(jobOffer._id)}
          >
            Renew for 30 days
          </Button>
        </div>
      )}
      {isPosted && <JobPromotion jobOffer={jobOffer} />}
      {jobOffer.applications.length > 0
        ? (
          <JobApplications
            jobOfferId={jobOffer._id}
            jobOfferStatus={jobOffer.status}
            applications={jobOffer.applications}
            isPromoted={jobOffer.isPromoted}
            onHire={onHire}
            onReject={onReject}
          />
        )
        : <p className="italic text-foreground-600">There are no applications yet</p>}
      {professionalReview && (
        <div>
          <Divider className="mb-2" />
          <p className="font-semibold">Review from {hiredProfessional?.name}:</p>
          <Rating value={professionalReview.rating} readOnly />
          <p>{professionalReview.comment}</p>
        </div>
      )}
    </div>
  );

  const shouldShowReviewModal = isOngoing || (isCompleted && !hasLeftReview);

  return (
    <>
      <JobCard
        jobOffer={jobOffer}
        hideCreator
        header={cardHeader}
        footer={cardFooter}
      />
      <CloseJobModal
        isLoading={isCanceling}
        isOpen={isCloseOpen}
        onClose={onCloseClose}
        onConfirm={() => mutateCancel(jobOffer._id)}
      />
      {shouldShowReviewModal && (
        <JobReviewModal
          isOpen={isOpen}
          jobOfferId={jobOffer._id}
          jobOfferStatus={jobOffer.status}
          onClose={onClose}
          onSuccess={onComplete}
        />
      )}
    </>
  );
};
