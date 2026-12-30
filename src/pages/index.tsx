import { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { faqItems } from '../components/contact/Faq';
import { Feed } from '../components/feed/Feed';
import { Home } from '../components/home/Home';
import { PageHead } from '../components/seo/PageHead';
import { faqSchema, organizationSchema, websiteSchema } from '../content/seo/schema';
import { useSession } from '../hooks/useSession';
import { requestPublicJobOffers } from '../services/public';
import { Public } from '../typings/public';
import { getShortJobList } from '../utils/promotedJobs';
import { getPublicData, PUBLIC_PAGE_REVALIDATE_SECONDS } from '../utils/publicPage';

interface Props {
  latestJobs: Public.JobOffer[];
}

export default function HomePage({ latestJobs }: Props) {
  const { isSignedIn } = useSession();

  return (
    <>
      <PageHead
        title="Hire Clippers & Find Clipping Jobs | Kreatli Marketplace"
        description="Hire clippers for your YouTube, Twitch and podcast content: post a clipping job to hire a clipper for fixed pay, or join Kreatli Marketplace as a clipper."
        path="/"
        ogImageTitle="Hire clippers. Find clipping jobs."
        jsonLd={[organizationSchema(), websiteSchema(), faqSchema(faqItems)]}
      />
      {isSignedIn ? <Feed /> : <Home latestJobs={latestJobs} />}
    </>
  );
}

export const getStaticProps: GetStaticProps<Props> = async ({ locale }) => ({
  props: {
    latestJobs: getShortJobList((await getPublicData(requestPublicJobOffers))?.jobOffers ?? []),
    ...(await serverSideTranslations(locale ?? 'en', ['common', 'signIn', 'signUp'])),
  },
  revalidate: PUBLIC_PAGE_REVALIDATE_SECONDS,
});
