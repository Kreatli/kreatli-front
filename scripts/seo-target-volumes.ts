/**
 * Compares the search volumes saved in the page targets with Keyword Planner (exact, worldwide). Volumes drift: on
 * 24 Dec 2026, 83 saved numbers were out of date and "clipping campaigns" had gone from 3,600 to 8,100 a month.
 *
 * Usage:
 *   npm run seo:targets              # report only
 *   npm run seo:targets -- --write   # also save the new volumes in registry.ts and appPages.ts
 *
 * It also lists pages whose main search has little demand while one of their other searches has a lot. Those need a
 * look at the Google results, then a rewrite ticket or a new main search.
 */

import fs from 'fs';
import path from 'path';

import { APP_PAGE_TARGETS } from '../src/content/seo/appPages';
import { getPageUrl } from '../src/content/seo/paths';
import { SEO_PAGES } from '../src/content/seo/registry';
import { SeoPageTargets } from '../src/content/seo/types';
import { keywordVolumes } from './lib/keywords';

const REGISTRY = path.join(process.cwd(), 'src/content/seo/registry.ts');
const APP_PAGES = path.join(process.cwd(), 'src/content/seo/appPages.ts');

const BATCH = 100;
const MIN_DRIFT = 0.25;

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Rewrites one search's volume in the source. Every search belongs to one page, so its query is unique as a target. */
export const replaceVolume = (source: string, query: string, volume: number | null) => {
  const quoted = escape(query.replace(/'/g, "\\'"));
  const pattern = new RegExp(`(query: '${quoted}',(?:(?!query:|volume:|owner:)[\\s\\S])*?volume: )(\\d+|null)`);
  return pattern.test(source) ? source.replace(pattern, `$1${volume ?? 'null'}`) : null;
};

const run = () => {
  const write = process.argv.includes('--write');
  const pages: [string, SeoPageTargets, string][] = [
    ...SEO_PAGES.flatMap((page): [string, SeoPageTargets, string][] =>
      (page.targets ? [[getPageUrl(page.type, page.slug), page.targets, REGISTRY]] : [])),
    ...Object.entries(APP_PAGE_TARGETS).map(
      ([url, targets]): [string, SeoPageTargets, string] => [url, targets, APP_PAGES],
    ),
  ];
  const queries = pages.flatMap(([, targets]) => [targets.primary, ...targets.secondary].map((group) => group.query));

  const current = new Map<string, number | null>();
  const skipped = new Set<string>();
  for (let i = 0; i < queries.length; i += BATCH) {
    keywordVolumes(queries.slice(i, i + BATCH), {
      onSkip: (keyword) => skipped.add(keyword),
    }).forEach((group, keyword) => current.set(keyword, group?.avgMonthlySearches ?? null));
  }
  if (!Array.from(current.values()).some((volume) => volume !== null)) throw new Error('Keyword Planner returned no volumes at all.');

  const sources = new Map([REGISTRY, APP_PAGES].map((file) => [file, fs.readFileSync(file, 'utf8')]));
  let changed = 0;
  const drift: string[] = [];
  const weak: string[] = [];
  pages.forEach(([url, targets, file]) => {
    [targets.primary, ...targets.secondary].forEach((group, index) => {
      if (skipped.has(group.query)) return;
      const now = current.get(group.query) ?? null;
      const saved = group.volume ?? 0;
      if ((now ?? 0) === saved) return;
      changed += 1;
      if (Math.abs((now ?? 0) - saved) > MIN_DRIFT * Math.max(now ?? 0, saved)) {
        drift.push(`  ${url} ${index === 0 ? 'MAIN ' : ''}"${group.query}": ${group.volume ?? 'no data'} -> ${now ?? 'no data'}`);
      }
      if (!write) return;
      const next = replaceVolume(sources.get(file) ?? '', group.query, now);
      if (next === null) throw new Error(`Couldn't find "${group.query}" in ${file}`);
      sources.set(file, next);
    });
    const main = current.get(targets.primary.query) ?? 0;
    const best = targets.secondary
      .map((group) => ({ query: group.query, volume: current.get(group.query) ?? 0 }))
      .sort((a, b) => b.volume - a.volume)[0];
    if (best && best.volume >= 100 && main < 50) {
      weak.push(`  ${url}: "${targets.primary.query}" ${main || 'no data'}, but "${best.query}" ${best.volume}`);
    }
  });

  console.log(`${queries.length} searches checked, ${changed} volumes changed, ${skipped.size} skipped.`);
  console.log(`\nChanged by more than ${MIN_DRIFT * 100}%:\n${drift.join('\n') || '  none'}`);
  console.log(`\nMain search with little demand, another search with 100+:\n${weak.join('\n') || '  none'}`);
  if (write) {
    sources.forEach((source, file) => fs.writeFileSync(file, source));
    console.log(`\nSaved ${changed} volumes. Run npm run seo:test.`);
  }
};

if (require.main === module) {
  try {
    run();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
