import { Job } from '../../../typings/job';

type Boostable = Pick<Job.Application, 'isBoosted' | 'status' | 'creationDate'>;

/** A boost only counts while the creator still has to decide, so rejected clippers don't stay on top. */
export const hasActiveBoost = ({ isBoosted, status }: Pick<Boostable, 'isBoosted' | 'status'>) => !!isBoosted && status === 'pending';

const byOldest = (a: Boostable, b: Boostable) =>
  new Date(a.creationDate).getTime() - new Date(b.creationDate).getTime();

/**
 * Boosted applicants first, with the earliest on top so nobody loses their place. Everyone else keeps the order the
 * API sent.
 */
export const sortByBoost = <T extends Boostable>(applications: T[]): T[] => [
  ...applications.filter(hasActiveBoost).sort(byOldest),
  ...applications.filter((application) => !hasActiveBoost(application)),
];
