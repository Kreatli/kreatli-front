import { Button, Card, CardBody } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

import { COUNTRY_LABELS } from '../../../constants/countries';
import { Public } from '../../../typings/public';
import { User } from '../../../typings/user';
import { getUserSkills } from '../../../utils/user';
import { ProBadge } from '../../pro/ProBadge';
import { Avatar } from '../../various/Avatar';
import { TierImage } from '../../various/TierImage';
import styles from './ProfessionalListing.module.scss';

interface Props {
  cards: (User.Professional | Public.Professional)[];
}

const getClipSamplesCount = (user: User.Professional | Public.Professional) =>
  ('clipSamplesCount' in user ? user.clipSamplesCount : (user as User.Professional).clipSamples?.length) ?? 0;

export const ProfessionalListingCards = ({ cards }: Props) => {
  return (
    <>
      {cards.map((user) => (
        <Card key={user._id} className={user.isPro ? styles.proCard : undefined} isHoverable>
          {user.isPro && <ProBadge isShort className="absolute left-3 top-3 z-20 shadow-medium" />}
          <Avatar
            src={user.avatarUrl}
            name={user.name}
            radius="none"
            className="w-full h-auto aspect-square text-4xl"
          />
          <CardBody className={styles.cardBody}>
            <h5 className="text-md font-semibold mb-1">
              {user.name}
              <TierImage tier={user.tier} isInline className="w-6 h-6" />
            </h5>
            <p className="text-xs text-foreground-500 mb-1">{COUNTRY_LABELS[user.country]}</p>
            <p className="text-sm flex-1 mb-4 tracking-tight">{getUserSkills(user)}</p>
            {getClipSamplesCount(user) > 0 && (
              <p className="text-xs font-medium mb-3">
                {getClipSamplesCount(user)} sample clip{getClipSamplesCount(user) === 1 ? '' : 's'}
              </p>
            )}
            <Button size="sm" as={NextLink} color="secondary" variant="flat" href={`/profile/${user._id}`}>View profile</Button>
          </CardBody>
        </Card>
      ))}
    </>
  );
};
