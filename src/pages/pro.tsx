import { Card, CardBody, Link } from '@nextui-org/react';
import { GetStaticProps } from 'next';
import NextLink from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { ProPlan } from '../components/pro/ProPlan';
import { PageHead } from '../components/seo/PageHead';
import { StaticPageLayout } from '../components/tools/StaticPageLayout';
import {
  IS_PRO_OPEN,
  PRO_BOOSTS_PER_JOB,
  PRO_BOOSTS_PER_MONTH,
  PRO_PRICE_USD,
} from '../constants/pro';

const PATH = '/pro';
const DESCRIPTION =
  `Clipper Pro shows your applications to creators first: ${PRO_BOOSTS_PER_MONTH} boosted applications a month, ` +
  `a Pro badge and a review of your clips for $${PRO_PRICE_USD}.`;

const FEATURES = [
  {
    title: `${PRO_BOOSTS_PER_MONTH} boosted applications a month`,
    description:
      'A boosted application is shown to the creator above the others, with a "Boosted" label. You choose which jobs to use them on.',
  },
  {
    title: `No more than ${PRO_BOOSTS_PER_JOB} boosts per job`,
    description:
      'The earliest boost is shown first, and later ones never push it down. If the boosts on a job are taken, you keep yours.',
  },
  {
    title: 'A "Pro" badge on your profile',
    description:
      'Your card stands out when creators search for clippers, and your profile has the badge too. It does not change the search order.',
  },
  {
    title: 'A review of your profile and clips',
    description: 'When you join, we look at your profile and sample clips and write to you with what to fix first.',
  },
];

const COMPARISON = [
  { label: 'Apply to jobs', free: 'Yes', pro: 'Yes' },
  { label: 'Message creators', free: 'Yes', pro: 'Yes' },
  { label: 'Boosted applications', free: 'None', pro: `${PRO_BOOSTS_PER_MONTH} a month` },
  { label: 'Pro badge', free: 'No', pro: 'In search and on your profile' },
  { label: 'Profile and clip review', free: 'No', pro: 'One, when you join' },
  { label: 'Price', free: '$0', pro: `$${PRO_PRICE_USD} a month` },
];

const FAQS = [
  {
    question: 'Do I need Pro to get hired?',
    answer: 'No. Applying is free, and creators see every application. Pro only helps them notice yours sooner.',
  },
  {
    question: 'Does Pro guarantee me work?',
    answer:
      'No. A boost gets your application seen sooner. The creator still chooses based on your clips, your message and your reviews.',
  },
  {
    question: 'Can creators see that I paid?',
    answer:
      'Yes. Your profile has a "Pro" badge and boosted applications have a "Boosted" label. ' +
      'Creators are told that neither is a recommendation from Kreatli.',
  },
  {
    question: 'What happens to boosts I do not use?',
    answer:
      `They do not carry over. You get ${PRO_BOOSTS_PER_MONTH} new ones each month. ` +
      'If a creator cancels a job you boosted that month, you get the boost back.',
  },
  {
    question: 'Can I cancel?',
    answer: 'Yes, at any time. You keep Pro and the badge until the end of the month you paid for.',
  },
  {
    question: 'Can I get my money back?',
    answer:
      'No. We do not give refunds, unless the law where you live gives you that right. ' +
      'If you cancel, you keep Pro until the end of the month you paid for.',
  },
];

const ProPage = () => (
  <>
    <PageHead
      noindex={!IS_PRO_OPEN}
      title="Clipper Pro: Get Your Applications Seen First | Kreatli"
      description={DESCRIPTION}
      path={PATH}
      ogImageTitle="Clipper Pro: get your applications seen first"
    />
    <StaticPageLayout
      breadcrumbs={[{ name: 'Clipper Pro', path: PATH }]}
      eyebrow="For clippers"
      titlePrefix="Get your applications"
      titleHighlight="seen first"
      intro={
        <>
          <p>
            Popular clipping jobs can get more than 50 applications. Clipper Pro puts yours near the top, so the creator
            sees your clips early.
          </p>
          <ProPlan />
        </>
      }
      faqs={FAQS}
      relatedLinks={[
        { href: '/jobs', label: 'Browse open clipping jobs' },
        { href: '/guides/how-to-become-a-clipper', label: 'How to become a clipper' },
        { href: '/guides/is-clipping-legit', label: 'Is clipping legit? How to spot scams' },
      ]}
    >
      <section className="flex flex-col gap-4">
        <h2 className="text-3xl font-semibold">What you get</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FEATURES.map(({ title, description }) => (
            <Card key={title} shadow="sm">
              <CardBody className="p-5 gap-2">
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="text-foreground-500">{description}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-12 flex flex-col gap-4">
        <h2 className="text-3xl font-semibold">Free and Pro compared</h2>
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-default-200">
              <th scope="col" className="py-3 pr-4 font-semibold">
                <span className="sr-only">Feature</span>
              </th>
              <th scope="col" className="py-3 pr-4 font-semibold">
                Free
              </th>
              <th scope="col" className="py-3 font-semibold text-secondary">
                Pro
              </th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map(({ label, free, pro }) => (
              <tr key={label} className="border-b border-default-100">
                <th scope="row" className="py-3 pr-4 font-normal text-foreground-500">
                  {label}
                </th>
                <td className="py-3 pr-4">{free}</td>
                <td className="py-3">{pro}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-12 flex flex-col gap-4 text-foreground-600">
        <h2 className="text-3xl font-semibold text-foreground">When to skip Pro</h2>
        <p>
          A boost helps creators see your work, but it can&apos;t fix weak samples. If you don&apos;t have three good
          vertical clips on your profile yet, add those first. It&apos;s free and will help you more. Here is{' '}
          <Link
            as={NextLink}
            href="/guides/video-editing-portfolio-no-clients"
            color="secondary"
            underline="hover"
          >
            how to build a portfolio with no clients
          </Link>
          .
        </p>
      </section>
    </StaticPageLayout>
  </>
);

export const getStaticProps: GetStaticProps = async ({ locale }) => ({
  props: await serverSideTranslations(locale ?? 'en', ['common', 'signIn', 'signUp']),
});

export default ProPage;
