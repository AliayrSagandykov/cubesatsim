# v4 — "the game leads you": responsive layout + guided flow redesign (client, 21 Dec)

SPEC.md and CHANGES_v2/v3/v3b still apply where this file does not change them. Content facts, steps, levels,
gates, sounds, music, free build, inspect all stay. What changes is HOW the game presents itself and leads the learner.

## What the client said (after watching children use v3)

1. On smaller screens things break: on a MacBook (M4) "когда слишком много деталей — половина не крутится, не
   видно, наставник закрывает часть". Everything must depend on the screen: sizes of buttons and panels scale with
   it, orientation and proportions respected, NOTHING covers anything.
   The lead reproduced it (see `prev/vp.jpg`): at 1180×640 the parts tray shows 3½ of 7 parts with no way to reach
   the rest, the coach bubble sits on top of the board and its labels, the tray collides with the bubble, the right
   card covers the work, and the camera frames the subject under the UI (battery pack mostly hidden).
2. The flow is weak — "очень-очень слабый". Children get bored, do not understand where to tap, their only goal
   becomes poking buttons. "То, что справа, вообще не работает — никто там не читает." Questions must be pop-ups.
   He wants: the coach BIGGER and in the spotlight, what he says in the spotlight, the camera moving in when he
   wants to point at something, a visual-novel feel (he named grades 5–7), more variety — "не то чтобы экшена", but
   so that the learner always obviously knows where to look and what to do.

Design goal for this round: at any moment there is exactly ONE thing asking for attention, it is big, and the
camera, the light and the coach all point at it.

## A. Presentation model: beats on a stage

Rebuild the presentation layer (ui/coach/engine glue, CSS) around **beats**. Every step is a short scripted sequence
of beats; the engine plays one beat at a time and the whole screen serves that beat.

Beat types:
- **say** — the coach talks (visual-novel mode).
- **do** — the learner performs ONE action (any existing action type).
- **ask** — a question in a pop-up (choice questions, "why" checks, predict-first, chapter recap, flight questions).
- **show** — a short non-interactive demonstration (camera move + animation: e.g. current flowing, a drop running
  off the louvres, what a short circuit looks like).
- **reward** — step/chapter completion moment.

Each beat can carry `focus` (one or more world targets: part ids, pads, pins, wires, tools, tray items, UI controls),
`camera` (optional explicit pose; otherwise auto-frame the focus), `mood/pose` for the coach, and per-level variants.
Existing step content (intro lines, rules, tasks, checks) is re-cut into beats: e.g.
`say("Теперь стабилизатор…", focus: regulator footprint)` → `say(rule, focus: ESP32 + cap pads)` → `ask(orientation)`
→ on wrong: `show(short circuit)` + `say(why)` → `do(place)` → `do(solder)` → `ask(why check)` → `reward`.
Keep beats short: one idea per `say`, at most two lines of text on a laptop.

### A1. say — visual-novel mode
- Layout: a large coach portrait (half-body, see D) at the bottom-left, a wide dialogue box across the bottom with
  his name plate, large comfortable type (see B for scaling), a "tap to continue" indicator. Everything else in the
  UI steps back: tools bar, tray and Next are hidden or dimmed during `say`.
- The world behind is in focus mode: the camera flies to frame the beat's `focus` inside the free area above the
  dialogue box; everything that is not the focus is dimmed/desaturated; the focus gets a soft spotlight and a
  thin animated outline; when the focus is a small thing (a pad, a pin row, the pot screw) the camera really moves
  IN close, then pulls back for the action.
- Text types on quickly; tap / click / Space / Enter completes the line, then advances. The v3 "listen first" rule
  stays (first time: cannot advance before the reading time), shown as the continue indicator filling.
- Conversational replies (this is what makes it a visual novel, use on medium and easy, sparingly on hard):
  after an explanation the learner sometimes picks a reply — «Понятно» / «Объясни ещё раз» / «А зачем это?».
  "Зачем" plays an extra `say` with the reason; "ещё раз" replays with the camera move. Never more than one reply
  prompt per step; it must not feel like a quiz.
- Lines may show a small inline picture/diagram inside the dialogue box when a picture says it better (pin order,
  polarity of a cell, the power chain) — reuse the existing SVG diagram code.

### A2. do — one clear task
- The dialogue box collapses into a compact **objective pill** next to a small coach avatar: at most ~6 words +
  an icon of the gesture ("Удерживай паяльник на пине", "Перетащи BMP280 на место"). Counters ("3 / 6") live in it.
- **Pointer coach**: an animated hand/cursor that demonstrates the gesture at the exact target — tap; press-and-hold
  with a filling ring; drag from the tray item to its place (the ghost hand travels the path); circular motion for
  the pot; pin-to-pin for jumpers. It plays when a gesture type appears for the first time, whenever the learner is
  idle for ~5 s, and on Hint. It never blocks input.
- **One call to action**: if a tool is needed and not in hand, the ONLY highlighted thing on screen is that tool
  (with the pointer on it); once taken, the highlight moves to the target. Only the tools this step uses are shown
  in the tools bar (not all eight); only the parts this action needs are in the tray.
- Spotlight stays on the current target area (lighter dimming than in `say`, the learner must see context).
  Targets that are valid pulse; everything else is not clickable and does not react.
- Idle escalation: 5 s → pointer demo; 12 s → the coach leans in with a one-line hint and the camera nudges to the
  target; a wrong click → coach reacts (short line in the pill, worried pose), never a silent refusal.
- The step card on the right is REMOVED. Its content moves: title → title card (A5) and progress chip; current task
  → objective pill; "почему / подробнее / схема / тайм-код видео" → a "?" button that opens a help pop-up;
  Back and Hint → small buttons near the objective pill / in the help pop-up. No always-visible text column.

### A3. ask — pop-up questions
- Every question is a centred modal pop-up over a blurred, dimmed stage: coach bust on the pop-up, the question
  in large type, 2–3 big answer buttons (with pictures on easy), nothing else clickable. Orientation choices on the
  board keep their 3D ghosts, but the question itself is still presented by the pop-up first, then the pop-up
  docks to the side while the learner picks the ghost — the 3D options are framed by the camera in the free area.
- Wrong answer: the pop-up shows the coach's calm explanation; when the explanation refers to a part, the pop-up
  slides aside and the camera cuts to that part with the consequence animation (`show`), then the question returns
  (a different one for "why" checks, as in v3). «Понял» gate and anti-spam stay.
- Right answer: short positive confirmation with the reason, pop-up closes, flow continues by itself.

### A4. show and reward
- `show`: letterboxed mini cut-scene (thin bars top/bottom), camera on rails, 2–5 s, skippable after first view.
  Use it for consequences and for "how it works" moments (power flowing through the chain, packet travelling,
  water drop on louvres, heat reaching a pad then solder flowing).
- `reward`: when a step completes — a brief camera orbit of what was just built, the coach's pleased pose with one
  line, the part glints, the satellite-progress widget (A6) advances, THEN Next (bottom-right) unlocks and pulses.
  Chapter completion: bigger moment — the finished subsystem assembles into the satellite silhouette, chapter badge.

### A5. Step and chapter openings
- Step start: a title card (chapter eyebrow + step title, WSO style) appears centred for ~1.2 s while the camera
  establishes the scene, then the first beat starts. Chapter start: full-screen chapter card with the subsystem
  name and one sentence of what it does in flight.

### A6. Progress that a child understands
- Replace the thin segmented bar's dominance with a small **satellite build widget** (top-left, under the brand): a
  simple satellite silhouette that fills subsystem by subsystem, plus the chapter name. Clicking opens the chapter
  drawer as before. Pause menu etc. unchanged.

### A7. Levels
- Easy (1–4): strongest visual-novel feel — biggest portrait, shortest lines, more `show` beats, pictures in
  questions, pointer demo before every action (not only first time), reply prompts «Понятно / Ещё раз».
- Medium (5–7): the full model above — this is the reference experience.
- Hard (8–11): same system, more compact: smaller portrait, faster text, pointer demo only on Hint/long idle,
  weaker dimming in `do`, no reply prompts; the "?" pop-up holds the technical detail and diagrams.

### A8. Variety
Without adding "action": vary how beats are staged so two consecutive steps do not look the same — different
camera approaches (top-down for pin work, low three-quarter for mechanics, close macro for joints), `show` beats
for cause-and-effect, the conversational replies, pictures in dialogue, the sensor playground / packet / flight
scenes from v3. Do not add scoring or timers.

## B. Responsive system — nothing may overlap, anything must be reachable

- One fluid UI scale: `--ui` derived from the viewport (e.g. `clamp(11px, min(1.05vw, 1.8vh), 22px)`) drives ALL
  sizes — type, buttons, portrait, dialogue box, tools, tray items, pop-ups, paddings — via rem/em/CSS vars. Buttons
  and touch targets never fall below 40 px on pointer devices and 44 px on touch. No fixed pixel widths for panels.
- Layout by zones (CSS grid / computed rects), not free-floating absolute boxes: top bar; stage; bottom dock
  (coach + dialogue/objective); tools; tray; Next corner. Zones never intersect; when height is short the dock gets
  a compact form (smaller portrait, 2-line dialogue with internal paging — never a scrollbar inside the dialogue,
  split long lines into more beats instead).
- **Free rect**: after every layout change compute the stage rectangle not covered by UI and make the camera
  frame the current subject/focus INSIDE it (shift the projection with `camera.setViewOffset` or re-aim/zoom), on
  every beat, on resize, on orientation change and when the tray/dialogue opens or closes. No target, marker, label
  or ghost may end up under the coach, the dialogue, the tray, a pop-up or Next.
- **Tray**: all parts of the current action are always reachable. Tiles shrink with the scale and wrap into rows;
  when even that does not fit, the tray pages with clear ◀ ▶ buttons and a page indicator (also swipe/wheel) — never
  clipped tiles, never hidden overflow without a control. Drag-and-drop works from any page; click-then-click too.
- **Orientation/aspect classes**: wide desktop (≥ 16:10), laptop-short (height < 720), tablet landscape, tablet
  portrait, phone portrait, phone landscape (height < 480: dock moves to the left side, portrait small, dialogue to
  its right; pop-ups use the full height). The 3D canvas always keeps the correct aspect — never stretched.
- 3D labels (HTML overlays) scale with `--ui`, avoid each other (simple collision push), and hide when off the free
  rect.
- The artifact is usually viewed inside a frame that is smaller than the window — design for 1024×600 as a real case.

### B1. Proof (automated — put it in the smoke test and fix until green)
Viewport matrix: 1024×600, 1180×640, 1280×720, 1366×768, 1440×900, 1512×982, 1728×1117, 1920×1080, 2560×1440,
1024×768, 768×1024, 844×390, 390×844, 360×640. For each, in ru (plus kk on three of them — Kazakh strings are
longer), visit a representative set of beats: a `say` with a small focus, a `do` with the fullest tray
(`solder-board3`), a `do` with tools (`battery-bms`), a jumper step, an `ask` pop-up, a wrong-answer explanation, the
help pop-up, pause, main menu, level picker, sensor playground, flight finale, free build, inspect. Assert:
1. no two UI zones' bounding boxes intersect (coach, dialogue/pill, tools, tray, Next, top bar, progress widget,
   pop-up when open may only cover the stage);
2. every UI element is fully inside the viewport; no text is clipped/ellipsised in buttons or the dialogue
   (compare scrollWidth/Height with client size);
3. every tray item can be reached and activated through the tray's own controls;
4. every current target/marker/ghost/3D label projects inside the free rect;
5. the focus object's projected bounding box is inside the free rect and occupies a sensible share of it (not a
   speck, not overflowing);
6. minimum hit sizes hold; the canvas aspect equals the viewport aspect;
7. resizing the window mid-beat (e.g. 1440×900 → 1024×600 → 844×390) re-lays out with the same guarantees.
Save a contact sheet per viewport to `shots/v4_matrix/` and LOOK at them.

## C. Guidance proof (automated + by eye)
- For every `do` beat of every step: exactly one highlighted call-to-action exists at any time (tool OR target);
  the pointer coach shows the right gesture for the action type; non-targets do not react.
- After 5 s idle the pointer demo appears; after 12 s the hint; a wrong click produces a coach reaction.
- The right step card is gone; no always-visible paragraph text remains outside the dialogue/objective.
- Every `say` beat with a `focus` moves the camera so the focus is framed (assert projected bbox as in B1.5) and
  applies the dimming/spotlight; questions are modal pop-ups (stage not clickable while open).
- Walk the whole game on each level with the new beat engine via `__sim` (extend the API: `beat()`, `advance()`,
  `focusRect()`, `freeRect()`, `layoutReport()`), and with real pointer input for one full chapter on medium.
- Keep ALL earlier smoke checks green (levels, gates, audio, free build, inspect, standalone).

## D. Coach artwork
- Redraw the coach as a larger, more expressive ORIGINAL half-body character (inline SVG, same WSO palette, same
  person as the v2 avatar so returning players recognise him; no resemblance to any existing mascot or real person):
  poses — neutral, explaining (open hand), pointing left, pointing right/up at the stage, thumbs-up/pleased,
  thinking, worried, leaning-in (hint). Blink and a subtle idle breath; mouth moves while text types. He should be
  able to "point" toward the focus side of the screen. Small round avatar derived from the same art for the
  objective pill and pop-ups.
- Size by level and viewport: roughly 34 % of viewport height on easy, 28 % on medium, 20 % on hard, never
  covering the focus (he sits in the dock zone; the free rect excludes him).

## E. Keep and do not regress
Next button alone bottom-right (locked/unlocked, compact when locked on phones); main menu, pause, autosave and
resume (saves must still load — map old step/action positions to the first beat of that action); levels; all gates
(now presented as pop-ups); real solder timing and labelled time-skip; optional flux; pin counts; the latest
video facts; sounds and music (duck music on `say`; add soft whoosh for camera fly-ins and a gentle pop for
pop-ups); voice stays OFF (`CONFIG.voice.tts = false`), manifest slot stays; three languages complete (run
`tools/keys-audit.mjs`); no "01/02/03" labels, no emoji, no logo artwork, blue PCBs, «оргстекло»; no external
requests; standalone build; readable, data-driven code (beats are data in `steps.js`/strings files, the stage
director is engine code); the duplicate-method guard in the smoke test.
Performance: dimming/spotlight must be cheap (material tint or one overlay pass, not per-frame material cloning);
render on demand still; test that a camera fly-in holds a reasonable frame time in software WebGL (no long stalls).

## F. Done means
All of B1 and C green on the whole matrix; full smoke green; standalone rebuilt and verified from file://;
you looked at the contact sheets for every viewport and at a real-time sequence (several consecutive frames) of one
`say → do → ask → reward` cycle on desktop and phone; NOTES.md updated with the new presentation model, the
measured layout report, and anything simplified. Do not publish; do not message the user.
If time gets tight, the order is: B (responsive, nothing overlaps, tray reachable, camera in free rect) → A1/A2/A3
(visual-novel say, single call-to-action do with pointer coach, pop-up questions, right card removed) → D (bigger
coach) → A4–A6, A8 polish. Report honestly what is done, what is partial, and the measured results.
