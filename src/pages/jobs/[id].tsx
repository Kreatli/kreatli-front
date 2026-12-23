import { useQuery } from '@tanstack/react-query';
import { GetStaticPaths, GetStaticProps } from 'next';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { JobPage } from '../../components/jobs/JobPage';
import { PageHead } from '../../components/seo/PageHead';
import { EmptyState } from '../../components/various/EmptyState';
import { breadcrumbSchema } from '../../content/seo/schema';
import { useSession } from '../../hooks/useSession';
import { requestJobOffer } from '../../services/job';
import { requestPublicJobOffer } from '../../services/public';
import { Common } from '../../typings/common';
import { Public } from '../../typings/public';
import { getMetaDescription, getPublicData, PUBLIC_PAGE_REVALIDATE_SECONDS } from '../../utils/publicPage';

interface Props {
  publicJobOffer: Public.JobOffer | null;
}

const JobOffer = ({ publicJobOffer }: Props) => {
  const { isSignedIn, isLoading: isSessionLoading } = useSession();
  const router = useRouter();
  const jobOfferId = router.query.id as Common.Id;

  const { data: memberJobOffer, isError: isMemberJobMissing } = useQuery({
    meta: {
      showErrorNotification: true,
    },
    enabled: isSignedIn,
    queryKey: ['job-offer', jobOfferId],
    queryFn: () => requestJobOffer(jobOfferId),
  });

  const jobOffer = (isSignedIn && memberJobOffer) || publicJobOffer;
  const path = `/jobs/${jobOfferId}`;

  return (
    <>
      <PageHead
        title={`${jobOffer?.title ?? 'Job'} | Kreatli Marketplace`}
        description={
          publicJobOffer ? getMetaDescription(publicJobOffer.shortDescription) : 'This job is not open to the public.'
        }
        path={path}
        noindex={!publicJobOffer}
        jsonLd={breadcrumbSchema([
          { name: 'Open jobs', path: '/jobs' },
          { name: jobOffer?.title ?? 'Job', path },
        ])}
      />
      <div className="container max-w-screen-lg mx-auto px-6 flex-1 flex flex-col justify-between">
        {jobOffer && <JobPage {...jobOffer} />}
        {!jobOffer && !isSessionLoading && !isSignedIn && (
          <EmptyState
            title="This job is no longer open"
            text="It may have been filled or closed. If you applied to it, sign in to see it."
            link={{ href: '/jobs', label: 'See open jobs' }}
          />
        )}
        {!jobOffer && isSignedIn && isMemberJobMissing && (
          <EmptyState
            title="We couldn't open this job"
            text="It may have been removed, or the link is wrong."
            link={{ href: '/jobs', label: 'See open jobs' }}
          />
        )}
      </div>
    </>
  );
};

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: 'blocking',
});

export const getStaticProps: GetStaticProps<Props> = async ({ locale, params }) => ({
  props: {
    publicJobOffer: await getPublicData(() => requestPublicJobOffer(params?.id as Common.Id)),
    ...(await serverSideTranslations(locale ?? 'en', ['common', 'signIn', 'signUp'])),
  },
  revalidate: PUBLIC_PAGE_REVALIDATE_SECONDS,
});

export default JobOffer;
