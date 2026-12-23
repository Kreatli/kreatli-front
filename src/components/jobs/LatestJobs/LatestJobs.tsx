import { Link } from '@nextui-org/react';
import { useQuery } from '@tanstack/react-query';
import NextLink from 'next/link';
import React from 'react';

import { VISITOR_JOBS_LIMIT } from '../../../constants/visitorJobs';
import { useSession } from '../../../hooks/useSession';
import { requestPublicJobOffers } from '../../../services/public';
import { Public } from '../../../typings/public';
import { setPostAuthRedirect } from '../../../utils/postAuthRedirect';
import { JobCard } from '../JobCard';

interface Props {
  /** Rendered on the server, so visitors and search engines see jobs from the first paint. */
  initialJobs: Public.JobOffer[];
}

/** The newest open jobs. Visitors sign up or sign in to see the rest. */
export const LatestJobs = ({ initialJobs }: Props) => {
  const { isSignedIn } = useSession();
  // The page itself is rebuilt every few minutes; this shows a job that was posted or closed since then.
  const { data } = useQuery({ queryKey: ['public-job-offers'], queryFn: () => requestPublicJobOffers() });
  const jobs = (data?.jobOffers ?? initialJobs).slice(0, VISITOR_JOBS_LIMIT);

  if (jobs.length === 0) {
    return null;
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-3xl font-semibold">Open jobs right now</h2>
        <Link
          as={NextLink}
          href={isSignedIn ? '/jobs' : '/signup/professional'}
          color="secondary"
          underline="hover"
          onClick={isSignedIn ? undefined : () => setPostAuthRedirect('/jobs')}
        >
          See all open jobs
        </Link>
      </div>
      {jobs.map((job) => (
        <JobCard key={job._id} jobOffer={job} />
      ))}
    </>
  );
};
