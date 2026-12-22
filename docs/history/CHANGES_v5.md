# v5 — fix what v4 broke, and four requested additions (client, 21 Dec evening)

Client's verdict on v4: the flow is better ("неплохо"). But: the coach looks wrong, the camera got worse, the
time-skip disappeared, the stand-alone HTML file behaves much worse than the artifact, the first task is
incomprehensible; and he asks for a Fusion-style view cube, a handbook of tools, and a safety briefing before
assembly. His instruction, literally: **"То, что я тебя не просил, не делай. То, что я тебя просил, сделай очень
хорошо."** So this round is ONLY the items below, each done to a finished standard. No new features beyond them, no
restyling of things he did not mention. Earlier specs apply where not overridden.

Evidence from the lead (look first): `prev/v5a.jpg` — the stand-alone file at 1470×800, 1728×1000 and 1280×680,
menu and the first three screens of a new game: the satellite is cut off at the top, pushed to one side, zoomed
onto one board; `prev/v5_coach.jpg` — the coach portrait enlarged: the mouth is drawn on the NECK, below the chin.

## 1. Coach artwork — redo it properly ("вид максимально weirdo… рот на шею ушёл… сделай more composed")

- Redraw the half-body portrait and the round avatar from scratch as one clean, well-proportioned, calm, friendly
  character (original; same idea as before so players recognise him: young engineer, dark hair, safety glasses
  pushed up on the head, navy work jacket with a yellow collar; flat WSO-style illustration). "Composed": upright,
  balanced silhouette, natural proportions, nothing detached, restrained poses.
- Construct the face on a grid and keep to it in EVERY pose and state: head with a clear jaw/chin; eyes on the
  horizontal mid-line of the face; nose between eyes and mouth; mouth in the lower third of the face, well above the
  chin line; ears level with eyes–nose; neck starts below the jaw. Hair, glasses, ears symmetric unless the pose
  turns the head.
- Poses (redraw all): neutral, explaining (one open hand), pointing toward the stage, pleased, thinking, concerned.
  Arms and hands must connect to the body with believable shoulders/elbows — no floating hands.
- Animation must not be able to displace features: do the mouth (closed / half / open), blink and expressions by
  switching pre-drawn shapes or animating attributes inside the SVG's own coordinate system. Do NOT position or
  animate facial features with CSS transforms whose origin depends on pixels or on the rendered size (this is the
  likely cause of the mouth landing on the neck, and it also differs in Safari). If any transform remains, use
  `transform-box: fill-box` plus SVG `transform` attributes and verify at all sizes.
- Proof: a script renders every pose × mouth state × blink state at three sizes (≈ 420 px, 200 px, and the 56 px
  avatar) into contact sheets in `shots/v5_coach/`; an automated geometric check asserts, for every state and size,
  that the mouth and nose bounding boxes lie inside the head outline, the mouth is above the chin and below the nose,
  the eyes are above the nose, hands touch arms. Then LOOK at the sheets enlarged and fix until every single state
  looks right. Also capture him live in the page (say, do, ask pop-up) at 1280×720, 1728×1000 and 390×844.

## 2. Camera — restore good composition, remove the weirdness

Client: "камера теперь не такая, как была раньше… на самой первой сцене выравнивание идёт по краю кубсата, а не
по центру. И когда ты его кликаешь, очень weird… в целом что-то стало не так с камерой".

- **Base pose per step** = the hand-authored camera poses that v3 used (direction, tilt), now fitted into the free
  rectangle: the step's subject (the whole object being worked on — the whole satellite in the opening scenes, the
  whole board, the whole battery pack…) is **centred in the free rect and fully visible with margin** (≥ 6 % on each
  side), at every viewport. Nothing is cut off by the screen edge or by UI. This is the default for the first beat
  of every step, for `do` beats, and whenever no specific detail is being discussed.
- **Focus moves are the exception, and gentle**: only when a line is about a specific smaller thing, ease toward it
  (≈ 0.8 s, smooth in/out), keeping it centred in the free rect and keeping enough of the parent object in view to
  stay oriented (the detail fills at most ~50 % of the free rect); when the line ends, ease back to the base pose.
  No camera move at all when consecutive lines have the same focus. Never teleport, never a move on every tap.
- **Clicks**: tapping/clicking to advance dialogue, pressing buttons, or clicking a target must not by itself move,
  rotate or re-zoom the camera. The camera changes only on a step change, a focus change, Recentre/Home, a view-cube
  click, or the learner's own orbit/zoom.
- **Orbit/zoom by the learner**: pivot = the subject's centre; with the view offset in use the subject must rotate
  in place (its centre stays at the centre of the free rect), not swing around a point at its edge. After the
  learner has moved the camera, do not snap it back until the step changes or they press Home; auto-focus moves are
  suppressed while they are dragging. Zoom limits keep the subject from filling more than the free rect or
  shrinking to a speck. Touch: one-finger orbit, pinch zoom, two-finger pan off.
- **Picking** stays exact with the view offset (markers, pads, pins, ghosts, tray drops) — test by clicking every
  marker of several steps at their projected positions at three viewports.
- Resize/orientation change: refit the current pose, no jump.
- Proof (smoke test, on the stand-alone file too): for every step on medium — first beat and every `do` beat — the
  subject's projected bounding box is fully inside the free rect with ≥ 6 % margin and its centre within 8 % of the
  free rect's centre; a detail focus is centred within 8 % and ≤ 50 % of the free rect; clicking the stage during
  `say` changes the camera pose by nothing unless the focus changed; an orbit drag keeps the subject centre's
  projection fixed within a few pixels; picking test above. Save a contact sheet of the first frame of EVERY step at
  1470×800 from the stand-alone file to `shots/v5_steps/` and look at each one.

## 3. View cube, as in Fusion ("там есть X, Y, Z… в какой-то угол добавить… чтобы было автовыравнивание")

- A navigation cube in a corner of the stage (its own layout zone; scales with `--ui`; never overlaps other zones):
  a small 3D cube that mirrors the camera orientation, faces labelled in the current language (ВЕРХ, НИЗ, СПЕРЕДИ,
  СЗАДИ, СЛЕВА, СПРАВА / kk / en), with an X-Y-Z axis triad (X red, Y green, Z blue, Z = up, as in the client's
  Fusion model).
- Click a face → the camera animates to that orthogonal view of the current subject; click an edge or corner →
  the matching two-/three-face view; a Home button next to it → the step's base pose. Every result is fitted and
  centred in the free rect ("автовыравнивание"). Dragging on the cube orbits the scene. Hover highlights the
  face/edge/corner under the pointer. Works with touch.
- Shown in `do` beats, Inspect and free build; hidden during `say` dialogue and under pop-ups.
- Proof: each of the 6 faces, 4 sample edges and 2 corners yields the expected view direction (within 1°) with the
  subject centred and fully visible; Home returns the base pose; cube orientation always matches the camera.

## 4. Time-skip is back ("ты куда-то убрал автопайку, чтобы можно было скипать — это нужная вещь")

- Restore exactly the v3b behaviour that was lost when the right card was removed: after the required hand joints
  on a multi-pin part, a clear, large button **«Перемотать остальные пины»** (kk/en) appears next to the objective
  pill; pressing it plays the labelled fast-forward (ПЕРЕМОТКА badge, counter, real-time clock, whirr sound).
  Levels as before (easy: automatic after the tap; medium: after 1 hand joint; hard: after 3; the BMP280 header fully
  by hand on medium/hard).
- Proof: with real mouse input, on every multi-pin soldering action of the game, the button appears at the right
  moment, is fully visible and unobstructed at 1024×600, 1470×800 and 390×844, and completes the joints.

## 5. Responsiveness, with the stand-alone HTML file as the primary target

Client: "у тебя до сих пор проблемы с адаптивностью… на артефакте нормально работает, а на HTML файле очень
плохо. Советую делать упор на HTML файл, а не на артефакт."

- The stand-alone file `dist/CubeSat_Assembly_Simulator.html` is what children will open, full-window in a normal
  browser — treat it as the product. Run EVERY layout/guidance/camera proof against the stand-alone file (file://),
  not only against `site/`. Extend the viewport matrix with real full-window sizes: 1280×680, 1440×780, 1470×800,
  1512×860, 1728×1000, 1920×960, 1920×1080, 2560×1300, 3440×1300 (ultra-wide), plus the earlier ones.
- Large windows must not look like a small UI lost on a big screen: revisit the `--ui` scale so text and controls are
  comfortably large on big viewports (dialogue text roughly 20–24 px at 1728×1000, objective and buttons in
  proportion) while still fitting the small ones; cap line length of the dialogue (≈ 70 characters) by limiting the
  dialogue width and centring it with the coach, instead of stretching across an ultra-wide screen.
- Cross-browser safety — the lead cannot run Safari here, and the client is on a Mac, so write defensively and
  add a static check to the smoke test that fails on risky constructs in `site/` and in the built file:
  prefix `-webkit-` for `backdrop-filter`, `mask`/`mask-image`, `user-select`; no `:has()`, no CSS nesting, no
  `inset` shorthand reliance without fallback, no `dvh`-only sizing; no `Array.prototype.at/findLast`,
  `structuredClone`, `Object.hasOwn`, regex look-behind, top-level await; `AudioContext` with the `webkit` fallback;
  pointer events with touch fallbacks where needed; no CSS transforms on SVG child elements without
  `transform-box: fill-box` (see §1). Build the stand-alone bundle with an esbuild `--target` that includes
  `safari14` so syntax is down-levelled. three.js needs WebGL2 — if it is unavailable show the clear trilingual
  message, never a blank page.
- Saved games from older versions (v1–v4) found in `localStorage` must load cleanly into v5 or be reset with a
  short notice — never a broken/odd state. Test with fixtures of each older save shape.
- Proof: the whole matrix green on the stand-alone file; contact sheets per viewport in `shots/v5_matrix/` —
  look at them, especially the large and ultra-wide ones.

## 6. The first task must be obvious ("первое задание вообще полностью непонятное")

The opening interactive step (mission briefing: "нажми на каждую часть…") currently shows only the satellite; the
learner does not see what to press or what happened after pressing one.
- Rebuild it so it cannot be misunderstood: the whole satellite centred; then it opens up (exploded view along the
  vertical axis, or panels fading) so the five subsystems are clearly separate; each has a large labelled hotspot
  ON the model with a leader line — Каркас, Питание, Board 1 · бортовой компьютер, Board 2 · радио и память,
  Board 3 · датчики и GPS; the pointer hand taps the first one as a demonstration; the objective says
  «Нажми на каждую часть: 0 / 5»; a tapped part lights up and gets a tick, the coach says one sentence about it,
  the remaining ones keep pulsing; when all five are done the satellite closes again and the step completes.
- The coach's words must match what is on screen (no reference to a "схема" that is not visible).
- Apply the same standard to the next opening steps (tools, kit check): what to press is visible, counted, and
  demonstrated once by the pointer hand.
- Proof: real-mouse walk of the first chapter at 1470×800 and 390×844 with a screenshot after every interaction;
  look at them as a child would: is it obvious what to do next at each frame?

## 7. Safety briefing before assembly ("перед сборкой нужно технику безопасности повторить — это очень важно")

- A new step in the Intro chapter, before the tools and before anything is soldered: **«Техника безопасности»**.
  Presented by the coach as short illustrated rules (one per beat, simple SVG pictures in WSO style), then a quick
  understanding gate (pick the safe behaviour; 2 / 3 / 4 questions by level; must be passed to continue). It can be
  reopened any time from the handbook.
- Rules — from the client's own materials where they exist, otherwise standard soldering-bench safety; keep the
  wording plain and list every rule in NOTES.md for the client to review:
  the iron's tip is 300–350 °C — hold it only by the handle, never touch the tip, always return it to its stand;
  on the easy level and for younger children: soldering only together with an adult;
  solder and melting plastic give off fumes — work in a ventilated room, do not lean over the smoke;
  the solder contains lead — do not put it in your mouth, wash your hands after work, no food at the bench;
  wear eye protection when cutting leads, and point the cut-off piece away from your face;
  a heat-resistant mat, a tidy bench, long hair tied back, loose sleeves out of the way;
  switch off and unplug the iron when you finish, let it cool before putting it away;
  batteries: insert strictly by polarity; never short the contacts; charge only with the kit charger, only with the
  satellite switched off; never USB and the charger at the same time; a damaged or swollen cell is not used;
  if something starts to smoke or gets hot — switch off first, then look.
- Level wording: easy = very short, concrete, with the adult rule first; hard = full list with the reasons.

## 8. Handbook («Справочник») — "зачем нужна отвёртка? что такое паяльник? что такое стриппер?"

- A handbook button (book icon) always available in the top bar and from the "?" pop-up; also listed in the pause
  menu. It opens a pop-up (full-screen on phones) with two tabs: **Инструменты** and **Детали и термины**, plus the
  safety rules as a third entry.
- Every tool in the game has a card: picture (a clean render of our own 3D tool model or an SVG drawing), name,
  **what it is**, **what it is for in this build**, **how to hold/use it** in one or two short lines, and a safety
  note where relevant: паяльник, припой, флюс (необязателен, нет в наборе), стриппер, бокорезы (кусачки),
  отвёртка, мультиметр, «рука» (взять/поставить). Parts and terms get shorter cards: pin header, модуль датчика,
  ESP32, microSD, LoRa-модуль и антенна, GPS-модуль и антенна, стабилизатор, конденсатор, BMS, DC-DC, аккумулятор
  18650, выключатель, гнездо DC, перемычки; пайка, лужение, полярность, короткое замыкание, шины I2C / SPI / UART
  (the bus cards only on medium/hard).
- In the game: in the tools step, tapping a tool shows its handbook card (this is how tools are introduced — name,
  what it is, what for); the first time a tool is needed in a later step the coach names it in one line and the
  objective pill carries a small "что это?" link to its card; every tool button in the tools bar has a long-press /
  right-click / "i" shortcut to its card.
- Texts in kk/ru/en with level variants (easy: simplest words). Facts only from the specs and general tool knowledge;
  nothing invented about the kit.
- Proof: every tool and listed part has a complete card in three languages (keys audit), opens from all entry
  points, fits and scrolls correctly on every viewport of the matrix, closes back to the exact game state.

## 9. Not in this round (do not do)

Voice-over stays OFF (the client noted reading is hard without it, but has not asked to bring the browser voice
back — the manifest slot remains). No new mechanics, cut-scenes, badges, scoring, or redesigns of things not listed
above.

## 10. Done means

Every proof above is green on the stand-alone file; the full smoke test (all earlier sections) is green; you have
personally looked at: the coach sheets enlarged, the first frame of every step, the matrix sheets for the large and
small viewports, the first chapter walked with the mouse on desktop and phone, the view cube in use, the handbook
and the safety step on desktop and phone. `NOTES.md` updated (safety rule list for review; what Safari-related
precautions were taken; that Safari itself was not run). Stand-alone rebuilt. Do not publish; do not message the
user. Report honestly: what is done, measured results, anything partial.
Order if time gets tight: §1 coach → §2 camera → §5 stand-alone responsiveness → §4 time-skip → §6 first task →
§7 safety → §8 handbook → §3 view cube. Do not hand back with §1, §2, §4 or §5 unfinished.
