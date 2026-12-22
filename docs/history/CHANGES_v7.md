# v7 — client's fixes after deploying (22 Dec 2026)

The game is live at cubesatsim.vercel.app, served from this repository's `site/` folder. The client played it and
dictated the list below; his words are quoted. His verdict on the gameplay: "геймплей в целом хороший" — so this
round does not touch mechanics, steps, wording of lessons or the camera. It fixes the shell around the game.
Standing rule from the client: do only what is listed, and do it very well.

The lead reproduced every item on the current build (scripts `tools/lead_v7a.mjs`, `tools/lead_v7b.mjs`, pictures in
`prev/`). Open the pictures named below before you start.

## 1. Language on the main page

"На главной странице языки можно было легко менять, потому что там очень сложно с этим."
Today the only switch is three small pills (ҚАЗ · РУС · ENG) in the top bar (`prev/a_1470_menu.jpg`,
`prev/a_390_menu.jpg`).

Required: the main menu itself has a language row, placed between the subtitle and «Новая сборка»: three large
buttons with the full names — «Қазақша», «Русский», «English» — the current one filled yellow, the same height as
the other menu buttons, with a small caption above them that reads the same in every language
(«Тіл · Язык · Language»). One tap switches the whole interface at once and is remembered. On a phone the three
buttons stay in one row. The top-bar pills stay as they are (they are how the language is changed mid-game).

## 2. One colour system for emphasis and dimming

"Цветовые … очень плохо работают иногда. Где-то темно, а где-то белое. Нужно consistency."
What the lead sees: the same state looks different depending on the 3D scene behind it.
- Top bar: on the bench scenes (light-blue mat) the title and the chapter chip are white on light blue and hard to
  read (`prev/a_1470_ask.jpg`, top-left); on studio scenes they sit on dark navy.
- Scrim behind pop-ups: the question pop-up on a bench scene has a light, blurred background
  (`prev/a_1470_ask.jpg`), on a studio scene a dark one (`prev/b_844x390_ru_battery-volt_0.jpg`), and the pause
  menu always a dark one (`prev/a_1470_say_esc.jpg`).
- Spotlight in dialogue: on the bench it is a bright circle with a dark teal vignette (`prev/a_1470_say.jpg`); on
  studio scenes a faint lighter patch.

Required — one set of rules, written once as CSS variables / one config block, applied everywhere:
- **Top bar** has its own background (translucent navy, the panel colour) on every scene, so its text has the same
  contrast everywhere.
- **Scrim**: every state that blocks the game — question, pause, help, handbook, settings, confirm, chapter check —
  uses the same scrim: same navy colour, same opacity, same blur, whatever is behind it.
- **Spotlight** (dialogue focus): outside the focus the scene is covered by the same navy tint at one fixed
  strength per difficulty level; the focus is shown at its normal brightness, never brightened to white. Bench and
  studio must read as the same effect.
- **Meaning of colours**, the same everywhere in 2D and 3D: yellow = "act here" (targets, the one call to action,
  primary button); green = done / correct; red = wrong / danger; cyan = information. Target rings, outlines and
  labels keep a dark edge so they read on the light mat and on the dark studio alike. Disabled controls look the
  same everywhere (one opacity).
- Audit every place that sets a colour, an opacity or a backdrop for these purposes and move it to the shared
  variables; list in NOTES what was unified.
Proof: one contact sheet per viewport (1470×800, 390×844) with each emphasis state — dialogue spotlight, targets in
a work action, hint, question, wrong answer, pause, help, handbook — taken once on a bench step and once on a
studio step, side by side, in `shots/v7_colour/`. Look at it; the pairs must match.

## 3. Layers: one hierarchy, the pause menu on top of the game

"Разные попапы друг на друга налаживаются, совсем не по иерархии … когда нажимаешь на Escape … главное меню должно
отображаться самое первое. Но иногда его затмевает вопрос и тренер. В итоге может быть пауза стоять … и игра просто
зависает."
Reproduced: with a question open, Escape pauses the game (`paused === true`) but the pause menu (z-index 27) is
drawn under the question pop-up and the coach (33) — `prev/a_1470_ask_esc.jpg`, `prev/a_390_ask_esc.jpg`. The game
is frozen and the learner cannot see why. In dialogue the coach and his text stay visible around the pause menu
(`prev/a_1470_say_esc.jpg`).

Required:
- One z-order, defined in one place as named CSS variables (no bare numbers elsewhere), top to bottom:
  1. loading / fatal message;
  2. confirm dialog, settings, handbook — whenever they are opened from the pause menu or the main menu they are
     above it;
  3. pause menu and main menu — above everything that belongs to the game;
  4. help pop-up, handbook opened during play;
  5. question pop-up with its coach;
  6. coach dialogue, pointer hand;
  7. toast, step title card;
  8. HUD: top bar, tools, tray, Next, view cube, side panels, objective pill;
  9. 3D labels and markers; the stage.
- While paused: the scrim covers the whole game including the question, the coach and his dialogue; nothing under
  it reacts to pointer or keys; the coach does not type or speak; timers, time-skip and idle escalation are frozen
  (they already use the game clock — verify). Resume returns exactly the state that was left, on the same beat.
- No dead states. The game may never be paused while the pause menu is not the top-most thing on screen, and may
  never show a state without a visible, reachable way forward.
Proof — `tests/layers.mjs` (new area, in `npm test` and in `tests/MAP.md`):
- For every blocking state (dialogue, work action, question, wrong-answer explanation, chapter check, time-skip
  running, hint showing, help open, handbook open, drawer open, title card, Inspect, free build with a task and
  without) at 1470×800, 1024×600 and 390×844: press Escape → `paused` is true AND the element at the centre of the
  pause panel belongs to the pause panel AND no element of the game answers a click; Escape again → not paused,
  same beat, same step, same texts as before.
- A monkey run: 400 random inputs per viewport (Escape, P, Enter, Space, H, arrows, digits, clicks on any visible
  enabled button, clicks on the stage), seeded so it can be replayed, on three different steps. After every input:
  no console errors; if paused, the pause panel is top-most; every visible enabled button is inside the viewport
  and top-most at its own centre; there is at least one way forward. Print the seed and the input list on failure.

## 4. The yellow button behind the question

"Got it / Понятно, жёлтая кнопка, она вниз уходит за вопрос, и ребёнок не может её нажать."
Reproduced: after a wrong answer the answers are greyed out, the coach bubble above says «Не совсем. Послушай
почему», and the button that continues (`.c-more`) lies under the question pop-up — covered at 1470×800, 1280×680,
1024×600, 390×844 and 844×390 (`prev/b_1470x800_ru_solder-header_0.jpg`, `prev/v7_3.jpg`). The learner is stuck
unless they know the Enter key. Also at 844×390 the second answer is cut off under the shield
(`prev/b_844x390_ru_battery-volt_0.jpg`), and the coach bubble repeats the question that the pop-up already shows.

Required: a question is ONE pop-up that holds everything that belongs to it, in this order: coach face and verdict
line; the question; the answers; after a wrong answer — the explanation and the yellow button («Понял») inside the
same pop-up, directly under the explanation, focused, so that Enter or a tap presses it. No second bubble with the
same text. The pop-up always fits the viewport: answers side by side when the window is low, smaller type through
`--ui`, and as the last resort its own scroll with the yellow button pinned at the bottom of the pop-up — the
button is never outside the viewport and never under anything.
Proof — in `tests/layers.mjs` or `tests/quiz.mjs`: every question of every step (why-checks, chapter checks,
predict-first, safety gate), each answered wrong then right, on easy / medium / hard, ru and kk, at 1470×800,
1280×680, 1024×600, 390×844, 844×390: after each click every visible enabled button is inside the viewport and
top-most at its centre, and all answers are visible without scrolling at every size except 844×390.

## 5. Keys

"Правки … когда Escape нажимаешь и другие клавиши."
One keyboard map, implemented in one place (`engine/input.js`), documented in the help pop-up as a short table:
- **Escape** closes the top-most thing that can be closed, in this order: confirm dialog → settings → handbook →
  help → chapter drawer → Inspect mode. If nothing of that is open, it toggles the pause menu. A question cannot be
  closed: Escape over a question opens the pause menu above it. In the main menu Escape only closes what is open.
- **P** (and «з») toggles pause, same rule.
- **Enter / Space**: in dialogue — finish the line, then go on (see §7); when exactly one yellow primary button is
  visible («Понял», «Продолжить», «Далее» when unlocked, «Начать») — press it. Never both in one key press.
- **1 2 3** in a question choose an answer; in a work action they pick tools as now.
- **H** hint (§6), **?** help, **I** handbook card of the tool in hand, **← →** back / next as now, action keys as
  now (F flip, arrows on dials).
- While paused only Escape, P, Enter (= Continue), Tab and Shift+Tab do anything.
- Held keys do not repeat toggles (`event.repeat`). Keys typed into a field are left alone. Every pop-up traps Tab
  inside itself and returns focus to where it was when it closes; focus rings stay visible.
Proof: a table-driven test — for each state of §3, each key → the expected effect and nothing else.

## 6. Hints: three levels

"Подсказки должны быть намного лучше … реально подсказывать, что делать. Должны быть 3 уровня подсказок. Если он
3-й раз нажимает, чтобы вообще прям доходчиво было."
Today `hint()` says one of four generic lines («посмотри на подсвеченное место») whatever the action is.

Required — the Hint button escalates per action; the level resets when the learner makes progress on that action
(a target done, the right tool taken) or the action changes. The button shows which level comes next (three small
dots). Each press also does what the lower levels do.
- **Level 1 — what to do.** One sentence built from the action's own data: the tool by name and where its button
  is, the part or target by its label, how many are left. («Возьми паяльник — вторая кнопка внизу, потом нажми на
  жёлтый кружок у пина VCC. Осталось 5 пинов.») The needed tool button or the target zone pulses.
- **Level 2 — where and how.** The camera eases so the next target is in view, everything else is dimmed by the
  spotlight of §2, the pointer hand shows the gesture on the exact target (tap, press-and-hold with the ring,
  drag along the path, turn), and the sentence names the gesture and its duration. («Нажми на пин и держи, пока
  кольцо не заполнится — около 2 секунд. Потом коснись припоем.»)
- **Level 3 — as plainly as possible.** The coach walks through the whole action as a short numbered sequence
  shown one line at a time with «Дальше» (plain numerals inside a sentence are fine; no "01 / 02" labels): which
  button to press, what appears, where to press, what to wait for, what must happen at the end. At each line the
  pointer hand performs that part of the gesture on the real control or target and the camera shows it. The
  learner still does the action themselves — the hint never completes it.
- Questions: level 1 says which idea the question is about and where it was explained; level 2 removes one wrong
  answer; level 3 repeats the explanation in the simplest words and marks the right answer.
- Texts for all action types, in kk / ru / en, shorter words on easy; no generic fallback line may be shown — if
  data for a specific sentence is missing, that is a failed check.
- The idle escalation (pointer after 5 s, coach after 12 s) shows level 1 by itself and does not use up a press.
- The wrong-click reaction ends with a pointer to the Hint button when it happened twice in a row.
Proof — `tests/hints.mjs`: for every action of every step on the three difficulty levels, three presses give three
different texts, none of them from the old generic set; level 1 names the tool or the target; at level 2 the next
target is inside the camera rect and the pointer hand is at it; at level 3 every line of the sequence has a
pointer position on a visible element; the action is still not completed after the hints; the level resets after
progress. Contact sheet of the three levels for eight different action types in `shots/v7_hints/`, looked at.

## 7. Skipping the coach's lines

"И ещё я забыл, чтобы можно было добавить скип." The lead asked what should be skippable and for whom; the answer:
**the coach's lines, for all learners.** A tap, click, Space or Enter while a line is typing finishes it at once;
the next one goes on at once. The rule "the first listening cannot be skipped" and the reading-time fill of the
continue indicator are removed everywhere (dialogue, explanations, safety cards, briefing). Questions, chapter
checks and locked Next stay exactly as they are — only waiting for text is removed. Easy level included.
Proof: a test that walks three steps with immediate double taps and reaches the first action / question with no
wait longer than 300 ms of game time per line.

## 8. Anything else found on the way

The monkey run and the button-reachability checks will find more defects of the same kinds (something covered,
something off-screen, a state with no way forward, a key doing two things). Fix those — they are what the client
means by "весь геймфлоу пофикси". List each one in NOTES.md. Anything of a different kind: note it, do not fix it.

## How to work

- Repository root: `/home/claude/aliayrsagandykov/cubesatsim` (a clone of the deployed repository; `npm ci` is
  done, `npm run check` passes). `/home/claude/sim` is the old workspace — do not edit it.
- Before changing anything: `node tools/snap.mjs --out=baseline` (the baseline pictures are not in git).
- Follow `docs/DEV_RU.md`: small files with headers, strings in `site/js/strings/`, one camera module, Prettier.
  New code goes where the map says; new z-order and colour variables live in `site/css/base.css`.
- After intended text changes: `npm run strings:accept`. After intended visual changes: look at every picture
  `snap:diff` reports, then record the new baseline; say in the report how many changed and why.
- Vercel serves `site/` as is — no build step may become necessary; relative paths; no new dependencies in `site/`.
- Safari precautions stay (`npm run test:safari`). Old saves must keep loading.
- Do not commit, push, publish or message the user. Leave `tools/lead_*.mjs` unchanged.
- Order of work: §3 and §4 (the game can get stuck) → §5 → §7 → §1 → §2 → §6 → §8. Finish each to a verified
  state and append a paragraph to `docs/history/V7_LOG.md` (interruptions happen; read it first if resumed).
- Final: `npm run check`, `npm test` (all areas, log to a file), rebuild `dist/`, update `docs/NOTES.md`,
  `docs/DEV_RU.md` (keyboard map, colour and layer variables, hint data) and `tests/MAP.md`.

## Report

Per section: done / partial / not started; what you verified by running and what by looking; numbers (states ×
viewports checked, monkey inputs, questions checked, actions with hints); every extra defect found under §8; any
place where you had to choose between two readings of the client's words, and which you chose.
