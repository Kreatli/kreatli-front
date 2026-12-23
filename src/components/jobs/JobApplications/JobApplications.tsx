import React from 'react';

import { Common } from '../../../typings/common';
import { Job } from '../../../typings/job';
import { ApplicantCard } from './ApplicantCard';

interface Props {
  jobOfferId: Common.Id;
  jobOfferStatus: Job.Offer['status'];
  applications: Job.Application[];
  onReject?: () => void;
  onHire?: () => void;
}

export const JobApplications = ({ applications, ...props }: Props) => (
  <div>
    <p className="mb-2 font-semibold">
      {applications.length} application{applications.length === 1 ? '' : 's'}
    </p>
    <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {applications.map((application) => (
        <ApplicantCard key={application._id} application={application} {...props} />
      ))}
    </ul>
  </div>
);
