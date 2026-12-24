/**
 * Lists the pages whose outside facts (platform features, competitor prices, policies) are due for a check.
 * Read-only: record a finished check with `--record`, which only writes scripts/facts/fact-checks.json.
 *
 * Usage:
 *   npm run seo:facts                       # everything missing or older than the limit, oldest first
 *   npm run seo:facts -- --next 8           # the 8 oldest checks, due or not (the weekly routine's batch)
 *   npm run seo:facts -- --record guide/tiktok-clipping --how "Opened the TikTok app and help pages" \
 *     --source <url> [--source <url>] [--recheck 2027-02-01]
 *   --recheck is for a change with a known date: the check stops counting on that day.
 */

import fs from 'fs';

import { loadPageBody } from '../src/content/seo/loadPage';
import { SEO_PAGES } from '../src/content/seo/registry';
import { ageInDays, FACT_FILE, isStale, needsFactCheck, outsideMentions, readFacts } from './lib/facts';

const valuesOf = (args: string[], flag: string) => args.filter((_, index) => args[index - 1] === flag);

const record = (args: string[]) => {
  const facts = readFacts();
  const [page] = valuesOf(args, '--record');
  const [how] = valuesOf(args, '--how');
  const sources = valuesOf(args, '--source');
  const [recheckBy] = valuesOf(args, '--recheck');
  if (!SEO_PAGES.some((entry) => `${entry.type}/${entry.slug}` === page)) throw new Error(`No page "${page}"`);
  if (!how || !sources.length) {
    throw new Error('Say how you checked (--how "...") and give at least one --source <url>.');
  }
  const checkedAt = new Date().toISOString().slice(0, 10);
  facts.pages[page] = { checkedAt, how, sources, ...(recheckBy && { recheckBy }) };
  facts.pages = Object.fromEntries(Object.entries(facts.pages).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(FACT_FILE, `${JSON.stringify(facts, null, 2)}\n`);
  console.log(`Recorded ${page}, checked today.`);
};

const list = (args: string[]) => {
  const facts = readFacts();
  const next = Number(valuesOf(args, '--next')[0] ?? 0);
  const rows = SEO_PAGES.filter((page) => page.status === 'published')
    .map((page) => ({ key: `${page.type}/${page.slug}`, type: page.type, body: loadPageBody(page.type, page.slug) ?? '' }))
    .filter(({ type, body }) => needsFactCheck(type, body))
    .map(({ key, body }) => {
      const check = facts.pages[key];
      return { key, mentions: outsideMentions(body), check, age: check ? ageInDays(check.checkedAt) : Infinity };
    })
    // Oldest first; on a tie, the page that says the most about outside products.
    .sort((a, b) => (a.age === b.age ? b.mentions - a.mentions : b.age - a.age));
  const due = next ? rows.slice(0, next) : rows.filter(({ check }) => !check || isStale(check, facts.maxAgeDays));

  console.log(`${rows.length} pages describe outside products. Limit: ${facts.maxAgeDays} days.`);
  due.forEach(({ key, check, age, mentions }) =>
    console.log(`  ${key}: ${check ? `checked ${check.checkedAt}, ${age} days ago${check.recheckBy ? `, recheck by ${check.recheckBy}` : ''}` : 'NEVER CHECKED'} (${mentions} mentions)`));
  if (!due.length) console.log('  Nothing is due.');
};

try {
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  if (args.includes('--record')) record(args);
  else list(args);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
