import { Button, Card, CardBody, CardFooter, Link } from '@nextui-org/react';
import NextLink from 'next/link';
import React from 'react';

import { Public } from '../../../typings/public';
import { Faq } from '../../contact/Faq';
import { JobAlertForm } from '../../jobs/JobAlertForm';
import { JobCard } from '../../jobs/JobCard';
import { ExploreLinks } from '../ExploreLinks';
import { Hero } from '../Hero';
import { TextLinear } from '../TextLinear';

interface Props {
  latestJobs: Public.JobOffer[];
}

const HOW_IT_WORKS = [
  {
    title: 'For creators',
    steps: [
      { title: 'Post a job', text: 'Say what you need clipped and what you pay per clip, project, hour or month.' },
      {
        title: 'Compare the people who apply',
        text: 'Clippers confirm their email and list their skills, experience and portfolio. Look through their work first, side by side.',
      },
      { title: 'Hire and agree the details in chat', text: 'You pay the clipper directly, and leave a review when the job is done.' },
    ],
    action: { href: '/jobs/create', label: 'Post a clipping job' },
  },
  {
    title: 'For clippers',
    steps: [
      { title: 'Find a job that fits', text: 'Browse open jobs with the pay shown up front. No account needed to look.' },
      { title: 'Apply with your best clips', text: 'Add three to five sample clips once and every creator you apply to sees them.' },
      { title: 'Get hired for fixed pay', text: 'Your pay is agreed before you start and does not depend on views.' },
    ],
    action: { href: '/jobs', label: 'Find clipping work' },
  },
];

export const Home = ({ latestJobs }: Props) => {
  return (
    <>
      <Hero />
      <section className="relative container max-w-screen-lg mx-auto px-6 mb-16 sm:mb-24 flex flex-col gap-4">
        {latestJobs.length > 0 && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="text-3xl font-semibold">Open jobs right now</h2>
              <Link as={NextLink} href="/jobs" color="secondary" underline="hover">
                See all open jobs
              </Link>
            </div>
            {latestJobs.map((job) => (
              <JobCard key={job._id} jobOffer={job} />
            ))}
          </>
        )}
        <JobAlertForm />
      </section>
      <section className="container max-w-screen-lg mx-auto px-6 mb-16 sm:mb-24">
        <h2 className="text-3xl font-semibold mb-6">
          How <TextLinear>Kreatli Marketplace</TextLinear> works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {HOW_IT_WORKS.map(({ title, steps, action }) => (
            <Card key={title} shadow="sm">
              <CardBody className="p-6">
                <h3 className="text-2xl font-semibold mb-4">{title}</h3>
                <ol className="flex flex-col gap-4">
                  {steps.map((step, index) => (
                    <li key={step.title} className="flex gap-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary-100 font-semibold text-secondary-600">
                        {index + 1}
                      </span>
                      <div>
                        <h4 className="font-semibold">{step.title}</h4>
                        <p className="text-foreground-500">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardBody>
              <CardFooter className="p-6 pt-0">
                <Button as={NextLink} href={action.href} color="secondary" variant="flat">
                  {action.label}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>
      <ExploreLinks />
      <section className="container max-w-screen-md mx-auto px-6 mb-16">
        <h2 className="text-3xl font-semibold mb-4 text-center">Frequently asked questions</h2>
        <Faq />
        <p className="mt-6 text-center text-foreground-500">
          Something else?{' '}
          <Link as={NextLink} href="/contact" color="secondary" underline="hover">
            Contact us
          </Link>
        </p>
      </section>
    </>
  );
};
