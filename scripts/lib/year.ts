/**
 * The year in headlines ("Clipper Pay Rates in 2026"). It has to change every January, but dates that record when
 * something was checked or happened ("as of December 2026", "launched in October 2025") must never change.
 *
 * So only headline text is touched: registry titles, meta descriptions and question labels, and in the markdown the
 * headings and the opening answer. `seo:year` rewrites them and `seo:qa` fails an edited page that still has an old one.
 */

const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December';
// A year that belongs to a date: "December 2026", "December 24, 2026", "as of 2026", "late 2026", "mid-2026".
const DATED = `(?<!(?:${MONTHS}) (?:\\d{1,2}, )?)(?<!\\bas of )(?<!\\b(?:early|mid|late)[ -])`;

const headlineYear = (year: number | string) => new RegExp(`${DATED}\\b${year}\\b(?!-\\d)`, 'gi');

export const rollHeadline = (text: string, from: number, to: number) => text.replace(headlineYear(from), String(to));

/** Rolls the headings and the opening answer of a markdown body. In the opening answer only "in 2026" counts. */
export const rollBody = (markdown: string, from: number, to: number) => {
  const firstSection = markdown.search(/^## /m);
  const opening = firstSection === -1 ? markdown.length : firstSection;
  const inYear = new RegExp(`\\bin ${from}\\b(?!-\\d)`, 'g');
  let position = 0;
  return markdown
    .split('\n')
    .map((line) => {
      const inOpening = position < opening;
      position += line.length + 1;
      if (/^#{1,3}\s/.test(line)) return rollHeadline(line, from, to);
      return inOpening ? line.replace(inYear, `in ${to}`) : line;
    })
    .join('\n');
};

/** Rolls the headline fields of registry.ts source. Notes, dates and everything else stay as they are. */
export const rollRegistry = (source: string, from: number, to: number) =>
  source.replace(
    /^(\s*(?:title|seoTitle|metaDescription):\s*|.*\blabel: )('(?:[^'\\]|\\.)*')/gm,
    (_, field: string, value: string) => `${field}${rollHeadline(value, from, to)}`,
  );

/** The past year a headline still shows, if any. */
export const oldHeadlineYear = (headlines: string[], markdown: string, thisYear = new Date().getFullYear()) =>
  [thisYear - 1, thisYear - 2].find(
    (year) =>
      headlines.some((text) => rollHeadline(text, year, thisYear) !== text) ||
      rollBody(markdown, year, thisYear) !== markdown,
  );
