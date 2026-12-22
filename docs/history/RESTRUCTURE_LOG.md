# v6 restructure — log

Read this first when resuming. Private history of every state: `git --git-dir=/tmp/v6.git --work-tree=<project> log` (only on the build machine).

## Stage A — safety net and fast feedback — DONE (22 Dec, 02:50)
- A1: `tools/lib/` (paths, browser, server, png, static). No absolute paths in tools/tests except the fallback folder for
  packages (`SIM_NODE_MODULES`); `package.json` scripts; `tools/v5lib.mjs` stays as a re-export for the lead's scripts;
  `tools/lead_*.mjs` untouched (they still name /opt/npm-tools). `tools/dev.mjs` is now `tools/peek.mjs`; `tools/smoke.mjs`
  only forwards to `tests/run.mjs`.
- A2: cube click = whole context box, zoom 1; Home = the stored action pose with its zoom (`engine.js` camView, recentre,
  baseOf). `cube` 84 checks, 0 problems. The other pictures are the same as v5 (232 compared with the frozen v5, 0 failed).
- **B0** = the build after A2; `snap/baseline/` (232 pictures), `snap/strings.baseline.json` (1376 keys + voice script hash).
- A3: `tools/snap.mjs` on a fake clock with seeded random: two runs give identical pictures; 66 s.
- A4: `strings:dump -- --check`. A5: `npm run check`: 40–66 s.
- A6: 22 areas in `tests/`, `tests/MAP.md`. Full run 10–12 min (before: smoke 1376 s + skip about 16 min, one after the other).
  Made faster without touching assertions: screenshots only with `--shots`; the 3D picture is drawn at 0.3 of its
  resolution; geometry areas run without CSS animations; `skip` holds the mouse on a fake clock.

## Stage B — strings — DONE (22 Dec, 03:05)
- `site/js/strings/` : shell, coach-common, intro, solder, frame, bottom, battery, case, wrap, tests, quiz, easy, handbook, safety,
  sandbox, inspect + `index.js` (merges them). `i18n.js` is the lookup code only (170 KB → 2.6 KB). The old files strings3,
  strings_easy, strings_quiz, strings_v5 are gone. 1400 definitions became 1376: 24 old texts that a later file replaced
  were dropped, so every key now exists once (`keys-audit --check` fails on a key in two files).
- Every `key@easy` is in `easy.js`; `key@hard` stands under its base key.
- Verified: strings identical to B0 (1376 keys × 3 × 3, voice script hash), check, snap:diff 232 / 0, areas levels, voice,
  shell, handbook, saves, checks, walk.

## Stage C — one camera module — DONE (22 Dec, 03:25)
- `site/js/camera/`: `cameras.js` (all authored directions, fixed places, framing constants — steps.js and engine.js have no
  camera numbers any more), `base.js` (state) → `subject.js` (what) → `pose.js` (where) → `index.js` (when; rules in plain words
  at the top), `view.js` (view offset, flights, orbit limits, projection, exact fit — `Stage` in scene.js extends it).
- The engine has `engine.cam`; it reports `reset / stepEnter / stepReady / camAction / stepFinished`, the UI
  `onFreeChange / workBegins / recentre`, the cube `cubeView / orbitBy`, the flip action `redirect`.
- Not used anywhere and dropped: `reframe()`. Marker ring sizing (`fitMarkers`) stayed in the engine (not a camera matter).
- `duplicateMethods` now also reports a method that hides one in another file of the same class chain.
- Verified: check, snap:diff 232 / 0 failed (largest difference 0.001 %), areas camera (766 checks), actions (356), cube (84),
  pointer, chapter1, sandbox; full run: ALL PASSED, 22 areas, 880 s (while other work ran on the machine).

## Stage D — one file per action type — DONE (22 Dec)
- `site/js/actions/`: `index.js` (registry), `base.js` (Action), `effects.js` (end states for jumps), `hold-solder.js` (shared by
  solder and tin), one file per type; each opens with what the learner does, which step fields it reads, what it writes.
  Largest: place.js 11 KB (was one file of 111 KB). `actions.js` is gone.
- Caught on the way: the lazy `import('./models.js')` in adjust.js needed `../`; the build failed, and the first test run had
  therefore used the previous stand-alone. Fixed and everything repeated on a fresh build.
- Verified: check, snap:diff 232 / 0 failed (0.001 %), areas pointer, checks, skip, sandbox, saves; full run: ALL PASSED, 22 areas, 1021 s (while stage E was being built on the same machine).

## Stage E — engine, UI, world, steps, CSS — DONE (22 Dec)
- `engine/` (base → levels → save → talk → flow → markers → tools → input → sandbox → inspect → modes), `ui/` (base → zones →
  menu → progress → dock → toolbar → tray → panels → popups, dom.js), `world/` (base → boards → pack → frame → bench →
  joints → wires → state) with `world/models/`, `data/` (chapters, ids, steps/<chapter>, sandbox). Method bodies moved by
  a script, not retyped. `index.js` of each folder explains the order. Every file has a header of 3–6 lines.
- `css/app.css` → base, stage, topbar, toolbar, panels, popups, menu, coach; the build takes list and order from index.html.
  Rules changed places, so the cascade was checked twice: every reordered pair with equal specificity and a shared
  property was analysed (3 real conflicts, solved by the choice of file), and the computed styles of every element and
  ::before/::after were compared old against new in all picture states at 1470×800 + 390×844, 844×390 + 500×900,
  820×1180 + 360×640: 835,731 comparisons, 0 differences.
- `keys-audit`, `safari-check` and `tests/MAP.md` follow the new paths. `tools/lead_*.mjs` import nothing that moved.
- Verified: check, snap:diff 232 / 0 failed (0.001 %), full run ALL PASSED, 22 areas, 885 s (other work running).

## Stage F — Prettier — DONE (22 Dec)
- `prettier.config.mjs` (120, single quotes), `npm run format`; `tools/lead_*.mjs` left out. Config is not a dotfile, because
  the archive leaves dotfiles out.
- Verified: minified JS bundle identical byte for byte before and after; minified CSS identical apart from spaces and letter
  case in values; duplicate-method and duplicate-key checks still catch planted faults; check 17 s; snap:diff 232 / 0 failed;
  full run ALL PASSED, 22 areas, 540 s (free machine).

## Stage G — docs — DONE (22 Dec)
- `docs/DEV_RU.md`, module table and commands in `README_RU.md`, file table and v6 section in `NOTES.md`, `package-lock.json`
  from a real `npm install`.
