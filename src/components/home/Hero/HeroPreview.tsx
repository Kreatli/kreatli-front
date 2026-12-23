import { Card, CardBody, Chip } from '@nextui-org/react';
import React from 'react';

import { Job } from '../../../typings/job';
import { JobFeatures } from '../../jobs/JobFeatures';
import { Avatar } from '../../various/Avatar';
import { DesktopFrame } from '../Frames';

const EXAMPLE_JOB: React.ComponentProps<typeof JobFeatures>['jobOffer'] = {
  availability: 'part-time',
  location: 'remote',
  niches: ['gaming'],
  paymentType: 'per-clip',
  paymentValue: 20,
  paymentValueTo: 35,
  platforms: ['twitch'],
} satisfies Partial<Job.Offer>;

/** An example of a job and an application, drawn with the real components so it is there from the first paint. */
export const HeroPreview = () => (
  <div
    role="img"
    aria-label="Example of a clipping job paying $20 to $35 per clip, with an application from a clipper"
    className="relative pb-24 lg:pr-10"
  >
    <DesktopFrame>
      <div className="bg-content1 p-6 pb-24 text-foreground">
        <Chip size="sm" variant="flat" color="secondary" className="mb-4">
          Example job
        </Chip>
        <p className="mb-1 text-xl font-semibold">Clipper for my Twitch streams</p>
        <p className="mb-4 text-foreground-500">
          Find the best moments in two streams a week and cut them into vertical clips with captions.
        </p>
        <JobFeatures jobOffer={EXAMPLE_JOB} />
      </div>
    </DesktopFrame>
    <Card shadow="lg" className="absolute bottom-0 right-0 w-[min(20rem,90%)]">
      <CardBody className="gap-3 p-4">
        <div className="flex items-center gap-3">
          <Avatar name="Sam" />
          <div>
            <p className="font-semibold">Sam applied</p>
            <p className="text-sm text-foreground-500">Clipping, short-form video</p>
          </div>
        </div>
        <p className="text-sm">5 sample clips · 2 for this job</p>
        <div className="flex gap-2">
          <span className="rounded-lg bg-secondary px-4 py-1.5 text-sm text-secondary-foreground">Hire</span>
          <span className="rounded-lg border border-default-300 px-4 py-1.5 text-sm">Message</span>
        </div>
      </CardBody>
    </Card>
  </div>
);
