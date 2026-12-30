import { Button, Card, CardBody, CardFooter, Divider, Link, User as UserInfo } from '@nextui-org/react';
import cx from 'classnames';
import NextLink from 'next/link';
import React from 'react';

import { SKILL_EMOJIS } from '../../../constants/skills';
import { useSession } from '../../../hooks/useSession';
import { Common } from '../../../typings/common';
import { Job } from '../../../typings/job';
import { Public } from '../../../typings/public';
import { User } from '../../../typings/user';
import { formatRelativeTime } from '../../../utils/dates';
import { hasActivePromotion } from '../../../utils/promotedJobs';
import { JobFeatures } from '../JobFeatures';
import { PromotedBanner } from '../JobPromotion/PromotedLabel';
import styles from './JobCard.module.scss';

interface Props {
  jobOffer: (Omit<Job.Offer, '_id' | 'applications'> | Omit<Public.JobOffer, '_id'>) & { _id?: Common.Id };
  className?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  hideCreator?: boolean;
}

export const JobCard = (props: Props) => {
  const { className, footer = null, header = null, hideCreator = false, jobOffer } = props;

  const { _id: jobOfferId, creationDate, creator, shortDescription, skills, title } = jobOffer;

  // Signed-out visitors get the job without the creator's id, channel handle or application state.
  const { _id: creatorId, youtube } = creator as Partial<User.ShortInfoCreator>;
  const hasApplied = 'hasApplied' in jobOffer && jobOffer.hasApplied;

  const isCompleted = jobOffer.status === 'completed';
  const hasFooter = !!footer;
  const isPromoted = hasActivePromotion(jobOffer);

  const { currentUser } = useSession();
  // On a promoted job, visitors get the button too.
  const canSeeApplyButton = currentUser?.role === 'professional' || (isPromoted && !currentUser);

  const relativeCreationDate = React.useMemo(() => {
    return formatRelativeTime(creationDate);
  }, [creationDate]);

  const skillEmojis = React.useMemo(() => {
    return skills.map((skill) => SKILL_EMOJIS[skill]).join(' ');
  }, [skills]);

  const cardTitle = (
    <h3 className={cx('font-semibold', isPromoted ? 'text-2xl' : 'text-xl')}>
      {title} {skillEmojis}
    </h3>
  );

  const creatorBlock = !hideCreator && (
    <UserInfo
      name={creator.name}
      classNames={{ name: 'font-medium' }}
      avatarProps={{ showFallback: true, src: creator.avatarUrl }}
      description={youtube?.customUrl}
    />
  );

  const shouldWrapInLink = jobOfferId && !hasFooter && !isCompleted;

  // TODO: on press instead of link ? to leave isPressable effect
  const card = (
    <Card className={cx(styles.card, { [styles.promoted]: isPromoted }, className)} isHoverable={!hasFooter}>
      {isPromoted && <PromotedBanner />}
      <CardBody className="p-5">
        {header}
        {!hideCreator && (
          <div className="flex items-center justify-between mb-2">
            {!shouldWrapInLink && creatorId ? (
              <NextLink href={`/profile/${creatorId}`} className="flex">
                {creatorBlock}
              </NextLink>
            ) : (
              creatorBlock
            )}
            {shouldWrapInLink && canSeeApplyButton && (
              <Button as="div" className={styles.applyButton} color="secondary" isDisabled={hasApplied} size="sm">
                {hasApplied ? 'Applied' : 'View and apply'}
              </Button>
            )}
          </div>
        )}
        <div className={styles.content}>
          {hasFooter && jobOfferId ? (
            <Link as={NextLink} href={`/jobs/${jobOfferId}`} color="foreground" underline="hover">
              {cardTitle}
            </Link>
          ) : (
            cardTitle
          )}
          <p className="mb-4">{shortDescription}</p>
        </div>
        <div className={styles.footer}>
          <JobFeatures jobOffer={jobOffer} />
          <p className="text-sm text-foreground-500" suppressHydrationWarning>
            Posted {relativeCreationDate}
          </p>
        </div>
      </CardBody>
      {hasFooter && (
        <>
          <Divider />
          <CardFooter>{footer}</CardFooter>
        </>
      )}
    </Card>
  );

  if (shouldWrapInLink) {
    return <NextLink href={`/jobs/${jobOfferId}`}>{card}</NextLink>;
  }

  return card;
};
