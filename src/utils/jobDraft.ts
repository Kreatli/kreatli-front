import { DEFAULT_VALUES, DefaultValues } from '../components/jobs/JobCreation/constants';

// Keeps an unfinished job posting on this device, so creators who are still waiting for approval
// (or who close the tab) don't lose what they wrote.

const getStorageKey = (userId: string) => `jobDraft:${userId}`;

const hasText = ({ title, shortDescription, description, additionalInformation }: Partial<DefaultValues>) =>
  [title, shortDescription, description, additionalInformation].some((value) => !!value?.trim());

export const getJobDraft = (userId: string): DefaultValues | null => {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    const draft = raw ? { ...DEFAULT_VALUES, ...(JSON.parse(raw) as Partial<DefaultValues>) } : null;

    return draft && hasText(draft) ? draft : null;
  } catch {
    return null;
  }
};

export const clearJobDraft = (userId: string) => {
  try {
    localStorage.removeItem(getStorageKey(userId));
  } catch {
    // Storage can be unavailable (private mode, blocked site data); drafts are a convenience only.
  }
};

export const saveJobDraft = (userId: string, values: Partial<DefaultValues>) => {
  if (!hasText(values)) {
    clearJobDraft(userId);

    return;
  }

  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(values));
  } catch {
    // Ignore unavailable storage.
  }
};
