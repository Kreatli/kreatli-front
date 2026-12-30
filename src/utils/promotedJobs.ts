import { VISITOR_JOBS_LIMIT } from '../constants/visitorJobs';
import { Job } from '../typings/job';

type Promotable = Pick<Job.Offer, 'isExpired' | 'isPromoted' | 'status'>;

/** A closed or expired job has no paid spot any more, whatever the API still says. */
export const hasActivePromotion = ({ isExpired, isPromoted, status }: Promotable) =>
  !!isPromoted && status === 'posted' && !isExpired;

/** Promoted jobs on top, however old they are. The rest keep their order. */
export const pinPromotedJobs = <T extends Promotable>(jobs: T[]): T[] => [
  ...jobs.filter(hasActivePromotion),
  ...jobs.filter((job) => !hasActivePromotion(job)),
];

/** A short list: every promoted job, then a few ordinary ones, so paid jobs never push the others out. */
export const getShortJobList = <T extends Promotable>(jobs: T[]): T[] => [
  ...jobs.filter(hasActivePromotion),
  ...jobs.filter((job) => !hasActivePromotion(job)).slice(0, VISITOR_JOBS_LIMIT),
];
