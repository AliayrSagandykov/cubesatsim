# v6 — restructure for fast changes (no behaviour change)

Client, 22 Dec: he deploys the simulator tomorrow and wants the code reorganised so that the next rounds of changes
are fast — "so that you don't spend more than three hours on one HTML file". He also has the full v5 archive already
(`dist/CubeSat_Simulator_v5_full.zip`, a frozen copy is in `/home/claude/sim_v5_frozen`) — v5 stays deployable
whatever happens here.

Why the v5 round took hours (measured, this is what to fix):
- The only complete check is one 23-minute run of `tools/smoke.mjs`, and it was run 3–4 times per round. There is no
  quick check and no map of "I changed X → run Y".
- A few very large files take every edit: `i18n.js` 170 KB, `actions.js` 111 KB, `engine.js` 74 KB, `ui.js` 64 KB,
  `strings3.js` 76 KB, `world.js` 53 KB. Camera and framing logic is spread over `engine.js`, `scene.js`,
  `layout.js`, `viewcube.js`; the camera was reworked three times in v5 because of that.
- Automated checks passed while the picture was wrong, so acceptance fell back to looking at ~90 screenshots by
  hand; there is no visual regression check.
- Tools have absolute paths of this machine (`/opt/npm-tools/…`, `/home/claude/sim`); nobody else can run them.

This round changes structure and tooling only. **The game must behave and look exactly as the v5 build does**, with
one exception (stage A2). No new features, no wording changes, no visual changes, no "while I'm here" fixes — write
anything you notice into NOTES.md instead.

Work in stages, in this order. Every stage ends in a consistent state: checks green, stand-alone rebuilt, one
paragraph appended to `RESTRUCTURE_LOG.md` (what moved where, what was verified, timings). If you are interrupted or
time runs out, the last finished stage is shippable. Do not start a stage you cannot finish and verify.

## Stage A — safety net and fast feedback (do this first, it pays for everything after)

A1. **Portable tools.** No absolute paths anywhere in `tools/` or tests: resolve the project root from the file's own
location; take `esbuild` and `playwright` from `node_modules` (add them to `devDependencies`), falling back to
`/opt/npm-tools/node_modules` only if not installed; browser channel from an env var with the current default.
`package.json` scripts (names exactly): `dev` (static server on 8765), `build` (stand-alone file), `check`,
`test` (full), `test:<area>` for each area below, `snap`, `snap:diff`, `strings:dump`, `zip`.

A2. **The one behaviour fix** (a failing check from v5, in the view cube the client asked for): at 390×844, clicking
a cube face / edge / corner while an action pose is zoomed (zoom > 1) leaves the context box overflowing and off
centre (`v5-cube` fails for battery-bms, case-usb, solder-board3). Required: a cube click always gives the aligned
view of the whole context box fitted and centred (zoom 1) from that direction; Home returns the action pose (with
its zoom) while an action is active, the step pose otherwise. `v5-cube` must pass at both viewports unchanged.
Build after this fix — that build is the **baseline B0** for everything below.

A3. **Visual regression.** `tools/snap.mjs`: deterministic captures in test mode with the loop frozen, from the
stand-alone file — first frame of every step and first frame of every action with targets at 1470×800 (reuse the
approach of `tools/lead_v5c.mjs`, which the lead uses for acceptance — leave that file as it is), plus menu, level
picker, pause, settings, handbook ×3 tabs, safety card, a question pop-up, Inspect, free build at 1470×800 and at
390×844, plus the first frame of every step at 390×844. Write to `snap/current/`; `snap:diff` compares with
`snap/baseline/` per image and fails on more than 0.1 % differing pixels (tolerance per channel 8), writing diff
images. First make the captures reproducible (run twice, they must match; freeze or mask whatever is not —
blink, pulse phase, music, clocks). Record B0 as the baseline.

A4. **String invariant.** `tools/dump-strings.mjs`: resolve every key for kk / ru / en × easy / medium / hard and
write one sorted JSON. Save B0's dump as `snap/strings.baseline.json`; `strings:dump --check` fails on any
difference. `dist/CubeSat_coach_voice_script.csv` must also stay byte-identical.

A5. **`npm run check` — under 90 seconds.** Syntax of every module and tool, duplicate-method guard, keys audit,
Safari static check, `strings:dump --check`, then one browser: boot `site/` and the stand-alone, visit every step
with `goto` and every action's first frame at one viewport, zero console / page errors.

A6. **Tests by area, runnable alone.** Split `tools/smoke.mjs` into `tests/<area>.mjs` with a shared lib
(walk, mobile, pointer, inspect, shell, sandbox, levels, audio, matrix, guidance, v5 proofs: camera, actions, cube,
skip, walk, handbook, saves, coach, safari). `npm test` runs them all, two at a time (two CPU cores), with a
summary table and per-area timings; target for the full run: 12 minutes or less. Same assertions as today — do
not weaken or delete any. `tests/MAP.md`: for each source file or folder, which areas to run after changing it.

## Stage B — strings

`site/js/i18n.js` keeps only the lookup code (language, level fallback, `t`, `hasKey`). All text moves to
`site/js/strings/<area>.js`, one file per area the client talks about: shell (menu, pause, settings, top bar),
coach-common, one file per chapter (intro, solder, frame, bottom, battery, case, wrap), tests (bring-up, flight,
faults), quiz, easy-level overrides, handbook, safety, sandbox, inspect. Same `key → [kk, ru, en]` shape, one key per
line, keys grouped by step in play order with a comment line naming the step. No key renamed, no text touched:
`strings:dump --check` proves it.

## Stage C — one camera module

Everything that decides where the camera looks moves into `site/js/camera/` — step pose, action pose (context box,
fit, zoom toward dense targets), detail focus, refit triggers, view offset for the free rect, view cube and Home
targets, orbit limits — with a header comment stating the rules in plain words (the rules of CHANGES_v5 §2 and the
lead's two review messages). `engine.js`, `scene.js`, `layout.js`, `viewcube.js` call it; none of them computes a
pose themselves afterwards. One table of per-step / per-action camera overrides in data, not scattered constants.

## Stage D — actions

`site/js/actions/index.js` (registry) plus one file per action type (place, flip, solder, tin, strip, route,
connect, screw, pick, dial, adjust, toggle, hotspots, sensors, busmatch, packet, probe, serial, ticks, trace,
flight, faultfind, …) and `actions/base.js` for what they share (targets, markers, rings, completion, time-skip).
Each file starts with a short header: what the learner does, which step data fields it reads, what it writes to
the world state.

## Stage E — engine, UI, world, steps

- `engine.js` → `engine/` : flow (steps, beats, gates), save / migrate, sandbox, levels. No file over ~25 KB.
- `ui.js` → `ui/` : shell (menu, pause, settings, top bar), dock (coach, dialogue, objective pill, Next), tools
  bar, tray, side panels, pop-ups, toasts.
- `world.js`, `models.js` → `world/` by assembly: boards and modules, battery pack, frame and case, tools, wires.
- `steps.js` → `data/steps/<chapter>.js` + `data/chapters.js`; `SANDBOX` data next to it.
- `css/app.css` → partials by the same areas, concatenated in a fixed order by the build (the served site may use
  several `<link>`s or `@import`-free plain files listed in `index.html`); the resulting cascade must be identical.
Target for all of site/js: no file over ~25 KB except pure data, strings and vendor; every file opens with a 3–6
line header saying what it owns and what it must not do.

## Stage F — formatting

Run Prettier once over `site/js`, `site/css`, `tools`, `tests` (print width 120, single quotes), commit the config.
Long one-line statements are what make edits slow and error-prone today. Purely mechanical; `snap:diff`,
`strings:dump --check` and the full test must stay green.

## Stage G — docs

- `docs/DEV_RU.md` (Russian, for a developer who has never seen the project): folder map; "хочу поменять … → иди
  сюда" table (text of a line, a step's order, a camera angle, a solder timing, a handbook card, a safety rule,
  colours, a new language string, a new step); how to run dev / check / tests / snap / build / zip; release
  checklist; what the debug API offers.
- Update the module table in `README_RU.md` and add a v6 section to `NOTES.md` (what moved, measured timings of
  `check` and the full test before / after, anything simplified).

## Rules for every stage

- Zero behaviour change after A2: `snap:diff` 0 failures against B0, `strings:dump --check` clean, voice script
  identical, all tests green on the stand-alone, old saves v1–v5 still load (`v5-saves`).
- `window.__sim` keeps every member it has now. URL parameters unchanged. `index.html` keeps the import map and the
  header rules (title, `claude:search` meta, no `viewport-fit=cover`); still no requests to other hosts, plain ES
  modules, relative paths; `node tools/build-standalone.mjs` still produces one file that runs from `file://`.
- Safari precautions from v5 stay (`safari-check` clean).
- Move code, do not rewrite it. When a function is split, keep its logic line for line; cleverness is out of scope.
- After each stage: `npm run check`, the area tests the stage touches, `snap:diff`; after stages C, D, E and F also
  the full test. Logs go to files.
- Do not publish, do not message the user. Leave `tools/lead_*.mjs` unchanged (fix only their imports if a file
  they import moves, and say so).

## Report

Per stage: done / not started, what was verified, numbers (check time, full test time, snap images compared and
failed, largest files before / after). Anything that turned out not to be behaviour-neutral, and any defect you
noticed but correctly left alone.
