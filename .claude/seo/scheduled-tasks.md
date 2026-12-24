# Scheduled tasks for the SEO loop

Create these in the Claude desktop app (sidebar → Scheduled → New task), or ask Claude to create them and
approve the prompt. They run locally on this Mac while the app is open (saved in Auto mode), because the Keyword
Planner token only exists in the anidachi repo here.

**One account runs them.** Since 27 Nov 2026 the marketplace routines run only in **George's** Claude account, next to
kreatli.com's routines. The copies in Vlad's account (`kreatli-seo-weekly-audit-research`, `kreatli-seo-writer`) are
paused; keep them paused, or each slot runs twice. Each task's prompt lives in `~/.claude/scheduled-tasks/<name>/`.
Keep the routine logic in this repo (skills, context file, scripts), so every run picks it up with `git pull`.

| Task (George's account) | Schedule | What it does |
|---|---|---|
| `marketplace-seo-weekly` | Mondays ~09:00 | Audit, on-page check, volume refresh, 8 oldest fact checks, keyword research, IndexNow catch-up, conversions; files Linear tickets. No page text edits. |
| `marketplace-seo-ranking` | Tuesdays 08:30 (`30 8 * * 2`) | Weekly ranking check (`npm run seo:rank -- --post`, locked method); posts to SEO-41 and the rewritten pages' tickets. No code changes. |
| `marketplace-seo-writer` | Tue and Thu ~10:00 | Writes the top ticket, passes `seo:gate`, commits straight to main (deploys to production), IndexNow on publish. |

kreatli.com's routines run Mondays 11:00 and Wed and Fri 10:30, and AniDachi's ranking check Tuesdays 09:10, so these
slots don't overlap them. The ranking check runs before the writer on Tuesday, so the week's numbers are posted
before any page changes.

The sections below are the prompts as first written. The live prompts in `~/.claude/scheduled-tasks/` have since been
updated (seo:linear, seo:volumes, seo:gate, IndexNow); when they differ, the live prompt and the skills win.

After creating a task, open it and click **Run now** once to pre-approve the tools it uses (Composio, Linear, `gh`).
Later runs then won't stop on permission prompts.

## kreatli-seo-weekly-audit-research

```
Weekly SEO run for Kreatli Marketplace (https://marketplace.kreatli.com). Work in the repo at /Users/macgeorge/Downloads/Kreatli/kreatli-front.

1. Prepare the repo
   - `cd /Users/macgeorge/Downloads/Kreatli/kreatli-front && git status --porcelain --untracked-files=no`. If any tracked file is modified, do NOT touch it. Stop and report that the working tree is dirty.
   - Otherwise run `git checkout main && git pull --ff-only`.
   - Read `.claude/seo/kreatli-context.md` first.

2. Audit: follow `.claude/skills/seo-audit/SKILL.md` exactly
   - Run `npm run seo:audit -- --inspect`, then read `.seo-reports/audit-<today>.md`.
   - File one Linear ticket per page (label `rewrite` or `technical`, team SEO, project "Marketplace SEO").
   - Use Linear only through `npm run seo:linear` (see "Tickets" in the context file). It refuses any workspace but the marketplace's. Never call Composio's Linear tools or a Linear MCP connector directly.
   - Check open tickets first. If a page already has one, comment with the new numbers instead of filing a duplicate.

3. Keyword research: follow `.claude/skills/seo-keyword-research/SKILL.md` exactly
   - Run `npm run seo:keywords`, then read `.seo-reports/keywords-<today>.md`.
   - File 3 to 6 `new-page` tickets with full briefs. Skip off-funnel, already-covered or already-ticketed keywords.
   - Volumes: `npm run seo:volumes -- "<keyword>" "<keyword>" ...` (exact lookups, worldwide; pass all keywords in ONE call; close variants share one volume and are never added together; "no data" stays "no data", never guessed).

4. IndexNow catch-up: follow step 4 of the audit skill (`npm run seo:indexnow -- --changed-since <7 days ago> --submit`).

5. Conversions:
   - Amplitude is Composio `--account kreatli-com` (the marketplace project, despite the name; see "Accounts" in the context file). Never call AMPLITUDE_ tools without `--account`, and never use `amplitude-kreatli-site` (kreatli.com). Use `AMPLITUDE_GET_EVENT_SEGMENTATION` on `signup_completed`, `job_created` and `clipper_applied`, grouped by `first_landing_type` / `first_landing_path`, to see which page types convert, and use that to set ticket priorities. If the account fails, say so in the report and skip this step.

Rules: never edit page content in this task. If Composio or the Keyword Planner script fails, report the exact error and stop that step. Never invent numbers. If the run learned something new, add it to "Lessons from past runs" in `.claude/seo/kreatli-context.md`, then `git pull --ff-only`, commit only that file as one `docs(seo): ...` commit ending with "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>", and `git push origin main`. Never leave it uncommitted: the writer task stops when a tracked file is modified.

Report: a table of tickets filed or updated (ID, page/keyword, label, priority, reason), the pages held as too fresh, the IndexNow result, and any errors.
```

## kreatli-seo-writer

```
SEO writing run for Kreatli Marketplace (https://marketplace.kreatli.com). It publishes straight to main, which deploys to production. Work in the repo at /Users/macgeorge/Downloads/Kreatli/kreatli-front.

1. Prepare the repo
   - `git status --porcelain --untracked-files=no`. If any tracked file is modified, stop and report. Do not stash or discard anything.
   - `git checkout main && git pull --ff-only`.
   - Read `.claude/seo/kreatli-context.md`, then follow `.claude/skills/seo-writer/SKILL.md` exactly. Use `.claude/skills/seo-qa/SKILL.md` for QA.

2. Pick ONE ticket
   - Use Linear only through `npm run seo:linear` (see "Tickets" in the context file). It refuses any workspace but the marketplace's. Never call Composio's Linear tools or a Linear MCP connector directly. Run `npm run seo:linear -- list`.
   - Take the highest-priority Backlog/Todo issue labelled `rewrite` or `new-page` with no future due date (skip anything already In Progress).

3. Write the page and registry entry (with its `targets`). Run `npm run seo:test`, then loop on the gate, `npm run seo:gate -- <type>/<slug> --all` (production build, on-page check on the rendered page), until there are no FAILs. Never commit while it fails or add baseline keys to pass it. Do the manual review and run `npx tsc --noEmit`. Put the gate result in the commit message and ticket comment.

4. Publish on main (there are no PRs; a push to main deploys to production)
   - `git pull --ff-only`. Commit only this ticket's files as ONE commit `feat(seo): ... (<TICKET-ID>)`, ending with "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>".
   - `git push origin main`. Never force-push.
   - Wait for the Vercel deploy and confirm the page is live (`curl -s <url> | grep -o '<title>[^<]*'`). If the deploy fails or the page is wrong, `git revert` the commit, push, and report.
   - Submit the live URL to Bing and Yandex: `npm run seo:indexnow -- <path> --submit`.
   - Comment on the Linear ticket with the commit link, QA result and IndexNow result, move it to Done, and add a check-back date 8 weeks out.

5. Housekeeping: list every URL published this run so someone can Request indexing in the Search Console UI.

If nothing is eligible, say so and stop. Report: the ticket, commit link, live URL, QA result, and anything left unverified.
```

## marketplace-seo-ranking

The live prompt is `~/.claude/scheduled-tasks/marketplace-seo-ranking/SKILL.md`. In short: check the tree is clean,
`git checkout main && git pull --ff-only`, `npm run seo:rank -- --verify` (stop on drift), then
`npm run seo:rank -- --post` once. Never `--repost` and never re-run a posting command to see its output. Report the
week, the lock version, alerts, confirmed moves, sign-ups by landing page, and which tickets got a comment.
