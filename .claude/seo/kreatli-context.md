# Kreatli Marketplace: context for the SEO skills

Read this before researching, writing, checking or auditing any SEO page. Update it when the user corrects
the agent's output, so the next run gets it right (step 8 of the loop: teach the agent about the business).

## What Kreatli Marketplace is

- **Site:** https://marketplace.kreatli.com. This is not kreatli.com, which is a different product.
- **Model:** a marketplace where creators hire **clippers**, the editors who turn long videos into short
  vertical clips. The main message is **fixed pay** for clips on the creator's own channels.
- **Per-view jobs are listed, not run.** A creator can post a job that pays per 1,000 views. Kreatli only lists it: the
  two sides count the views and pay each other outside the marketplace. Never write that Kreatli tracks views, pays out
  or runs campaigns, and never write that jobs here don't pay per view.
- **Not a CPM platform.** Always explain CPM/content-rewards clipping (Whop, Vyro, ClipFarm, ClipAffiliates) fairly, but
  make clear those platforms run the campaign, and Kreatli doesn't.

## The two audiences (registry `funnelSide`)

| Side | Who | What they search | Primary CTA |
|---|---|---|---|
| `creator` | Streamers, podcasters, YouTubers, brands who need clips | "hire a clipper", "how much to pay clippers", "kreatli vs fiverr" | Post a clipping job (`/jobs/create`) |
| `clipper` | Editors and would-be clippers looking for paid work | "what is a clipper", "clipping jobs", "how to become a clipper", "how much do clippers make" | Join as a clipper (`/signup/professional`), browse `/clipping-jobs` |
| `both` | Definitions both sides need | glossary terms | Defaults to the creator CTA |

## Voice

- Plain English, around a 7th-grade reading level. Short sentences. Explain jargon the first time it appears.
- Answer the question in the first sentence, then give detail.
- Concrete numbers and worked examples beat adjectives.
- No em dashes. No filler ("delve", "unlock", "in today's fast-paced world", "whether you're a...").
- Use "clipper" for the person and "clip" for the output. "Short-form" means TikTok, YouTube Shorts and Reels.
- Ranges are written "$15 to $35", never "$15–$35" or "$15-$35" (QA refuses both).

## Facts and figures to stay consistent with

Use the figures in these pages and link to them. Don't invent new ones:

- Pay: `/guides/clipper-pay-rates` (simple clip $15 to $35, mid-level $30 to $50, complex $50 to $75+,
  retainers about $800 to $3,500+/month, CPM about $0.50 to $3 per 1,000 views)
- Earnings examples: `/guides/how-much-do-clippers-make`
- Scams and legitimacy: `/guides/is-clipping-legit`
- Permissions: `/guides/do-you-need-permission-to-clip-streams`

## Outside facts (platforms, tools, prices, policies)

- About 80 pages describe products we don't control. Each has a dated record in `scripts/facts/fact-checks.json`. QA
  refuses an edited page without a current one, and the weekly run rechecks the 8 oldest (`npm run seo:facts`).
- Claims we know are out of date are in the same file under `retired`, and QA refuses them on every page.
- Check the live product, not only its help article. When two pages disagree, the live source decides.
- **The year in titles** moves on each January: recheck the prices and rates on the pages `npm run seo:year` lists, then
  `npm run seo:year -- --write`. Dates that record a check ("as of December 2026") stay until the fact is checked again,
  and always name the month.
- Kreatli's own pay types, in this order: per clip, per project, hourly, monthly or per 1,000 views. Clippers can apply once they
  confirm their email and add a photo and a short bio.

## Claims to avoid

- No specific rates for a named competitor campaign unless the page cites a dated public source.
- No income promises ("make $5k a month clipping").
- No claims about Kreatli features that don't exist. Check the app pages in `src/pages` when unsure.
  Kreatli **does not offer escrow and does not process payments**: creators and clippers agree payment terms
  directly (see `/glossary/escrow-payment-freelance-meaning`). Don't quote a number of clippers on the platform.
- Never say clippers or their profiles are vetted, verified or reviewed by Kreatli. Members get full access once
  they confirm their email. What is true: profiles list skills, experience and portfolio, and creators can leave a
  review when a job is completed.
- No legal advice. Permission and copyright questions link to the permissions guide and stay general.

## Where things live

- Page registry: `src/content/seo/registry.ts`. Bodies: `src/content/seo/bodies/<type>/<slug>.md`
- URL sections: `guide` → `/guides`, `glossary`, `compare`, `hire`, `alternatives`
- Renamed slugs and merges: the `redirects()` in `next.config.js`
- Scripts: `npm run seo:qa`, `npm run seo:audit`, `npm run seo:keywords`, `npm run seo:indexnow` (Bing and Yandex),
  `npm run seo:linear` (tickets), `npm run seo:volumes` (exact volumes, worldwide), `npm run seo:onpage` (on-page
  check), `npm run seo:gate` (the writer's pre-push gate), `npm run seo:rank` (weekly ranking check, locked
  method in `scripts/rank/METHOD.md`), `npm run seo:test`, `npm run seo:targets` (stored volumes against Keyword Planner), `npm run seo:facts` (fact checks
  due), `npm run seo-pages:next`
- Search targets per page: `targets` on the registry entry (SEO-38). Known on-page findings: `scripts/onpage/onpage-baseline.json`.
- Publishing: commit straight to `main` and push. That deploys to production. No branches or PRs.
- Tickets: Linear workspace **marketplace-kreatli-seo** (https://linear.app/marketplace-kreatli-seo), team
  **Marketplace(Kreatli)-SEO-automation** (key `SEO`, tickets `SEO-*`), project **Marketplace SEO**, labels `new-page` /
  `rewrite` / `technical`, statuses Backlog, Todo, In Progress, Done, Canceled. Use it **only through
  `npm run seo:linear`** (settings in `.claude/seo/linear.json`): `list`, `search "<words>"`, `show <ID>`,
  `create --title ... --label ... --priority 1-4 --file brief.md [--due YYYY-MM-DD]`, `comment <ID> --file note.md`,
  `move <ID> "<status>"`, `priority <ID> <1-4>`, `due <ID> <YYYY-MM-DD|none>`. It checks the Composio account reaches
  this workspace before every command and refuses ticket IDs outside the project, so nothing lands in kreatli.com's
  Linear. Never call Composio's Linear tools or a Linear MCP connector directly. If `seo:linear` fails, report the
  error and stop that step.

## Accounts: the marketplace's own, never kreatli.com's

The marketplace and kreatli.com (the review tool, repo `kreatli-review-tool-front`) are separate businesses with
separate routines. Every data source below is pinned; always pass the account or property named here, never rely on a
default, and never touch kreatli.com's.

| Source | Marketplace (use) | kreatli.com (never use here) |
|---|---|---|
| Linear | `npm run seo:linear` (Composio `--account marketplace-kreatli-seo`, workspace `marketplace-kreatli-seo`) | `linear-kreatli-com`, `kreatli-reviewtool-seo` (workspace `kreatli-reviewtool-seo`, `KRE-*`) |
| Amplitude | Composio `--account kreatli-com`: despite the name, this is the **marketplace** project (`signup_completed`, `job_created`, `clipper_applied`, with `first_landing_type` / `first_landing_path`). `kreatli-all` is the same project. | `amplitude-kreatli-site` (`account_signup_completed`) |
| Search Console | `sc-domain:marketplace.kreatli.com` | `sc-domain:kreatli.com`, `https://kreatli.com/` |
| GA4 | `properties/424099578` (marketplace.kreatli.com) | `properties/497375961` (kreatli.com) |
| IndexNow | key `379261fdcb0dcbf2e5a3cf207855594c` (`public/`) | kreatli.com's key |
| Repo, publishing | `kreatli-front`, straight to `main` | `kreatli-review-tool-front`, one PR per ticket |

**Sponsored placement (owner decision, 3 Dec 2026):** `/guides/best-clipping-platforms` lists Clipster first as a paid,
disclosed sponsorship in place of Whop Content Rewards. Don't add Whop back to that page, reorder the list or edit the
Clipster entry without the owner's OK. Link the Whop guide from other pages instead.

**One approved cross-site link (owner OK, 3 Dec 2026):** `/glossary/short-form-video-safe-zones` links kreatli.com's
TikTok, Instagram Reels and YouTube Shorts safe-zone checkers, and those searches belong to kreatli.com (KRE-104). Keep
the links and don't retarget those searches here. Don't add other links to kreatli.com without the owner's OK.

`composio execute AMPLITUDE_...` with no `--account` reaches an unrelated project: never call it that way. If a
pinned account fails, report it and skip the step rather than trying another account.

## Lessons from past runs

- 2026-10-25: pages changed in the last 28 days were held from the audit, because their Search Console data
  still reflects the old content. Keep doing this.
- 2026-10-25: generic film terms (b-roll, jump cut) rank 55+ and don't convert. Prefer short-form angles.
- 2026-10-26: short-form versions of film terms ("b roll for tiktok", "jump cut tiktok") have ~0 to 10 searches a
  month. Leave the generic glossary pages alone rather than repositioning them (SEO-9 closed).
- 2026-10-26: check demand before merging or redirecting a page. become-a-freelance-video-editor looked like
  overlap but owns "freelance video editor" (1,300/mo), so it was kept and cross-linked (SEO-8).
- 2026-10-26: keep figures consistent across pages. The old CPM page said "$1 to $10+ CPM" while the pay guide
  said $0.50 to $3. When a page quotes a rate, use the pay guide's numbers and link to it.
- The SEO Linear team's statuses are Backlog, Todo, In Progress, Done and Canceled (no "In Review").
- 2026-10-26: check the search results page before targeting a big keyword. "clipper jobs" (1,600/mo) is fin-clipper,
  Clipper Logistics and Clipper Vacations jobs. "best clipping software" (880/mo) and "clipping software" (3,600/mo)
  mean gaming clip-capture apps (Medal, ShadowPlay). "clipping agency" is mostly press clipping. None of them fit.
  Good fit: "short form video editor" (job posts plus freelancer profiles), which is now a hire page.
- 2026-10-26: publishing is a direct commit to `main`, with no PRs (the owner's choice). A push deploys to production
  via Vercel, so the QA gate is the only review. One ticket per commit, so a bad page can be reverted on its own.
- 2026-10-27: "stream clips" (590/mo) is developer docs (Livepeer, Gcore, Mux) and Twitch clip charts. "youtube shorts
  editor" (390/mo) is YouTube's built-in editor and editing apps. "twitch clipper" (210/mo) is mostly "how to clip on
  Twitch" tutorials. "clipping service" (260/mo) is press clipping. None fit. "hire video editor for youtube" (140/mo)
  means long-form editing, which isn't the marketplace's model.
- 2026-10-27: "whop clipping" (2,900/mo) is clipper-side how-to intent. The creator-side compare page gets 0 impressions
  for it, so a separate clipper guide (SEO-19) owns it and the compare page keeps the "vs" angle.
- 2026-10-27: if the best match for a keyword is a page still in its 28-day hold, file a `rewrite` ticket due when the
  hold ends rather than a new page (SEO-21).
- 2026-10-28: a 301 merge can strand demand. The old `/guides/cost-to-hire-a-video-editor` queries ("video editing
  cost/rates/prices", ~320/mo each) still sit at positions 65 to 75 with 0 clicks after it was redirected into the clipper
  pay guide, whose intent is different. Before redirecting, check the merged page's queries match the target page (SEO-23).
- 2026-10-28: "clipper contract" (720/mo) is Clipper Logistics and Bay Area transit, "clipping program" (390/mo) is
  graphics algorithms, and "clipping meaning" (480/mo) is dictionaries. None fit. "how to clip a youtube video" (4,400/mo)
  is mostly the YouTube Clip button, but clipping platforms (contentrewards, luminaclippers) rank with clipper-side guides,
  so it was filed with a clipper angle (SEO-24).
- 2026-10-28: the Amplitude project that Composio reaches has none of the PR #8 events (`signup_completed`, `job_created`,
  `clipper_applied`), only autocapture plus `app_store_badge_click`, so it looks like a different app. Conversion-based
  priorities wait until the Kreatli Marketplace project is connected.
- 2026-10-30: "video editor jobs remote" (4,400/mo) and "remote video editor" (590/mo) are owned by job boards (FlexJobs,
  Jobgether) with live listings. Without public job listings we can't compete, so they were dropped. "clip editor",
  "clip maker", "youtube clip maker" (1,000 to 1,300/mo) are editing-software searches. "content creator for hire" /
  "hire ugc creators" mean UGC creators who make original content, not clippers. None fit.
- 2026-10-30: "how to get clips for edits" (1,300/mo) and "where to get clips for edits" (590/mo) are mostly fan
  editors, but a clipping platform (Lumina Clippers) ranks on page 1, so it was filed as a clipper guide with a
  legal-sources angle (SEO-26). Never give downloader instructions for other people's videos on these pages.
- 2026-11-02: b-roll and jump-cut glossary pages keep tripping `poor-fit` (position 50 to 60, 0 clicks). SEO-9 was
  cancelled on purpose, so don't refile. Only revisit if they start getting clicks or a short-form angle gains demand.
- 2026-11-02: most remaining Search Console candidates are the video-editing cost cluster, which belongs to the restored
  `/guides/cost-to-hire-a-video-editor` (SEO-23, held until about Nov 26). New ideas came from seeds instead:
  "how much do youtube editors make" (SEO-29), "youtube reused content policy" (SEO-30), "clipping streamers" (SEO-31).
  "how to add clips to twitch" / "how to clip a twitch stream" are Twitch tutorials, not a fit.
- 2026-11-02: Amplitude via Composio still shows no `signup_completed` / `job_created` / `clipper_applied` events (only
  autocapture, `cta_click`, `faq_expand`, `guide_scroll_75`, `outbound_click`, scroll and session events).
- 2026-11-09: seed ideas are drying up. Seeds like "klap alternatives", "munch alternatives", "hire clippers", "freelance
  clipper", "video clipping jobs" return 0 to 50/mo, and the Search Console candidates are all the video-editing cost
  cluster (SEO-23, held) or already covered. "clip farming" is 5,400/mo, but it has a page (held until about Nov 26) that
  shows only 12 impressions at position 4.7, so check its SERP before filing a rewrite. Don't force 3 to 6 new-page tickets.
- 2026-11-09: `no-impressions` pages at 19 days: "Discovered/Crawled - currently not indexed" get a `technical` ticket
  (SEO-32, SEO-33); pages already "Submitted and indexed" (royalty-free-music-for-clips, best-video-editing-software-for-clippers)
  are too early to judge, so re-check next week.
- 2026-11-09: `composio execute AMPLITUDE_LIST_EVENTS` needs `-d '{}'`. Conversion events are still absent.
- 2026-11-16: keyword run found nothing new. Search Console candidates are the held cost cluster (SEO-23), b-roll variants
  ("broll meaning" 720/mo, don't refile per SEO-9), job-board and UGC terms. Seeds "podcast clipper" (40), "youtube shorts
  clipper" (50), "how to find clippers" (10) are too small, so 0 new-page tickets were filed. Don't force them.
- 2026-11-16: `no-impressions` at 18 to 26 days: "URL is unknown to Google" pages get a `technical` ticket (SEO-34, SEO-35),
  because SEO-32's page moved from "Discovered" to "Submitted and indexed" within a week, so recheck "Submitted and indexed" pages
  before acting. A glossary rewrite ticket (SEO-21) is pointless until its page is indexed.
- 2026-11-23 prep (run of 2026-11-16 audit): b-roll and jump-cut `poor-fit` findings recur weekly and were skipped again (SEO-9). Indexing tickets get a comment, not a new ticket, when status is unchanged or improved (SEO-32 now indexed, SEO-35 moved from "unknown" to "Discovered"). The keyword report's new rows are the held cost cluster, press-clipping and UGC terms, so 0 new-page tickets again.
- 2026-11-26: the "no conversion events" notes from 28 Oct to 9 Nov were wrong account, not missing data. `AMPLITUDE_*` with no
  `--account` reaches an unrelated project. The marketplace project is Composio `--account kreatli-com` (also `kreatli-all`):
  105 `signup_completed` from 29 Oct to 25 Nov, with `first_landing_type`. Always pin accounts (see "Accounts").
- 2026-11-27: volumes are now exact lookups, **worldwide English** (owner decision), via `seo:keywords` and `seo:volumes`.
  Worldwide is often 3x US for clipping searches ("clip farming" 14,800 vs 5,400; "clipping jobs" 480 vs 110), so
  volumes in older tickets and lessons above are US-only and not comparable. Say "/mo worldwide" in new tickets.
- 2026-11-30: brand searches "clipping.io" (9,900/mo worldwide) and "contentrewards" (4,400) are navigational: their
  "alternatives"/"review" variants have no planner data, so they were dropped. "clipping websites" (2,400) and "best
  clipping websites" (480) mean web clippers (Evernote, Notion); only "clipping websites that pay" (90) fits (SEO-50).
  "facebook clipping" (390) is mixed (web clippers, download tools) and was skipped. "instagram clipping" (720) is
  clipping-economy content on page 1, so it got a TikTok-style guide (SEO-48).
- 2026-11-30: "clipping agency" is 6,600/mo worldwide (not press clipping as the US check suggested). Search Console spread
  the agency/services cluster over seven pages at positions 11 to 43 with 0 clicks, although SEO-40 had already assigned an
  owner. An owner in `targets` doesn't move rankings by itself: check that the owner's copy actually answers the cluster,
  and file a rewrite if it doesn't (SEO-49). "clipping services" (1,000) and "clipping company" (260) had no owner.
- 2026-12-07: the 28 days after the Oct 21 to Nov 3 publishing wave left 21 `striking` findings, many with only 1 to 5
  impressions per query. File rewrites only where a head query has volume or clear snippet failure (SEO-54 to SEO-60); skip
  `poor-fit` b-roll and VOD (SEO-9), and the video-editing-cost pages that are improving on their own (position 66 to 47).
  Keyword run again found nothing new: "tiktok safe zone" belongs to kreatli.com (KRE-104), the rest are the cost cluster,
  press/path "clipping" terms and UGC. `no-impressions` pages that are "Submitted and indexed" get no ticket.
- 2026-12-07: `AMPLITUDE_GET_EVENT_SEGMENTATION` needs `e` as a JSON string, `i` as "30", and group by `gp:first_landing_type`
  (the `gp:` prefix is required for user properties). 1 Nov to 6 Dec: signups mostly land on /clipping-jobs (53) and / (38);
  guides 7, hire 7, compare 1. `job_created` is 1 and `clipper_applied` is 14, so content pages convert little.
- 2026-12-07: `seo:indexnow --submit` refuses when it can't fetch the key file; the run's network could not reach
  marketplace.kreatli.com (curl timeout). Report it and don't retry.
- 2026-12-08: a site-wide rules check (`seo:onpage --gsc` + `seo:qa --all`) found 44 of 96 pages without `targets`,
  including `/guides/how-to-clip-a-youtube-video`, published this month. Add targets in the same commit as a new page.
  The `/guides` index outranks child guides for their own primaries (clipping platforms, how to become a clipper),
  so check hub copy and anchors before rewriting the child. Tickets SEO-65 to SEO-80; held ones carry a due date.
- 2026-12-09: seed run (no Search Console run, since the Dec 7 report had nothing new). Off-fit: "clipping apps" (12,100: web
  clippers and clipboard apps), "content clipping" (590: CSS), "clipping videos" (6,600: developer docs). Most clipper seeds map to
  pages we already have, so they became rewrites, not new pages: "streamer clipper" (SEO-86, done), "clipping instagram" 1,600
  (SEO-87), "best streamers to clip" (SEO-88), and "clipping guide/tutorial/course" added to SEO-69. Before filing a new page,
  grep the bodies for the phrase as a heading. "best streamers to clip" was already an H2.
- 2026-12-13: read the "Accounts" section of this file before filing any ticket from a keyword run. The 13 Dec run proposed
  pages for "tiktok safe zone" and "instagram reels safe zone" (9,900/mo each), which kreatli.com owns (KRE-104), and
  SEO-89/90 were canceled. Also check the page's last change date for the 28-day hold before saying a ticket has no hold
  (SEO-91 was filed as "no hold" for /clipping-jobs, changed 27 Nov). Drop any keyword containing "safe zone" from `seo:keywords` output.
- 2026-12-16: the 14 Dec audit filed SEO-93 and SEO-94 as "not in hold" because it read the registry `updatedAt`,
  which body-only edits don't bump (kreatli-vs-whop-clips body changed 3 Dec, registry said 21 Oct). `seo:audit` now
  takes the later of the registry date and the body file's last commit. When judging a hold by hand, use
  `git log -1 --format=%cs -- src/content/seo/bodies/<type>/<slug>.md`, not the registry date alone.
- 2026-12-21: `seo:audit -- --inspect` can die on a `GOOGLE_SEARCH_CONSOLE_INSPECT_URL` "Request timed out." and write no report
  (exit code 0, no `audit-<date>.md`). Check the file exists; a second run succeeded. Amplitude 23 Nov to 20 Dec: 87 of 187
  `signup_completed` landed on /clipping-jobs, 60 on home, 12 on guides, 8 on hire; `job_created` 1 (home); `clipper_applied` 28
  (home 17, clipping-jobs 11). Only 2 of 20 keyword candidates were new pages; the rest were already targets, ticketed or off-funnel
  (clipping path, news clipping, UGC, software subscriptions).
- 2026-12-24: the YouTube clip guide taught the viewer Clip button from 29 Oct, although YouTube had retired it in April 2026. The
  official help article (10332730) was out of date. For any "how to use this feature" page, also check the live product and search
  "<feature> removed" or "<feature> discontinued" before publishing. An official help page alone isn't proof the feature still exists.
- 2026-12-24: "video editing subscription" (14,800/mo) is mostly software plans and "hire video editor" (6,600/mo) is held by Upwork,
  Fiverr and Toptal. Neither fits. "ai clip generator" results are tool pages, while "ai clipping tools" results are lists (SEO-101).
- 2026-12-24: a check of all 103 pages found wrong outside facts on most platform pages. The worst: "Vyro doesn't publish its rates or
  payout rules" (they're on its campaign board, help center and Creator Terms), "Nexus Clips doesn't publish its prices" (they're on
  its About page), "Kick has no clipping program" (it does, for Kick-only streamers), and Content Rewards' fees (brands and clippers
  each pay 10%). Causes: reading one page of a site, trusting an old help article, and copying a claim from one of our pages to
  another. See "Outside facts" above.
- 2026-12-24: that check released pages early from the 28-day hold on the owner's request (all pages at once), so their Search Console
  numbers from before 24 Dec describe the old versions. Judge them from about 21 Jan 2027.
- 2026-12-24: retargeted because nobody searched the old main phrase: the campaign glossary ("clipping campaigns"), the retention
  glossary ("audience retention"), royalty-free music ("royalty free music licensing"), scale-youtube-shorts ("how often to post
  youtube shorts"), the software guide ("best app for clipping videos"), the Kick guide ("kick clipping program") and the AI tools
  guide ("ai clipping tools"). Don't move them back.
