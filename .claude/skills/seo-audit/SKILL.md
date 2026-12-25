---
name: seo-audit
description: Weekly Search Console audit of published marketplace.kreatli.com SEO pages. Runs `npm run seo:audit`, applies judgement to each finding, and files `rewrite` / `technical` tickets in Linear (Marketplace SEO) without duplicates. Use when asked to "run the SEO audit", "check how pages are doing", or for the weekly SEO run.
---

# SEO audit

Output: Linear tickets that improve **existing** pages. This skill never edits content. The `seo-writer`
picks up its tickets. It may update search volumes and fact-check records (step 3).

## 1. Load context and run the audit

Read `.claude/seo/kreatli-context.md`, then:

```bash
npm run seo:audit -- --inspect
```

This needs the Composio CLI with Search Console linked. It writes `.seo-reports/audit-<date>.md` and `.json`.
Read the markdown report.

## 2. What each rule means

| Rule | Signal | Ticket |
|---|---|---|
| `low-ctr` | Page 1 position, ≥100 impressions in 28 days, CTR under 2% | `rewrite`: title, meta and opening paragraph to match the top queries |
| `striking` | Position 8 to 20, ≥50 impressions in 90 days | `rewrite`: expand coverage of the queries it ranks for, plus FAQs and internal links to it |
| `poor-fit` | Position 40+, ≥200 impressions in 90 days | `rewrite`: retarget to a winnable angle, or merge into a stronger page with a redirect |
| `declining` | Impressions down 40%+ or position 5+ worse vs the previous 28 days | Check for a cause first (a competitor, a site change, a seasonal dip) before filing |
| `no-impressions` | Published 14+ days, zero impressions in 90 days | `technical`: indexing. Include the URL Inspection status from the report |
| Held | Changed in the last 28 days | No ticket. The data reflects the old version. Re-check next week |

## 3. Turn findings into tickets

- **Group by page:** one ticket per page, even when it triggers several rules.
- **Check Linear first,** only through `npm run seo:linear` (see "Tickets" in the context file): `-- list` for open
  tickets, `-- search "<slug or keyword>"` for older ones. If an open ticket already covers the page, add a comment with
  the new numbers (`-- comment <ID> --file <note.md>`) instead of filing a duplicate.
- **File** with `npm run seo:linear -- create --title "..." --label rewrite|technical --priority 1-4 --file <brief.md>`.
  A ticket that must wait (for example a page in its 28-day hold) gets `--due <date the hold ends>`, never a date in the
  title.
- **Look up volumes** for the page's main queries in one call, `npm run seo:volumes -- "<query>" "<query>"` (exact,
  worldwide; write "/mo worldwide" in the ticket), so the ticket's priority reflects demand, not just impressions.
- **Read the page** before writing the brief, so the "why it underperforms" is specific (e.g. "title says CPM
  Explained, a third of queries are about Whop").
- **Priority:**
  - Urgent: indexing problems on funnel pages
  - High: `low-ctr` on page 1, or `striking` with 500+/mo volume
  - Medium: other `striking` and `declining`
  - Low: `poor-fit` on off-funnel topics

Each ticket description includes: page URL and file paths, the data table (28d / prev 28d / 90d), top queries
with impressions and position, volumes, why it underperforms, a concrete brief (title/meta direction, sections to
add or cut, links), and a measurable success criterion with a check-back date.

For section index pages or non-registry pages in "Other pages with traffic" (e.g. `/hire`, `/guides`), file a
`technical` ticket only when the numbers point to a clear fix.

### On-page, volume and fact checks (every week)

```bash
npm run seo:onpage -- --gsc --links   # every live page against the on-page rules
npm run seo:targets -- --write        # refresh Keyword Planner volumes; lists big changes and weak main searches
npm run seo:test
npm run seo:facts                     # pages whose fact check is missing, over 90 days old or past its recheck date
npm run seo:facts -- --next 8         # the 8 oldest checks: this week's batch
```

- **On-page:** a NEW must-fix goes in the page's ticket (or a new `rewrite` ticket).
- **Volumes:** file a retarget ticket only when Google's results for the better search are our kind of page and no other
  page owns it. Pages whose better search belongs to a hub are tracked in SEO-123; don't file them again.
- **Facts:** for each of the 8 pages, plus anything due, open the live products it describes, search "<feature> removed"
  and "<company> pricing change", and compare prices, limits, payout rules and steps with the page.
  - Everything still right: `npm run seo:facts -- --record <type>/<slug> --how "..." --source <url>`.
  - Something wrong: don't record it. File a `rewrite` ticket (High; Urgent if readers would follow a step that no longer
    works) with the wrong sentence, the correct fact and the source. A wrong fact doesn't wait for the 28-day hold.
  - Couldn't open the source: don't record it. Say so in the report.
- **New year (first runs in January):** `npm run seo:year` lists headlines that still say last year. It should list
  nothing. If it lists pages, the 1 January update didn't run: report it first in the summary.
- **Commit:** `scripts/facts/fact-checks.json`, `src/content/seo/registry.ts` and `src/content/seo/appPages.ts` (the
  two volume files, only the `volume:` numbers `seo:targets` changed), after `npm run seo:test` passes, as
  `chore(seo): weekly fact checks and volumes`.

## 4. Tell Bing and Yandex (IndexNow)

Weekly catch-up for pages the writer didn't submit (it submits each page right after publishing). Submit the SEO
pages published or updated in the last 7 days. Google doesn't use IndexNow; it gets the Request indexing list instead.

```bash
npm run seo:indexnow -- --changed-since <date 7 days ago>            # dry run: check the list
npm run seo:indexnow -- --changed-since <date 7 days ago> --submit
```

Only pages that changed, once each: repeated pings for unchanged pages can get the key throttled. 200 or 202 from
both engines is success. Any other answer: report it, and don't retry in a loop.

## 5. Report

Reply with a table of tickets filed or updated (ID, page, rule, priority), plus the list of held pages and when
they leave the hold, and the IndexNow result (URLs sent, status from Bing and Yandex). Add any new lesson to the
context file's "Lessons from past runs".
