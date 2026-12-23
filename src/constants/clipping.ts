/** Where the creator's long videos or streams come from. */
export const PLATFORMS = {
  TWITCH: 'twitch',
  KICK: 'kick',
  YOUTUBE: 'youtube',
  PODCAST: 'podcast',
  OTHER: 'other',
} as const;

export const PLATFORM_LABELS = {
  [PLATFORMS.TWITCH]: 'Twitch',
  [PLATFORMS.KICK]: 'Kick',
  [PLATFORMS.YOUTUBE]: 'YouTube',
  [PLATFORMS.PODCAST]: 'Podcast',
  [PLATFORMS.OTHER]: 'Other platform',
};

export const NICHES = {
  GAMING: 'gaming',
  IRL: 'irl',
  PODCASTS: 'podcasts',
  SPORTS: 'sports',
  EDUCATION: 'education',
  BUSINESS: 'business',
  MUSIC: 'music',
  FITNESS: 'fitness',
  COMEDY: 'comedy',
  OTHER: 'other',
} as const;

export const NICHE_LABELS = {
  [NICHES.GAMING]: 'Gaming',
  [NICHES.IRL]: 'IRL and vlogs',
  [NICHES.PODCASTS]: 'Podcasts and interviews',
  [NICHES.SPORTS]: 'Sports',
  [NICHES.EDUCATION]: 'Education',
  [NICHES.BUSINESS]: 'Business and finance',
  [NICHES.MUSIC]: 'Music',
  [NICHES.FITNESS]: 'Fitness and health',
  [NICHES.COMEDY]: 'Comedy',
  [NICHES.OTHER]: 'Other niche',
};

export const PLATFORM_OPTIONS = Object.values(PLATFORMS).map((value) => ({ value, label: PLATFORM_LABELS[value] }));
export const NICHE_OPTIONS = Object.values(NICHES).map((value) => ({ value, label: NICHE_LABELS[value] }));

export const MAX_CLIP_SAMPLES = 5;
