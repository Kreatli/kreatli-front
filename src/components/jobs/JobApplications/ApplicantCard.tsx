import { Button, Chip, Link } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

import { COUNTRY_LABELS } from '../../../constants/countries';
import { JOB_APPLICATION_STATUS_COLORS, JOB_APPLICATION_STATUS_LABELS } from '../../../constants/job';
import { SKILL_LABELS, SKILL_LEVEL_LABELS } from '../../../constants/skills';
import { Common } from '../../../typings/common';
import { Job } from '../../../typings/job';
import { User } from '../../../typings/user';
import { formatRelativeTime } from '../../../utils/dates';
import { getSafeUrl } from '../../../utils/url';
import { ClipSamples } from '../../profile/ClipSamples';
import { Avatar } from '../../various/Avatar';
import { Icon } from '../../various/Icon';
import { JobApplicationButtons } from './JobApplicationButtons';
import { hasActiveBoost } from './sortByBoost';

interface Props {
  application: Job.Application;
  jobOfferId: Common.Id;
  jobOfferStatus: Job.Offer['status'];
  isPromoted?: boolean;
  onReject?: () => void;
  onHire?: () => void;
}

const MAX_SHORT_LETTER_LENGTH = 220;

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <dt className="text-tiny text-foreground-500">{label}</dt>
    <dd className="text-sm">{children}</dd>
  </div>
);

const getRating = (rating: User.Applicant['rating']) =>
  (rating?.average
    ? `${rating.average.toFixed(1)} out of 5 (${rating.count} review${rating.count === 1 ? '' : 's'})`
    : 'No reviews yet');

/** Shows every applicant's facts in the same order, so they can be compared side by side. */
export const ApplicantCard = ({ application, isPromoted, jobOfferId, jobOfferStatus, onReject, onHire }: Props) => {
  const { _id: applicationId, coverLetter, creationDate, professional, sampleClips = [], status } = application;
  const [isLetterOpen, setIsLetterOpen] = React.useState(false);

  const isPending = status === 'pending' && jobOfferStatus === 'posted';
  const isLetterLong = coverLetter.length > MAX_SHORT_LETTER_LENGTH;
  const shortLetter = `${coverLetter.slice(0, MAX_SHORT_LETTER_LENGTH).trimEnd()}...`;
  const portfolioUrl = getSafeUrl(professional.portfolioUrl);
  // Clips picked for this job come first, then the ones on the profile.
  const samples = [
    ...sampleClips.map((url): User.ClipSample => ({ url })),
    ...(professional.clipSamples ?? []).filter(({ url }) => !sampleClips.includes(url)),
  ];

  return (
    <li className="flex flex-col gap-4 rounded-large border border-default-200 p-4">
      <div className="flex items-start gap-3">
        <Avatar src={professional.avatarUrl} name={professional.name} />
        <div className="min-w-0 flex-1">
          <Link
            as={NextLink}
            href={`/profile/${professional._id}`}
            color="foreground"
            underline="hover"
            className="font-semibold"
          >
            {professional.name}
          </Link>
          <p className="text-tiny text-foreground-500">Applied {formatRelativeTime(creationDate)}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Chip size="sm" variant="flat" color={JOB_APPLICATION_STATUS_COLORS[status]}>
            {JOB_APPLICATION_STATUS_LABELS[status]}
          </Chip>
          {hasActiveBoost(application) && (
            <Chip size="sm" variant="bordered" color="secondary">
              Boosted
            </Chip>
          )}
        </div>
      </div>
      <dl className="flex flex-col gap-3">
        <Row label="Rating">{getRating(professional.rating)}</Row>
        <Row label="Skills">
          {(professional.skills ?? [])
            .map((skill) => {
              const label = SKILL_LABELS[skill];
              const level = professional.skillLevels?.[skill];

              return level ? `${label} (${SKILL_LEVEL_LABELS[level].toLowerCase()})` : label;
            })
            .join(', ')}
        </Row>
        <Row label="Based in">{COUNTRY_LABELS[professional.country] ?? 'Not given'}</Row>
        <Row label="Sample clips">
          {samples.length > 0 ? <ClipSamples isCompact samples={samples} /> : 'None added'}
          {portfolioUrl && (
            <Link href={portfolioUrl} target="_blank" rel="noopener noreferrer nofollow" size="sm" color="secondary">
              Portfolio
            </Link>
          )}
        </Row>
        <Row label="Cover letter">
          <span className="whitespace-pre-line break-words">
            {isLetterLong && !isLetterOpen ? shortLetter : coverLetter}
          </span>
          {isLetterLong && (
            <Link
              as="button"
              type="button"
              size="sm"
              color="secondary"
              className="mt-1 block"
              onClick={() => setIsLetterOpen(!isLetterOpen)}
            >
              {isLetterOpen ? 'Show less' : 'Read all'}
            </Link>
          )}
        </Row>
      </dl>
      <div className="mt-auto flex flex-wrap gap-2">
        {isPending && (
          <JobApplicationButtons
            jobOfferId={jobOfferId}
            jobApplicationId={applicationId}
            isPromoted={isPromoted}
            onHire={onHire}
            onReject={onReject}
          />
        )}
        <Button
          as={NextLink}
          href={`/chat/${professional._id}`}
          size="sm"
          radius="lg"
          variant="bordered"
          startContent={<Icon icon="chat" size={18} />}
        >
          Message
        </Button>
      </div>
    </li>
  );
};
