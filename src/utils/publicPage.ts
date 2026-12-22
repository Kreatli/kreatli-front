/** How often public marketplace pages are rebuilt, so closed jobs and removed profiles drop out quickly. */
export const PUBLIC_PAGE_REVALIDATE_SECONDS = 300;

/** Loads public data for getStaticProps. A missing record or an unreachable API gives null, not a failed page. */
export const getPublicData = async <T>(request: () => Promise<T>): Promise<T | null> => {
  try {
    return await request();
  } catch {
    return null;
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
