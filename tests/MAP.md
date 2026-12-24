# What to run after a change

Always: `npm run check` (well under a minute on a free machine). Then the areas below: `npm run test:<area>`, or several at once with
`node tests/run.mjs --only=pointer,skip`. For anything visible also `npm run snap && npm run snap:diff`.
The full set (`npm test`) is for the end of a round, not for every edit.

| Changed | Areas |
|---|---|
| `site/js/strings/`, `i18n.js` and any text | `npm run strings:dump -- --check` (lists what changed), `levels`, `matrix` when lines got longer |
| `site/js/data/` (steps: order, actions; free-build tasks) | `levels`, `actions`, `camera`, `pointer`, `sandbox`, `saves` |
| `site/js/actions/` | `pointer`, `skip`, `actions`, `checks`, `sandbox` |
| `site/js/engine/flow.js`, `base.js`, `modes.js`, `save.js` | `pointer`, `shell`, `levels`, `checks`, `sandbox`, `saves`, `guidance` |
| `site/js/engine/levels.js` | `levels`, `checks` |
| `site/js/engine/talk.js` | `guidance`, `pointer`, `voice`, `checks` |
| `site/js/engine/input.js` | `keys`, `layers`, `lines`, `pointer`, `skip` |
| `site/js/engine/tools.js`, `markers.js` | `pointer`, `skip`, `guidance`, `actions` |
| `site/js/engine/hints.js`, `hintPlan()` in an action, `strings/hints.js` | `hints`, `guidance` |
| `site/js/ui/layers.js`, `ask.js`, `popups.js`, `menu.js`, any new window | `layers`, `quiz`, `keys`, `shell` |
| `site/js/engine/sandbox.js` / `inspect.js` | `sandbox` / `inspect` |
| `site/js/camera/` | `camera`, `actions`, `cube`, `chapter1` |
| `site/js/scene.js`, `viewcube.js`, `overlay.js` | `camera`, `actions`, `cube`, `pointer` |
| a colour token or the dark theme in `css/base.css` | `matrix` (contrast, both themes), then look: `npm run snap`, `node tools/snap.mjs --theme=dark --out=dark` |
| `site/js/layout.js`, `site/css/` | `matrix`, `layers`, `quiz`, `mobile`, `camera`, `actions`, `guidance`, `safari` |
| `site/js/ui/`, `site/index.html` | `shell`, `guidance`, `matrix`, `mobile`, `handbook`, `chapter1` |
| `site/js/coach.js`, `coach_art.js` | `lines`, `coach`, `guidance`, `voice`, `checks` |
| `site/js/audio.js`, `voice.js` | `audio`, `voice` |
| `site/js/handbook.js`, `safety_art.js`, `quiz.js` | `handbook`, `chapter1`, `checks`, `levels` |
| `site/js/world/` (with `models/`), `fx.js`, `site/assets/` | `inspect`, `pointer`, `actions`, `shell` (pin counts) |
| `site/js/main.js`, `clock.js`, `config.js` | `layers`, `saves`, `shell`, `pointer`, `skip` |
| `tools/build-standalone.mjs` | `npm run check`, `safari`, `saves` |

Areas: walk (all steps × 3 languages), mobile, pointer (real mouse on every kind of action), inspect, shell (menu, pause,
continue), sandbox (free build), levels, checks (questions, gates, bring-up tests, flight), voice, audio, matrix
(22 window sizes in the light theme, 6 in the dark one; overlaps, clipping, framing, text contrast ≥ 4.5 : 1 —
`contrast.mjs`; `--theme=dark`, `--vps=390x844`), guidance, camera, actions (framing of every action), cube, skip (time-skip), chapter1 (mouse / touch
walk of the first chapter), layers (every window over every state, pause, monkey), quiz (every question at five sizes), keys (state × key
table), lines (the coach can be skipped at once), hints (three levels on every action), handbook, saves (old saves, no WebGL2), coach (drawing), screens, safari (static).
