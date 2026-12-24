# CubeSat Assembly Simulator — build notes

Interactive 3D rehearsal of the WSO 2U CubeSat kit assembly (7 chapters, 43 steps incl. 5 bring-up tests, a flight finale
and a fault-finding round; three difficulty levels; kk / ru / en; coach with voice).
Built with three.js r170, plain ES modules, no network access, no build step for `site/`.

## Files

Since v6 the code is split by responsibility; every file opens with what it owns and what it must not do. Russian guide for
whoever edits it next: `docs/DEV_RU.md`. File names in the v2–v5 sections below are the ones of their time (see v6 for
what moved where).

| path | what |
|---|---|
| `site/index.html` | entry; import map `three → ./vendor/three.module.min.js`; title + `claude:search` meta; order of the CSS files |
| `site/css/` | base, stage, topbar, toolbar, panels, popups, menu, coach (order fixed in index.html) |
| `site/fonts/Inter.woff2` | Inter, variable 400–800, the file of the CanSat simulator (Latin, Cyrillic incl. Kazakh, arrows; no «✕» — close buttons are drawn), licence beside it |
| `site/js/config.js` | all geometry/electrical facts, timings, levels and every assumption (see below), net colours, jumper colours |
| `site/js/data/` | chapters, `steps/<chapter>.js`, free-build tasks and faults — data only |
| `site/js/strings/`, `i18n.js` | every string in kk / ru / en by area; lookup (`t(key)` logs `missing i18n key` as a console error) |
| `site/js/actions/` | one file per action type, `base.js`, `effects.js` (end states used by `applyUpTo`), `index.js` (registry) |
| `site/js/engine/` | one class in parts: base, levels, save, talk, flow, markers, tools, input, sandbox, inspect, hints, modes |
| `site/js/camera/` | authored directions, subject, pose, when to move, view |
| `site/js/ui/` | one class in parts: base, zones, layers, menu, progress, dock, toolbar, tray, panels, ask, popups |
| `site/js/world/`, `world/models/` | one class in parts: base, boards, pack, frame, bench, joints, wires, state; shapes and materials |
| `site/js/layout.js` | fluid UI scale, zone layout, free rect (pure functions) |
| `site/js/scene.js`, `fx.js`, `overlay.js`, `viewcube.js` | renderer and lights, effects, HTML markers, view cube |
| `site/js/logo.js` | WSO lockup, same file as in CanSat |
| `site/js/coach.js`, `coach_art.js`, `voice.js`, `audio.js`, `clock.js` | coach, his drawing, recorded voice, sounds and music, game clock |
| `site/js/quiz.js`, `handbook.js`, `safety_art.js`, `diagrams.js` | questions, handbook, safety rules, diagrams |
| `site/js/main.js` | boot (loading screen, WebGL check, pack fetch, `claude.hot` snapshot), `window.__sim` debug API |
| `site/audio/manifest.json` | recorded voice clips, `"key|lang|level"` or `"key|lang"` → file in `site/audio/` (empty = text only) |
| `tools/` | `serve`, `build-standalone`, `check`, `snap` + `snap-diff`, `compare-v6` (camera and labels against an older build), `design-sheet` (CanSat and CubeSat side by side), `dump-strings`, `keys-audit`, `safari-check`, `export-voice-script`, `measure-audio`, `zip`; small helpers `peek`, `shot`, `allsteps`; `lib/` shared code; `lead_*.mjs` review scripts of the lead (paths of the build machine) |
| `tests/` | 27 areas, `lib.mjs` and `reach.mjs` (shared), `run.mjs`, `MAP.md` (what to run after which change) |

## Run and test

```
npm install && npm run dev      # http://localhost:8765/site/index.html   ?lang= ?level= ?step=<id> ?debug=1
                                # (?test=1 = paused render loop, used by tests)
npm run check                   # after every change
npm run test:<area>             # areas: tests/MAP.md
npm test                        # everything
npm run snap && npm run snap:diff
npm run build                   # → dist/CubeSat_Assembly_Simulator.html
```

The tests fail on any console error, page error, missing i18n key, request to another host, or a step that cannot be
completed. Real pointer interaction (Playwright mouse/keyboard, no `completeAction`) is exercised for every kind of action.

## How it is organised (for whoever edits it next)

* A step is data: `env` (bench mat / studio), `focus` (which top-level objects are visible), `enter`/`exit`
  ops and `actions`. Each action's end state is derived from its parameters (`effectsOf`) plus optional `effect`
  ops, so `engine.applyUpTo(i)` rebuilds the exact world for any step (every step change rebuilds; jumping via the
  chapter rail or `?step=` is therefore always consistent).
* World ops: `show/hide`, `pose <id> <poseName>`, `wire <id> <state>`, `wend strip|twist|tin`, `joints/joint`,
  `flux`, `screws`, `set <flag> <value>`. Poses are declared per object in `site/js/world/` (`sat` = assembled, `bench`,
  `benchFlip`, `mounted`, `wrong`, `mat`, `beside`…). Group local frames equal the satellite frame, so all CAD
  coordinates in `config.js` are used directly.
* Wires are defined by points attached to groups (`['pack', x, y, z]`), so they follow boards/packs when posed or
  exploded. Each wire has `net`, colour, `from`/`to` (shown in Inspect) and a fat invisible pick tube.
* Texts: `s.<step>.t|x|w|warn` (title, text, why, warning), `p.<step>.<action>` (checklist line), `m.*` mistakes,
  `n.*`/`d.*` part names and Inspect descriptions, `opt.*` choice labels, `tk.*` tick items, `dg.*`/`blk.*` diagrams.

## Simplified / not done / known issues

* **Rod step ("end plate")**: the approved caption says the rods go through the corner holes of the end plate. The
  top plate is put on last (case-top) and the bottom plate is worked on later in its own chapter, so the simulator
  shows the rods going through the **mid plate** (with Board 1). Check against the video.
* **Satellite orientation**: everything is assembled in the satellite frame (upright). The video builds parts of it
  upside down on the table; the simulator does not flip the whole satellite.
* **Board 2/3 headers**: placed and soldered "the same way as Board 1" with one tap (no separate soldering); their
  holes reuse the Board 1 header hole positions of the blank PCB.
* **Board 2/3 PCBs** are the CAD blanks (same hole pattern as Board 1): module footprints/silkscreen are drawn on
  top, so some unused holes are visible.
* **Capacitors** are procedural (the CAD caps have no polarity stripe); the CAD headers are used as single meshes (one
  colour for pins and plastic).
* **DC-DC adjustment** happens before the cells are inserted (spec order). The simulator simply shows the DC-DC
  powered for the measurement and does not model where the power comes from at that moment.
* **Battery block** is shown semi-transparent (x-ray) while inserting cells; cells drop in from above.
* **Wire routes** (BMS ↔ jack/switch/DC-DC, Board 1 ↔ DC-DC, jumpers) are hand-authored curves that avoid plates,
  rails and rods as far as I could check by eye; a few millimetres of overlap with printed parts are possible.
* **Power-on**: flow animation colours: 12 V red, 5 V orange, 3.3 V green, GND grey, signals (SPI cyan, I2C violet,
  UART amber) faster/thinner dashes. Telemetry values are fixed sample values, labelled as simulated.
* **Choice ghosts** are shown side by side above the target (so both options are clickable), then the chosen part
  flies into the real position.
* **Step back** returns to the *start* of the previous step (it must be redone); actions inside a step cannot be undone.
* **Mobile**: the jumper pin labels on 390 px are tight (vertical labels, 2.54 mm pitch); zooming in helps. The
  parts tray scrolls horizontally when it has many items.
* Tool models follow the pointer on desktop (mouse); on touch they appear only while a finger is down.
* The holes in the CAD Board 1 used for "+5V/GND pads" and the VIN/GND pin choice are assumptions (below).
* `?test=1` pauses the render loop; animations then complete only through `__sim.renderOnce()`/`completeAction()`.
* Performance on a real mid-range phone has not been measured (only headless software WebGL was available).
  Solder joints are instanced per joint set, header pins are instanced, screws are merged meshes; the finished
  satellite renders in about 330 draw calls / 91 k triangles. Rendering is on demand (only while something moves).

## v2 (client feedback, 20 Dec) — what changed

* **Game shell** — main menu on every load (rotating finished satellite, Продолжить with chapter · step · progress bar
  when a save exists, Новая сборка with in-page confirm, Свободная сборка, Осмотр спутника, Настройки). `?step=` /
  `?test=1` skip the menu. **Pause** (top-bar button, `Esc`, `P`; auto on tab hidden): overlay with Продолжить / Главы /
  Начать шаг заново / sound + volume / Настройки / В главное меню. Pausing freezes the game clock (`js/clock.js`):
  heat, solder fill, melt cooling, screws, idle timers, tweens, coach typing and audio. **Autosave** after every action
  (step + action + mistakes + settings); Continue resumes at the same step and action (partial progress inside one action
  restarts that action). Guided and free-build saves are separate slots; v1 saves are migrated.
* **Calmer screen** — chapter rail removed; compact progress header (chapter + 7-segment bar) opens the chapter drawer.
  Step card = title, ONE current task (large) + "Затем: …"; text, warnings, diagrams, full checklist, "why", video chip
  are behind «Подробнее» (the power-chain diagram stays visible in the step where tapping it IS the task).
* **Coach** (`js/coach.js`, original inline-SVG young engineer: calm / pleased / concerned / thinking + blink; name from
  `CONFIG.coach.name`). Desktop bottom-left with bubble; mobile at the top of the bottom sheet. Says the game opening
  (incl. the "microSD goes UNDER the board" warning), chapter start/end lines, a short intro per step, the flux note once,
  every mistake and hint, idle nudges after 10 s. **Before every choice** he asks the question + rule; options appear only
  when the question has finished (≥ 1.2 s or a tap), in a new random left/right order each time; a wrong pick plays the
  consequence and gates on «Понял»; a second wrong pick marks the right option green and explains again; a right pick
  gets one reinforcing line. Setting «Наставник: подробно / кратко» (кратко = questions, mistakes, hints only).
* **Soldering** — real timing: ≥ 1.0 s heat (0.75 s with flux), then 1.0 s for the cone to fill (cone grows visibly),
  ≈ 2 s good joint, > 3 s overheating; ring shows elapsed seconds ("1,4 с"); releasing before the cone is complete =
  cold joint. Solder is in the other hand by default (auto-feed); Space / button / second finger still work when the
  solder tool is toggled off. Silent sweep removed → after the first 3 hand joints of a multi-pin part the coach offers
  **«Перемотать остальные пины»**: a ПЕРЕМОТКА badge, joints forming one by one, counter "12 / 30" and a real-time clock
  (3 s per pin). BMP280 header (6 pins) is always fully by hand (tack → straighten → five more). **Flux is optional**: no
  flux step, no "no flux" mistake; flux tool still works and shortens the heat time; marked optional / not in the kit.
* **Pin counts / real layouts** — BMP280 now 6 pads (VCC GND SCL SDA CSB SDO) with a 6-pin header (v1 module was too
  narrow and clipped two pads). Every module: pads == header pins == footprint holes (smoke-tested). Board 3 follows
  `ref/frames3/b3_crop.jpg` (GY-521 top-centre, BMP280 left-middle, HMC5883L centre, BH1750 bottom-left, SHT3x
  bottom-centre, GPS right half upside down with the black underside and gold pads, 7-pin header at the bottom edge,
  silkscreen "ROCKET RISE ENGINEERING / Board 3 / Sensors / I2C UART"); its bench camera looks from the header edge like
  the photo. Board 2: microSD upper-left, LoRa lower-centre, helical antenna lower-left, 10-pin header on the right edge.
* **Sound** — on by default, synthesised WebAudio only (`js/audio.js`): UI click, snap, sizzle while heating, solder
  "tss", good tick, cold thud, overheat tone, strip snip, ratchet + seated screw, zap + thump, multimeter beep on entering
  4,90–4,99 V, switch click, power-on rise, LoRa blips, fast-forward whirr, coach pop, step chime, chapter melody.
  Context is created on the first gesture; toggle + volume in settings / pause / top bar; suspended while paused.
* **Free build** — menu → Свободная сборка: bench with the "Что осталось" list in four categories, «Включить и
  проверить», «Спросить наставника». Each guided build step is a task with physical prerequisites (`SANDBOX` in
  `steps.js`; refused tasks are explained by the coach). The world is replayed from the SET of finished tasks in
  canonical order plus accepted wrong choices. Allowed faults: regulator reversed, capacitor reversed, ESP32 USB inward,
  microSD on top, LoRa turned, GPS not upside down, antenna ceramic-down, cell reversed, OUT+/OUT− swapped, DC-DC left at
  5,99 V (task skipped) or confirmed outside 4,90–4,99 V, louvre panel upside down. Power-on diagnosis: missing power-path
  tasks → "not finished"; faults → the coach lists each one (what burns / does not work), the parts are highlighted
  (sparks for "burn" faults) and the task shows «ошибка · переделать»; clean → normal power-on finale. Any finished task
  can be redone.
* **Timecodes** +48 s everywhere (chapters 00:00 / 01:34 / 10:45 / 13:57 / 16:33 / 25:23 / 32:55).
* `window.__sim` additions: `openMenu() startGuided(fresh) startSandbox() pause() resume() coach (text, mood, blocking,
  busy, history) ack() tapCoach() flushCoach() answer(ok) action() sbxTasks() sbxStart(id) sbxPower() sbxFaults()
  strings(prefix) freezeLoop()` (the v1 `pause(p)` that froze the render loop is now `freezeLoop`).
* Smoke test additions (`--only=shell|sandbox|mobile` too): menu without/with save, pause freezes a running heat timer,
  «В главное меню» keeps the save, reload + Continue resumes step and action, every `coach.*` key in 3 languages, pin-count
  rule, question before clickable options, wrong pick → «Понял» gate → retry, second wrong pick → reveal, 2 s hand joints,
  early release = cold, BMP280 without skip, time-skip overlay and completion, sandbox (a) shuffled valid order → clean
  power-on, (b) three deliberate faults → exactly those three, (c) prerequisite refused with a reason; v2 mobile screens.

### v2 simplifications / known gaps
* Free build uses the **minimum acceptable** form from the spec: free task order within prerequisites + accepted wrong
  choices + diagnosis. It is a task list per category, not a free parts tray where any part can be dropped anywhere.
  Not modelled as sandbox faults: BMS taps on wrong pads, jumper on a wrong pin, cold joints left in place (those stay
  guided-style refusals in free build).
* Redoing a task while later tasks are done replays the world without that task during the redo (can look odd for a
  moment); after finishing, the canonical replay is consistent again.
* Coach text is typed fast; long chains (game opening on a choice step) can take ~15 s before the first question —
  tap the bubble to skip ahead.
* Free-build task names reuse the guided step titles ("Как ставится pin header" etc.).
* The sandbox test (b) inserts the reversed cell through the action's own insert path from JS (not by screen clicks);
  the guided reversed-cell refusal is covered by real pointer clicks.
* Mobile: the coach bubble takes the top of the bottom sheet; on long Kazakh lines the sheet needs a scroll to reach the
  task buttons.

## v3 (client feedback round 3) — what changed

**Next.** One big «Далее / Келесі / Next» button, alone in the bottom-right corner of the screen (desktop and mobile),
no longer inside the card. Locked (dim navy, lock icon) while the step, its understanding check or an unheard coach
line is open; tapping it locked makes the coach say what is left. Unlock = yellow + pulse + sound. Layout: progress
top-left, task card top-right, coach bottom-left, tools bottom-centre, Next bottom-right; Back / Hint stay small in
the card. Mobile: the sheet keeps 84 px free at the bottom so Next never hides the last line.

**Coach voice** (`voice.js`). Per line: recorded clip from `audio/manifest.json` → Web Speech API with the best
installed voice of the language (prefers natural/neural/online/Google/Microsoft names; ru-RU, en-US/en-GB, kk-KZ;
Kazakh is NEVER read with a Russian voice — without a kk voice it stays text) → text only. Rate 0.92 (slow 0.8),
pitch 1, 0.25 s between sentences, mouth animates, bubble text follows boundary events (or an estimate), replay
button. Pause cancels the current sentence and resume restarts it. Settings: voice on/off, speed normal/slow;
master sound off = voice off. Starts only after the first tap/key (browser rule).
*Recorded clips:* run `node tools/export-voice-script.mjs` → `dist/voice-script.csv` (1 893 lines), record, put the
files in `site/audio/`, list them in `site/audio/manifest.json`, e.g. `{"coach.step.frame-rods|ru": "frame-rods_ru.mp3",
"coach.step.battery-volt|kk|easy": "volt_kk_easy.mp3"}`. Lines with "|" are split as `key#0`, `key#1`… exactly like
the CSV. The standalone build inlines the manifest (clips must sit next to the HTML in `audio/`).

**Understanding gates.** Step intro, choice questions and mistake explanations are "listen first": the first time
they cannot be skipped (options, tools on targets and Next stay locked) until spoken, or — text only — for 1 s per
18 characters (min 1.5, max 7 s), with a thin progress line on the bubble. Already-heard lines are skippable.
After each key idea a "why" check (one question per idea, 2 answers medium / 3 hard, shuffled, from a pool of two;
wrong → calm explanation behind «Понял» + a different question on the same idea). Chapter recap gate at the end of
every chapter (easy 1, medium 2, hard 3 questions) opens the next chapter. Anti-spam: 3 wrong clicks within 10 s
(choices, pads, pins, answers) → «Давай не наугад. Послушай ещё раз.» + the explanation replayed unskippably.
Hard: predict-first (DC-DC target, VIN after power-on). End screen lists "Что ты теперь знаешь" from passed ideas.

**CubeSat, not soldering.** Mission briefing (1U = 10×10×10 cm, this kit 2U 100×100×194 mm, what it measures, flies
on a balloon) with a tappable subsystem map (Structure, Power, Flight computer, Radio + storage, Sensors + GPS)
that lights the parts in 3D. Chapter intros name the subsystem. Bring-up tests: `test-sensors` (sensor playground:
hand/breath/tilt/magnet/height/antenna-down → match six read-outs to sensors), `test-brain` (bus names onto the
10-pin and 7-pin headers; medium/hard), `test-radio` (one packet sensors → ESP32 → LoRa → ground, choose I2C/UART/SPI
per hop; easy taps the next block; CSV row to microSD), `test-power` (probe cells → DC-DC → regulator in order),
`test-functional` (simulated serial monitor over USB: OK / NO ANSWER per module from the jumpers really connected —
fails before the Board 3 jumpers, passes after). Flight finale (balloon; climb then descent and landing; live
altitude/pressure/temperature charts, GPS track, LoRa packets with RSSI, microSD rows; 1/2/3 questions read from
the data). Find-the-fault round: medium 1 satellite, hard 3, easy none. Chapter «Пайка плат» → «Сборка плат».
All read-outs are labelled as simulated example data.

**Difficulty levels** (picker cards on «Новая сборка» and first «Свободная сборка»; saved; shown in pause;
changeable in settings from the next step; old saves → medium): see the table below. Implementation: `levels` on
steps/actions, strings `key@easy` / `key@hard` falling back to `key`, `CONFIG.levels`.

| | easy (1–4) | medium (5–7) | hard (8–11) |
|---|---|---|---|
| soldering | tap-and-watch, time-skip always, «real iron only with an adult» | 1 hand joint + skip (BMP280 header fully by hand) | 3 hand joints + skip |
| strip / tin / tack | automatic | by hand | by hand |
| wiring | match colours | labels | labels |
| DC-DC | needle gauge, green zone, no numbers | digits | digits + predict first |
| checks | 2 answers with pictures, about half the ideas | 2 answers, every idea | 3 plausible answers |
| hints | ghost + reveal | ghost + reveal after 2 misses | no ghost until Hint, no reveal (explanation replays) |
| bus diagrams / names | hidden | in Details | in Details + bus test |
| fault round | — | 1 satellite | 3 satellites |

**Facts updated** (approved captions + client addendum): battery pack arrives unsoldered (three 18650 in the holder,
BMS 3S, step-down DC-DC); cells go in by polarity first; then the DC-DC is set BEFORE any pack soldering — input
pressed onto the battery contacts by hand (new `press` action), meter first shows 12,19 В, turned down to 4,90–4,99 В
(ideal 4,95); only then the pack is soldered cells → BMS → switch → DC-DC → Board 1; the last battery step only puts
the pack into the lower section. GPS: new U.FL action (press the plug straight onto the socket until it clicks, don't
pull the cable). Every pin-soldering step: «Не жалей припоя: каждый контакт полностью заливай припоем»; the joint
samples are now good / cold / bridge (the "too much solder" sample and its text are gone; `m.noflux` removed).
The invented v2 line about cells being dangerous during soldering is removed. Timecodes from
`ref/video_timecodes_latest.txt` (chapters 00:00, 01:34, 10:45, 14:27, 17:10, 26:29, 34:02).

**Tests added** (`tools/smoke.mjs`): full walk of every level (ru + kk/en/kk) answering every check; easy never shows
a decimal voltage, a bus name or a bus diagram (card, quiz and everything the coach said); hard has 3-answer checks
and a 3-satellite fault round, medium 1; Next locked before the check (and in the bottom-right corner, not in the
card), locked tap explains; wrong answer → gate → different question on the same idea; chapter gate blocks then
opens; anti-spam triggers; sensors react and a wrong match is refused; serial monitor fails/passes by jumpers;
flight runs; voice with a stubbed speechSynthesis (sentence order, ru-RU voice, cancel on pause, resume, manifest
clip beats TTS, no Russian voice for Kazakh) and with no speech API at all (text only, unskippable first listen,
heard lines skippable); level picker; screenshots `shots/v3_desk_*` and `shots/v3_mob_*` of every v3 screen.

### v3 simplifications / known gaps
- Voice quality depends on the voices installed on the device; Kazakh TTS voices are rare, so Kazakh is mostly
  text until clips are recorded. No clips are recorded yet (manifest empty).
- Easy-level lines exist for every step intro, chapter start, choice question/rule and check; mistake messages
  (`m.*`) and Details texts are shared with medium (no decimals or bus names appear on easy, checked by the test).
- The fault round shows the symptoms in words and on the satellite only for "burn" faults (smoke); the hidden
  fault is not drawn as a visible defect in 3D (the learner reasons from the symptoms).
- Flight: the satellite stays in view and sways; the climb is shown by the charts, not by moving the model.
- Sensor read-outs, serial messages, flight data and RSSI are illustrative simulation values, labelled as such.
- On mobile the corner Next sits over the bottom of the sheet (the sheet scrolls 84 px further so nothing is hidden).

### Questions for the client (v3)
1. When exactly do the cells go into the holder relative to the soldering of the pack? The sim follows the captions:
   cells by polarity first (needed to set the DC-DC), then the pack is soldered with the cells in place.
2. Launch vehicle: set to a balloon («шар») per the client; the flight profile is generic (climb, descent, landing)
   with example numbers (`CONFIG.mission`: 1200 m example peak). Should we show a real altitude or keep it generic?
3. Functional-test assumption: a module answers on the serial monitor when its bus pins + GND + any power pin
   (+5V or 3V3) are jumpered (`CONFIG.functional`). Is that how the real firmware reports?
4. A recorded voice for the coach (especially Kazakh) — who records it? The CSV is ready.

## v3b — audio round (effects audible, generative background music)

**Why the sound "disappeared".** Nothing was broken: the context ran and every call passed, but the effects were
mixed at 0.02–0.05 × master 0.7 (peaks around −30…−40 dBFS) and are sparse, so once the voice was off there was
almost nothing to hear; on iPhone the ring/silent switch also mutes Web Audio.

**What changed** (`site/js/audio.js`, rewritten):
- Buses: `sfx` + `music` → DynamicsCompressor (threshold −14 dB, ratio 6, knee 6, attack 3 ms, release 250 ms) →
  `master` → destination. Effects re-voiced soft (sine/triangle only, no square waves; short linear attacks,
  exponential decays, 3 ms fade on noise bursts, loops fade in/out) and raised to the targets below.
- The context is unlocked by EVERY first gesture anywhere (capture-phase `pointerdown`, `keydown`, `touchend` on
  `document`), resumed on later gestures and when the tab becomes visible again.
- iOS silent switch: on unlock a looping, real silent 8-bit WAV (built in code as a `data:` URI, `playsinline`) plays
  in an `<audio>` element so Web Audio goes to the media channel; it stops on pause / sound off. Feature-detected.
- Music (`Music` class): generative, original, D major — Dmaj9 → Bm9 → Gmaj9 → A6/9, 16 s per chord with 5 s
  fades and 6 s release; pad = two sines ±4 cents with a faint triangle component (one periodic wave) through a
  900 Hz low-pass swept ±250 Hz by a 0.05 Hz LFO; sub sine an octave below the root with slow tremolo; "stars" =
  bell notes (sine + faint octave) from D-major pentatonic in octaves 5–6 every 3–8 s (never closer than 1.5 s) into
  a 0.42 s / 40 % feedback delay low-passed at 2.5 kHz; generated 3.5 s impulse response in a ConvolverNode, 35 % wet.
  Look-ahead scheduler (every 250 ms, 1 s ahead) on `ctx.currentTime`; every voice has a scheduled stop and is
  disconnected when finished; after a long gap it restarts without a pile-up.
- Music fades in over 3 s after the first gesture, ducks −4 dB for 0.8 s when the coach starts a bubble and on
  important sounds (warn, zap, power-on, step done, chapter melody), fades out over 1.5 s on pause / music off /
  sound off, and plays seamlessly across menu, game, Inspect and free build. Next unlock has its own chime.
- Settings and pause menu: «Музыка / Музыка / Music» on/off (default on) and «Громкость музыки / Музыка дыбысы /
  Music volume» (default 35 %). Persisted in the save; old saves get the defaults. The top-bar sound button mutes
  everything (muted icon, `aria-pressed=false`).
- Kept from the lead: TTS off (`CONFIG.voice.tts = false`, `Voice.usable()`), hidden voice rows, forced TTS in the
  voice test, mobile CSS, `engine.unitV()`.

**Measured** with `node tools/measure-audio.mjs` (OfflineAudioContext renders in headless Chrome with the game's own
graph code, 48 kHz, default settings: master 70 %, music 35 %; also run inside `tools/smoke.mjs --only=audio`):

```
music (60 s, default 70 % master / 35 % music): peak -13.9 dBFS, RMS -27.7 dBFS, centroid 304 Hz, DC 3.2e-7, max step 0.012, NaN 0
  5 s windows (dBFS): -27.7 -27.1 -28.9 -28 -27.9 -28.4 -26.9 -27 -26.9 -28.7 -27.4  → max deviation 1.3 dB
  nodes: 93 after scheduling 60 s at once; live scheduling for 3 min → peak 45, end 41
effects (peak / RMS dBFS):
  click         -12.7 /  -22.4   max step 0.035
  tick            -17 /  -26.6   max step 0.018
  snap            -11 /  -22.6   max step 0.249
  tss            -8.6 /  -19.6   max step 0.405
  good          -12.2 /  -22.3   max step 0.048
  thud            -12 /    -21   max step 0.004
  warn           -8.2 /  -20.3   max step 0.019
  snip          -13.1 /  -23.7   max step 0.237
  ratchet        -8.1 /  -20.1   max step 0.485
  seated        -13.4 /  -24.9   max step 0.171
  zap            -7.5 /    -19   max step 0.359
  beep          -13.4 /  -22.5   max step 0.056
  switchClick   -11.9 /  -23.3   max step 0.246
  powerOn        -9.9 /  -19.2   max step 0.012
  lora          -12.7 /  -23.3   max step 0.094
  pop           -13.3 /  -22.5   max step 0.02
  unlockNext    -11.7 /  -22.5   max step 0.05
  done           -9.5 /  -20.4   max step 0.058
  melody           -8 /  -19.1   max step 0.039
typical (median) effect peak -11.9 dBFS; music RMS sits 15.8 dB below it
ALL AUDIO TARGETS MET
```
Targets (spec §1–§3), all met: music peak < −6 dBFS (−13.9), centroid 300–1200 Hz (≈ 300–340 Hz between runs — soft),
no NaN, DC ≈ 0, largest sample step 0.012 (no clicks; limit 0.2), every 5 s window within ±6 dB of the mean (±1.3 dB);
typical effect peaks −13…−8 dBFS (median −11.9), loudest (zap) −7.5 dBFS (< −6); music integrated RMS 14–18 dB under
the typical effect peak (15.8 dB). Live music nodes stay ≤ 45 over 3 simulated minutes (15 fixed + 2 overlapping
chords × 13 + stars × 2). The "max step" of noise-based effects (snap, tss, ratchet, zap…) is the natural
sample-to-sample spread of filtered noise, not a click; only the music and tonal sounds are held to the 0.2 limit.
The numbers vary by a few tenths of a dB between runs because the noise, the impulse response and the star melody
are random.

**Tests added** (`--only=audio`): context unlocked by a click on a plain HTML button (not the canvas) and music fades
in; music toggle off fades out; volume slider sets the bus gain; music settings persist across reload; pause →
music gain 0 and keep-alive stopped, resume → back; sound button mutes music; 3 simulated minutes of scheduling keep
the node count bounded; `AudioContext` undefined → zero errors; offline measurement targets.

**Not done / limits.** Nobody has listened: the levels are verified only by measurement. The iOS silent-switch
workaround follows the known technique but could not be tested on a real iPhone here. Node count peaks at 45 rather
than 40 (two overlapping chords during each cross-fade).

## v4 — "the game leads you": responsive layout + guided flow (client, 21 Dec)

**Presentation model.** Every moment is one *beat*, derived at run time from the existing step data
(`engine.beat`): **say** (a coach line that must be heard or tapped through — step openings, questions, mistake
explanations), **do** (the current action), **ask** (understanding checks / predictions / flight questions as a
pop-up), **reward** (step complete). The content (steps, levels, gates, facts) was NOT re-authored; the stage
director (`ui.onBeat` → `engine.reframe`) lays out the screen and moves the camera on every beat change.
- *say* = visual-novel mode: half-body coach portrait bottom-left (≈ 34 / 28 / 20 % of the viewport height on easy /
  medium / hard), wide dialogue box with name plate, large type, tap / click on the stage / Space / Enter continues
  (step openings are now "tap to continue" gates; the v3 listen-first rule still applies). Tools, tray and Next are
  hidden; the camera frames the subject in the free area above the dialogue; a spotlight overlay dims the rest.
  One reply prompt per step on easy/medium: «Понятно / Объясни ещё раз / А зачем это?» (easy: no "why"; hard: none).
- *do* = the coach shrinks to an avatar + objective pill (the ONE current task + counter, Back / Hint / "?").
  Only the tools this step uses are shown. One call to action: if the needed tool is not in hand only that tool is
  highlighted and the targets wait (dimmed); once taken, the targets pulse. Pointer coach: an animated hand shows
  the gesture at the exact target (tap, press-and-hold, drag tray → place, pin-to-pin for wires/jumpers, circle for
  the pot) on the first use of a gesture (every time on easy, never on hard), after 5 s idle (12 s on hard) and on
  Hint; at 12 s the coach leans in with a hint and the camera re-frames. A wrong click always gets a worried line.
- *ask* = centred modal pop-up inside the free area; the coach bust and his line sit in the pop-up header; a shield
  makes the stage unclickable. Wrong answer → explanation (gate) → a different question, as in v3.
- *reward* = the step's parts glint, the satellite widget advances, Next (bottom-right) unlocks with pulse + chime.
- The right-hand step card is gone. Title → title card at each step opening (bigger for a chapter's first step);
  task → objective pill; why / details / diagram / video time code / checklist / Back / Hint / Recentre → the "?"
  help pop-up; action controls (dials, toggles, sensor playground, flight dashboard, serial monitor, end screen) →
  a compact controls panel at the right of the stage (a zone, not a text column).
- Progress widget: a small satellite silhouette top-left filling chapter by chapter + chapter name (opens the drawer).
- Coach art: new original half-body portrait (same person as the round avatar) with poses neutral / explaining /
  pointing / thumbs-up / thinking (also used for "leaning in") / worried, blink, idle breath, mouth moves while
  talking; the round avatar is used in the objective pill and the pop-ups.
- Sounds: soft whoosh on camera fly-ins, pop on pop-ups; music ducks on every coach line. Voice stays off.

**Responsive system** (`site/js/layout.js`). `--ui = clamp(11 px, min(1.05 vw, 1.8 vh), 22 px)` drives type, buttons,
portrait, dialogue, tools, tray tiles, pop-ups. `computeLayout()` (pure numbers) places zones that cannot intersect:
top band; bottom band [coach | tray over tools | Next] on landscape; stacked [coach / tray / tools + Next] on phones;
left-side dock on phone landscape (height < 480); controls panel at the right; Inspect panel at the left. Classes:
wide, laptop-short (< 720 px high), tablet portrait, phone, phone landscape. Heights of the dialogue/coach are
measured and only grow within a step (no camera jumps between lines). The **free rect** (stage not covered by any
UI) is handed to the camera: `setViewOffset` puts the optical centre in it and `stage.framePose()` iteratively fits
the subject box (current action targets, else the step's primary object, visible meshes only) to 62 % (say) /
78 % (do) of it, along the authored camera direction. Overlay markers and labels outside the free rect are hidden.
Tray: tiles wrap into up to two rows and page with ◀ ▶ (+ page dots, wheel, swipe); the selected part's page is kept
in view; drag & drop works from any page. Touch targets ≥ 44 px on coarse pointers, ≥ 40 px otherwise.

**Measured layout report** (`node tools/smoke.mjs --only=matrix`, 14 viewports × 14 scenes, ru + kk on three;
details in `shots/v4_matrix/report.json`, contact sheets `shots/v4_matrix/sheet_<vp>_<lang>.jpg`):

| viewport | class | --ui | free rect in `do` | focus share say / do | tray (7 parts) | problems |
|---|---|---|---|---|---|---|
| 1024×600 | laptop-short | 11.0 | 1008×389 | 0.61 / 0.77 | 2 pages | 0 (ru, kk) |
| 1180×640 | laptop-short | 11.5 | 1164×424 | 0.61 / 0.77 | 1 page | 0 |
| 1280×720 | wide | 13.0 | 1262×489 | 0.61 / 0.77 | 1 page | 0 |
| 1366×768 | wide | 13.8 | 1346×526 | 0.61 / 0.77 | 1 page | 0 |
| 1440×900 | wide | 15.1 | 1418×643 | 0.61 / 0.77 | 1 page | 0 (+ resize mid-beat → 1024×600 → 844×390 → back: 0) |
| 1512×982 | wide | 15.9 | 1490×716 | 0.61 / 0.77 | 1 page | 0 |
| 1728×1117 | wide | 18.1 | 1702×820 | 0.61 / 0.77 | 1 page | 0 |
| 1920×1080 | wide | 19.4 | 1892×764 | 0.61 / 0.77 | 1 page | 0 |
| 2560×1440 | wide | 22.0 | 2530×1118 | 0.61 / 0.77 | 1 page | 0 |
| 1024×768 | wide | 11.0 | 1008×538 | 0.61 / 0.77 | 1 page | 0 |
| 768×1024 | tablet portrait | 11.0 | 752×716 | 0.60 / 0.77 | 1 page | 0 |
| 844×390 | phone landscape | 11.0 | 474×264 | 0.61 / 0.77 | 3 pages | 0 (ru, kk) |
| 390×844 | phone | 11.0 | 374×476 | 0.61 / 0.78 | 2 pages | 0 (ru, kk) |
| 360×640 | phone | 11.0 | 344×258 | 0.61 / 0.78 | 2 pages | 0 |

Checks per scene: no two zones intersect (top, coach, tools, tray, Next, panel, pop-ups); everything inside the
viewport; no clipped text in buttons / dialogue / tray tiles; minimum hit sizes; pop-ups only over the stage;
every marker/ghost/label inside the free rect; focus centre inside the free rect and 15–112 % share; canvas aspect
= viewport aspect; every tray part reached through ◀ ▶ and the last one activated; full-screen screens (menu, pause,
level picker) fit or scroll. Scenes: say with small focus, Board 3 (fullest tray), BMS wires (tools), jumpers,
question pop-up, wrong-answer explanation, help pop-up, sensor playground, flight finale, pause, main menu, level
picker, free build, inspect.

**Guidance proof** (`--only=guidance`): card gone; say beat = visual-novel + spotlight + focus framed; tap on the
stage continues; exactly one call to action in every checked moment of six steps (tool OR target); pointer
gestures drag (Board 3), pin (DC-DC press wires, jumpers), hold (melt); 5 s idle → pointer demo, 12 s → lean-in
hint; wrong click → worried coach; question = modal pop-up with the stage shielded. All earlier sections (levels
walk × 3 levels × 2 languages, gates, audio, free build, inspect, voice) stay green.
Real-time sequences (say → do → ask → reward, not test mode) for desktop 1280×720 and phone 390×844 are in
`shots/v4_seq/`. Camera fly-in frame time in software WebGL (SwiftShader, headless): desktop avg 65–93 ms, max
133–183 ms; phone avg 35 ms, max 67 ms — no long stalls; on real GPUs this is a fraction of that.

**Simplified / partial in v4**
- Beats are derived from the existing step data (coach lines, actions, checks), not re-cut into a new authored beat
  list in `steps.js`; per-beat `focus`/camera is automatic (action targets, else the step's primary object) along
  the authored camera direction. `show` cut-scenes (letterboxed consequence / "how it works" moments) are not built
  as a separate beat type; the existing consequence effects (short circuit, drop on louvres, power flow) play as
  before. Chapter completion has no special silhouette/badge moment beyond the melody, title card and widget.
- Choice questions on 3D ghosts are asked in the visual-novel dialogue, then the ghosts appear (they do not use the
  pop-up-then-dock sequence).
- Inline pictures inside the dialogue are not added (diagrams live in the "?" pop-up and the controls panel).
- 3D labels scale with `--ui` and hide outside the free rect, but there is no collision push between labels.
- The free rect excludes the whole bottom band, so on very wide screens there is unused space beside the dialogue.
- The controls panel may scroll internally when its controls are taller than the stage (e.g. sensor playground on
  phones); the dialogue never scrolls.
- The pointer-input proof is the existing real-mouse test set (many steps across the soldering, frame, battery and
  case chapters) plus the guidance test, not one complete chapter played start to end with the mouse only.

## v5 — coach redrawn, camera composed, view cube, time-skip back, stand-alone first, safety, handbook

**Coach (§1).** One original drawing on a fixed face grid (`site/js/coach_art.js`, viewBox 0 0 260 300): eyes on the
face mid-line, nose between eyes and mouth, mouth in the lower third above the chin, ears level with eyes–nose, neck
joined under the jaw, arms from the shoulders. Six poses (neutral, explain, point, pleased, thinking, concerned) ×
four expressions × three mouth shapes × blink — every state is a pre-drawn shape switched by `display`/`d`
attributes; nothing on the face is moved with CSS. Proof: `node tools/coach-proof.mjs` (144 states, geometric
check: mouth/nose inside the head, mouth below the nose and above the chin, eyes above the nose and on the mid-line,
ears level, neck under the jaw, hands on their sleeves) → contact sheets at 420 / 200 / 56 px in `shots/v5_coach/`;
live captures (say / do / ask pop-up at 1280×720, 1728×1000, 390×844) in `shots/v5_coach/live/`.

**Camera (§2).** Base pose per step = the authored v3 viewing direction with the step's whole subject (`subject` or
`focus` list; the whole satellite in the opening) fitted by bisection to 86 % of the camera rect (7 % margin) and
centred; the orbit pivot is the subject centre. The camera rect is the part of the stage that stays free in BOTH the
dialogue and the work layout of the step (both are measured at step start), so advancing the dialogue never re-zooms;
when a side panel opens, only the optical centre eases over (0.45 s). The camera moves only on a step change, an
authored direction change inside a step, when the subject grew or a target would be outside the view, a detail focus
(kit check: detail ≤ 46 % of the rect, eases back after 2.4 s), Recentre/Home, a view-cube click, or the learner's
own orbit/zoom (a plain tap is not a move). After the learner moves the camera nothing snaps it back until the step
changes or Home. Zoom limits: the subject from filling the rect to about 18 % of it. Touch: one finger orbits, two
fingers pinch-zoom (and rotate), panning is off. Proof: `node tools/v5-camera.mjs [--file]` — every step on medium,
first beat and every do beat, at 1470×800, 390×844, 1024×600, 1728×1000 (margins ≥ 6 %, centre ≤ 8 %); stage click in
`say` moves nothing; orbit drag keeps the subject centre within 3 px; Home returns the base pose; detail focus
centred ≤ 50 %; every pick marker of five steps clicked at its projected position at three viewports; exact ray hits
on front-facing triangles. First frame of every step (stand-alone, 1470×800): `shots/v5_steps/`.

**View cube (§3).** `site/js/viewcube.js`: SVG cube drawn with the camera rotation (orthographic), faces labelled in
the current language, 3×3 regions per face (face / edge / corner), X red · Y green · Z blue with Z up (three.js →
Fusion: X = X, Y = −Z, Z = Y), Home button, drag to orbit, hover highlight, touch. Own layout zone (top-right of the
stage; a column on landscape, a row on portrait), sized with `--ui`; shown in do beats, Inspect and free build,
hidden in dialogue and under pop-ups. Proof: `node tools/v5-cube.mjs` (6 faces, 4 edges, 2 corners × 3 steps × 2
viewports within 1°, subject fitted, Home, drag, drawn front face = camera) → `shots/v5_cube/`.

**Time-skip (§4).** «Перемотать остальные пины» is a large button directly under the objective pill (coach card);
medium after 1 hand joint, hard after 3, easy fast-forwards by itself after the first tapped joint; the BMP280 header
(and the two-pin tack row) stays fully by hand on medium/hard. ПЕРЕМОТКА badge, counter, real-time clock and whirr as
in v3b. Proof: `node tools/v5-skip.mjs --levels=medium|hard|easy` — real mouse/touch on every multi-pin solder action
at 1024×600, 1470×800, 390×844 (button visible, unobstructed, not clipped, completes the joints) → `shots/v5_skip/`.

**Stand-alone first (§5).** The proofs above, the matrix and the walk run against
`dist/CubeSat_Assembly_Simulator.html` (`--file` / `--url=file://…`). Matrix now 22 viewports incl. 1280×680,
1440×780, 1470×800, 1512×860, 1728×1000, 1920×960, 2560×1300, 3440×1300, with a subject-centring check per scene and
the new scenes (hotspots, safety, handbook ×3) → `shots/v5_matrix/`. `--ui` cap raised to 24 px; the dialogue band is
limited to about 70 characters per line and centred with the coach. Old saves: v1–v4 shapes continue where they
were (unlocked index moved up by one for the inserted safety step); malformed parts reset with a short notice
(`tools/v5-saves.mjs`, fixtures inside). No WebGL2 → the three-language message on the loading screen.

Safari precautions (Safari itself was NOT run — only Chrome/SwiftShader here):
- `tools/safari-check.mjs` (part of smoke `--only=v5`) scans site/ and the built file: no `:has()`, no `safe`
  alignment, no CSS nesting, no `inset` shorthand, no dvh-only heights, `color-mix` only inside `@supports`,
  `-webkit-` prefixes for backdrop-filter / user-select / mask, no CSS transforms or animations on SVG children
  without `transform-box`; JS: no `Array.at`, `findLast`, `structuredClone`, `Object.hasOwn`, regex look-behind,
  top-level await, ES2023 array copies; AudioContext has the webkit fallback; the built file has no import map and
  no module script.
- The bundle is built with esbuild `--target=es2020,safari14.1,chrome90,firefox90` (Safari 14.0 is not a valid
  esbuild target because of its destructuring bug; three.js needs WebGL2, i.e. Safari 15+, anyway).
- The served `site/` version uses an import map (Safari 16.4+); the stand-alone file does not need it.
- Touch: pointer events throughout, `touch-action:none` on the stage and the cube, long-press as the touch
  alternative to right-click.

**First task (§6).** The mission briefing now opens the satellite (vertical exploded view, side panels away) and puts
five large labelled hotspots with leader lines on the model — Каркас, Питание, Board 1 · бортовой компьютер,
Board 2 · радио и память, Board 3 · датчики и GPS; labels keep inside the stage (other side / above when needed);
the pointer hand taps the first as a demo (easy/medium); objective «Нажми на каждую часть 0 / 5»; a tapped part
lights green with a tick and the coach says one sentence; when all five are done the satellite closes. The coach no
longer mentions a diagram; the tools step no longer mentions «список справа»; tools and kit steps are counted in
the pill and demonstrated by the pointer. Proof: `node tools/v5-walk.mjs` — real mouse (1470×800) and touch (390×844)
through the whole first chapter, a screenshot after every interaction → `shots/v5_walk/`.

**Safety (§7).** New step «Техника безопасности» (`intro-safety`) between the mission and the tools: one illustrated
rule per beat (pop-up card with an SVG picture, the coach says the rule; «Понятно» unlocks after the line), then a
gate of 2 / 3 / 4 questions (easy / medium / hard) that must be passed. Reopenable from the handbook (Safety tab).
Rules shown, for the client to review (ru, medium wording; easy is shorter, hard adds the reason):
1. (easy only, first) Паяем только вместе со взрослым.
2. Жало паяльника — 300–350 °C. Держи его только за ручку, жало не трогай и всегда возвращай паяльник на подставку.
3. Припой и плавящийся пластик дают дым. Работай в проветриваемой комнате и не наклоняйся над дымом.
4. В припое есть свинец. Не бери его в рот, мой руки после работы, не ешь за рабочим столом.
5. Когда откусываешь ножки, надевай очки и направляй отрезанный кусочек от лица.
6. Работай на термостойком коврике, на столе ничего лишнего. Длинные волосы собери, рукава подверни.
7. Закончил — выключи паяльник и вынь вилку из розетки. Убирай только после того, как он остынет.
8. Аккумуляторы ставь строго по полярности и никогда не замыкай их контакты. Заряжай только зарядкой из набора и
   только при выключенном спутнике, USB и зарядку вместе не подключай. Повреждённый или вздутый аккумулятор не
   используй. (easy: «Аккумуляторы ставь по плюсу и минусу. Заряжай только вместе со взрослым.»)
9. Если что-то задымилось или нагрелось — сначала выключи питание, потом разбирайся.
Gate questions: `qz.safety.q1…q7` (medium/hard) and `qz.safety.e1…e3` (easy) in `site/js/strings_v5.js`.
Assumption to confirm: the easy battery line says "charge only together with an adult" instead of the full charger
rule; the adult rule is shown on easy only (the client's text names "easy level and younger children").

**Handbook (§8).** Book button in the top bar, button in the "?" pop-up, entry in the pause menu; pop-up (full screen
on phones) with tabs Инструменты / Детали и термины / Безопасность. Tool cards (line drawing, name, what it is, what
for in this build, how to hold/use, safety): паяльник, припой, флюс (необязателен, нет в наборе), стриппер, бокорезы,
отвёртка, мультиметр, рука. Part cards: pin header, модуль датчика, ESP32, microSD, LoRa + антенна, GPS + антенна,
стабилизатор, конденсатор, BMS, DC-DC, 18650, выключатель, гнездо DC, перемычки; terms: пайка, лужение, полярность,
короткое замыкание, I2C / SPI / UART (bus cards on medium/hard). In game: each tool picked in the tools step opens
its card; the first time a later step needs a tool, the coach names it and the pill shows «что это?»; tool buttons:
right-click, long-press or "i" open the card. The game clock and the coach are paused while it is open. Proof:
`node tools/v5-handbook.mjs` (all entry points at three viewports, state identical after closing), keys audit
covers every card in kk/ru/en, matrix scenes `handbook`/`hbparts`/`hbsafety` on every viewport.

**Measured (v5, all against the stand-alone file `dist/CubeSat_Assembly_Simulator.html` in headless Chrome)**
- Full smoke `node tools/smoke.mjs --url=file:///…/dist/CubeSat_Assembly_Simulator.html` on the final build: PASSED,
  0 failures, 1412 s (all earlier sections + the 22-viewport matrix + the v5 section incl. `v5-actions`).
- Coach: 144 states, 0 geometric problems. Camera: 766 checks at 1470×800 / 390×844 / 1024×600 / 1728×1000, 0
  problems; tightest subject margin 7.0 % on every viewport. Cube: 84 checks, 0. Handbook: 22 entry-point checks, 0.
  Saves: v1–v4 + 3 malformed fixtures + no-WebGL2, 0. Walk: first chapter, 50 interactions per viewport, 0 stuck.
  Time-skip: 99 checks over medium / hard / easy at 3 viewports, 0 problems. Action poses (v5c): 356 checks at 4
  viewports, 0 problems; smallest gap between neighbouring rings 1.7 px (never overlapping).
  Every `shots/v5_*` folder was regenerated from the final stand-alone file.

**v5c — framing of work actions (second review; replaces the v5b rule)**
- Context box of an action = the part or assembly it works on (solder: the module / board carrying the joints;
  place: the object the part is mounted on; flip / toggle: that object; pick: the picked objects and what they are
  mounted on; otherwise the step's subject — board, pack, plate + board, stack / satellite), united with every
  target, ghost / drop zone and loose part it uses. Never just the targets.
- Base fit: the 8 projected corners of the context box fitted into the camera rect of the layout as actually drawn
  (side panel, tray, tool bar, task card), centred, 80 % of the limiting dimension. Direction = the authored action
  camera, else the step camera; work on a flat board / plate is seen from at least 40° above its plane.
- Dense targets only: if the smallest projected distance between neighbouring targets at the base fit is under
  16 px, zoom toward them by the factor that reaches 16 px, at most 2.2×, and only as far as the targets' box (plus
  ring radius) stays inside the rect with 6 % margin. One target, or targets ≥ 16 px apart → zoom exactly 1.
- Rings ≤ 0.8 × the nearest neighbour distance; labels never overlap each other or another target's ring (they try
  the other side, then above; otherwise only the next / hovered target keeps its label).
- Marker positions use the centre of what is drawn (hidden ghosts no longer pull a flip marker into empty space).
- Side panels (action controls) are drawn at their content height; the stage then keeps whichever area is larger —
  left of the panel or the full width below it — and the camera rect follows the panel as drawn.
- Unchanged: one gentle ease per action change, none on taps; learner's orbit kept until the action changes;
  Home / view cube return to this pose; refit when the subject changes size; the step's opening dialogue shows the
  whole step subject.
- Proof `tools/v5-actions.mjs` (in smoke `--only=v5`), every action with targets at 1280×680, 1470×800, 1920×1080,
  390×844: at zoom 1 all 8 corners of the context box inside the camera rect with ≥ 6 % margin, fill 70–84 %,
  centred ≤ 4 %; when zoomed, all targets inside the rect; board work ≥ 40° elevation; no ring overlapping a
  neighbour; no target or label under UI; no label covered by another ring or label; no side panel taller than its
  content. 356 checks, 0 problems; zoom used for 11–25 of 89 actions per viewport (max 2.2×).
  First frames of solder / tin / route / connect actions: `shots/v5_actions/`; the lead's own capture of the
  first frame of every work action (`tools/lead_v5c.mjs`) tiled in `prev/all_sheet*.jpg`.

**Browsers.** The client opens the HTML file in Chrome (his own) and Safari (students). Everything above was proven
in Chrome only (headless, SwiftShader WebGL). **Safari itself was not run** — only the static precautions listed
above are in place; a quick manual pass on a real Mac/iPad Safari is recommended before release.

**Not done / partial in v5**
- Voice stays off (manifest slot unchanged).
- Handbook pictures are the SVG line drawings of the tool bar, not renders of the 3D tool models.
- The safety pictures are simple flat SVG icons drawn in code; an illustrator could replace them one by one
  (`site/js/safety_art.js`).

## v6 — restructure (22 Dec): same game, easier to edit

Structure and tools only; the one visible change is the view cube fix (A2). Order of work and evidence: `docs/history/RESTRUCTURE_LOG.md`.

**What moved**

| before (v5) | now |
|---|---|
| `actions.js` | `actions/` |
| `engine.js` | `engine/`, camera part → `camera/` |
| `steps.js` | `data/`, camera numbers → `camera/cameras.js` |
| `i18n.js`, `strings3.js`, `strings_quiz.js`, `strings_easy.js`, `strings_v5.js` | `strings/`, lookup stays in `i18n.js` |
| `ui.js` | `ui/` |
| `world.js`, `models.js` | `world/`, `world/models/` |
| `css/app.css` | eight files in `css/` |
| `tools/smoke.mjs`, `tools/v5-*.mjs` | `tests/` (`tools/smoke.mjs` forwards) |

**Behaviour change (A2)**: a click on the view cube shows the whole context box at zoom 1; Home restores the stored pose of the
action. This removes the v5 known issue with the cube on a phone.

**How sameness was checked**: 232 pictures against the state after A2 on a fake clock; every text × language × level and
the voice script; the full test after stages C, D, E and F; computed styles of every element in all picture states at three
pairs of window sizes, old against new CSS (835,731 comparisons, no difference); the minified bundle is identical byte for
byte before and after Prettier.

**Timings** (build machine, software 3D rendering)

| | v5 | v6 |
|---|---|---|
| quick answer after an edit (`npm run check`) | did not exist | 17 s |
| full test | about 39 min (smoke 1376 s, then the time-skip test about 16 min) | 540 s, same assertions |
| picture comparison (232) | did not exist | 65 s on a free machine |
| largest file with code | `actions.js` 111 KB | `audio.js` 22 KB (largest text file: `strings/quiz.js` 57 KB, was `i18n.js` 170 KB) |

**Simplified**
- The big classes are chains of `extends` over several files with one shared `this`. That keeps the code as it was; the
  parts are not independent modules.
- 24 old texts that a later strings file replaced were dropped, and so was the unused method `reframe()`.
- Baseline pictures are not in the archive (size): make them once on a new machine, see `docs/DEV_RU.md`.
- Safari itself was not run, as before: only the static check.

## v7 — the shell around the game (client, after playing the deployed version)

Spec: `docs/history/CHANGES_v7.md`, log: `docs/history/V7_LOG.md`. Steps, mechanics, lesson texts and camera angles are unchanged.

**What changed**
- **Layers**: one list of windows (`ui/layers.js`), one z-order (`--z-*`), one scrim directly under the top window, everything
  below it `inert`. The pause menu is above everything of the game. The first Escape closes help / handbook / chapters /
  Inspect, the next one pauses. Delayed ends of actions wait during a pause (`gtimeout`).
- **Question** = one window (`ui/ask.js`): coach and verdict, question, answers, explanation, «Понял». Focus on the button.
- **Keys**: one map in `engine/input.js`, shown in the help window.
- **Coach's lines** can be skipped at once by everyone; the reading-time bar and «first listening» are gone.
- **Languages**: a row of three large buttons in the main menu.
- **Colours**: meaning, surfaces, scrim, spotlight and «switched off» are variables in `css/base.css`; 3D highlights use `MEANS`.
- **Hints**: three levels built from each action's data (`engine/hints.js`, `hintPlan()`, `strings/hints.js`).

**What was unified for the colours**: background of the top bar (was none); scrims of question/help 0.42, settings 0.55, pause and
handbook 0.62 → one 0.72; the stage was additionally greyed during a pause → no longer; spotlight: circle with 0.62 / 0.32 /
0.18 → ellipse with an edge, one strength per level; switched-off controls 0.28 / 0.3 / 0.35 / 0.45 / own colours → 0.4;
panels 0.78 and 0.86 → 0.92 and 0.93, windows 0.97; the coach's «concerned» frame orange → red; dark edge of rings and labels
0.35–0.6 → 0.85; highlights on the model take the four meanings from one place.

**Other defects of the same kinds, found by the new tests and fixed**
1. Main menu: language pills, sound and handbook in the top bar lay under the menu and did not react.
2. Phone: the chapter button lay under the language and the sound; chapters could hardly be opened.
3. A long coach line pushed «Назад / Подсказка / ?» off the lower edge; on a phone it covered the list of free build.
4. Phone on its side: the ▲ ▼ buttons of the temperature dial stood outside the screen.
5. A line skipped very fast after re-entering a step left the screen in the dialogue layout, without tools.
6. The opening dialogue of a step that begins with a question or a safety card lay behind that window.
7. Easy level, «one data packet»: the first question could come without its right answer.
8. Arrow keys on the focused temperature knob also changed the step.
9. Actions that end with a delay ended during a pause; a joint let go during a pause was judged then.
10. Handbook opened during play + pause: closing the pause started the clock under the open handbook.
11. Three wrong answers in a row: two explanations with the same text one after the other; now one.
12. Free build: the tool of the last task stayed in the hand in the list; Back / Hint / ? were shown there without a step.
13. The «step done» message lay on the title of the next step.
14. Free build after a guided build still showed the objective of the last guided step.
15. Phone, Inspect: the card of a part covered the Home button of the view cube.

**Framing and labels (review of v7).** The room of the task card is measured without the coach's button row and without the
surplus of a hint: with them the camera rect shrank by up to 86 px, the model by up to 23 %, and labels that then touched a ring
were hidden (`fitMarkers`). `tools/compare-v6.mjs` compares camera, labels, rings and ghosts with the v6 build by numbers.

**Readings chosen**
- §3 asks that Escape pauses in every state, §5 that it first closes help, handbook, chapters, Inspect. §5 was followed.
- While paused, Space also presses the focused button (checkboxes of the pause menu need it) and arrows move its sliders.
- Hint 2 on a part that can go in several ways shows the right one with its reason; hint 1 only says what to compare.
- With two answers, «one wrong answer less» leaves only the right one.

**Not done / limits**
- Noticed, not touched (questions): an idea has two questions; when a step is replayed and both were asked, the follow-up after a
  mistake may be the same question again. Same in v6.
- Noticed, not touched (camera): on a phone, Inspect opened from the main menu starts too close; the Home button frames it. Same in v6.
- Safari was not run (static check only); `inert` needs Safari 15.5, below that the scrim alone stops clicks.
- Kazakh hint texts were written without a native reader; please have them read.
- Hints are not read aloud: they contain changing values, so there is no recorded clip for them.

## v8 — the unified design (23 Dec)

Spec: `docs/history/CHANGES_v8.md`, log: `docs/history/V8_LOG.md`. CubeSat takes the look of the client's CanSat simulator. Lesson texts,
steps, questions, hints, keys, layers, camera rules and saves are those of v7.

**What changed**
- One token set for both simulators (`css/base.css`), Inter, the sky-to-royal gradient with arcs, sentence case. Yellow = the next
  action; selected = white (in v7 yellow).
- White header with the WSO lockup and the chapter chip; languages moved to the menu, the settings and the pause menu.
- Mentor redrawn as CanSat's figure; new in the same style: `pointLeft`, `lean`, `surprised`.
- Dialogue block with Hint above Next at the right in every beat; at work a task card with a small avatar.
- The dark studio is gone: those scenes stand on the page. The work mat stays.
- Dark theme (settings), saved with the other settings.

**Where CanSat had no answer** (decided here): see the log, last section.

**Found on the way and fixed**
- The main menu opened during the mission briefing framed the satellite while it was still open: small and off its labels.
- The menu took over the zoom limits of the step that was left.

**New strings to proofread** (kk above all): `menu.s.new`, `menu.s.free`, `menu.s.inspect`, `menu.s.book`, `menu.s.settings`, `ui.theme`, `theme.light`, `theme.dark`,
`ui.skipLine`, `ui.keys.line`, `hs.structure.s`, `hs.power.s`. Only the case changed: `ui.coach.full`, `ui.coach.brief`, `ui.skipBadge`, `vc.*`.

**Limits**
- Safari was not run (static check only).
- On a phone, the opening of «Куда идут шины» cuts a pin label at the right edge of the screen. Same in v7.

## Assumptions a domain expert must check (all in `site/js/config.js` unless noted)

1. (a) Floor-2 stack order: Board 1 on the mid plate, Board 2 in the middle, Board 3 on top (from the CAD).
2. (b) Module positions on Board 2 and Board 3 now follow the real-board photos (v2) but are estimated from them in mm;
   module sizes and pin names/order of each breakout; which edge carries the pins (`rot`).
3. (c) BMS position: on the long face of the battery block that looks toward X−/Z+, centre height 63 mm; pad layout
   `pack.bmsPads` (0V/4.2V/8.4V/12.6V along the top edge, P+/P− at the end near the DC jack) and the cell-tap
   terminals `pack.taps` on the block just above it.
4. (d) The switch is in the plus line between BMS P+ and DC-DC IN+; the DC jack is wired straight to BMS P+/P−.
5. (e) LM2596 sits on top of the battery block as in the CAD; its IN+/IN−/OUT+/OUT− pad positions are assumed at the
   ends of the module (`pack.lm.pads`).
6. LM1117T-3.3 pin 1 is the hole with the lowest X (pin order 1 GND, 2 OUT, 3 IN as given), marking toward the ESP32.
7. Capacitor C1/C2: the ROUND (+) pad is the hole nearer the regulator; the misleading "+" is printed next to the square pad.
8. The two small holes at the Board 1 edge (−31.96, −14.48 / −11.94) are the +5V / GND pads.
9. "Version without pads": VIN and GND are the last two pins of the z = 19.55 row at the USB end of the ESP32 DevKit V1.
10. Board 1 header pin order: 10-pin `+5V, 3V3, GND, SD CS, SCK, MOSI, MISO, DIO, NSS, RST`; 7-pin `RX, TX, +5V,
    SDA, SCL, GND, 3V3` (order as in the approved interconnect diagram, mapped along the CAD holes).
11. Cell slots: cell 1 and 3 have the spring at the bottom, cell 2 at the top (alternating for a 3S chain).
12. DC jack terminal: "+" on the Z− side screw, "−" on the Z+ side.
13. Louvred side panels: the CAD orientation is the correct one (water runs outside); "wrong" = panel turned upside down.
14. Top-plate self-tapping screw holes `topScrews` (four of the small holes in the CAD plate), criss-cross = diagonal pairs.
15. Board-holder screws: at the PCB corner holes, 8 total (4 per board).
16. GPS module goes component side down ("upside down"), its header soldered on the component side; ceramic patch
    on the blank side with tape, short coax to the u.FL.
17. microSD module: components and slot face down under Board 2, header pins up through the board.
18. LoRa: the "right" orientation is the one in the CAD layout; the wrong option is the module turned 180°.
19. Soldering timings (`CONFIG.solder`): heat 1.0 s (0.75 s with flux), cone fill 1.0 s, overheating after 3.0 s,
    hand joints before the time-skip by level (`CONFIG.levels`: easy 0, medium 1, hard 3), 3 s of real time per skipped pin (`CONFIG.timeSkip`). Screw torque fill 1.1 s, over-tighten after +0.55 s. Melt 2.4 s, cooling 7 s.
20. DC-DC start reading 12,19 В (from the video); one full turn of the screw = 0.8 V, coarse buttons 0.25 V; clockwise lowers the voltage.
21. Iron dial range shown 150–450 °C, accepted 300–350 °C.
22. Video timecodes per step from `ref/video_timecodes_latest.txt` (v3); bring-up tests, flight and fault round have no video timecode.
23. Jumper colours: +5V red, GND black, 3V3 orange, others rainbow (wire colours in the real kit may differ).
24. Board 1 power wires pass through the diagonal slot of the mid plate near the pads.
25. Telemetry card values (`CONFIG.telemetry`) are illustrative only.
26. Coach character name per language (`CONFIG.coach.name`), idle nudge after 10 s, question minimum 1.2 s.
27. Free-build prerequisites (`site/js/data/sandbox.js`) are my physical reasoning (e.g. Board 1 fully soldered before it
    goes on the plate), and the diagnosis wording for each fault (`coach.diag.*`). v3: cells no longer "last" — the
    DC-DC is set from the cells, so `battery-volt` requires `battery-cells`; the pack goes in after the jack, DC-DC
    output and frame. Fault-round symptoms (`ff.sym.*`) are my wording derived from the diagnosis lines.
28. Mission numbers (`CONFIG.mission`): example peak 1200 m, ascent 40 s / descent 30 s of simulated time, ground
    1013,2 hPa / 22 °C, start position 51.128, 71.430 (example), packet every 3 s.
