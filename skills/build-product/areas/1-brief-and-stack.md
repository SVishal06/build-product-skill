# 1. Brief and stack

The default stack table is in `SKILL.md`.

## Ask before building

Skip what the user already answered. Ask the rest in one message, with a suggested answer for each.

1. What is it, who uses it, and what is the one thing they must be able to do?
2. What is **out** of scope for now?
3. Is it a real product, a college project, or a one-day event? This sets the stack.
4. Who signs in, and what may each role see and do? What must stay private?
5. How many people at the same moment? Asking this only after deploying can mean rethinking the hosting.
6. Is there existing data to load: Excel, PDFs, another system? Ask for a sample file now. Bulk import is often
   remembered late.
7. Where will it be hosted, and is there a budget or student credit?
8. Exact names, logo, contact details and spellings. Renaming after data is imported is slow.
9. Any site or app whose look they like, and anything they dislike?

## Rules

- **Choose the database and the host together, once.** One past project changed database three times, and the last move rewrote 49
  files. SQLite does not persist on Vercel, so a project that starts on it must migrate to Postgres to deploy there.
- **Never use `latest` as a version.** A fresh install can then change the site. Install a stable release, commit the
  lockfile, and use `npm ci` on servers.
- **Let new releases settle for 14 days.** Put `min-release-age=14` in the project's `.npmrc` (npm 11). It avoids both broken
  first releases and hijacked packages, which are usually caught within days. For an urgent security fix, install that
  one version with `--min-release-age=0`. (checked 2027-01)
- **Use the same Node major everywhere,** set in `engines.node`, because npm picks different package versions on
  different Nodes: Prisma 7 on Node 22.14, Prisma 8 on a newer one. Use Node 24 for new projects. Node 22
  stops getting fixes on 2027-04-30. (checked 2027-01)
- **Scripts must run on Windows, macOS and Linux.** `NODE_ENV=production node x` fails on Windows. Set it in the host's settings or
  use Node's `--env-file`.
- **One source of truth for content:** one typed file or table, not copy spread over pages.
- **Tests:** Vitest for rules and calculations, Playwright for real flows. Vitest cannot test async Server
  Components, so cover those with Playwright. (checked 2027-01)
