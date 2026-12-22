# v7 — log

Read this first when resuming. The order of work is the one of `CHANGES_v7.md`.

## §3 Layers — DONE
- `css/base.css`: `--z-*` (stage, hud, note, coach, hand, drag, ask, window, menu, dialog, loading); no bare z-index anywhere else.
  `js/ui/layers.js` (new): the list of windows from top to bottom, `inert` on everything below, one shared scrim (`#shield`)
  directly under the top window, focus in / back, Tab trap, `closeTop()`.
- `clock.js`: several holders of a pause (menu, handbook, help, chapters, dialogue) and `gtimeout()`, a timeout that waits
  during a pause. All delayed ends of actions, demos, toasts use it. A button let go during a pause is reported afterwards.
- Reading of the spec: for help, handbook, chapters and Inspect the first Escape closes them (§5), the second pauses.

## §4 One question window — DONE
- `js/ui/ask.js` (new): face + verdict, question, answers, explanation, «Понял» in one window; the coach's bubble is hidden
  meanwhile. Fits by: answers side by side → smaller `--ui` → scroll with the button pinned.
- The opening dialogue of a step now comes before a question or a safety card (it used to lie behind it).

## §5 Keys — DONE
- One map in `engine/input.js`; `tests/keys.mjs` is the table.

## §7 Skipping lines — DONE
- No waiting anywhere: `listen`, `heard`, `minTime`, the reading-time bar are gone from `coach.js`; `tests/lines.mjs`.

## §1 Language row — DONE
- Real cause of the complaint: in the main menu the pills of the top bar lay UNDER the menu and did not react at all.
  Now they work there as well, and the menu has the row of three large buttons.

## §2 Colours — DONE
- `css/base.css`: `--act --ok --no --info --edge --off --panel --window --bar --scrim --spot`; 3D: `MEANS` in `config.js`.

## §6 Hints — DONE
- `engine/hints.js`, `hintPlan()` in every action file, `strings/hints.js` (kk / ru / en), dots on the button, «Дальше» in the
  sequence, the hand follows the target. `tests/hints.mjs`: 745 actions × 3 levels, 1836 lines of level 3.

## §8 Other defects — DONE
- 15 found and fixed, listed in `docs/NOTES.md` (v7). Two noticed and left (camera on a phone, repeated question).

## Final state
- `npm run check` 21 s. Full test: 27 areas; one failure, in `checks`, caused by an edit of the test itself (used-up question
  pool); test corrected, then 8 of 8 runs passed. `pointer` failed once in an earlier full run and passed in all 12 after it (and in 42 repeats of the sequence);
  the cause was not found. New areas also run against `site/` on the server.
- Monkey: 15 seeded runs of 400 inputs over 5 steps; one defect found in two of them, fixed, both seeds replayed.
- Picture baseline renewed: all 232 pictures changed (top bar, surfaces, spotlight, question window), all looked at.

## Review of the lead: framing and labels as in v6 — DONE
- One cause for both findings. The camera gets the room that the task card leaves free; the card is measured when a step
  begins, and since §7 (no waiting) the dialogue's buttons stand in it from the first letter. That row (40 px, 86 px with three
  answers) was reserved for the whole step: rect 498 → 415 px high on Board 3, the picture 19 % smaller. The labels then lay on
  neighbouring rings, and `fitMarkers()` hides labels that are covered. Nothing in the hints had taken them away.
- `ui/zones.js`: the coach is measured without his button row and without the surplus of a long hint; an opening line no longer
  counts for the task card on a phone; a question about the part in hand starts new heights (`newHeights()`), as in v6.
- `tools/compare-v6.mjs`: 316 states by numbers against v6. Before 197 differ, after 0 (9 explained in the tool); full test 27 of 27.
- `tests/camera.mjs`: the rect is the same with and without the dialogue's buttons and after two hints; six labels on Board 3.
