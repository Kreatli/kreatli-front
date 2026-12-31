import { Button, Card, CardBody, Link } from '@nextui-org/react';
import { GetStaticProps } from 'next';
import NextLink from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { LatestJobs } from '../components/jobs/LatestJobs';
import { ProOffer } from '../components/pro/ProOffer';
import { PageHead } from '../components/seo/PageHead';
import { StaticPageLayout } from '../components/tools/StaticPageLayout';
import { breadcrumbSchema, faqSchema } from '../content/seo/schema';
import { requestPublicJobOffers } from '../services/public';
import { Public } from '../typings/public';
import { getShortJobList } from '../utils/promotedJobs';
import { getPublicData, PUBLIC_PAGE_REVALIDATE_SECONDS } from '../utils/publicPage';

const PATH = '/clipping-jobs';
const BREADCRUMBS = [{ name: 'Clipping jobs', path: PATH }];

const JOB_TYPES = [
  {
    title: 'Twitch and Kick stream clipping',
    description:
      'The most common clipper jobs for streamers: turn stream VODs into Shorts, TikToks, Reels and highlight videos ' +
      'for the streamer’s own channels.',
    links: [
      { href: '/guides/get-paid-to-clip-twitch-streams', label: 'Get paid to clip Twitch streams' },
      { href: '/guides/get-paid-to-clip-kick-streams', label: 'Get paid to clip on Kick' },
      { href: '/guides/how-to-make-money-clipping-streamers', label: 'How clipping streamers pays' },
    ],
  },
  {
    title: 'YouTube clipping',
    description: 'Cut long-form uploads and livestreams into hook-first YouTube Shorts and vertical clips.',
    links: [
      { href: '/guides/get-paid-to-clip-youtube-videos', label: 'YouTube clipper jobs explained' },
      { href: '/guides/how-to-clip-a-youtube-video', label: 'How to clip a YouTube video' },
    ],
  },
  {
    title: 'Podcast clipping',
    description: 'Find the strongest moments in interviews and episodes and edit them into captioned vertical clips.',
    links: [{ href: '/glossary/podcast-clipping-meaning', label: 'What podcast clipping involves' }],
  },
  {
    title: 'Gaming highlights',
    description: 'Edit gameplay moments with timing, captions, sound effects and memes that work for viewers who missed the stream.',
    links: [{ href: '/hire/hire-a-gaming-clipper', label: 'What creators look for in gaming clippers' }],
  },
  {
    title: 'TikTok clipping',
    description: 'Make TikTok-native clips with fast hooks, burned-in captions and safe-zone framing for a creator’s account.',
    links: [{ href: '/guides/tiktok-clipping', label: 'How TikTok clipping works and pays' }],
  },
  {
    title: 'Faceless and explainer channels',
    description: 'Cut narrated, gameplay or story videos into short clips that grow channels without an on-camera host.',
    links: [{ href: '/glossary/faceless-channel-meaning', label: 'What a faceless channel is' }],
  },
];

const STEPS = [
  {
    title: 'Create your clipper profile',
    description: 'Sign up as a clipper and pick your skills. It takes about a minute.',
  },
  {
    title: 'Add samples that match the jobs you want',
    description: 'Three to five vertical clips in your target niche do more than a long general reel.',
  },
  {
    title: 'Apply to the jobs that fit you',
    description: 'Creators post jobs with the pay type, deliverables and availability they need. Apply with a short, specific cover letter.',
  },
  {
    title: 'Get hired and agree the details',
    description: 'Chat with the creator, confirm scope, turnaround and pay, then deliver finished clips for their channels.',
  },
];

const FAQS = [
  {
    question: 'How do you get paid to clip videos?',
    answer:
      'There are two ways. A creator can hire you at a fixed rate per clip, project, hour or month. Or you can earn per 1,000 views, usually on clips you post on your own accounts. Fixed pay is the same whether or not a clip goes viral; per-view pay depends on views. Jobs on Kreatli Marketplace can pay either way, and each one shows its pay type.',
  },
  {
    question: 'What are clipping jobs?',
    answer:
      'Clipping jobs, also called clipper jobs, are short-form video editing jobs: a creator pays you to turn their long videos, streams or podcasts into short vertical clips for TikTok, YouTube Shorts and Instagram Reels. On Kreatli Marketplace each job says what you deliver and how you are paid.',
  },
  {
    question: 'How do clipping jobs pay?',
    answer:
      'Creators on Kreatli Marketplace set the pay when they post a job: a fixed rate per clip, project, hour or month, or a rate per 1,000 views. The creator pays you directly. Kreatli does not count views or hold the money, so agree how views are checked before you take a per-view job. Freelance clippers typically charge $15 to $35 for a simple clip and $50 to $75 or more for complex gaming or motion graphics work.',
  },
  {
    question: 'Are clipping jobs legit?',
    answer:
      'Yes, real creators pay clippers to edit their videos. Be careful with offers that ask you to pay upfront, keep asking for unpaid test edits, or change payout rules after you post. On Kreatli Marketplace, creators state the pay and deliverables when they post a job.',
  },
  {
    question: 'Are clipping jobs remote?',
    answer: 'Almost all of them are. Creators share footage online and you deliver finished files, so you can work with creators anywhere.',
  },
  {
    question: 'Do I need experience to get clipping jobs?',
    answer:
      'No formal experience is required, but creators hire based on samples. Build a few vertical clips in the niche you want to work in before you apply.',
  },
  {
    question: 'Is it free to join Kreatli Marketplace as a clipper?',
    answer:
      'Yes. Creating a clipper profile and applying to jobs is free. There is a monthly limit on applications, which grows as you earn points by being active.',
  },
  {
    question: 'What is the difference between clipping jobs and clipping campaigns?',
    answer:
      'When you take a job, one creator hires you on terms you both agree. In a CPM clipping campaign, many clippers post clips on their own accounts and are paid per 1,000 views, often with view minimums and payout caps. Some jobs on Kreatli Marketplace also pay per 1,000 views, so check the pay type before you apply.',
  },
];

interface Props {
  latestJobs: Public.JobOffer[];
}

const ClippingJobsPage = ({ latestJobs }: Props) => (
  <>
    <PageHead
      title="Clipping Jobs: Get Paid to Clip Streams & Videos | Kreatli"
      description="Find remote clipping jobs and clipper jobs from streamers, YouTubers and podcasters. Get paid per clip, project, hour or month, or per 1,000 views."
      path={PATH}
      ogImageTitle="Clipping jobs: get paid to clip streams and videos"
      jsonLd={[breadcrumbSchema(BREADCRUMBS), faqSchema(FAQS)]}
    />
    <StaticPageLayout
      breadcrumbs={BREADCRUMBS}
      eyebrow="For clippers"
      titlePrefix="Clipping Jobs: Get Paid to"
      titleHighlight="Clip Streams and Videos"
      intro={
        <>
          <p>
            Kreatli Marketplace is where streamers, YouTubers and podcasters post clipping jobs online and hire clippers
            to turn their long videos into Shorts, TikToks and Reels. You get paid to clip at a rate agreed up front:
            per clip, project, hour or month, or per 1,000 views. New to this?{' '}
            <Link as={NextLink} href="/glossary/what-is-a-clipper" color="secondary" underline="hover">
              Here is what a clipper does
            </Link>
            , and{' '}
            <Link as={NextLink} href="/guides/clipper-pay-rates" color="secondary" underline="hover">
              what the work typically pays
            </Link>
            .
          </p>
          <div className="flex flex-wrap gap-3">
            <Button as={NextLink} href="/signup/professional" color="secondary" size="lg">
              Join as a clipper, free
            </Button>
            <Button as={NextLink} href="/jobs" variant="bordered" size="lg">
              Browse clipping jobs
            </Button>
          </div>
          <p className="text-small">You can read job posts without an account. Sign up free to see every open job and apply.</p>
        </>
      }
      faqs={FAQS}
      relatedLinks={[
        { href: '/guides/how-to-become-a-clipper', label: 'How to become a clipper' },
        { href: '/guides/how-much-do-clippers-make', label: 'How much do clippers make?' },
        { href: '/guides/clipper-pay-rates', label: 'Clipper pay rates in 2026' },
        { href: '/guides/tiktok-clipping', label: 'TikTok clipping: how it works and pays' },
        { href: '/guides/instagram-clipping', label: 'Instagram clipping: how it works and pays' },
        { href: '/tools/clipping-earnings-calculator', label: 'Clipping earnings calculator' },
        { href: '/guides/is-clipping-legit', label: 'Is clipping legit? How to spot scams' },
        { href: '/guides/do-you-need-permission-to-clip-streams', label: 'Do you need permission to clip streams?' },
      ]}
    >
      <section className="mb-12 flex flex-col gap-4 empty:hidden">
        <LatestJobs initialJobs={latestJobs} />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-3xl font-semibold">Types of clipper jobs</h2>
        <p className="text-foreground-600">
          Clipper jobs and clipping jobs are the same thing: paid work turning long videos into short clips. Most are
          remote. The footage changes from job to job, so pick the types that match the samples you can show.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {JOB_TYPES.map((jobType) => (
            <Card key={jobType.title} shadow="sm">
              <CardBody className="p-5 gap-2">
                <h3 className="text-xl font-semibold">{jobType.title}</h3>
                <p className="text-foreground-500">{jobType.description}</p>
                <ul className="mt-auto pt-2">
                  {jobType.links.map(({ href, label }) => (
                    <li key={href}>
                      <Link as={NextLink} href={href} color="secondary" underline="hover" size="sm">
                        {label} →
                      </Link>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-12 flex flex-col gap-4">
        <h2 className="text-3xl font-semibold">How to get hired as a clipper</h2>
        <ol className="flex flex-col gap-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary-100 font-semibold text-secondary-600">
                {index + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="text-foreground-500">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <ProOffer placement="clipping_jobs" className="mt-2" />
      </section>

      <section className="mt-12 flex flex-col gap-4 text-foreground-600">
        <h2 className="text-3xl font-semibold text-foreground">Clipping jobs vs. CPM clipping campaigns</h2>
        <p>
          When you are <strong>hired</strong>, a creator pays you to edit clips for their channels per clip, project,
          hour or month. In a{' '}
          <Link as={NextLink} href="/glossary/what-is-a-clipping-campaign" color="secondary" underline="hover">
            clipping campaign
          </Link>
          , you post clips on your own accounts and earn per 1,000 views, usually with a{' '}
          <Link as={NextLink} href="/glossary/payout-cap-meaning" color="secondary" underline="hover">
            payout cap
          </Link>{' '}
          and a minimum view threshold. Jobs give you predictable income; campaigns can pay more on a viral clip but
          often pay little for most clips. Some jobs here pay per 1,000 views too, and each one shows its pay type.
        </p>
        <p>
          Compare both with the{' '}
          <Link as={NextLink} href="/tools/clipping-earnings-calculator" color="secondary" underline="hover">
            clipping earnings calculator
          </Link>
          .
        </p>
      </section>
    </StaticPageLayout>
  </>
);

export const getStaticProps: GetStaticProps<Props> = async ({ locale }) => ({
  props: {
    latestJobs: getShortJobList((await getPublicData(requestPublicJobOffers))?.jobOffers ?? []),
    ...(await serverSideTranslations(locale ?? 'en', ['common', 'signIn', 'signUp'])),
  },
  revalidate: PUBLIC_PAGE_REVALIDATE_SECONDS,
});

export default ClippingJobsPage;
