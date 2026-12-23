import { Image, Link } from '@nextui-org/react';
import React from 'react';

import { User } from '../../../typings/user';
import { getSafeUrl, getShortUrl, getYoutubeVideoId } from '../../../utils/url';
import { Icon } from '../../various/Icon';

interface Props {
  samples: User.ClipSample[];
  /** Text links only, for places with little room. */
  isCompact?: boolean;
}

export const ClipSamples = ({ samples, isCompact = false }: Props) => {
  const safeSamples = samples.filter(({ url }) => getSafeUrl(url));

  if (isCompact) {
    return (
      <ul className="flex flex-col gap-1">
        {safeSamples.map(({ title, url }) => (
          <li key={url} className="min-w-0">
            <Link
              href={url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              color="secondary"
              underline="hover"
              size="sm"
              className="max-w-full"
            >
              <span className="truncate">{title || getShortUrl(url)}</span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
      {safeSamples.map(({ title, url }) => {
        const videoId = getYoutubeVideoId(url);

        return (
          <li key={url}>
            <Link
              href={url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              color="foreground"
              className="flex flex-col items-stretch gap-2"
            >
              <span className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-large bg-secondary-50 text-secondary">
                {videoId ? (
                  <Image
                    src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                    alt=""
                    removeWrapper
                    radius="none"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Icon icon="link" size={28} />
                )}
              </span>
              <span className="truncate text-sm font-medium">{title || getShortUrl(url)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
