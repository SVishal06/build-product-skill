# Sources

Where the facts marked **(checked 2027-01)** came from, read on 2027-01-01. To recheck, open each link and compare.

| Fact | Source |
|---|---|
| Vercel free plan is personal, non-commercial | https://vercel.com/legal/terms (section 4) |
| Vercel cron, request size, time limits, regions, WebSockets | https://vercel.com/docs/cron-jobs/usage-and-pricing, https://vercel.com/docs/functions/limitations, https://vercel.com/docs/regions, https://vercel.com/docs/functions/websockets |
| Neon free plan and regions | https://neon.com/docs/introduction/plans, https://neon.com/docs/introduction/regions |
| Render free plan | https://render.com/docs/free |
| Prisma 7 setup, Prisma 8 removals | https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7, https://www.prisma.io/docs/guides/upgrade-prisma-orm/postgresql |
| Next.js 16: `proxy.ts`, no lint in build, where to check roles, CSP nonces | https://nextjs.org/docs/app/guides/upgrading/version-16, https://nextjs.org/docs/app/guides/data-security, https://nextjs.org/docs/app/guides/content-security-policy |
| Vitest and async Server Components | https://nextjs.org/docs/app/guides/testing/vitest |
| Node support dates | https://github.com/nodejs/Release/blob/main/schedule.json |
| `min-release-age` | https://docs.npmjs.com/cli/v11/using-npm/config |
| Password hashing, cross-site writes, uploads | https://cheatsheetseries.owasp.org (Password Storage, Cross-Site Request Forgery Prevention, File Upload) |
| Password length and rules | https://pages.nist.gov/800-63-4/sp800-63b.html |
| OWASP Top 10 2025 | https://top10.owasp.org/2025 |
| Supabase keys | https://supabase.com/docs/guides/api/api-keys |
| Stop button, dragging, contrast, 320px | https://www.w3.org/WAI/WCAG22/Understanding/ (pause-stop-hide, dragging-movements, contrast-minimum, non-text-contrast, reflow) |
| Speed targets | https://web.dev/articles/vitals |
| India's data protection rules | https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf (government summary) |

## Tested by hand (Windows 11, January 2027)

- `npm i prisma` gives 7.10.1 on Node 22.14, because npm skips versions that Node cannot run. npm's own version picker gives 8.0.2
  for Node 22.20 and 24.12, and `prisma@latest` gives 8.0.2 on all three.
- Prisma 7 `generate` and `migrate deploy` read `prisma.config.ts`, and fail without `dotenv`. No live database was used.
- `min-release-age=14` picked a version 25 days old over two newer ones.
- `@node-rs/argon2` with the settings in area 4 took 41 ms.

## Not verified

- The full legal text of India's rules, only the government's summary. The mid-May 2027 date is 18 months added to 2025-11-14.
- How long Prisma 7 will be supported: Prisma's upgrade pages do not say.
- How Vercel defines "commercial": its terms do not say.
