import { Chip, Tooltip } from '@nextui-org/react';
import React from 'react';

interface Props {
  /** The search explains what "Pro" means above the cards. Anywhere else, the full name says it's a plan. */
  isShort?: boolean;
  className?: string;
}

/** Marks clippers who pay for Clipper Pro. It must never read as if Kreatli checked or picked them. */
export const ProBadge = ({ isShort, className }: Props) => (
  <Tooltip content="This clipper pays for Clipper Pro">
    <Chip size="sm" color="secondary" className={className} classNames={{ content: 'font-semibold' }}>
      {isShort ? 'Pro' : 'Clipper Pro'}
    </Chip>
  </Tooltip>
);
