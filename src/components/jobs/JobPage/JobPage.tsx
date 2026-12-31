import { Button, Link, Tooltip, useDisclosure } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

import { PAYMENT_TYPES } from '../../../constants/payment';
import { SKILL_LABELS_FOR_PROFESSIONAL } from '../../../constants/skills';
import { useBreakpointValue } from '../../../hooks/useBreakpointValue';
import { useSession } from '../../../hooks/useSession';
import { requestPromotionView } from '../../../services/promotion';
import { Common } from '../../../typings/common';
import { Job } from '../../../typings/job';
import { Public } from '../../../typings/public';
import { User } from '../../../typings/user';
import { formatRelativeTime } from '../../../utils/dates';
import { hasActivePromotion } from '../../../utils/promotedJobs';
import { ProfileUnverifiedTooltip } from '../../profile/Profile/ProfileUnverifiedTooltip';
import { Avatar } from '../../various/Avatar';
import { BottomBar } from '../../various/BottomBar';
import { GuestActions } from '../../various/GuestActions';
import { PaymentMethods } from '../../various/PaymentMethods';
import { Tag } from '../../various/Tag';
import { TierImage } from '../../various/TierImage';
import { JobApplicationModal } from '../JobApplicationModal';
import { JobFeatures } from '../JobFeatures';
import { JobOthers } from '../JobOthers';
import { PromotedLabel } from '../JobPromotion/PromotedLabel';
import { RemovePromotion } from '../JobPromotion/RemovePromotion';
import { SimilarJobs } from '../SimilarJobs';
import styles from './JobPage.module.scss';

type Props = (Omit<Job.Offer, '_id' | 'applications'> | Omit<Public.JobOffer, '_id'>) & { _id?: Common.Id };

export const JobPage = (props: Props) => {
  const {
    _id: id,
    applicationsCount,
    creationDate,
    creator,
    description,
    isExpired,
    paymentPreferences,
    paymentType,
    shortDescription,
    skills,
    status,
    title,
    ...memberDetails
  } = props;

  // Signed-out visitors get the job without these member-only details.
  const { _id: creatorId, youtube } = creator as Partial<User.ShortInfoCreator>;
  const additionalInformation =
    'additionalInformation' in memberDetails ? memberDetails.additionalInformation : undefined;
  const boostSlotsLeft = 'boostSlotsLeft' in memberDetails ? memberDetails.boostSlotsLeft : undefined;
  const hasApplied = 'hasApplied' in memberDetails && memberDetails.hasApplied;

  const isMobile = useBreakpointValue({ SM: false }, true);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { currentUser } = useSession();
  const isExceededLimits = currentUser?.exceededLimits.jobApplications;
  const isOpenJob = status === 'posted' && !isExpired;
  const isMyJob = !!creatorId && creatorId === currentUser?._id;
  const isProfessional = currentUser?.role === 'professional';
  const isPromoted = hasActivePromotion(props);

  React.useEffect(() => {
    if (id && isPromoted) {
      // Only a number for the creator, so nothing on this page depends on it.
      requestPromotionView(id).catch(() => undefined);
    }
  }, [id, isPromoted]);

  const relativeCreationDate = React.useMemo(() => {
    return formatRelativeTime(creationDate);
  }, [creationDate]);

  const creatorContent = (
    <>
      <Avatar
        src={creator.avatarUrl}
        name={creator.name}
        className="w-14 h-14 sm:w-20 sm:h-20"
        radius="full"
        isBordered
      />
      <div>
        <p className="text-lg font-semibold leading-6">
          {creator.name}
          <TierImage tier={creator.tier} className="w-6 h-6" isInline />
        </p>
        {youtube && <p className="text-sm text-foreground-500">{youtube.customUrl}</p>}
      </div>
    </>
  );

  const userCardContent = (
    <>
      {creatorId ? (
        <NextLink href={`/profile/${creatorId}`} className="flex sm:flex-col items-center gap-4">
          {creatorContent}
        </NextLink>
      ) : (
        <div className="flex sm:flex-col items-center gap-4">{creatorContent}</div>
      )}
      {!isMobile && <PaymentMethods methods={paymentPreferences} />}
      <div className="flex flex-col items-center gap-1">
        {!currentUser && <GuestActions label="Sign up free to apply" accountType="professional" returnTo={`/jobs/${id}`} />}
        {isProfessional &&
          (!isOpenJob || hasApplied ? (
            <Button isDisabled color="secondary" onClick={onOpen}>
              {hasApplied ? 'Applied' : 'No longer open'}
            </Button>
          ) : (
            <ProfileUnverifiedTooltip>
              <Tooltip
                isDisabled={!isExceededLimits}
                content="You've reached your job applications limit. Get to the next tier to increase the limit"
              >
                <div>
                  <Button isDisabled={isExceededLimits || !currentUser.isVerified} color="secondary" onClick={onOpen}>
                    Apply for this job
                  </Button>
                </div>
              </Tooltip>
            </ProfileUnverifiedTooltip>
          ))}
        <p className="text-sm text-foreground-500">
          {applicationsCount} application{applicationsCount === 1 ? '' : 's'} so far
        </p>
      </div>
    </>
  );

  return (
    <>
      <div className={styles.wrapper}>
        <div className="flex-1">
          {isExpired && (
            <p className="mb-4 rounded-large bg-warning-50 p-4" role="status">
              This job is no longer open.{' '}
              {isMyJob && (
                <Link as={NextLink} href={`/profile/${creatorId}/jobs`} color="secondary" underline="always">
                  Renew it for 30 days
                </Link>
              )}
            </p>
          )}
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {isPromoted && <PromotedLabel />}
            <p className="text-sm text-foreground-500" suppressHydrationWarning>
              Posted {relativeCreationDate}
            </p>
            {id && isPromoted && currentUser?.role === 'admin' && <RemovePromotion jobOfferId={id} />}
          </div>
          <h1 className="text-2xl font-semibold mb-2">{title}</h1>
          <JobFeatures jobOffer={props} />
          {paymentType === PAYMENT_TYPES.PER_1000_VIEWS && (
            <p className="mt-2 text-sm text-foreground-500">
              Kreatli doesn&apos;t count views or handle payments. Before you start, agree with the creator how views
              are checked and when you get paid.
            </p>
          )}
          <div className={styles.tags}>
            {skills.map((skill) => (
              <Tag key={skill} disabled>
                {SKILL_LABELS_FOR_PROFESSIONAL[skill]}
              </Tag>
            ))}
          </div>
          <p className={styles.description}>{description}</p>
          {additionalInformation && (
            <>
              <h2 className="text-lg font-semibold mt-6">Additional information</h2>
              <p className={styles.description}>{additionalInformation}</p>
            </>
          )}
        </div>
        {!isMobile && <div className={styles.userCard}>{userCardContent}</div>}
      </div>
      {currentUser ? <JobOthers id={id} creatorName={creator.name} /> : <SimilarJobs id={id} skills={skills} />}
      {isMobile && <BottomBar className="flex items-center justify-between gap-4">{userCardContent}</BottomBar>}
      {id && currentUser && (
        <JobApplicationModal
          isOpen={isOpen}
          jobOfferId={id}
          title={title}
          shortDescription={shortDescription}
          boostSlotsLeft={boostSlotsLeft}
          onClose={onClose}
        />
      )}
    </>
  );
};
