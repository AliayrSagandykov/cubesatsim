# CubeSat Assembly Simulator — v2 change spec (client feedback, 20 Dec)

The client played v1 and likes it ("очень хорошая игра"). His feedback, in order of importance, and what to build.
SPEC.md still applies wherever this file does not change it. Keep code data-driven and readable; keep the smoke test green.

New reference images (look at them): `ref/frames3/b3_crop.jpg` (the REAL finished Board 3, sharp),
`ref/frames3/b2_crop.jpg` (real Board 2), `ref/frames/t0447.jpg` (real Board 1), `ref/frames3/sheet.jpg`.

## 1. It must play like a game: main menu, continue, pause

Client: "нет возможности паузы, нет возможности оставить всё как есть … нужно главное меню, чтобы потом сделать continue".

- **Main menu (home screen)** on every load: the finished satellite slowly rotating behind, brand text, language switch, and
  buttons (real `<button>`s, large, WSO style): **Продолжить** (only when a save exists; shows chapter name + step name +
  a progress bar), **Новая сборка** (in-page confirm if a save exists), **Свободная сборка** (sandbox, §6),
  **Осмотр спутника** (Inspect), **Настройки**. No numerals as labels. `?step=` / `?test=1` URLs skip the menu (tests).
- **Pause**: pause button in the top bar + `Esc`/`P`. Overlay: Продолжить, Главы (the chapter/step list), Начать шаг заново,
  Настройки, В главное меню. While paused EVERYTHING time-based is frozen: heat/solder timers, the cooling timer of the
  melted hole, idle-hint timers, tweens, audio. Auto-pause on `visibilitychange` (tab hidden).
- **Save/continue**: autosave after every completed action (step id + action index + mistakes + settings). Continue
  resumes at the same step and the same action; partial progress inside one action (e.g. 11 of 30 joints) may restart
  that action. Guided save and sandbox save are separate slots. Still `localStorage` in try/catch + `claude.hot` snapshot.
- "В главное меню" never loses progress.

## 2. Less overwhelming screen

Client: the left panel "выглядит как table of contents, overwhelming — смотрю и думаю: ой, здесь очень много всего".

- Remove the always-visible chapter rail. Replace with a compact progress header (top-left, under the brand): current
  chapter name + a thin segmented bar (one segment per chapter, current one filling by steps). Clicking it (or the pause
  menu → Главы) opens the full chapter/step list as a drawer.
- Slim the right step card: step title, the ONE current task (large, clear), a small "then: …" line for the next task,
  and everything else (remaining checklist, "почему так", mini-diagrams, video chip) collapsed behind a "Подробнее"
  toggle. The long explanatory paragraph no longer sits there by default — the coach says it (§3).
- Result to aim for: on entering a step the eye lands on (1) the 3D work, (2) the coach bubble, (3) one task line.

## 3. The coach — the narrative backbone

Client: "очень слабо идёт повествование … есть 2 варианта ответа, и я просто на рандом тыкаю, хотя ответ написан
справа. Надо сделать, чтобы люди обращали внимание … как в chess.com: тренер говорит тебе, как нужно было правильно
ходить … лицо какого-то чувака нарисовать, чтобы он говорил таким очень спокойным тоном".

- An ORIGINAL drawn character (inline SVG, flat WSO-style illustration, navy/royal-blue/yellow palette): a friendly young
  engineer-mentor, head-and-shoulders in a round frame. Do not imitate chess.com's coach or any existing mascot, brand
  character or real person. Four expressions: calm (default), pleased (correct), concerned (mistake), thinking (hint/idle).
  Subtle idle blink. Name comes from config (`coach.name`: ru «Наставник», kk «Ұстаз», en "Coach") so the client can rename.
- Placement: desktop — bottom-left, avatar ≈ 96 px with a speech bubble to its right (max ≈ 420 px wide, WSO panel
  style, small tail); mobile — avatar ≈ 52 px at the top of the bottom sheet, the bubble is the sheet's lead text.
  The bubble must never cover the current 3D target or the tools bar.
- Voice: calm, warm, short. At most 2 sentences per bubble, plain words a 12-year-old understands, no exclamation
  spam, no sarcasm, no "молодец!!!" inflation. Text types in quickly; tap to complete; a small chevron when there is a
  second bubble. No text-to-speech.
- What he does (all lines in kk/ru/en in `i18n.js` under `coach.*`, facts strictly from SPEC/approved captions):
  1. **Step intro** — what we are doing now and the one thing to watch.
  2. **Before every choice** — he ASKS the question and gives the rule in one sentence
     (e.g. «Куда повернуть стабилизатор? Чёрная сторона с надписью смотрит на ESP32, металл — на конденсаторы.»).
     The options appear/become clickable only after the question bubble has finished (≈1.2 s or a tap), and their
     left/right order is shuffled each time, so position cannot be memorised.
  3. **Wrong choice** — concerned face; the consequence animation plays; he explains calmly WHY it is wrong and what
     would happen on real hardware; the learner must press **«Понял»** before trying again (this is the anti-random-click
     gate). After a second wrong pick on the same choice he points at the right option himself and explains again.
  4. **Right choice** — pleased face, one line that repeats the reason (reinforcement, not praise).
  5. **All other mistakes** (cold joint, overheated pad, wrong pad/polarity, ≥ 5.00 V, overtightened screw, wrong
     jumper label, cell reversed, USB while ON …) are spoken by the coach instead of anonymous toasts.
  6. **Idle > 10 s** — thinking face, a gentle nudge naming the tool to pick up / where to look.
  7. **Chapter start / end** — one or two bubbles that tie the story together (what we just built, what comes next and
     why it matters). At the very start of the game he also gives the video's opening warning: the microSD module goes
     in from UNDERNEATH the board on every board (a test assembler nearly soldered it on top).
- Setting «Наставник: подробно / кратко» (кратко = only questions, mistakes and hints). Coach cannot be fully disabled
  in guided mode for choices and mistakes.
- The smoke test must cover: question shown before options are clickable; wrong pick → «Понял» gate → retry; second
  wrong pick → coach reveals; every `coach.*` key exists in 3 languages.

## 4. Soldering: real timing, explicit time-skip, optional flux, correct pin counts

- **BMP280 fix** (client: header has 6 pins but the sensor shows 4): the real module has 6 pads — VCC, GND, SCL, SDA, CSB,
  SDO — and takes a 6-pin header. Fix the model + silkscreen. Apply the same rule to every module: pads on the module ==
  pins of its header == holes of its footprint. Real counts (see `b3_crop.jpg`): BMP280 6; SHT3x 4 (VIN, GND, SCL, SDA);
  BH1750 5; HMC5883L 5; GY-521 8; GPS 4. Add a smoke-test assertion for this.
- **Board 3 layout** must follow the real board in `b3_crop.jpg` (board seen from the front, Board-3 label at the left):
  GY-521 top-centre (pins along its lower edge); BMP280 left-middle (pins along its upper edge); HMC5883L centre
  (pins upper edge); BH1750 bottom-left (pins upper edge); SHT3x bottom-centre (pins lower edge); GPS on the right half,
  upside down (bare black underside with gold pads visible, 4 pins at its lower edge, coax to the ceramic patch);
  7-pin header along the bottom edge; silkscreen: rocket-less text only — "ROCKET RISE ENGINEERING", "Board 3",
  "Sensors", "I2C UART" (no logo artwork). Board 2 per `b2_crop.jpg`: microSD upper-left, LoRa Ra-01 lower-centre with
  the helical antenna at the lower left, 10-pin header on the right edge.
- **Real timing** (client: "слишком быстро паяется, 2 секунды не выдерживается"): a hand-made joint takes real time —
  the tip must rest ≥ 1.0 s before solder flows, the solder then takes ≈ 1.0 s to fill into a cone, so a good joint is
  about 2 s of contact; past 3 s is the overheating warning. Show the elapsed seconds in the hold ring ("1,4 с").
  Releasing before the cone is complete = cold joint.
- **Explicit time-skip instead of silent sweep** (client: for 30 ESP32 pins a skip is fine, but say so, "иначе дети
  могут не понять"): on every multi-pin part the learner makes the first 3 joints by hand at real timing; then the
  coach says that in reality EVERY pin takes the same 2–3 seconds, and offers a clear button **«Перемотать остальные
  пины»**. Pressing it plays an unmistakable fast-forward: a "ПЕРЕМОТКА" badge with a fast-forward icon, the remaining
  joints forming quickly one after another, a counter ("12 / 30") and a running real-time clock so the learner sees
  what was skipped (30 pins × 3 s = 90 s). The learner may also keep soldering by hand. Remove the old 0.32 s sweep.
  The first module header (BMP280, 6 pins) is soldered fully by hand: tack one end pin → straighten → the other five.
- **Flux is optional, low-key** (client: flux is NOT in the kit; "без него можно жить"): remove every required flux
  action and the "no flux = mistake" path. The flux tool stays; using it makes the solder flow a little sooner. The
  coach mentions it once: flux is not in the kit; with it soldering is easier, but the solder already has rosin inside,
  so you can solder without it. In the tools step mark flux as optional / not in the kit. Update all three languages.

## 5. Sound — ON by default

Client: "нету звуков, надо звук добавить". Synthesised WebAudio only (no audio files, no network). Starts on the first
click in the main menu (browser gesture rule); toggle + volume slider in settings, pause menu and top bar; must fail
silently if AudioContext is unavailable; muted while paused.
Sounds (soft, pleasant, not arcade-harsh): UI click; part snap/click into place; iron touching a pad (quiet sizzle
while heating); solder flowing (short "tss"); good joint tick; cold joint dull thud; overheating warning tone; wire
strip snip; screwdriver ratchet ticks; screw seated; spark zap + low thump for a short circuit; multimeter beep when
the voltage enters 4.90–4.99; switch click; power-on rising tone; LoRa packet blips; fast-forward whirr for the
time-skip; coach bubble soft pop; step complete chime; chapter complete short melody (original, 3–4 notes).

## 6. Free build (sandbox)

Client: "в главном меню режим free building, чтобы ты мог в песочнице собрать такой набор".

- Entry from the main menu. Same bench and satellite, ALL parts in a categorised tray (Платы и модули / Каркас /
  Питание / Крепёж и провода), all tools enabled, no step card. Instead: a small collapsible "Что осталось" list and
  the coach in quiet mode with a button **«Спросить наставника»** (hint for the selected part/tool, or what could be
  done next).
- The learner decides the ORDER. Physical prerequisites are enforced (cannot slide panels before the rails exist,
  cannot solder a module that is not placed, etc.) — the coach explains the reason when something is not possible yet.
- Mistakes that are physically possible are ALLOWED to stay in sandbox (this is the point of it): regulator reversed,
  capacitor reversed, microSD on top, GPS not upside down, cell reversed, OUT+/OUT− swapped, BMS taps on wrong pads,
  DC-DC left at 5.99 V, jumper on the wrong pin, panel louvres the wrong way, cold joints left as they are.
- **Power-on test**: flipping the switch runs a diagnosis. If everything is right → the normal power-on finale. If not →
  the coach reports calmly and specifically what would have happened on real hardware (which part burns / does not
  work / why), highlights each faulty spot, and the learner can fix and test again. Unfinished-but-harmless states
  (no panels yet) are reported as "not finished", not as faults.
- Implementation is your call. Suggested: treat the guided steps' actions as tasks with explicit `requires`, derive the
  world from the SET of completed tasks (replay ops in canonical order), run actions with `guided:false` (ghost only for
  the selected part, no auto-hints, wrong options accepted where flagged). Minimum acceptable if full freedom proves
  fragile: free task order within dependencies + accepted wrong choices + power-on diagnosis. It must be finishable.
- Smoke test: (a) complete the sandbox in a shuffled valid order → clean power-on; (b) complete it with three
  deliberate faults → the diagnosis lists exactly those three; (c) a prerequisite violation is refused with a reason.

## 7. Smaller items

- The video was re-rendered: every timecode is now **+48 s**. Chapter starts: Intro 00:00, Soldering 01:34, Frame 10:45,
  Bottom plate 13:57, Battery 16:33, Case 25:23, Wrap-up 32:55. Update all step chips.
- Mobile: re-check the new menu, pause overlay, coach, progress header and sandbox tray at 390×844.
- Keep: three languages complete, «оргстекло», blue PCBs, no "01/02/03" labels, no emoji, no external requests,
  standalone build from file://, `window.__sim` API (extend it: `openMenu()`, `startGuided()`, `startSandbox()`,
  `pause()`, `resume()`, coach state).

## 8. Done means

All v1 checks still pass + the new ones above; you looked at fresh screenshots (desktop and mobile) of: main menu with
and without a save, pause overlay, a step intro with the coach, a choice question, a wrong-choice gate, the time-skip
overlay, the BMP280 module close-up (6 pads / 6 pins), the real-layout Board 3, sandbox bench, sandbox diagnosis with
faults. Rebuild `dist/CubeSat_Assembly_Simulator.html` and verify it from file://. Update NOTES.md. Report as before:
what changed, test results, what you verified by eye, anything simplified or not done. Do not publish; do not message
the user.
