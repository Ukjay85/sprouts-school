# Art pass for the 7–8 room: brief for helpers

The owner looked at the new room and said: "the graphics are very basic", "the animals are poor", "the music
instruments", "the stars and sky". They are right: the scenes are flat single-colour shapes on empty backgrounds.
Your job is an ART PASS on ONE shelf: make every picture and scene rich, without changing how the games play.

Project: `C:\Users\jason\Desktop\school work` (plain HTML/CSS/vanilla JS, no build). Read `plans/g1-build-brief.md`
for how the app works, the content rules (real things only; any sun with beams has exactly 7 beams; any rainbow has
7 colours; nothing scary) and how to test with headless Edge against `http://localhost:8123/` (already running; if a
load fails, retry: the server is flaky under load).

## What "rich" means here (the bar)
Look first at the art the owner already likes and match or beat it:
- `js/rigs.js` (the drawn trucks), the pizza and stove scenes in `js/games.js`, the dish-washing scene, `TRAIL_DECO`
  and `g1Tree` / `G1_HOUSE` / `g1Crate` in `js/main.js`, the scenes in `js/lab.js`. Open the app and LOOK at them
  (screenshot `index.html` activities with headless Edge) before drawing anything.
Every picture you touch should have:
- bold dark outlines (`#2b2350`, 3–5 px, round joins), big friendly shapes;
- at least two tones per surface (base + lighter highlight + darker shade shape), never one flat fill;
- small true details that make the thing recognisable (an animal has eyes with a white glint, ears, nose, feet,
  tail, fur/feather markings in the right places and the right body proportions; an instrument has strings,
  tuning pegs, wood grain, drum lugs and skin, etc.);
- a ground shadow under objects;
- a real scene behind it, never an empty box: sky gradient, a few clouds, layered hills or a room with a wall,
  floor/table with texture, a few props. Night skies: deep gradient, stars of different sizes (drawn 5-point or
  4-point sparkles plus small dots), a soft glow round the moon. Keep text areas calm and readable.
- a flowing palette (see `COLORS`, `BLOCK_PAL`, `TRAIL_PAL`), lots of colour but harmonious.
Replace bare emoji used as the MAIN picture (animals, objects the child studies) with drawn SVG. Emoji may stay
only as tiny button icons. Animals must look like the real animal and be appealing, not stick figures.
Build a small reusable picture library (functions returning SVG strings) so the same animal looks the same everywhere.

## Rules
- Edit ONLY the files named in your task. Your shelf's JS file is wrapped in a function
  (`const [G1_X] = (() => { ... return [G1_X]; })();`): keep that wrapper and the exported names exactly.
- Do NOT edit `style.css` (three helpers work at once). Put every NEW or CHANGED style rule in your own new file
  named in your task; it is appended to `style.css` after yours, so later rules of equal specificity win.
  Use the class prefix given in your task for any new class, to avoid clashes with other shelves.
- Do not change game rules, answers, prompts or spoken lines (they are about to be voice-recorded). If a drawing
  change forces a wording change, list it in your report.
- No git, no deploy, no browser-pane tools. Keep scratch files in your own sub-folder of the scratchpad
  (other helpers share the scratchpad). Test pages go in the project root as `g1art-<shelf>*.html`; delete them at the end.
- Everything must still fit with no scrolling at 1024×768, 768×1024, 812×375 and 375×812, and every activity on
  every level must still play to its finish card with no errors (re-run a scripted play-through).
- LOOK at your results: screenshot every activity (at least one level each, all levels where the picture differs)
  at 1024×768, read the PNGs, and iterate until each one would hold up next to the pizza and truck scenes.
  Be self-critical: if an animal looks odd, redraw it.

## Report (short)
What you redrew, what you looked at, what still looks weak, anything untested. No code in the report.
