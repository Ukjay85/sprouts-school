# Building the 7–8 (first grade) room: shared brief for helpers

You are one of four helpers, each writing ONE shelf of a new room in a children's learning app
(plain HTML/CSS/vanilla JS, classic `<script>` tags sharing globals, no build step, no modules).
Project folder: `C:\Users\jason\Desktop\school work`. The full design is in `plans/first-grade-room.md`
(read sections 2–4 and 8; section 8 corrects section 4). Mock pictures: `mocks/first-grade.html`.

## What you may touch
- Create ONLY your own files (named in your task): one `js/g1-<shelf>.js`, one `g1-<shelf>.css` in the
  project root (it will be merged into style.css later), one `voice/g1-<shelf>-lines.json`, and
  temporary test pages named `g1test-<shelf>*.html` in the project root (delete them when done).
- Do NOT edit any existing file. Do NOT use git. Do NOT deploy or publish anything. Do NOT touch `voice/`
  apart from your lines file, `.deploy/`, or anything outside the project folder.
- Do NOT use the in-app browser pane tools (`mcp__Claude_Browser__*`) or Chrome tools: another worker is using them.
- Never add the owner's name, email or family details anywhere.

## How the app works (read the code, do not guess)
- Script order: core.js, rigs.js, engines.js, more.js, coloring.js, writing.js, rooms.js, extra.js, games.js,
  play.js, lab.js, puzzles.js, jigsaw.js, [your file goes here], main.js.
- An activity is `A(area, icon, name, engine, cfg)` (rooms.js). An engine is `function name(ctx, cfg)`.
  ctx (core.js `playActivity`): `age, stage` (the DOM node to fill), `alive()`, `onExit(fn)`, `prompt(text, spoken?)`,
  `later(fn, ms)` (use instead of setTimeout), `pips(i, n)` (progress dots), `done()` (finish card).
  New for this room: `ctx.stars(n)` (1–3) may be called just before `ctx.done()` in thinking games.
- Helpers you can use: `el(tag, cls, html)`, `btn(cls, html, fn, label)`, `ib(icon, text, fn, cls)`, `wrong(el)`,
  `sfx.pop/soft/good/win`, `say(text)`, `burst(el)`, `rnd(a,b)`, `pick`, `sample`, `shuffle`, `range(a,b)` (inclusive),
  `listOf`, `homeCard(ctx, why, home)` (the "here is why / try it at home" ending used by science),
  `numbersNear`, `choices`, `basket`, `steps`, `shape`, `clock`, `pie`, `dots`, `many`, `rig(key)` (drawn trucks).
- Existing engines worth reusing by giving them new content (read them first): `quiz` (one question, big answer
  buttons; cfg `{n, make: i => ({say, show, cls, opts:[{html,label,ok}], yes})}`), `sorting` (baskets), `ordering`,
  `matching`, `memory`, `buildWord`, `lesson`, `goldenBeads`, `balance`, `bridge`, `robot` (Code the Truck),
  `measureIt`, `setClock`, `graph`, `raceLab`, `shadowPlay`, `strings`, `pipes`, `whoLives`, `dotToDot`, `maze`.
  Look at how rooms.js / extra.js / play.js / lab.js / puzzles.js build their cfg objects.
- Levels: this room has three levels (1 Blossom, 2 Green apple, 3 Red apple). Internally they are "ages" 8, 9, 10,
  so `ctx.age` is 8, 9 or 10. Do not branch on ctx.age; put the level in your cfg (`lv: 1|2|3`).
- In this room the CHILD READS. `ctx.prompt(text)` shows the instruction and does NOT speak it automatically
  (tapping Sprout reads it aloud). So write prompts as short, clear, first-grade-readable sentences.
  `say(text)` still speaks at once: use it only for short feedback ("Yes! Ship starts with s-h.").

## What you deliver
Your JS file defines engines (give new functions and top-level consts a `g1` prefix, e.g. `g1Sentence`, to avoid
name clashes: the app already has globals such as `PZ`, `FIRST`, `card`, `same`, `steps`, `jigsaw`, `graph`),
and ends with one exported const exactly as named in your task, shaped
`{ 1: [A(...), ...], 2: [...], 3: [...] }` — the activities for each level, easiest first. Use the area key given
in your task. The same activity name should come back on each level with harder content (as the plan's
"Level 1 → 2 → 3" column says). Pick a clear picture icon (emoji) for each.

## Standing content rules (the owner's, not negotiable)
- Real things only: animals, plants, flowers, food, weather, shapes, vehicles, construction machines, fire trucks.
  No fantasy, no holidays, nothing scary, no brands, no people's names from real life (story names like "Ana", "Tom" are fine).
- Any rainbow has all 7 colours. Any sun drawn with beams has exactly 7 beams.
- Sprout is a girl puppy ("she").
- Keep controls simple: tap or drag, big targets (44px minimum), no timers that make a child lose, nothing marked
  as "wrong" harshly: a wrong tap wobbles (`wrong(el)`) and the child tries again.
- British/American: use American spelling ("color").

## Look
Match the existing games' quality: bold dark outlines (`#2b2350`, 3–5px), big rounded pieces, a flowing colour
palette (see COLORS in engines.js and TRAIL_PAL in main.js), drawn inline SVG rather than bare emoji for the main
pieces where you build something new, soft plain background behind any text the child must read.
Reading and writing work uses a "notebook" look: cream lined paper, a margin line, pencil-style accents.
Look at style.css for how `.stage`, `.opt`, `.bin`, `.card`, `.pill`, `.labcard` are styled and reuse those classes
where they fit. Prefix your own CSS classes with `g1` (e.g. `.g1page`).

## Fit
The game sits in `.stage` inside `.play.side.sc` (a side panel with Sprout on the left on wide screens, a strip on
phones). Everything must fit without scrolling or overflow at 1024×768, 768×1024, 812×375 and 375×812.
Use clamp()/vmin/flex-wrap; test it.

## Testing (required before you report)
- A local server is already running: `http://localhost:8123/` serves the project folder.
- Write a test page `g1test-<shelf>.html` that loads style.css, your css, the scripts in order plus your file
  (NOT main.js if you want to start an activity directly; or include main.js and call
  `playActivity(act, {age: 8, color: "#12908a"}, () => {})` yourself after load).
  In it, stub sound and printing first: `window.print=()=>{}; speechSynthesis.speak=()=>{};
  HTMLMediaElement.prototype.play=()=>Promise.resolve(); AudioNode.prototype.connect=function(){return arguments[0]};`
  and provide `ctx.stars` if you call it (`core.js` may not have it yet: guard with `ctx.stars && ctx.stars(n)`).
- Run it with headless Edge (Git Bash):
  `"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless --disable-gpu --mute-audio --hide-scrollbars --window-size=1024,768 --virtual-time-budget=15000 --dump-dom "http://localhost:8123/g1test-x.html?run=NAME" > out.txt`
  (have the page play an activity by script: click the right answers, then write a result line and any
  `window.onerror` messages into the DOM) and `--screenshot=shot.png` instead of `--dump-dom` to LOOK at it
  (read the PNG with the Read tool). Headless Edge cannot go narrower than about 500px, so check phone width by
  setting the test page's root to a fixed 375px-wide box. Use a fresh `?v=` query to dodge caching.
  `requestAnimationFrame` may not fire with a virtual time budget: prefer `ctx.later`/CSS transitions.
- Every activity at every level must be played to its finish card by script with no errors, and looked at once.
- Keep scratch output files in your scratchpad directory, not the project folder.

## Lines file
`voice/g1-<shelf>-lines.json`: a JSON array of every distinct string your shelf can pass to `ctx.prompt` or `say`
(the spoken text), with templates expanded when the set is small (under ~40 variants); for large numeric
families include about 20 representative examples.

## Report back (short)
List each activity built with its levels, what you tested and how, anything from your list you did NOT build and
why, and any helper you found missing. Do not paste code. Report honestly: untested means say untested.
