# 5. Config and deploy

## Env vars

- `.env` is ignored by git. `.env.example` is committed with every name, an empty value, and a comment
  saying what it is and where to get it.
- **Separate development and live databases.**
- Check required values at startup and name the missing one. Trim them, drop a trailing slash from
  URLs, and handle `\n` in private keys.

## Host limits met so far

These change: check the host's current docs before relying on one.

| Host | Learned |
|---|---|
| Vercel | No lasting disk, so use Postgres and Blob. Requests over 4.5 MB are refused. Hobby cron runs once a day, at any time within the hour. Hobby is non-commercial only. Functions run in Washington unless a region is set: use the database's region, for example `sin1` for Singapore. WebSockets work, but drop when the function reaches its time limit (5 minutes on Hobby), so reconnect. |
| Neon | Nearest region to India is Singapore; there is no Mumbai. Free: 1 GB per project, sleeps after 5 minutes, goes back 6 hours. |
| Neon with Prisma 7 | Pooled URL for the app, through a driver adapter. Unpooled URL for migrations, in `prisma.config.ts`, which must load `.env` itself. Build with `prisma migrate deploy && next build`. On Prisma 6 both URLs sit in the schema. Prisma 8 has neither command. |
| GitHub Pages | Static files only. Ask whether the user accepts having no server. |
| Render | Installs only what `requirements.txt` lists. Free apps sleep after 15 minutes and take about a minute to wake. Free Postgres expires after 30 days and is then deleted: never for real data. |
| Azure student plan | Some regions and sizes are refused. Check what is available before planning. |

(limits checked 2027-01)

## Rules

- **Install from scratch before deploying Python.** Packages missing from
  `requirements.txt` only show up on the server. Use a fresh virtual environment and run the tests in it.
- **Run the production build locally first.**
- **Test the deployed site, not only localhost.** Some things break only
  once live. Walk through the main flow on the real URL, on a phone too.
- **For a live event, load-test the expected number of users** well before the day, and have a fallback.
- **Guide one step at a time.** Say what each setting means and its safe value, then wait for "done".

## Raise with the user

- A host for connections that must stay open longer than Vercel allows.
- Error monitoring, for anything with real users.
