import { Chip } from '@nextui-org/react';
import React from 'react';

import { Icon } from '../../various/Icon';

/** Tells clippers the spot was paid for. Every promoted job needs this or the banner below. */
export const PromotedLabel = () => (
  <Chip
    variant="solid"
    color="secondary"
    classNames={{ content: 'font-semibold' }}
    startContent={<Icon icon="pin" size={16} />}
  >
    Promoted
  </Chip>
);

/** The same label as a strip across the top of a job card. */
export const PromotedBanner = () => (
  <p className="flex items-center gap-2 bg-secondary px-5 py-2 text-sm font-semibold text-secondary-foreground">
    <Icon icon="pin" size={18} />
    Promoted
  </p>
);
