import { Badge, Card, CardBody } from '@nextui-org/react';
import React from 'react';

import { COUNTRY_LABELS } from '../../../constants/countries';
import { SKILL_LABELS_FOR_PROFESSIONAL, SKILL_LEVEL_LABELS } from '../../../constants/skills';
import { Public } from '../../../typings/public';
import { ProBadge } from '../../pro/ProBadge';
import { Avatar } from '../../various/Avatar';
import { GuestActions } from '../../various/GuestActions';
import { Tag } from '../../various/Tag';
import { TierImage } from '../../various/TierImage';
import { ProfileBadge } from '../Profile/ProfileBadge';

interface Props {
  professional: Public.Professional;
}

/** What signed-out visitors see: skills and experience, with contact details behind sign-up. */
export const PublicProfessionalProfile = ({ professional }: Props) => {
  const {
    avatarUrl,
    clipSamplesCount = 0,
    country,
    description,
    experiences,
    hasPortfolio,
    isPro,
    isVerified,
    name,
    skillLevels,
    skills,
    tier,
  } = professional;
  const memberDetails = [
    ...(clipSamplesCount > 0 ? [`${clipSamplesCount} sample clip${clipSamplesCount === 1 ? '' : 's'}`] : []),
    ...(hasPortfolio ? ['portfolio'] : []),
    'contact details',
  ].join(', ');

  return (
    <div className="container max-w-screen-lg mx-auto px-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-10">
        <div className="self-start">
          <ProfileBadge size="lg" isVerified={isVerified}>
            <Avatar name={name} isBordered className="w-24 h-24 sm:w-28 sm:h-28" src={avatarUrl} />
          </ProfileBadge>
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-semibold">
            {name}
            <TierImage tier={tier} className="w-10 h-10" isInline />{' '}
            {isPro && <ProBadge className="align-middle" />}
          </h1>
          <p className="text-small text-foreground-500">{COUNTRY_LABELS[country]}</p>
        </div>
        <GuestActions label="Sign up free to message" accountType="creator" />
      </div>
      <p className="mt-6 mb-4 whitespace-pre-line break-words">{description?.trim()}</p>
      <div className="flex flex-wrap items-center gap-2">
        <p>Skills</p>
        {skills.map((skill) => (
          <Badge
            key={skill}
            size="sm"
            color="secondary"
            content={SKILL_LEVEL_LABELS[skillLevels[skill] ?? 'intermediate']}
          >
            <Tag disabled>{SKILL_LABELS_FOR_PROFESSIONAL[skill]}</Tag>
          </Badge>
        ))}
      </div>
      {experiences.length > 0 && (
        <>
          <h2 className="text-2xl font-semibold mt-8 mb-2">Experience</h2>
          <div className="flex flex-col gap-4">
            {experiences.map((experience) => (
              <Card key={experience._id} className="p-2">
                <CardBody className="gap-2">
                  <h3 className="text-lg font-semibold">{experience.companyName}</h3>
                  <p className="whitespace-pre-line break-words">{experience.description}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </>
      )}
      <p className="mt-8 text-foreground-500">
        Sign up free to see {name}&apos;s {memberDetails} and past jobs.
      </p>
    </div>
  );
};
