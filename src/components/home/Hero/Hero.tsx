import { Button } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

import { TextLinear } from '../TextLinear';
import { HeroPreview } from './HeroPreview';

export const Hero = () => {
  return (
    <div className="relative overflow-x-clip">
      <div className="absolute top-0 -left-[10%] lg:left-0 rounded-[60px] bg-secondary-50/50 w-3/5 min-w-[700px] max-w-[800px] aspect-square rotate-45 -translate-x-1/2 hidden md:block" />
      <div className="absolute top-0 -right-[30%] lg:-right-[10%] rounded-[60px] bg-secondary w-3/5 min-w-[700px] max-w-[800px] aspect-square rotate-45 -translate-y-1/2 hidden md:block" />
      <div className="relative container max-w-screen-xl mx-auto px-6 py-8 md:py-16 mb-12 sm:mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-8 gap-y-12">
          <div className="flex flex-col gap-6">
            <h1 className="text-5xl sm:text-6xl font-semibold max-w-lg">
              Hire <TextLinear>Clippers</TextLinear> or Find Clipping Jobs
            </h1>
            <p className="text-lg text-foreground-600 sm:w-11/12">
              {/* eslint-disable-next-line max-len */}
              Kreatli Marketplace is the clipper marketplace for YouTubers, streamers and podcasters. Post a clipping job and hire clippers for fixed pay, or join as a clipper and get hired to turn long videos into Shorts, TikToks and Reels.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button as={NextLink} href="/jobs/create" color="secondary" radius="full" size="lg">
                Post a clipping job
              </Button>
              <Button as={NextLink} href="/jobs" variant="bordered" radius="full" size="lg" className="bg-background">
                Find clipping work
              </Button>
            </div>
            <p className="text-sm text-foreground-500">Free to post. Free to apply.</p>
          </div>
          <HeroPreview />
        </div>
      </div>
    </div>
  );
};
