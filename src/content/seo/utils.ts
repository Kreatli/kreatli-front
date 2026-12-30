import { IS_PRO_OPEN } from '../../constants/pro';
import { SEO_PAGES } from './registry';
import { SeoPage, SeoPageType } from './types';

export { getAbsoluteUrl, getPageUrl, SEO_PAGE_TYPES, SEO_SECTION_PATHS, SITE_URL } from './paths';

/**
 * A registry entry without its search targets. Anything passed to a page as props goes into the HTML, so pages only
 * get this version: the targets are for the SEO scripts, not for visitors or competitors.
 */
export const toPublicPage = ({ targets: _targets, ...page }: SeoPage): SeoPage => page;

export const getPageBySlug = (type: SeoPageType, slug: string): SeoPage | undefined =>
  SEO_PAGES.find((page) => page.type === type && page.slug === slug);

export const getPublishedPagesByType = (type: SeoPageType): SeoPage[] =>
  SEO_PAGES.filter((page) => page.type === type && page.status === 'published').map(toPublicPage);

export const getRelatedPages = (page: SeoPage, limit = 3): SeoPage[] => {
  if (page.relatedSlugs?.length) {
    return page.relatedSlugs
      .map((relatedSlug) => SEO_PAGES.find((entry) => entry.slug === relatedSlug && entry.status === 'published'))
      .filter((entry): entry is SeoPage => Boolean(entry))
      .slice(0, limit)
      .map(toPublicPage);
  }

  return SEO_PAGES.filter(
    (entry) =>
      entry.type === page.type &&
      entry.status === 'published' &&
      entry.slug !== page.slug &&
      (entry.funnelSide === page.funnelSide || entry.funnelSide === 'both' || page.funnelSide === 'both'),
  )
    .slice(0, limit)
    .map(toPublicPage);
};

export const estimateReadTimeMinutes = (body: string): number => {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

export const STATIC_SITE_PATHS = [
  '/',
  '/clipping-jobs',
  ...(IS_PRO_OPEN ? ['/pro'] : []),
  '/tools',
  '/tools/clipping-earnings-calculator',
  '/tools/clipping-campaign-cost-calculator',
  '/blog/clipping-best-practices',
  '/faq',
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
  '/compare',
  '/glossary',
  '/guides',
  '/hire',
  '/alternatives',
];
