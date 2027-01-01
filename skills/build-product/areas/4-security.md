# 4. Security

Run the leak check before every launch without being asked.

## Sign-in

- Session token in an `httpOnly`, `sameSite=lax`, `secure` cookie for web; secure storage on phones.
- **Hash passwords with Argon2id** (19 MiB, 2 passes, 1 lane). OWASP now lists bcrypt for older systems only. Existing
  bcrypt projects can stay, but refuse passwords over 72 bytes, since bcrypt ignores the rest. (checked 2027-01)
- **Long passwords, no silly rules.** At least 15 characters, or 8 with a second step. Allow 64 or more, spaces and pasting. Do not
  demand symbols or regular changes. Refuse common and leaked ones. (checked 2027-01, NIST 800-63B-4)
- **Changing a password ends old sessions.**
- **Fail closed.** If the session secret is missing or under 32 characters, or an admin key is still
  the default, refuse to work.
- **Check the role in every page, endpoint and Server Action,** not only in the layout, menu or `proxy.ts` (called
  `middleware.ts` before Next.js 16). Server Actions can be called directly. Best place: the one file that reads the
  database. Also check the row belongs to this person, not just that they are signed in. Broken access control is
  first in OWASP's 2025 list. (checked 2027-01)
- **Limit sign-in attempts** per address and per username. Counts kept in memory do not work across
  several servers.
- **Public sign-up can never create staff or admins.**
- **Plan how the owner changes and recovers the admin password,** and tell them at handover.
- **No real credential as a default value in code.** Read it from the environment and stop if it is missing.

## What reaches the browser

- **Everything sent to the browser is public:** code, answers, hashes, hidden fields and API replies.
  Quiz answers, prices and admin checks belong on the server. Encoding is not protection.
- `NEXT_PUBLIC_` and `VITE_` values are public too.
- **Return only the fields the screen needs,** and personal details only to people allowed to see them.
- **Supabase:** row-level security on every table, and sensitive functions not callable by the public. New keys look like
  `sb_publishable_` (public) and `sb_secret_` (server only). The old `anon` and
  `service_role` keys are deprecated from early 2027 and keep working until switched off. Use the new ones in new projects. (checked 2027-01)

## Headers

`nosniff`, no framing, a Permissions-Policy, HTTPS only, and a Content-Security-Policy. Keep
`Referrer-Policy: strict-origin-when-cross-origin`; stricter values make OpenStreetMap blank. After adding a CSP, test every page on the deployed site.
In Next.js, a CSP with nonces makes every page render on each request, so skip nonces on static sites. (checked 2027-01)

## Uploads

Check type and size, use a random file name, and never trust the original name. Check the file's
first bytes too, re-save images to strip hidden data such as location, and store uploads away from the app.
(checked 2027-01, OWASP)

## People's personal data

Sign-ups, shops and event forms collect names, phones and emails. Ask which country the users are in and look up its rules. The steps below suit most places.

If it is India: the data protection rules were notified on
2025-11-14 with 18 months to comply, so they apply in full from about mid-May 2027. (checked 2027-01 in the
government's summary, not the full legal text. This is not legal advice; a real business should ask someone qualified.)

- Collect only what the feature needs, and delete it when the event or purpose is over.
- Say plainly beside the form what is collected and why, separate from other terms, with a contact for questions.
- Give people a way to see, correct and delete their data. In India, requests must be answered within 90 days.
- Ask whether children will use it. In India, under 18 needs a parent's verifiable consent, with exceptions such as education.
- If data leaks, tell the people affected without delay, in plain words.

## Before going public

Run the leak check from rule 14 in `SKILL.md`, then try by hand: open admin URLs signed out, call the API as the wrong role,
and search the built browser files for secrets. Test only on the user's own site. If a real secret was
ever committed, deleting the file is not enough: it must be replaced.
