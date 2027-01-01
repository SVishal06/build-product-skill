# 6. Verify and finish

"Done" means you saw it work. Say plainly what you did not check.

## The audit loop

Run it without being asked, after each feature and before saying "done". Find, fix, run again. Stop when it is
clean, or after three rounds, then report what is left rather than hiding it.

1. **Code:** type check, lint, tests and production build all pass. Run ESLint by itself: since Next.js 16, `next build`
   no longer lints and `next lint` is gone.
2. **Use it:** run the app and use the changed feature, including one wrong input and one empty case.
3. **Look at it:** every changed screen at 375, 650, 820 and 1280px, in each theme it has. Open interactive
   pages through a local server: a page opened as a plain file can have its script blocked and look broken. No browser console errors.
   Then once at 320px, and once using only the keyboard.
4. **Speed, for public pages:** Lighthouse on the production build, on the phone setting. Main content within 2.5 seconds,
   layout shift 0.1 or less. Lighthouse cannot measure taps, so use the page: each should answer within 200 ms. (checked 2027-01)
5. **Break it:** double click, go back, refresh, sign out midway, long text, wrong role.
6. **Safety:** run the leak check from rule 14 in `SKILL.md`. Leaks must be fixed. Notes need judgement: an
   effect the user approved can stay. Public projects also get area 4's "Before going public".
7. **Design:** compare with "What a strong page has" in area 2: is there one idea, does the colour carry meaning, would it look wrong
   with a competitor's name on it?

**Fix straight away:** bugs, broken layouts, missing states, contrast, leaks in code, slow queries, typos.
**Ask first:** a change in what the product does, deleting data or features, replacing the approved look,
new paid services, and anything outside the project. Secrets already pushed need the user to replace them.

## Finishing

1. Remove test data, temporary scripts and accounts you created.
2. Update the project's instruction file: what changed, decisions, how to run it, what is next. The next session starts from it.
3. Give a short summary in plain words: what changed, what the audits found and fixed, what to check, what is
   left. For college projects offer a version they can present.
4. Do not commit unless asked. Give the commands.
5. Use `save-learnings`.

## What to test first

Automated tests go where mistakes cost most: money and stock, permissions, and imports. Use a throwaway
database, never the real one.
