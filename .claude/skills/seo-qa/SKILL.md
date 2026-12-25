---
name: seo-qa
description: Quality gate for marketplace.kreatli.com SEO pages. Runs `npm run seo:qa` plus a manual review of claims, accuracy, usefulness and tone, and returns PASS or a list of fixes. Use before publishing any SEO page, when reviewing an SEO commit, or when asked to "QA" a page.
---

# SEO QA

A page ships only when **both** parts pass. If either fails, return the fixes to the writer (or make them),
then run both parts again.

## Part 1: automated checks

```bash
npm run seo:gate -- <type>/<slug> --all   # build, serve on :3100, run seo:qa on the rendered page, stop
npm run seo:qa -- <type>/<slug>           # against a server already running on :3000 (or --base <url>)
npm run seo:onpage -- <path>              # the on-page check alone, on production by default
```

For pages with `targets`, `seo:qa` also runs the **on-page SEO check** (`scripts/onpage/`, ported from kreatli.com)
on the rendered page: the primary search in the title, H1, opening answer (`id="answer"`) and meta description;
secondary searches and questions covered; searches owned by other pages kept out of the title and H1; heading
structure, repetition, structured data, and phone line counts. Since 24 Dec 2026 these are must-fix too: the main or a
secondary search missing from where it belongs, a question with no answer, a guide title under 30 characters, and a main
search nobody uses next to one people do. A must-fix that isn't in
`scripts/onpage/onpage-baseline.json` is a FAIL; a known one is a WARN. If the page can't be fetched, that's a FAIL.
Never add baseline keys to pass; exceptions need the owner's OK and a ticket (`targets.exceptions`).

| Check | FAIL when | WARN when |
|---|---|---|
| Reading level (Flesch-Kincaid) | grade > 9 | grade > 7 |
| Em dashes | any | |
| Filler phrases | any from the list in `scripts/seo-qa.ts` | |
| Number ranges | any "$15-$35" or "5–10" (write "to") | |
| Fact check (`scripts/facts/fact-checks.json`) | page names outside products and has no record; or the record is over 90 days old or past its recheck date, on a page you edited | the same, on a page you didn't edit |
| Retired claim | the page repeats something we know is out of date | |
| Headline year | a title, meta description, heading or opening answer still says a past year, on a page you edited | the same, on a page you didn't edit |
| Not published? | | the page says a company "doesn't publish" its prices, rates or terms |
| Keyword in title | < half the topic words | some topic words missing |
| Broken internal links | any link to a missing or unpublished page | |
| Redirected links | | any link to an old URL that 301s |
| Unique meta / unique keyword | duplicates another page | |
| Related pages | any not published | |
| Word count, FAQ (3+), internal links (3+), title ≤ 60, meta 110 to 160 | | outside range |

The script can't judge meaning. That's Part 2.

## Part 2: manual review

Read the page as the target reader from `.claude/seo/kreatli-context.md`, and check each item:

1. **Answers the query first.** The first paragraph answers the target keyword on its own.
2. **No invented claims.** Every figure matches the pages in the context file's "Facts and figures" list or a
   cited, dated source. Competitor statements are fair and current. Nothing promises income or Kreatli
   features that don't exist. Open the sources in the page's fact record: they must be the live product or a dated
   source, not only a help article, and must back each claim. A sentence saying a company doesn't publish something
   needs its pricing, about, help, terms and campaign pages checked.
3. **Covers the real queries.** For rewrites, each Search Console query listed in the ticket has a section or a
   FAQ answer.
4. **Useful, not padded.** Each section adds something: a number, an example, a step or a decision. Cut
   paragraphs that restate the heading.
5. **Reads like a person wrote it.** No staged openers, no "not X but Y" contrasts used as filler, no lists of
   three where one item would do, and no closing summary paragraph.
6. **Right funnel and CTA.** `funnelSide` matches the reader, so the page's CTA (clipper sign-up or post a job)
   makes sense after the last section.
7. **Links help.** Internal links point at the next useful page, not just any page. At least one link leads
   toward the funnel page (`/clipping-jobs`, `/hire`, or a hire page).
8. **Renders.** For a new layout element (tables, long FAQ), run `npm run dev` and check the page in the browser.

## Output

Reply with `QA: PASS`, or `QA: FAIL` followed by a numbered list of concrete fixes (file, section, what to
change). When QA runs inside the `seo-writer` flow, fix the issues and run it again instead of stopping.
