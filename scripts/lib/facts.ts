/**
 * Fact-check records for SEO pages. Pages that explain other companies' products go out of date when those products
 * change: the YouTube clip guide taught a button for two months that YouTube had already removed (SEO-34, 24 Dec 2026).
 *
 * `scripts/facts/fact-checks.json` holds two things:
 * - `pages`: when each page's outside facts were last checked, how, and against which sources.
 * - `retired`: features and claims that are no longer true, as patterns no page may use (outside `allow`).
 *
 * `seo:qa` enforces both, `seo:test` checks the file itself, and `seo:facts` lists what is due.
 */

import fs from 'fs';
import path from 'path';

export interface FactCheck {
  /** Day the page's outside facts were checked, YYYY-MM-DD. */
  checkedAt: string;
  /** What was looked at: the live product, the vendor's pricing page, a dated announcement. */
  how: string;
  /** Pages read during the check. */
  sources: string[];
  /** A known change date (YYYY-MM-DD), such as a new policy starting. From that day the check no longer counts. */
  recheckBy?: string;
}

export interface RetiredClaim {
  id: string;
  /** Case-insensitive regular expression, matched against the markdown body, title and meta description. */
  pattern: string;
  /** What is true now. */
  reason: string;
  source: string;
  since: string;
  /** Pages (type/slug) that explain the change and so may name it. */
  allow: string[];
}

interface FactFile {
  maxAgeDays: number;
  retired: RetiredClaim[];
  pages: Record<string, FactCheck>;
}

export const FACT_FILE = path.join(process.cwd(), 'scripts/facts/fact-checks.json');

export const readFacts = (): FactFile => JSON.parse(fs.readFileSync(FACT_FILE, 'utf8'));

// Outside products whose features, prices or rules our pages describe.
const OUTSIDE_PRODUCTS =
  /\b(youtube|tiktok|instagram|twitch|kick|facebook|discord|whop|content rewards|vyro|clipfarm|clipaffiliates|nexus clips|clipster|clipping\.(?:io|net)|opus ?clip|submagic|vizard|klap|capcut|adobe premiere|premiere pro|davinci resolve|final cut|descript|kling|seedance|higgsfield|runway|fiverr|upwork|epidemic sound|artlist|ziprecruiter|glassdoor)\b/gi;

/** Naming a platform in passing is fine; from this many mentions on, the page is explaining outside products. */
export const MIN_OUTSIDE_MENTIONS = 5;

export const outsideMentions = (markdown: string) =>
  (markdown.replace(/\]\([^)]*\)/g, ']').match(OUTSIDE_PRODUCTS) ?? []).length;

export const needsFactCheck = (type: string, markdown: string) =>
  type === 'alternatives' || type === 'compare' || outsideMentions(markdown) >= MIN_OUTSIDE_MENTIONS;

export const ageInDays = (date: string, today = new Date()) =>
  Math.floor((today.getTime() - new Date(`${date}T00:00:00Z`).getTime()) / 86_400_000);

/** Out of date by age, or because a change we knew about has now happened. */
export const isStale = (check: FactCheck, maxAgeDays: number, today = new Date()) =>
  ageInDays(check.checkedAt, today) > maxAgeDays ||
  (check.recheckBy !== undefined && today.toISOString().slice(0, 10) >= check.recheckBy);

/**
 * "X doesn't publish its prices" was wrong twice (Vyro, Nexus Clips): the writer had read one page of the site.
 * Returns the sentences that say so, for a second look.
 */
export const notPublishedClaims = (markdown: string) =>
  (markdown.replace(/\n/g, ' ').match(/[^.|]*\b(?:doesn't|does not|don't|do not) (?:publish|list|state|show|disclose)\b[^.|]*/gi) ?? [])
    .map((sentence) => sentence.trim())
    .filter((sentence) => /\b(price|prices|pricing|rate|rates|fee|fees|payout|terms|minimum)\b/i.test(sentence));

export const retiredClaimsIn = (page: string, text: string, retired: RetiredClaim[]) =>
  retired.filter((claim) => !claim.allow.includes(page) && new RegExp(claim.pattern, 'i').test(text));
