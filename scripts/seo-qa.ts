/**
 * Content QA gate for SEO pages. A page must pass (no FAIL results) before its registry status is set
 * to 'published'. Checks what a script can check; the seo-qa skill covers the judgement calls
 * (claims, tone, usefulness).
 *
 * Usage:
 *   npm run seo:qa -- what-is-a-clipper          # one page (any status)
 *   npm run seo:qa -- glossary/what-is-a-clipper # when a slug exists in two sections
 *   npm run seo:qa -- --all                      # every published page, summary only
 *   npm run seo:qa -- what-is-a-clipper --json   # machine-readable output
 *   npm run seo:qa -- what-is-a-clipper --base https://marketplace.kreatli.com   # check another server
 *   npm run seo:qa -- /clipping-jobs             # an app page with targets (on-page check only)
 *
 * Pages with `targets` also get the on-page SEO check (SEO-39) on the rendered page, from a local production build
 * by default (`npm run build && npm run start`, http://localhost:3000). A must-fix finding that isn't in
 * scripts/onpage/onpage-baseline.json is a FAIL, a known one is a WARN. If the page can't be fetched, that's a FAIL:
 * the gate never passes without checking the rendered page. Drafts render only once published, so re-run then.
 *
 * Exits with code 1 when any checked page has a FAIL.
 */

import fs from 'fs';
import path from 'path';

import { getPageTitle } from '../src/constants/brand';
import { APP_PAGE_TARGETS } from '../src/content/seo/appPages';
import { extractFaqs, loadPageBody } from '../src/content/seo/loadPage';
import { getPageUrl, SEO_SECTION_PATHS } from '../src/content/seo/paths';
import { SEO_PAGES } from '../src/content/seo/registry';
import { SeoPage, SeoPageType } from '../src/content/seo/types';
import { ageInDays, isStale, needsFactCheck, notPublishedClaims, outsideMentions, readFacts, retiredClaimsIn } from './lib/facts';
import { keywordCoverage } from './lib/keywords';
import { loadRedirects } from './lib/redirects';
import { oldHeadlineYear } from './lib/year';

type Level = 'pass' | 'warn' | 'fail';

interface CheckResult {
  name: string;
  level: Level;
  detail: string;
}

const MIN_WORDS: Record<SeoPageType, number> = {
  glossary: 400,
  guide: 900,
  hire: 700,
  compare: 800,
  alternatives: 800,
};

// Roughly a 7th-grade reading level; the syllable count is a heuristic, so allow some slack before failing.
const MAX_GRADE_WARN = 7;
const MAX_GRADE_FAIL = 9;

const MAX_TITLE_LENGTH = 60;
const META_LENGTH = { min: 110, max: 160 };

// Phrases that read as AI filler. Keep this list short and specific; the skill handles style beyond it.
const BANNED_PHRASES = [
  'delve',
  'leverage',
  'unlock',
  'game-changer',
  'game changer',
  'seamless',
  "in today's",
  'navigate the',
  'ever-evolving',
  'elevate',
  'robust',
  'look no further',
  'whether you\'re a',
  'it\'s worth noting',
  'in conclusion',
];

const SITE_ROOT = process.cwd();

// Old URLs that now 301 to a new slug. Linking to them still works but wastes a hop.
let redirectSources = new Set<string>();

/** Picks the result level for a value where higher is worse. */
const levelFor = (value: number, warnAbove: number, failAbove: number): Level => {
  if (value > failAbove) return 'fail';
  if (value > warnAbove) return 'warn';
  return 'pass';
};

const toPlainText = (markdown: string) =>
  markdown
    .replace(/^\|.*\|$/gm, ' ')
    .replace(/^#+\s.*$/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`>]/g, '');

const countSyllables = (word: string) => {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  return Math.max(1, (trimmed.match(/[aeiouy]{1,2}/g) || []).length);
};

// Flesch-Kincaid grade level. List items and paragraphs count as sentence breaks.
const readingGrade = (plain: string) => {
  const words = plain.match(/[A-Za-z0-9$][A-Za-z0-9$'.,%+-]*/g) ?? [];
  const sentences = plain
    .split(/[.!?]+\s|\n\s*\n|\n\s*[-+]\s|\n\s*\d+\.\s/)
    .filter((s) => s.trim().split(/\s+/).length > 2);
  const syllables = words.reduce((total, word) => total + countSyllables(word), 0);
  const avgSentence = words.length / Math.max(sentences.length, 1);
  const avgSyllables = syllables / Math.max(words.length, 1);

  return {
    words: words.length,
    grade: 0.39 * avgSentence + 11.8 * avgSyllables - 15.59,
    avgSentence,
  };
};

const sectionToType = Object.fromEntries(
  Object.entries(SEO_SECTION_PATHS).map(([type, sectionPath]) => [sectionPath.slice(1), type as SeoPageType]),
) as Record<string, SeoPageType>;

const pageRouteExists = (route: string) => {
  const base = path.join(SITE_ROOT, 'src/pages', route);
  return fs.existsSync(`${base}.tsx`) || fs.existsSync(path.join(base, 'index.tsx'));
};

const findBrokenLinks = (markdown: string) => {
  const links = Array.from(markdown.matchAll(/\]\((\/[^)\s#?]*)[^)]*\)/g)).map((match) => match[1].replace(/\/$/, ''));
  const redirected = links.filter((link) => redirectSources.has(link));
  const broken = links.filter((link) => {
    if (redirectSources.has(link)) return false;
    if (fs.existsSync(path.join(SITE_ROOT, 'public', link))) return false;

    const [, section, slug] = link.split('/');
    const type = sectionToType[section];

    if (type && slug) {
      return !SEO_PAGES.some((page) => page.type === type && page.slug === slug && page.status === 'published');
    }

    return !pageRouteExists(link);
  });

  return { links, broken, redirected };
};

/**
 * Facts about other companies' products: no retired claims, and a dated check for every page that explains them.
 * `editing` is true for a page named on the command line: publishing it again needs a check inside the age limit.
 */
const checkFacts = (page: SeoPage, raw: string, editing: boolean): CheckResult[] => {
  const facts = readFacts();
  const key = `${page.type}/${page.slug}`;
  const text = [page.title, page.seoTitle ?? '', page.metaDescription, raw].join('\n');
  const results = retiredClaimsIn(key, text, facts.retired).map(
    (claim): CheckResult => ({
      name: 'retired claim',
      level: 'fail',
      detail: `${claim.id}: ${claim.reason} (${claim.source})`,
    }),
  );
  const notPublished = notPublishedClaims(raw);
  if (editing && notPublished.length) {
    results.push({
      name: 'not published?',
      level: 'warn',
      detail: `"${notPublished[0].slice(0, 90)}". Check the pricing, help, terms, about and campaign pages first.`,
    });
  }
  if (!needsFactCheck(page.type, raw)) return results;
  const check = facts.pages[key];
  const howTo = 'Check the live product and dated sources, then npm run seo:facts -- --record';
  if (!check) {
    const detail = `never checked, but it names outside products ${outsideMentions(raw)} times. ${howTo}`;
    return [...results, { name: 'fact check', level: 'fail', detail }];
  }
  const age = ageInDays(check.checkedAt);
  const stale = isStale(check, facts.maxAgeDays);
  const staleLevel: Level = editing ? 'fail' : 'warn';
  return [
    ...results,
    {
      name: 'fact check',
      level: stale ? staleLevel : 'pass',
      detail: `checked ${check.checkedAt}, ${age} days ago (limit ${facts.maxAgeDays})${stale ? `. ${howTo}` : ''}`,
    },
  ];
};

export const checkPage = (page: SeoPage, editing = true): CheckResult[] => {
  const results: CheckResult[] = [];
  const add = (name: string, level: Level, detail: string) => results.push({ name, level, detail });
  const raw = loadPageBody(page.type, page.slug);

  if (!raw) {
    add('body', 'fail', `missing src/content/seo/bodies/${page.type}/${page.slug}.md`);
    return results;
  }

  const [firstLine, ...rest] = raw.split('\n');
  const bodyWithoutH1 = rest.join('\n');
  const plain = toPlainText(bodyWithoutH1);
  const { words, grade, avgSentence } = readingGrade(plain);
  const keyword = page.primaryKeyword.toLowerCase();
  const first100 = plain.split(/\s+/).filter(Boolean).slice(0, 100).join(' ')
    .toLowerCase();

  // Structure
  const hasH1 = firstLine.startsWith('# ');
  add('h1', hasH1 ? 'pass' : 'fail', hasH1 ? 'body starts with "# Title"' : 'body must start with a "# Title" line');
  const minWords = MIN_WORDS[page.type];
  add('word count', words >= minWords ? 'pass' : 'warn', `${words} words (min ${minWords} for ${page.type})`);

  // Readability
  add(
    'reading level',
    levelFor(grade, MAX_GRADE_WARN, MAX_GRADE_FAIL),
    `grade ${grade.toFixed(1)}, ${avgSentence.toFixed(1)} words per sentence (target <= ${MAX_GRADE_WARN})`,
  );

  // AI tells
  const emDashes = (raw.match(/—/g) || []).length;
  add(
    'em dashes',
    emDashes === 0 ? 'pass' : 'fail',
    emDashes === 0 ? 'none' : `${emDashes} found; rewrite with commas, colons or full stops`,
  );
  const dashRanges = raw.match(/\$?\d[\d,.]*[%+]?\u2013\$?\d|\$\d[\d,.]*-\$\d/g) || [];
  add(
    'number ranges',
    dashRanges.length === 0 ? 'pass' : 'fail',
    dashRanges.length === 0 ? 'written with "to"' : `write "$15 to $35", not ${dashRanges.slice(0, 3).join(', ')}`,
  );
  const lower = raw.toLowerCase();
  const banned = BANNED_PHRASES.filter((phrase) => lower.includes(phrase));
  add('filler phrases', banned.length === 0 ? 'pass' : 'fail', banned.length === 0 ? 'none' : banned.join(', '));

  // Keyword placement
  const inTitle = keywordCoverage(page.primaryKeyword, `${page.title} ${page.seoTitle ?? ''}`);
  const missingInTitle = inTitle.missing.length ? `, missing: ${inTitle.missing.join(', ')}` : '';
  add('keyword in title', levelFor(1 - inTitle.coverage, 0, 0.5), `"${page.primaryKeyword}"${missingInTitle}`);
  const inH1 = keywordCoverage(page.primaryKeyword, firstLine);
  add('keyword in H1', inH1.coverage === 1 ? 'pass' : 'warn', firstLine.replace(/^#\s*/, ''));
  const early = first100.includes(keyword) || keywordCoverage(page.primaryKeyword, first100).coverage === 1;
  add('keyword early', early ? 'pass' : 'warn', early ? 'topic words in first 100 words' : 'not in first 100 words');

  // Metadata
  const renderedTitle = getPageTitle(page.seoTitle ?? page.title);
  const titleHint = page.seoTitle ? '' : ' (add seoTitle if too long)';
  add(
    'title length',
    renderedTitle.length <= MAX_TITLE_LENGTH ? 'pass' : 'warn',
    `${renderedTitle.length} chars: "${renderedTitle}"${titleHint}`,
  );
  const metaLength = page.metaDescription.length;
  const metaOk = metaLength >= META_LENGTH.min && metaLength <= META_LENGTH.max;
  add('meta description', metaOk ? 'pass' : 'warn', `${metaLength} chars (target ${META_LENGTH.min}-${META_LENGTH.max})`);
  const duplicateMeta = SEO_PAGES.find((other) => other !== page && other.metaDescription === page.metaDescription);
  if (duplicateMeta) add('unique meta', 'fail', `same meta description as ${duplicateMeta.type}/${duplicateMeta.slug}`);

  // Cannibalisation
  const sameKeyword = SEO_PAGES.filter(
    (other) => other !== page && other.status === 'published' && other.primaryKeyword.toLowerCase() === keyword,
  );
  if (sameKeyword.length) {
    const others = sameKeyword.map((other) => `${other.type}/${other.slug}`).join(', ');
    add('unique keyword', 'fail', `also targeted by ${others}`);
  }

  // Links
  const { links, broken, redirected } = findBrokenLinks(bodyWithoutH1);
  add('internal links', links.length >= 3 ? 'pass' : 'warn', `${links.length} internal links (aim for 3+)`);
  add('broken links', broken.length === 0 ? 'pass' : 'fail', broken.length === 0 ? 'none' : broken.join(', '));
  if (redirected.length) add('redirected links', 'warn', `link to the new URL instead: ${redirected.join(', ')}`);
  const relatedMissing = (page.relatedSlugs ?? []).filter(
    (slug) => !SEO_PAGES.some((other) => other.slug === slug && other.status === 'published'),
  );
  if (relatedMissing.length) add('related pages', 'fail', `not published: ${relatedMissing.join(', ')}`);

  // FAQ (published as FAQPage structured data)
  const faqs = extractFaqs(bodyWithoutH1);
  add('faq', faqs.length >= 3 ? 'pass' : 'warn', `${faqs.length} questions parsed from "## FAQ"`);

  // Facts
  results.push(...checkFacts(page, raw, editing));

  // "Best Clipping Platforms in 2026" looks out of date from January
  const questions = page.targets?.questions.map(({ label }) => label) ?? [];
  const oldYear = oldHeadlineYear([page.title, page.seoTitle ?? '', page.metaDescription, ...questions], raw);
  const oldYearLevel: Level = editing ? 'fail' : 'warn';
  add(
    'headline year',
    oldYear ? oldYearLevel : 'pass',
    oldYear ? `still says ${oldYear}. Recheck the figures, then npm run seo:year -- --write` : 'no past year',
  );

  // Freshness
  if (!page.updatedAt && !page.publishedAt) add('dates', 'warn', 'no publishedAt or updatedAt');

  return results;
};

const resolvePage = (arg: string) => {
  const [maybeType, maybeSlug] = arg.includes('/') ? arg.split('/') : [undefined, arg];
  const type = maybeType ? (sectionToType[maybeType] ?? (maybeType as SeoPageType)) : undefined;
  const matches = SEO_PAGES.filter((page) => page.slug === maybeSlug && (!type || page.type === type));

  if (matches.length === 0) throw new Error(`No registry page with slug "${arg}"`);
  if (matches.length > 1) {
    throw new Error(`"${arg}" is ambiguous; use type/slug (${matches.map((p) => p.type).join(', ')})`);
  }

  return matches[0];
};

const ICON: Record<Level, string> = { pass: 'PASS', warn: 'WARN', fail: 'FAIL' };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type OnpageModule = any;

/** On-page findings on the rendered page, as QA results. Info-level advice is left to `npm run seo:onpage`. */
const checkOnpage = async (
  pagePath: string,
  published: boolean,
  base: string,
  onpage: OnpageModule,
  allTargets: Map<string, unknown>,
) => {
  const targets = allTargets.get(pagePath);
  if (!targets) {
    return [
      {
        name: 'on-page targets',
        level: 'warn' as Level,
        detail: 'No targets. Add them to the registry entry (see the seo-writer skill) and run npm run seo:test.',
      },
    ];
  }
  if (!published) {
    return [
      {
        name: 'on-page check',
        level: 'warn' as Level,
        detail: "Drafts don't render. Set status 'published', rebuild, and run seo:qa again before committing.",
      },
    ];
  }
  let fetched;
  try {
    fetched = await onpage.fetchPage(base, pagePath);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return [
      {
        name: 'on-page check',
        level: 'fail' as Level,
        detail: `Couldn't fetch ${base}${pagePath} (${detail}). Start it: npm run build && npm run start.`,
      },
    ];
  }
  const baseline = onpage.readBaseline();
  const { findings } = onpage.checkFetched(targets, fetched, base);
  const results: CheckResult[] = findings
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .filter((f: any) => f.severity !== 'info' && !f.excepted)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((f: any) => {
      const isNew = onpage.classify(f, baseline) === 'new';
      const failing = f.severity === 'must' && isNew;
      let tag = 'warning';
      if (f.severity === 'must') tag = isNew ? 'must-fix, NEW' : 'must-fix, known';
      return { name: `on-page ${f.rule}`, level: failing ? 'fail' : 'warn', detail: `${f.message} (${tag}) -> ${f.fix}` };
    });
  return results.length ? results : [{ name: 'on-page check', level: 'pass' as Level, detail: 'targets in place' }];
};

const run = async () => {
  redirectSources = new Set((await loadRedirects()).keys());

  const args = process.argv.slice(2).filter((arg) => !arg.endsWith('.ts') && arg !== '--');
  const asJson = args.includes('--json');
  const checkAll = args.includes('--all');
  const baseIndex = args.indexOf('--base');
  const base = (baseIndex >= 0 ? args[baseIndex + 1] : 'http://localhost:3000').replace(/\/$/, '');
  const targets = args.filter((arg, index) => !arg.startsWith('--') && (baseIndex < 0 || index !== baseIndex + 1));
  // App pages (built in src/pages, targets in src/content/seo/appPages.ts) are given as paths: /clipping-jobs.
  const appPaths = checkAll ? Object.keys(APP_PAGE_TARGETS) : targets.filter((arg) => arg.startsWith('/'));
  const unknownApp = appPaths.filter((pagePath) => !APP_PAGE_TARGETS[pagePath]);
  if (unknownApp.length) throw new Error(`No app page targets for ${unknownApp.join(', ')} (src/content/seo/appPages.ts)`);

  if (!checkAll && targets.length === 0) {
    console.error('Usage: npm run seo:qa -- <slug | type/slug | /app-page> [--json]   or   npm run seo:qa -- --all');
    process.exit(1);
  }

  const pages = checkAll
    ? SEO_PAGES.filter((page) => page.status === 'published')
    : targets.filter((arg) => !arg.startsWith('/')).map(resolvePage);
  // The on-page check is plain .mjs, ported as is from kreatli.com; tsx loads it.
  // eslint-disable-next-line import/extensions
  const onpage: OnpageModule = await import('./onpage/run.mjs');
  const allTargets: Map<string, unknown> = await onpage.loadTargets();
  const report = [];
  // One page at a time, so the local server isn't flooded.
  // eslint-disable-next-line no-restricted-syntax
  for (const page of pages) {
    // eslint-disable-next-line no-await-in-loop
    const onpageResults = await checkOnpage(
      getPageUrl(page.type, page.slug),
      page.status === 'published',
      base,
      onpage,
      allTargets,
    );
    report.push({ page: `${page.type}/${page.slug}`, results: [...checkPage(page, !checkAll), ...onpageResults] });
  }
  // App pages have no markdown, so only the on-page check applies.
  // eslint-disable-next-line no-restricted-syntax
  for (const pagePath of appPaths) {
    // eslint-disable-next-line no-await-in-loop
    report.push({ page: pagePath, results: await checkOnpage(pagePath, true, base, onpage, allTargets) });
  }
  const failed = report.filter(({ results }) => results.some((r) => r.level === 'fail'));

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else if (checkAll) {
    report.forEach(({ page, results }) => {
      const fails = results.filter((r) => r.level === 'fail');
      const warns = results.filter((r) => r.level === 'warn');
      if (!fails.length && !warns.length) return;
      console.log(`${fails.length ? 'FAIL' : 'WARN'}  ${page}`);
      [...fails, ...warns].forEach((r) => console.log(`        ${ICON[r.level]} ${r.name}: ${r.detail}`));
    });
    console.log(`\n${pages.length} pages checked: ${pages.length - failed.length} pass, ${failed.length} fail`);
  } else {
    report.forEach(({ page, results }) => {
      console.log(`\n${page}`);
      results.forEach((r) => console.log(`  ${ICON[r.level]}  ${r.name}: ${r.detail}`));
      const verdict = results.some((r) => r.level === 'fail') ? 'FAIL' : 'PASS';
      console.log(`\n  Result: ${verdict}`);
    });
  }

  process.exit(failed.length ? 1 : 0);
};

if (require.main === module) {
  run().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
