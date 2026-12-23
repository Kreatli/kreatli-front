/** People paste "twitch.tv/me" as often as a full link, so add the missing https:// for them. */
export const normalizeUrl = (value?: string | null) => {
  const url = value?.trim() ?? '';

  return !url || /^[a-z][a-z\d+.-]*:/i.test(url) ? url : `https://${url}`;
};

const getHostname = (url: string) => {
  try {
    return new URL(normalizeUrl(url)).hostname.replace(/^(www|m|mobile)\./, '').toLowerCase();
  } catch {
    return '';
  }
};

export const isYoutubeUrl = (url: string) => getHostname(url) === 'youtube.com';

/** "https://www.twitch.tv/me/" reads as "twitch.tv/me". */
export const getShortUrl = (url: string) =>
  url
    .replace(/^https?:\/\/(www\.)?/i, '')
    .replace(/[?#].*$/, '')
    .replace(/\/$/, '');

/** Only web links are safe to use as an href for text another member typed. */
export const getSafeUrl = (url?: string) => (url && /^https?:\/\//i.test(url) ? url : undefined);

export const getYoutubeVideoId = (url: string) =>
  url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1];
