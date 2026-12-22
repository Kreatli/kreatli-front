import { User } from '../typings/user';

/** Creators can post as soon as their email is confirmed, unless we turned their account down. */
export const canPostJobs = (user?: User.Type | null) => user?.role === 'creator' && !user.isRejected;
