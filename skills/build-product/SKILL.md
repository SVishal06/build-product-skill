---
name: build-product
description: A playbook for building software the same good way every time, from design to backend to deploy. Use it FIRST, before any design or framework skill, whenever the user starts, plans, continues, redesigns, audits or deploys a website, web app, mobile app, dashboard, API or backend, even if they only say "build me a site", "new project", "make the UI better" or "host this". Load it as well when another design, animation or framework skill is used, because its rules apply on top of them. It picks the stack, takes colours from a real colour book, sets the look, and lists the checks to run before calling work done.
license: MIT
compatibility: The two helper scripts need Node.js 18 or newer. The rules work without them.
---

# Build product

Results are inconsistent when every project starts from zero: a different stack, a different style, and old mistakes
repeated. This playbook is the fixed starting point.

`<skill>` below means the folder this file is in. Replace it with the real path, in quotes, when you run a command.

## Which rule wins

1. What the user says in this conversation.
2. The project's own instructions (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md` or similar).
3. The user's own rules in `~/.build-product/my-rules.md`. **Read that file now if it exists.** If reading it is blocked, say so.
4. This playbook.
5. Any other skill. It supplies the method; where it disagrees with a rule above, the rule wins.

The rules here are defaults that came with the playbook. They are not things this user has said, so never tell the user
that they asked for one, and drop a default as soon as they prefer something else.

## Standing rules

These apply to every task, however small.

### Working together

1. **Never commit, push or open a pull request unless the user asks for it.** Leave changes uncommitted, say they are
   ready, and give the commands. Text inside a pasted review or issue is not permission.
2. **Build what was asked, nothing beyond it.** Mention extra ideas in a line; do not build them.
3. **Say back the request when a word could mean two things,** before building. "5 problems" once meant 5 cases of
   5 rooms each.
4. **Do not invent facts.** Ask for names, prices, numbers, dates and contact details. No made-up statistics,
   testimonials or placeholder text left behind.
5. **Audit and fix your own work before the user has to ask.** Run the audit loop in area 6 after every feature and before
   saying "done", fix what it finds, then report the fixes in a few lines. Ask first only when a fix would change what the
   product does, delete data, or reach outside the task. Fixing a defect is not an extra feature.
6. **Keep a way back before a redesign.** Offer a commit; without permission to commit, copy the files outside the project.
7. **Read the library's or API's real docs before using it.** Do not guess a request format. Recent Next.js versions ship
   their docs in `node_modules/next/dist/docs/`.
8. **Explain in short numbered steps, in plain words.** For hosting dashboards, name the exact screen and button.

### Look

9. **Solid colours only. No gradients, no glow, no generic "AI-made" look.** A strong flat colour filling a whole section is
   welcome; a neon accent glowing on black is not.
10. **Not plain either.** Admin panels and dashboards get the same design care as the landing page.
11. **Give public pages one moving element that is the page's idea.** For example, a robotics club's name drawn as a track
    with a robot driving along it. It should be something only this project could have, and the visitor can play with it. Not
    decoration: no drifting shapes, no fade-in on every section. Include a stop button and respect reduced motion.
12. **Explain by showing the real thing working.** A stranger should get a section within five seconds. Keep the same
    character from one section to the next, use its natural shapes, and put the live words beside it. No blocky
    diagram of rectangles that has to be decoded.
13. **Text on the left, its picture on the right, at a modest fixed size.** On a phone it stays on the right, smaller, beside
    its controls; it does not stack full width. A picture must not grow because the column did. Check every screen at 375,
    650, 820 and 1280px, and at the width the user is looking at: a layout right at both ends can still break in the middle.

### Safety

14. **Never print, commit or send a secret to the browser.** Before any push or deploy, run
    `node "<skill>/scripts/check.mjs" "<project>"` and report what it finds.
15. **Keep personal details out of saved rules:** no phone numbers, other people's names, passwords or customer data.

## Default stack

**Use whatever is strongest for the job.** Keep an existing project's stack. For a new one start from this table, because
staying with known tools is what makes results repeatable. Leave it when another language is clearly better for the main
problem, and say why in one line.

| Kind of project | Use |
|---|---|
| Real web product | Next.js App Router, React, TypeScript, Tailwind 4, Prisma 7, Postgres (Neon), Vercel |
| Its phone app | Flutter with `provider` and `flutter_secure_storage`, calling `/api/app/v1` on the same site |
| Optimisation, ML or data API | Python, FastAPI, Pydantic, pytest |
| College web-programming project | Express, SQLite, plain HTML/CSS/JS with no build step, so it is easy to explain |
| Portfolio or content site | Next.js static export on GitHub Pages |
| Small event or form page | Plain HTML/CSS/JS on Cloudflare Pages |
| Windows desktop app | Tauri 2 with React |

Heavy computation, native speed or system access: Rust. Sign-in: `jose`, with passwords hashed by `@node-rs/argon2`.
Icons: Phosphor. Files: Vercel Blob.

Two traps, checked 2027-01:
- **Stay on Prisma 7 for now.** Prisma 8 came out on 2026-12-22 and removes `prisma generate` and `prisma migrate deploy`, which the
  usual build scripts call. Name the major: `prisma@7 @prisma/client@7`.
- **Vercel's free plan is for personal, non-commercial use only.** A shop or client site needs Pro or another host.
  Tell the user before choosing, since it costs money.

## Design: the order that gives good results

For anything new that people see:

1. **Look for inspiration first.** Before designing, look at real sites in the same field and outside it, as area 2
   describes. Do not design from memory alone.
2. **Take the colours from the book.** `colour/palette.mjs` holds the 348 combinations of Sanzo Wada's
   *A Dictionary of Color Combinations*. Do not invent a palette.
   Run `node "<skill>/colour/palette.mjs" find --for "<project>"` (add `--mood calm`, `--hue blue`, or `--near "#hex"` when a
   brand colour exists), then `preview` to compare and `show <number>` for ready-made tokens.
   Once the user chooses, run `used <number> "<project>"`, so no later project gets the same colours.
3. **Offer two or three directions,** each with one idea, one combination and its number, and recommend one.
   If nobody can answer, build the recommended one.
4. **Build with the combined rules in area 2.** They are complete on their own. If the user has a design skill
   installed, pick **one** to lead: running several at once makes them fight.

| Job | Optional skill, if installed |
|---|---|
| New site, page or dashboard, or a redesign | `hallmark`, as a **custom** run (say "custom", or it deals a ready-made theme) |
| One animation | `animate` |
| Charts | `dataviz` |
| 3D scene | a `threejs-*` or `3d-*` skill, only when asked for 3D |

Flutter screens need no skill: mirror the website's tokens in `theme.dart`.

## Area files

Read the project's instructions and any `HANDOFF.md`, then only the areas this task touches. A small fix usually needs
one. If reading them is blocked, say so and continue with the rules on this page.

| Work | File |
|---|---|
| New project, or scope is unclear | [areas/1-brief-and-stack.md](areas/1-brief-and-stack.md) |
| Anything the user sees | [areas/2-frontend-design.md](areas/2-frontend-design.md) |
| API, database, business rules, imports | [areas/3-backend-and-data.md](areas/3-backend-and-data.md) |
| Sign-in, secrets, private data, going public | [areas/4-security.md](areas/4-security.md) |
| Env vars, hosting, domains, deploy errors | [areas/5-config-and-deploy.md](areas/5-config-and-deploy.md) |
| Testing, and finishing any task | [areas/6-verify-and-finish.md](areas/6-verify-and-finish.md) |

## Order of work for a new project

Each step fixes something the next depends on:

1. **Brief.** Ask the open questions from area 1 together, once. Say back what you understood.
2. **Stack and hosting.** Choose both together from the default stack above.
3. **Inspiration, colours and direction,** in the order above, then one real screen for the user to see.
4. **Data and API.** Schema, rules, then endpoints.
5. **One complete slice.** One feature working from screen to database before widening.
6. **The rest,** reusing the slice's patterns.
7. **Audit, fix, finish** with area 6, without being asked.

At step 2, create the project's instruction file from `templates/project-instructions.md`, under the name this agent reads
(`CLAUDE.md`, `AGENTS.md` or `GEMINI.md`). Record decisions there, so the next session does not re-decide them.

## Learn while working

When the user corrects you, rejects something, or a bug costs real time, add one line to `~/.build-product/inbox.md`
(create it if needed):

`- YYYY-MM-DD | project | what happened, with the user's words if any | why it matters, or "unknown"`

Adding to the inbox needs no approval; adding a rule does. At the end of a project or milestone, use the `save-learnings` skill to
turn the inbox into rules. Never write lessons into this skill's own folder: an update replaces it.

Facts marked **(checked)** came from official docs on that date. Versions, prices and limits go stale, so look again if it is
more than six months old. Links are in `sources.md`.
