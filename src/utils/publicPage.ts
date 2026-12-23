import { isAxiosError } from 'axios';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';

/** How often public marketplace pages are rebuilt, so closed jobs and removed profiles drop out quickly. */
export const PUBLIC_PAGE_REVALIDATE_SECONDS = 300;

// A build, or a local copy without the API, has no earlier version of the page to fall back on.
const canSkipFailedRequests = () =>
  process.env.NODE_ENV !== 'production' || process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD;

/**
 * Loads public data for getStaticProps. A missing record gives null. If the API is down this fails on purpose:
 * Next.js then keeps serving the last good page instead of replacing it with an empty one hidden from Google.
 */
export const getPublicData = async <T>(request: () => Promise<T>): Promise<T | null> => {
  try {
    return await request();
  } catch (error) {
    if (canSkipFailedRequests() || (isAxiosError(error) && error.response?.status === 404)) {
      return null;
    }

    throw error;
  }
};

const MAX_DESCRIPTION_LENGTH = 155;

export const getMetaDescription = (text: string) => {
  const singleLine = text.replace(/\s+/g, ' ').trim();

  if (singleLine.length <= MAX_DESCRIPTION_LENGTH) {
    return singleLine;
  }

  return `${singleLine.slice(0, MAX_DESCRIPTION_LENGTH).replace(/\s+\S*$/, '')}...`;
};
