import { DEFAULT_VALUES, DefaultValues } from '../components/jobs/JobCreation/constants';
import { PAYMENT_PREFERENCE_OPTIONS, PAYMENT_TYPE_OPTIONS } from '../constants/payment';

// Keeps an unfinished job posting on this device, so creators who close the tab or can't post yet
// don't lose what they wrote.

const getStorageKey = (userId: string) => `jobDraft:${userId}`;

const hasText = ({ title, shortDescription, description, additionalInformation }: Partial<DefaultValues>) =>
  [title, shortDescription, description, additionalInformation].some((value) => !!value?.trim());

// A draft can hold a choice we have since removed, like yearly pay: the form would send it without showing it.
const dropRemovedChoices = (draft: DefaultValues): DefaultValues => ({
  ...draft,
  paymentType: PAYMENT_TYPE_OPTIONS.some(({ value }) => value === draft.paymentType)
    ? draft.paymentType
    : DEFAULT_VALUES.paymentType,
  paymentPreferences: draft.paymentPreferences.filter((preference) => {
    return PAYMENT_PREFERENCE_OPTIONS.some(({ value }) => value === String(preference));
  }),
});

export const getJobDraft = (userId: string): DefaultValues | null => {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    const draft = raw ? { ...DEFAULT_VALUES, ...(JSON.parse(raw) as Partial<DefaultValues>) } : null;

    return draft && hasText(draft) ? dropRemovedChoices(draft) : null;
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
