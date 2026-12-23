import { Avatar as NextUiAvatar, AvatarProps } from '@nextui-org/react';
import React from 'react';

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();

/** Shows the person's initials when they have no picture or it no longer loads. */
// Keeps NextUI's own type, so `as` and the props of that element still work.
export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>((props, ref) => (
  <NextUiAvatar ref={ref} showFallback getInitials={getInitials} {...props} />
)) as typeof NextUiAvatar;
