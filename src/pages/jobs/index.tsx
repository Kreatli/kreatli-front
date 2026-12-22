import { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { JobsListing } from '../../components/jobs/JobsListing';
import { PageHead } from '../../components/seo/PageHead';
import { breadcrumbSchema } from '../../content/seo/schema';
import { requestPublicJobOffers } from '../../services/public';
import { Public } from '../../typings/public';
import { getPublicData, PUBLIC_PAGE_REVALIDATE_SECONDS } from '../../utils/publicPage';

const PATH = '/jobs';

interface Props {
  initialJobOffers: Public.JobOffers | null;
}

const Jobs = ({ initialJobOffers }: Props) => {
  return (
    <>
      <PageHead
        title="Browse Open Jobs From Creators | Kreatli Marketplace"
        description="See the jobs creators have open right now, with the pay, skills and availability for each one. Browse without an account and sign up free to apply."
        path={PATH}
        noindex={!initialJobOffers?.jobOffersCount}
        jsonLd={breadcrumbSchema([{ name: 'Open jobs', path: PATH }])}
      />
      <div className="container max-w-screen-xl mx-auto px-6">
        <JobsListing initialJobOffers={initialJobOffers} />
      </div>
    </>
  );
};

export const getStaticProps: GetStaticProps<Props> = async ({ locale }) => ({
  props: {
    initialJobOffers: await getPublicData(requestPublicJobOffers),
    ...(await serverSideTranslations(locale ?? 'en', ['common', 'signIn', 'signUp'])),
  },
  revalidate: PUBLIC_PAGE_REVALIDATE_SECONDS,
});

export default Jobs;
