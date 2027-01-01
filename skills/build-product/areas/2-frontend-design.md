# 2. Frontend design

Which skill leads, and the order of work, are in `SKILL.md`.

Contents: inspiration, what a strong page has, colour, combined rules (layout, type, details, motion), everyone can use it,
rules from past projects, what to look for on a phone.

## Inspiration, before any design

1. Look at **three or more real sites in the same field** and **two from another field** that share the mood.
   Prefer companies' own sites over galleries. Open and look at them; do not describe them from memory.
2. For each, note the link, the one idea that makes it work, how colour is used (a thin accent, or whole
   sections), the type, and how the main action is presented.
3. Note what they all do alike. That is the cliche to avoid, unless people need it to find their way.
4. Borrow principles, never the layout, text, images or logo of one site.
5. Put the links and the chosen direction in the project's instruction file under Decisions.

If the sites cannot be opened, say so instead of pretending.

## What a strong page has

These came from two past pages that worked best. Carry over the principles, not their look:

- **One idea runs the whole page.** An event about fixing a broken app made the page itself the broken app, and the visitor
  repaired it. Find the idea only this project could have.
- **Colour means something and fills space.** There, red was broken and cyan was fixed. Whole sections are one flat colour
  next to near-black and near-white.
- **Few colours:** one strong, one near-black, one near-white, one signal.
- **Very large, heavy type carries the page** instead of stock pictures. One family, plus mono for code only.
- **Something to do,** not only to read.
- **The same character returns.** A robotics club's name was a track with a robot driving it; the next section showed the
  same robot up close on the same line. The first version of that section, a flat diagram with a slider, was slow to
  understand and too blocky.
- **Short, specific words.** "Three clue tokens. Spend them well."
- **Square, calm parts:** 4px corners, thin lines, lots of space, one button style, no shadows.

Public pages get this strength. Screens people work in all day (admin, dashboards) use the same palette with
calmer amounts: colour for state and the main action, never for decoration.

## Colour

- Use the book's colours exactly as they are for sections and accents. Paper, text and quiet text come from
  the `show` output, which has contrast checked. Keep the combination number in a comment.
- Use **one** combination per project. Do not mix two.
- `large text or shapes only` in the output is a limit, not a suggestion.
- Success, warning and error colours are separate from the palette, and never the only signal.
- An existing brand colour wins. Use `--near` to find partners for it.
- The list is varied, not matched to the subject: that is your job. Offer the ones that suit it, and try `--hue` or `--mood`
  if none do.
- The hex values are a conversion from print, so they approximate the book.

## Combined rules from the design skills

Gathered by comparing five public design skills: hallmark, impeccable, design-taste-frontend, make-interfaces-feel-better and
emil-design-eng. Where they disagreed, the version here is the one to use.

**Layout**
- One idea per screen. The headline, one sentence and the main action fit the first screen without scrolling.
- Equal left and right edges, one container width, one column gap. Left-aligned by default, not centred.
- Side-by-side sections stay side by side down to about 640px. On a phone, keep the picture on the right beside its
  controls rather than full width below them. Give a drawing a set width; never let it scale with its column.
- Spacing from one scale. No card inside a card. Prefer space, then a thin line, then a tint, then a card.
- Avoid the stock run of centred headline, three cards, steps, and a closing banner.

**Type**
- Two families at most, plus mono for code. Body 16px or more, 45 to 75 characters a line.
- Big jumps in size and weight between heading and body. One colour and style per heading.
- No small tracked-capital labels above headings. Labels are sentence case.
- `text-wrap: balance` on headings, `tabular-nums` on numbers that change or line up.

**Details**
- Inner radius = outer radius minus padding. Touch targets 44px. Visible focus ring that never animates.
- Every control has its states: hover, focus, pressed, disabled, loading, error, success.
- Real content and real product screens. Never fake numbers, quotes or logos, and no emoji as icons.

**Motion**
- First ask whether it should move. Things done many times a day do not; keyboard actions never do.
- Animate `transform` and `opacity` only, ease-out, under 300ms for interface changes, and interruptible.
- Public pages get one moving idea (rule 11), which may return in later sections as the same character. Nothing
  else competes with it. Never `transition: all`.
- Words that describe a moving picture change in step with it. If they lag, they contradict it: slow the
  picture down and shorten the words to two or three.
- Simulate anything that moves by its own logic a few thousand times. That found a robot that got stuck
  3 times in 4,000.

## Everyone can use it

From WCAG 2.2 level AA (checked 2027-01), for the things these designs do most:

- **Motion that starts by itself and lasts over 5 seconds needs a stop button.** Respecting reduced motion is not a substitute.
- **Anything dragged also works by tapping or clicking,** for example "Push left" beside a draggable robot.
- **Contrast:** text 4.5:1. Large text 3:1, meaning 24px and up, or bold from 19px. Icons, chart marks and input
  borders 3:1 against what is next to them. Check again on every coloured section.
- **At 320px wide, nothing scrolls sideways** except tables, maps and diagrams. This is also how a page looks at 400% zoom.
- **Works by keyboard alone,** with the focus always visible.

## Rules from past projects

- **Tokens first.** One file holds every colour, font, space, radius and duration, and components use
  only tokens.
- **Light and dark** are both designed, and both checked.
- **Icons from one set, never emoji.**
- **Headlines say what this business does.** Generic hero text gets rejected. Offer two or three
  options.
- **When told it is generic, look at real professional sites** in that field before retrying, rather
  than shuffling colours.
- **Keep the user's place.** After edit or delete on page 2 of a list, return to page 2, with filters
  kept.
- **Every button that saves is disabled while saving,** to stop double submits.
- **Every screen has loading, empty and error states.** A link must not lead to an empty list.
- **Apart from the one moving idea, motion is small.** All of it respects `prefers-reduced-motion`.
- **Documents:** colour only where it carries meaning, such as charts.

## What to look for on a phone (375px)

No sideways scroll, nothing cut off, long names wrap, buttons reachable, menus and dialogs open, and
the last step of every flow is visible.
