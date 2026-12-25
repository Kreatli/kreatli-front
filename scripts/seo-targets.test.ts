/**
 * Checks the search targets in src/content/seo/registry.ts (SEO-38). Run with `npm run seo:test`.
 * Ported from kreatli.com's targets.test.mjs, plus a check that every question matches a real heading on the page.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { APP_PAGE_TARGETS, SEO_APP_PAGE_OWNERS } from '../src/content/seo/appPages';
import { loadPublishedPage } from '../src/content/seo/loadPage';
import { getPageUrl } from '../src/content/seo/paths';
import { SEO_PAGES } from '../src/content/seo/registry';
import { SeoPage, SeoPageTargets, SeoSearchGroup } from '../src/content/seo/types';
import { ageInDays, needsFactCheck, outsideMentions, readFacts, retiredClaimsIn } from './lib/facts';
import { oldHeadlineYear, rollBody, rollHeadline, rollRegistry } from './lib/year';
import { replaceVolume } from './seo-target-volumes';

const norm = (text: string) =>
  text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const targeted = SEO_PAGES.filter((page): page is SeoPage & { targets: SeoPageTargets } => Boolean(page.targets));
const pathOf = (page: SeoPage) => getPageUrl(page.type, page.slug);
const published = SEO_PAGES.filter((page) => page.status === 'published');
const bodyOf = (page: SeoPage) =>
  fs.readFileSync(path.join('src/content/seo/bodies', page.type, `${page.slug}.md`), 'utf8');
const pageByPath = new Map(SEO_PAGES.map((page) => [pathOf(page), page]));
const groupsOf = (targets: SeoPageTargets) => [targets.primary, ...targets.secondary];
const searchesOfGroup = (group: SeoSearchGroup) => [group.query, ...(group.variants ?? [])].map(norm);
/** Every search a page owns: its target groups, or just its primary keyword when it has no targets yet. */
const searchesOf = (page: SeoPage) => {
  if (!page.targets) return [norm(page.primaryKeyword)];
  return groupsOf(page.targets).flatMap(searchesOfGroup);
};

test('every published page has targets', () => {
  const missing = published.filter((page) => !page.targets).map(pathOf);
  assert.deepEqual(missing, []);
});

test('primary is the registry primaryKeyword', () => {
  targeted.forEach((page) => assert.equal(page.targets.primary.query, norm(page.primaryKeyword), pathOf(page)));
});

test('no search is targeted by two pages, or twice on one page', () => {
  const owners = new Map<string, string>();
  SEO_PAGES.forEach((page) => {
    searchesOf(page).forEach((search) => {
      assert.ok(!owners.has(search), `"${search}" is targeted by ${owners.get(search)} and ${pathOf(page)}`);
      owners.set(search, pathOf(page));
    });
  });
  Object.entries(SEO_APP_PAGE_OWNERS).forEach(([owner, searches]) => {
    searches.map(norm).forEach((search) => {
      assert.ok(!owners.has(search), `"${search}" is owned by ${owner} and targeted by ${owners.get(search)}`);
    });
  });
});

test('searches owned elsewhere point at the page that targets them', () => {
  targeted.forEach((page) => {
    page.targets.ownedElsewhere.forEach(({ query, owner }) => {
      const label = `${pathOf(page)}: "${query}" -> ${owner}`;
      assert.notEqual(owner, pathOf(page), label);
      assert.ok(!searchesOf(page).includes(norm(query)), `${label} is also targeted here`);
      const ownerPage = pageByPath.get(owner);
      if (ownerPage) {
        assert.ok(searchesOf(ownerPage).includes(norm(query)), `${label}, but the owner doesn't target it`);
      } else {
        assert.ok((SEO_APP_PAGE_OWNERS[owner] ?? []).map(norm).includes(norm(query)), `${label}: unknown owner`);
      }
    });
  });
});

// Registry pages and app pages, as [path, targets].
const allTargets = (): [string, SeoPageTargets][] => [
  ...targeted.map((page): [string, SeoPageTargets] => [pathOf(page), page.targets]),
  ...Object.entries(APP_PAGE_TARGETS),
];

test('app pages own their searches and point at real owners', () => {
  Object.entries(APP_PAGE_TARGETS).forEach(([url, targets]) => {
    assert.ok(!pageByPath.has(url), `${url} is a registry page; put its targets in the registry instead`);
    targets.ownedElsewhere.forEach(({ query, owner }) => {
      const ownerPage = pageByPath.get(owner);
      const ownerSearches = ownerPage ? searchesOf(ownerPage) : (SEO_APP_PAGE_OWNERS[owner] ?? []).map(norm);
      assert.ok(ownerSearches.includes(norm(query)), `${url}: "${query}" -> ${owner}, but it doesn't target it`);
    });
  });
});

test('entries are well formed', () => {
  allTargets().forEach(([where, targets]) => {
    const page = { targets };
    groupsOf(page.targets).forEach((group) => {
      const validVolume = group.volume === null || (Number.isInteger(group.volume) && group.volume >= 0);
      assert.ok(validVolume, `${where}: ${group.query}`);
      [group.query, ...(group.variants ?? [])].forEach((text) => {
        assert.equal(text, norm(text), `${where}: write "${text}" in lower case`);
      });
    });
    const ids = page.targets.questions.map((question) => question.id);
    assert.equal(new Set(ids).size, ids.length, `${where}: duplicate question id`);
    page.targets.exceptions.forEach((exception) => {
      assert.ok(exception.rule && exception.reason && exception.ticket, `${where}: exception incomplete`);
    });
  });
});

test('every question matches a heading on the page', () => {
  targeted.forEach((page) => {
    const body = fs.readFileSync(path.join('src/content/seo/bodies', page.type, `${page.slug}.md`), 'utf8');
    const headings = body
      .split('\n')
      .filter((line) => /^#{1,3}\s/.test(line))
      .map((line) => norm(line.replace(/^#+\s*/, '')));
    page.targets.questions.forEach((question) => {
      assert.ok(question.headingPhrases.length, `${pathOf(page)}: ${question.id} has no heading phrases`);
      const inHeading = (phrase: string) => headings.some((heading) => heading.includes(norm(phrase)));
      const answered = question.headingPhrases.some(inHeading);
      assert.ok(answered, `${pathOf(page)}: no heading contains any of ${JSON.stringify(question.headingPhrases)}`);
    });
  });
});

test('every published page has exactly one opening answer, before the first section', () => {
  SEO_PAGES.filter((page) => page.status === 'published').forEach((page) => {
    const loaded = loadPublishedPage(page.type, page.slug);
    assert.ok(loaded, `${pathOf(page)}: couldn't load`);
    const html = loaded?.body ?? '';
    assert.equal(html.split('id="answer"').length - 1, 1, `${pathOf(page)}: needs exactly one id="answer"`);
    const answerAt = html.indexOf('id="answer"');
    const firstSection = html.search(/<h2[\s>]/);
    assert.ok(firstSection === -1 || answerAt < firstSection, `${pathOf(page)}: the answer comes after the first H2`);
    const answer = html.slice(answerAt).match(/^id="answer">([\s\S]*?)<\/p>/)?.[1] ?? '';
    const words = answer.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 8, `${pathOf(page)}: the opening answer is only ${words} words`);
  });
});

test('the markdown H1 is the registry title', () => {
  published.forEach((page) => {
    assert.equal(bodyOf(page).split('\n')[0], `# ${page.title}`, pathOf(page));
  });
});

test('every published page has body links from at least two other pages', () => {
  const bodies = published.map((page) => ({ from: pathOf(page), body: bodyOf(page) }));
  const weak = published
    .map(pathOf)
    .map((url) => ({
      url,
      sources: bodies.filter(({ from, body }) => from !== url && new RegExp(`\\]\\(${url}[)#?]`).test(body)).length,
    }))
    .filter(({ sources }) => sources < 2)
    .map(({ url, sources }) => `${url} (${sources})`);
  assert.deepEqual(weak, []);
});

test('fact checks are dated, sourced and about real pages', () => {
  const facts = readFacts();
  const keys = new Set(SEO_PAGES.map((page) => `${page.type}/${page.slug}`));
  Object.entries(facts.pages).forEach(([key, check]) => {
    assert.ok(keys.has(key), `${key}: no such page`);
    assert.match(check.checkedAt, /^\d{4}-\d{2}-\d{2}$/, key);
    assert.ok(ageInDays(check.checkedAt) >= 0, `${key}: checked in the future`);
    assert.ok(check.how.length >= 20, `${key}: say how it was checked`);
    assert.ok(check.sources.length && check.sources.every((url) => /^https?:\/\//.test(url)), `${key}: needs source URLs`);
  });
  facts.retired.forEach((claim) => {
    assert.ok(claim.id && claim.reason && claim.since && /^https?:\/\//.test(claim.source), `${claim.id}: incomplete`);
    claim.allow.forEach((key) => assert.ok(keys.has(key), `${claim.id}: no page ${key}`));
  });
});

test('retired claims are caught, except on pages allowed to explain them', () => {
  const claim = { id: 'x', pattern: 'press the old button', reason: 'gone', source: 'https://a.b', since: '2026-01-01', allow: ['guide/a'] };
  assert.equal(retiredClaimsIn('guide/b', 'Now Press the old button.', [claim]).length, 1);
  assert.equal(retiredClaimsIn('guide/a', 'Now press the old button.', [claim]).length, 0);
  assert.equal(outsideMentions('[YouTube](https://youtube.com) and TikTok'), 2);
  assert.equal(needsFactCheck('glossary', 'One TikTok mention'), false);
  assert.equal(needsFactCheck('compare', 'None'), true);
});

test('a saved volume is replaced for the page that targets the search only', () => {
  const source = "{ query: 'a b', owner: '/x' }, { query: 'a b', variants: ['a bs'], volume: 10 }, { query: 'c', volume: null }";
  assert.match(replaceVolume(source, 'a b', 20) ?? '', /variants: \['a bs'\], volume: 20/);
  assert.match(replaceVolume(source, 'c', 5) ?? '', /query: 'c', volume: 5/);
  assert.equal(replaceVolume(source, 'missing', 5), null);
});

test('tables scroll inside their own box, so pages never scroll sideways on a phone', () => {
  published.forEach((page) => {
    const html = loadPublishedPage(page.type, page.slug)?.body ?? '';
    const tables = html.match(/<table/g)?.length ?? 0;
    const wrapped = html.match(/<div class="[^"]*overflow-x-auto[^"]*"><table/g)?.length ?? 0;
    assert.equal(wrapped, tables, pathOf(page));
  });
});

test('the headline year moves on, and dates of checks and events stay', () => {
  assert.equal(rollHeadline('Clipper Pay Rates in 2026 (2026 Pay)', 2026, 2027), 'Clipper Pay Rates in 2027 (2027 Pay)');
  ['As of 2026', 'as of December 2026', 'On December 24, 2026', 'late 2026', 'mid-2026', '2026-12-24'].forEach((text) =>
    assert.equal(rollHeadline(text, 2026, 2027), text));
  const body = '# Rates in 2026\n\nRates in 2026 vary.\n\n## Is it worth it in 2026?\n\nIt launched in 2026.';
  assert.equal(
    rollBody(body, 2026, 2027),
    '# Rates in 2027\n\nRates in 2027 vary.\n\n## Is it worth it in 2027?\n\nIt launched in 2026.',
  );
  const entry = "    title: 'Rates in 2026',\n    updatedAt: '2026-12-24',\n    notes: 'checked in 2026',";
  assert.equal(rollRegistry(entry, 2026, 2027), entry.replace('Rates in 2026', 'Rates in 2027'));
  assert.equal(oldHeadlineYear(['Rates in 2026'], '', 2027), 2026);
  assert.equal(oldHeadlineYear(['Rates in 2027'], '', 2027), undefined);
});
