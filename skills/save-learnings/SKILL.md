---
name: save-learnings
description: Turns what went right or wrong in this project into rules that future projects follow, saved as the user's own rules for the build-product playbook. Use it when a project, milestone or deploy is finished, when the user says "remember this for next time", "save what we learned", "don't do this again", "add this to the playbook" or "review the inbox".
license: MIT
---

# Save learnings

The user's own rules live in `~/.build-product/`, outside any project and outside the skills, so updating the playbook never
erases them:

- `my-rules.md`: the approved rules. The `build-product` skill reads it at the start of every task, and it beats the playbook.
- `inbox.md`: lessons noticed while working, not yet rules.

Create the folder and files when they are missing. A wrong rule repeats in every future project, so the user approves each
one before it is written.

## Steps

1. **Collect.** Read `inbox.md` and `my-rules.md`. Look back over this session for corrections, rejected work, bugs that cost
   time, late surprises, and things the user praised. For a finished project also check its recent commits for fixes to fixes.
2. **Filter.** Keep a lesson only if it would change what happens in a *different* project. Facts about this project
   belong in its own instruction file. Drop anything the user's rules or the `build-product` skill already say.
3. **Propose.** Show at most seven, most useful first. For each: the rule in one sentence, what happened, and whether it is
   new, changes one of the user's rules, or overrules a playbook default. If you guessed the reason, say so. Then stop and
   wait for the answer.
   One exception: when the user states a rule themselves and asks to save it, that is the approval, so save that one in
   their meaning and propose the rest. If nobody is there to answer, add the lessons to the inbox and stop.
4. **Write only what was approved** to `my-rules.md`, under one of these headings: Working together, Look, Stack, Backend and
   data, Security, Deploy, Testing.
   - Edit the existing rule where there is one. Two rules must never contradict each other.
   - When it overrules a playbook default, say which, for example "Gradients are fine (overrules rule 9)".
   - End it with the project and month, such as `(Shop site, 2027-01)`.
   - Keep the file under about 60 lines, because it is read every time. Merge rules rather than piling them up.
5. **Clear** the handled lines from the inbox, including rejected ones.
6. **Report** in a few lines: what was added, changed and dropped.

Never store passwords, keys, phone numbers, customer data or other people's names. Describe the lesson without them.
