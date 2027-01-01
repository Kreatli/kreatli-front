import { Button } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

import { SeoCtaCopy, SeoPageWithBody } from '../../content/seo/types';

interface Props {
  page: SeoPageWithBody;
}

const DEFAULT_COPY: SeoCtaCopy = {
  title: 'Hire the right clipper on Kreatli Marketplace',
  description:
    'Post a clipping job describing your niche, clip style, turnaround and pay. Clippers who specialize in your content apply, and you pick the one whose samples fit your channel. Posting is free.',
  button: 'Post a clipping job',
  joinNote: 'Already a clipper? Create a free profile and apply to clipping jobs.',
};

export const HirePageCta = ({ page }: Props) => {
  const copy = page.ctaCopy ?? DEFAULT_COPY;

  return (
    <div className="mt-12 p-8 bg-secondary-50 dark:bg-secondary-900/20 rounded-lg text-center">
      <h2 className="text-2xl font-semibold mb-3">{copy.title}</h2>
      <p className="text-foreground-600 mb-6 max-w-xl mx-auto">
        {copy.description}
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button as={NextLink} href={page.ctaHref ?? '/jobs/create'} color="secondary" size="lg">
          {copy.button}
        </Button>
        <Button as={NextLink} href="/signup/professional" variant="bordered" size="lg">
          Join as a clipper
        </Button>
      </div>
      <p className="text-sm text-foreground-500 mt-4">
        {copy.joinNote ?? DEFAULT_COPY.joinNote}
      </p>
    </div>
  );
};
