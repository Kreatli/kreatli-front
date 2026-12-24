import { SeoPageTargets } from './types';

/*
 * Search targets for app pages: pages built in src/pages, not from the markdown registry (SEO-25, SEO-45). Same shape
 * as a registry entry's `targets`, so the on-page check, `seo:gate` and the weekly ranking check treat them alike.
 * `primary` is the page's main search. Questions are checked against the rendered page by the on-page check (the
 * markdown heading test in seo:test can't see TSX headings). Read by SEO scripts only; never imported by a page.
 */
export const APP_PAGE_TARGETS: Record<string, SeoPageTargets> = {
  '/clipping-jobs': {
    primary: { query: 'clipping jobs', variants: ['clipping job'], volume: 590 },
    secondary: [
      { query: 'clipper jobs', variants: ['clipper job'], volume: 2400 },
      { query: 'get paid for clipping', volume: 390 },
      { query: 'get paid to clip', volume: 390 },
      { query: 'get paid to clip streamers', volume: 260 },
      { query: 'clipping jobs online', volume: 140 },
      { query: 'short form video editing jobs', volume: 110 },
      { query: 'clipper jobs for streamers', volume: 40 },
    ],
    questions: [
      { id: 'what', label: 'What are clipping jobs?', headingPhrases: ['what are clipping jobs'] },
      { id: 'pay', label: 'How do clipping jobs pay?', headingPhrases: ['how do clipping jobs pay'] },
      { id: 'legit', label: 'Are clipping jobs legit?', headingPhrases: ['are clipping jobs legit'] },
      { id: 'remote', label: 'Are clipping jobs remote?', headingPhrases: ['are clipping jobs remote'] },
      {
        id: 'experience',
        label: 'Do I need experience to get clipping jobs?',
        headingPhrases: ['need experience to get clipping jobs'],
      },
    ],
    ownedElsewhere: [
      { query: 'clipping campaigns', owner: '/glossary/what-is-a-clipping-campaign' },
      { query: 'how to become a clipper', owner: '/guides/how-to-become-a-clipper' },
    ],
    exceptions: [],
  },
  // The homepage owns the hire searches (owner decision, SEO-45, 27 Nov 2026): its title and H1 are
  // "Hire Clippers ...", and Google already shows it for them. /hire is a hub for the platform pages, with no
  // targets of its own.
  '/': {
    primary: {
      query: 'hire clippers',
      variants: ['hire clipper', 'clippers for hire', 'clipper for hire'],
      volume: 170,
    },
    secondary: [{ query: 'hire a clipper', volume: 30 }],
    questions: [],
    ownedElsewhere: [
      { query: 'how to hire a clipper', owner: '/guides/how-to-hire-a-clipper' },
      { query: 'how much to pay clippers', owner: '/guides/how-much-to-pay-clippers' },
    ],
    exceptions: [],
  },
  '/tools/clipping-campaign-cost-calculator': {
    primary: { query: 'clipping campaign cost calculator', variants: ['clipping campaign calculator'], volume: null },
    secondary: [{ query: 'how much does a clipping campaign cost', volume: null }],
    questions: [],
    ownedElsewhere: [],
    exceptions: [],
  },
};

/** Every search an app page owns, so registry pages can point at it in `ownedElsewhere`. */
export const SEO_APP_PAGE_OWNERS: Record<string, string[]> = Object.fromEntries(
  Object.entries(APP_PAGE_TARGETS).map(([path, targets]) => [
    path,
    [targets.primary, ...targets.secondary].flatMap((group) => [group.query, ...(group.variants ?? [])]),
  ]),
);
