import { useQuery } from '@tanstack/react-query';
import React from 'react';

import { requestPublicJobOffers } from '../../../services/public';
import { Common } from '../../../typings/common';
import { Skill } from '../../../typings/skill';
import { getShortJobList } from '../../../utils/promotedJobs';
import { JobAlertForm } from '../JobAlertForm';
import { JobCard } from '../JobCard';

interface Props {
  id: Common.MaybeId;
  skills: Skill[];
}

/** Other open jobs for visitors: promoted ones, then the closest skills. */
export const SimilarJobs = ({ id, skills }: Props) => {
  const { data } = useQuery({ queryKey: ['public-job-offers'], queryFn: () => requestPublicJobOffers() });

  const countSharedSkills = (jobSkills: Skill[]) => jobSkills.filter((skill) => skills.includes(skill)).length;
  const jobs = getShortJobList(
    (data?.jobOffers ?? [])
      .filter((job) => job._id !== id)
      .sort((a, b) => countSharedSkills(b.skills) - countSharedSkills(a.skills)),
  );

  return (
    <section className="mt-10 flex flex-col gap-4">
      {jobs.length > 0 && <h2 className="text-xl font-semibold">More open jobs</h2>}
      {jobs.map((job) => (
        <JobCard key={job._id} jobOffer={job} />
      ))}
      <JobAlertForm />
    </section>
  );
};
