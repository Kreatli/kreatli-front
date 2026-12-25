/**
 * Moves the year in page headlines on: "Clipper Pay Rates in 2026" becomes "... in 2027". Run it once each January,
 * after rechecking the prices and rates on the pages it lists, because the new year tells readers they are current.
 *
 * Usage:
 *   npm run seo:year                    # list what would change, from last year to this year
 *   npm run seo:year -- --write         # change it, and set updatedAt on the pages that changed
 *   npm run seo:year -- --to 2027 ...   # another year, to test ahead of time
 */

import fs from 'fs';
import path from 'path';

import { SEO_PAGES } from '../src/content/seo/registry';
import { rollBody, rollHeadline, rollRegistry } from './lib/year';

const ROOT = process.cwd();
const REGISTRY = path.join(ROOT, 'src/content/seo/registry.ts');
// Outside the registry, only the lines that show a year to visitors.
const OTHER_FILES = ['src/components/layout/Footer/Footer.tsx', 'src/pages/clipping-jobs.tsx'];

const changedLines = (before: string, after: string) => {
  const old = before.split('\n');
  return after.split('\n').filter((line, index) => line !== old[index]);
};

const setUpdatedAt = (source: string, slug: string, date: string) => {
  const start = source.indexOf(`slug: '${slug}'`);
  const end = source.indexOf('\n  },', start);
  const entry = source.slice(start, end);
  const next = /updatedAt: '[^']*'/.test(entry)
    ? entry.replace(/updatedAt: '[^']*'/, `updatedAt: '${date}'`)
    : entry.replace(/(\n\s*)(publishedAt: '[^']*',)/, `$1$2$1updatedAt: '${date}',`);
  return source.slice(0, start) + next + source.slice(end);
};

const run = () => {
  const args = process.argv.slice(2);
  const to = args.includes('--to') ? Number(args[args.indexOf('--to') + 1]) : new Date().getFullYear();
  if (!Number.isInteger(to)) throw new Error('--to needs a year, for example --to 2027');
  const from = to - 1;
  const edits = new Map<string, string>();
  let registry = fs.readFileSync(REGISTRY, 'utf8');
  const pages: string[] = [];

  SEO_PAGES.forEach((page) => {
    const file = path.join(ROOT, 'src/content/seo/bodies', page.type, `${page.slug}.md`);
    if (!fs.existsSync(file)) return;
    const body = fs.readFileSync(file, 'utf8');
    const next = rollBody(body, from, to);
    if (next !== body) edits.set(file, next);
    const questions = page.targets?.questions.map(({ label }) => label) ?? [];
    const headlines = [page.title, page.seoTitle ?? '', page.metaDescription, ...questions];
    if (next === body && headlines.every((text) => rollHeadline(text, from, to) === text)) return;
    pages.push(`${page.type}/${page.slug}`);
    registry = setUpdatedAt(registry, page.slug, new Date().toISOString().slice(0, 10));
  });
  if (pages.length) edits.set(REGISTRY, rollRegistry(registry, from, to));

  OTHER_FILES.forEach((name) => {
    const file = path.join(ROOT, name);
    const source = fs.readFileSync(file, 'utf8');
    const next = rollHeadline(source, from, to);
    if (next !== source) edits.set(file, next);
  });

  edits.forEach((next, file) => {
    console.log(path.relative(ROOT, file));
    changedLines(fs.readFileSync(file, 'utf8'), next)
      .filter((line) => !line.includes('updatedAt'))
      .forEach((line) => console.log(`  ${line.trim().slice(0, 170)}`));
    if (args.includes('--write')) fs.writeFileSync(file, next);
  });
  console.log(`\n${pages.length} pages, ${from} to ${to}${args.includes('--write') ? ', saved' : ' (nothing saved)'}:`);
  console.log(pages.join(' '));
};

try {
  run();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
