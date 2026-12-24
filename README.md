# CubeSat Assembly Simulator (WSO)

An interactive 3D simulator for assembling the WSO 2U CubeSat kit. The learner goes through every step of the assembly
video by hand: picks tools, solders joints, strips and routes wires, sets the DC-DC voltage with a multimeter and closes
the case. Kazakh, Russian and English, three difficulty levels.

It is a plain static website: HTML, CSS and JavaScript modules, with three.js for the 3D. There is no framework and no
build step. **Edit a file in `site/`, push, and the site updates.**

> Русская версия: [`README_RU.md`](README_RU.md), подробное руководство разработчика: [`docs/DEV_RU.md`](docs/DEV_RU.md).

---

## Deploy on Vercel

One-time setup:

1. On [vercel.com](https://vercel.com), choose **Add New → Project** and import this GitHub repository.
2. Leave every setting as it is. Framework Preset can stay **Other** and Root Directory `./`, because
   [`vercel.json`](vercel.json) already tells Vercel what to do.
3. Click **Deploy**.

After that, every push to `main` updates the live site within a few seconds. Every other branch and pull request gets
its own preview URL, so you can check a change before it goes live.

What `vercel.json` does:

| Setting | Value | Why |
|---|---|---|
| `outputDirectory` | `site` | Only the `site/` folder is published. Docs, tests and tools stay private. |
| `installCommand`, `buildCommand` | `echo …` | Nothing is installed or built. The files in `site/` are served exactly as they are. |
| `framework` | `null` | No framework detection. |

> You can also host `site/` anywhere else that serves static files (GitHub Pages, Netlify, any web server). All paths
> inside it are relative, so it works from any URL or sub-folder.

---

## Editing

### Option A: in the browser, no installs

Good for texts, numbers and colours.

1. Open the file on GitHub (see [Where to change what](#where-to-change-what) below).
2. Click the ✏️ pencil, or press <kbd>.</kbd> to open the full web editor.
3. Commit. Vercel redeploys on its own.

### Option B: on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open <http://localhost:8765/site/index.html>. Edit any file in `site/` and refresh the page. No rebuild is needed.

> Don't open `site/index.html` by double-clicking it. Browsers block JavaScript modules on `file://` pages, so the page
> has to come from a server (`npm run dev`, or Vercel).

### Check before you push (recommended)

```bash
npm run check
```

This takes about 15 seconds. It checks syntax, missing translations and the Safari rules, builds the single-file version,
and then plays every step of the game in a headless browser. It expects Google Chrome to be installed. Without Chrome,
use Playwright's Chromium instead: run `npx playwright install chromium` once, then `SIM_CHROME_CHANNEL= npm run check`.

[`tests/MAP.md`](tests/MAP.md) lists the deeper tests to run for each part of the code, for example
`npm run test:pointer`. The full suite, `npm test`, takes 10–15 minutes.

---

## Where to change what

Everything the website uses is in `site/`. Each file starts with a short comment that says what it is responsible for.

| I want to change… | Go to |
|---|---|
| **Any text**: coach lines, buttons, labels | `site/js/strings/<topic>.js`. The quickest way to find a line is to search for the phrase. Each entry is `'key': ['Kazakh', 'Russian', 'English']`. |
| Text for the Easy level only | `site/js/strings/easy.js`, key `…@easy`. A `…@hard` key sits next to its base key. |
| Order of steps | `site/js/data/steps/<chapter>.js`. The order of the list is the order in the game. |
| Order of chapters, or the tools a chapter offers | `site/js/data/chapters.js` |
| What the learner does in a step | the `actions` field of that step in `site/js/data/steps/`. The top of each file in `site/js/actions/` lists the fields that action reads. |
| Camera angle for a step | `site/js/camera/cameras.js`, the entry with the step's `id`. Only the direction `p − t` matters; the game works out the distance. |
| Soldering and heating times, screwing, melting | `site/js/config.js`: `solder`, `screw`, `melt` |
| Voltages, soldering-iron temperature | `site/js/config.js`: `volt`, `iron` |
| How the difficulty levels differ | `site/js/config.js`: `levels`. To show a step only on some levels, give the step a `levels` field. |
| **UI colours and fonts** | `site/css/base.css`, the variables in `:root`. Colours that carry a meaning: `--act` (yellow, act here), `--ok` (green), `--no` (red), `--info` (cyan), `--sel` (white, selected); also `--scrim`, `--spot`, `--off`. The look is shared with the CanSat simulator, so change both. The same meanings on the 3D model: `MEANS` in `site/js/config.js`. |
| **Dark theme** | the `body[data-theme='dark']` block in `site/css/base.css`; the mat and the lights in `site/js/scene.js` (`setTheme`, `setEnv`) |
| WSO logo | `site/js/logo.js` |
| Which window sits on top of which | the order is set by the `--z-*` variables in `site/css/base.css`; the list of windows and how each one closes is in `site/js/ui/layers.js`. Don't write `z-index` numbers anywhere else. |
| The question window | `site/js/ui/ask.js`, styles in `site/css/popups.css` |
| Keyboard keys | `site/js/engine/input.js`, function `onKey`; the table the learner sees is `KEYS` in `site/js/ui/popups.js` |
| Hint texts | `site/js/strings/hints.js`; which hint appears when comes from each action's `hintPlan()` method and `site/js/engine/hints.js` |
| Main menu: buttons, languages, labels on the satellite | `site/js/ui/menu.js`, styles in `site/css/menu.css` |
| Look of one part of the UI | `site/css/`: `topbar`, `toolbar`, `panels`, `popups`, `menu`, `coach`, `stage` |
| Layout on different screen sizes | `site/js/layout.js` (the calculation), `site/js/ui/zones.js` (applying it) |
| Colours and materials of 3D parts | `site/js/world/models/materials.js` |
| Shape of a part | `site/js/world/models/`. Parts from the Fusion CAD model come from `site/assets/pack.json`, which `tools/pack.py` builds. |
| Where a wire runs | `site/js/world/wires.js` |
| Handbook cards | texts in `strings/handbook.js`; the list of cards at the top of `site/js/handbook.js` |
| Safety rules | texts in `strings/safety.js`; the list, levels and pictures in `site/js/safety_art.js` |
| Quiz questions | texts in `strings/quiz.js` (`.a0` is the correct answer); where each question appears in `site/js/quiz.js` |
| Free-build tasks | `site/js/data/sandbox.js` |
| The coach's face | `site/js/coach_art.js` |
| When the coach talks | `site/js/engine/talk.js`; the speech bubble in `site/js/coach.js` |
| Sounds and music | `site/js/audio.js` |
| Recorded voice-over | put the clips in `site/audio/` and list them in `site/audio/manifest.json`. The lines to record are in `dist/voice-script.csv`. |
| Page title, header, loading screen | `site/index.html` |

### Recipes

**Change a text.** Find the phrase in `site/js/strings/` and edit it in all three languages:

```js
'ui.next': ['Келесі', 'Далее', 'Next'],
```

Text changes go live as soon as you push. If you use `npm run check`, it will then report that the texts differ from
the saved baseline. That is on purpose, so no text changes by accident. To accept your change, run:

```bash
npm run strings:accept
```

This also regenerates the voice-over script in `dist/`.

**Add a text.** Add a key to the strings file for that topic, in all three languages, and use it in code as
`t('my.key')`. `npm run check` reports a missing language or a key that is defined twice.

**Add a step.**
1. In `site/js/data/steps/<chapter>.js`, add an object with `id`, `ch`, `env`, `focus` and `actions`. Copying a
   similar step is easiest.
2. In `site/js/camera/cameras.js`, add an entry with the same `id`. This entry is required.
3. Add the texts: `s.<id>.t` (title), `s.<id>.x` (explanation), `coach.step.<id>` (what the coach says) and
   `p.<id>.<action id>` (the task). `npm run check` lists anything missing.
4. If the step also belongs in free build, add a line to `site/js/data/sandbox.js`.

Learners' saves store step ids, so avoid renaming ids that already exist.

**Add a kind of action.** Create a file in `site/js/actions/` with a class that extends `Action` from `base.js`, and
register it in `actions/index.js`. Add its end state to `actions/effects.js`: the game uses it to rebuild the satellite
when someone jumps straight to a later step. Give the class a `hintPlan()` method that says what the Hint button shows;
its fields are described in `docs/DEV_RU.md`, section «Подсказки».

---

## Debugging

Useful URL parameters: `?lang=kk|ru|en`, `?level=easy|medium|hard`, `?step=<step id>`, `?debug=1`.
For example: `http://localhost:8765/site/index.html?lang=en&step=solder-reg`.

The browser console has a `__sim` object:

| Call | Does |
|---|---|
| `__sim.steps` | list of steps with their ids |
| `__sim.goto('solder-reg')` | jump to a step |
| `__sim.completeAction()`, `completeStep()`, `next()` | finish the current action or step, or move on |
| `__sim.setLang('en')` | switch language |
| `__sim.missingKeys()` | texts that were asked for but don't exist |
| `__sim.layoutReport()` | UI elements that overlap on screen |

The tests depend on `__sim`, so add to it freely but don't rename or remove anything. The full list is in
`docs/DEV_RU.md`.

---

## Project layout

```
site/                  ← the website; this is what Vercel publishes
  index.html             the page; the order of the CSS files here matters
  css/                   styles by area (base.css holds colours and fonts)
  js/main.js             start-up, loading the 3D parts, the __sim debug interface
  js/config.js           every number and assumption in one place
  js/data/               chapters, steps and free-build tasks (data only)
  js/strings/            every text in 3 languages
  js/actions/            what the learner does by hand: one file per kind of action
  js/engine/             game flow: steps, saves, levels, tools, free build, inspection
  js/camera/             where the camera looks and when it moves
  js/ui/                 menu, top bar, toolbar, tray, panels, pop-ups
  js/world/              the satellite and the bench; part shapes in world/models/
  assets/pack.json       3D parts exported from the CAD model
  fonts/, vendor/        web fonts; three.js r170
  audio/manifest.json    slot for recorded voice clips
dist/                  single-file offline version (npm run build) and the voice-over script
tools/                 build, checks, screenshot comparison, CAD packer (pack.py)
tests/                 automated tests by area; MAP.md says which to run after which change
snap/                  saved baseline of all texts (used by npm run check)
assets/                source CAD meshes and source fonts
ref/                   reference material from the assembly video
docs/                  developer guide (Russian), notes and open assumptions, project history
vercel.json            deployment settings
```

### Single-file offline version

```bash
npm run build
```

This writes `dist/CubeSat_Assembly_Simulator.html`, the whole game in one 3 MB file. It opens with a double-click and
works without internet, which makes it handy to send to a student. Rebuild it after making changes.

---

## Commands

| Command | Does |
|---|---|
| `npm run dev` | local server at <http://localhost:8765/site/index.html> |
| `npm run check` | quick check after any change (~15 s) |
| `npm run strings:accept` | accept intended text changes and regenerate the voice-over script |
| `npm run test:<area>` | tests for one area; see `tests/MAP.md` |
| `npm test` | all tests |
| `npm run snap`, `npm run snap:diff` | take screenshots and compare them with the baseline |
| `npm run build` | build the single-file version in `dist/` |
| `npm run format` | format the code with Prettier |

## Known gaps

- Safari has not been tested in a real browser, only by a static check. Play through it by hand on a Mac and an iPad.
- No one has listened to the sound and music yet. The coach's voice stays off until recorded clips exist.
- The list of assumptions about the hardware and the safety rules is at the end of [`docs/NOTES.md`](docs/NOTES.md).
  A domain expert still needs to review it.
