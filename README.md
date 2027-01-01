# Build product

A skill that makes your coding agent build software the same good way every time, and remember what you correct.

Without it, each project starts from zero: a different stack, the same generic look, and old mistakes repeated. This gives the
agent a fixed starting point for the brief, the stack, colours, design, backend, security, deploying and final checks.

It is made of plain `SKILL.md` files, which Claude Code, Codex, Gemini CLI, OpenCode, Cursor, GitHub Copilot and other agents can
read. [What was tested](#good-to-know) is listed below.

## Before and after

### One correction, saved for next time

The same section of a robotics club page, before and after feedback that it was slow to understand and too
blocky. That feedback became two rules, and both are in this skill.

| Before the correction | After the correction |
|---|---|
| ![A flat diagram: a purple bar with three circles over a black block, and a slider](docs/correction-before.png) | ![A small robot seen from above, driving along a curved black line, with Push left, Push right and Stop buttons](docs/correction-after.png) |

### With and without the skill

The same request, model and tools, run once each. The only difference is this skill.

**"Build me the admin dashboard screen for a college library."**

| Without the skill | With the skill |
|---|---|
| ![A white dashboard with four equal number cards, a list and a blue bar chart](docs/library-before.png) | ![A dashboard with a solid green header saying 27 books are overdue, above a list of who to remind](docs/library-after.png) |

With the skill, the screen opens with what the librarian needs to know, instead of four number cards of the same size.

**"Build me a one-page website for Spoke Street, a bicycle repair shop."**

| Without the skill | With the skill |
|---|---|
| ![A dark green page with an orange headline and a white price card](docs/shop-before.png) | ![A solid orange page with large black type, a price list and a drawing of a bicycle](docs/shop-after.png) |

With the skill, the page has one idea: choose a price, and the bicycle shows that repair. The colours are combination 340 from
the book. It also kept to the facts it was given, while the other page made up a short description for each repair.

It takes longer: about 3 to 4 minutes instead of 1 to 1.5. The [examples folder](examples) has the full requests and all four pages, unedited.

## Install

You need [Node.js](https://nodejs.org) 22.20 or newer for the installer. Run this in a terminal:

```
npx skills add SVishal06/build-product-skill --global
```

It asks which agents to install for. Choose yours, then start a new session.

Leave out `--global` to install it in the current project only.

<details>
<summary>Install by hand instead</summary>

Download this repo (**Code**, then **Download ZIP**) and copy both folders inside `skills/` to the place your agent reads:

| Agent | Folder in your home folder |
|---|---|
| Claude Code | `.claude/skills/` |
| Codex, Gemini CLI, OpenCode | `.agents/skills/` |

For any other agent, look up "skills" in its documentation, or use the command above.

</details>

Skills are instructions that your agent follows, so read any skill before you install it, this one included.

## Use it

- **Build something:** ask as usual, for example "build me a site for my bakery". The agent should load the skill by itself.
  To be certain, name it: `/build-product` in Claude Code, `$build-product` in Codex, or "use the build-product skill" anywhere.
- **Finish a project:** say "save what we learned". The agent suggests rules, and keeps only the ones you approve.

**To load it every time,** add this line to your agent's global instructions (`~/.claude/CLAUDE.md` for Claude Code,
`~/.codex/AGENTS.md` for Codex, `~/.gemini/GEMINI.md` for Gemini CLI):

```
For any work on a website, app, interface, API, backend or deployment, load the build-product skill first.
```

## Make it yours

The rules are one person's taste and experience: flat colours, no gradients, big type, one moving idea per page, Next.js with
Postgres for real products. You will disagree with some of them, and that is expected.

Just tell the agent, for example "I like gradients, remember that". Your own rules are saved in a `.build-product` folder in your home
folder and **always beat the built-in ones**. They stay on your computer, and updating the skill does not touch them.

| File in `~/.build-product/` | What it holds |
|---|---|
| `my-rules.md` | Rules you approved |
| `inbox.md` | Corrections waiting for you to approve |
| `used-colours.txt` | Colours already used, so projects do not look alike |

Your agent may ask permission the first time it reads or writes there, because the folder is outside your project.

## What is inside

```
skills/
  build-product/
    SKILL.md        rules for every task, default stack, order of work
    areas/          brief and stack, frontend design, backend and data, security, deploying, final checks
    colour/         348 colour combinations from a 1930s Japanese colour book, and a tool that picks from them
    scripts/        a check for leaked passwords and keys, to run before you push
    templates/      a starter instruction file for new projects
    sources.md      links behind the facts about versions, prices and limits
  save-learnings/   turns corrections into your own rules
examples/           the exact requests and pages from the comparison above
```

Two parts are useful without an agent. Run them from this folder:

```
node skills/build-product/scripts/check.mjs path/to/your/project
```

```
node skills/build-product/colour/palette.mjs find --for "My project"
```

The leak check only reads files and sends nothing anywhere. It catches common mistakes; a clean result does not prove that a project is safe.

## Update or remove

```
npx skills update build-product save-learnings --global
```

```
npx skills remove build-product save-learnings --global
```

## Good to know

- **Tested:** used for real in Claude Code on Windows. Codex, Gemini CLI and OpenCode were checked to find both skills after installing, but
  not used to build anything. Cursor, GitHub Copilot, macOS and Linux are untested.
- **Facts go out of date.** Versions, prices and limits were checked in January 2027. Anything marked **(checked)** is worth checking again after six
  months.
- **The privacy section covers India** in most detail. Look up your own country's rules.

## Credits

- Colours: *A Dictionary of Color Combinations* by Sanzo Wada, using
  [data by Matt DesLauriers and Dain M. Blodorn Kim](https://github.com/mattdesl/dictionary-of-colour-combinations) (MIT).
- The design rules were written after comparing five public design skills: [hallmark](https://github.com/nutlope/hallmark), impeccable,
  [design-taste-frontend](https://github.com/Leonxlnx/taste-skill),
  [make-interfaces-feel-better](https://github.com/jakubkrehel/make-interfaces-feel-better) and
  [emil-design-eng](https://github.com/emilkowalski/skills). None of them is needed.

MIT licence. Use it, change it and share it.
