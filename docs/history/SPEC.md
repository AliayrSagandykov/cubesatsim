# CubeSat Assembly Simulator — build spec

Owner: Adil (World Space Olympiad / Rocket Rise Engineering). Audience: school and university students who
bought the WSO CubeSat kit and are about to assemble it for the first time. They watch the assembly video
(33 min, trilingual captions) and then use this simulator to rehearse every step — soldering, flux, wiring,
power — before touching the real hardware, so they understand how everything connects and cannot burn a board.

You are building the first working version. It must be a real, playable, good-looking simulator, not a slideshow.

## 1. Deliverables

1. `site/` — static site, entry `site/index.html`, plain ES modules (NOT bundled, NOT minified), loads only its own
   files by relative path. This folder is published as a Claude artifact and later deployed to the WSO website,
   so: no network requests to other hosts at all, no CDN, no analytics, no `alert/confirm/prompt`, no downloads,
   no `window.open`, no forms that submit. Works when served from any sub-path.
   - `site/vendor/three.module.min.js` (r170, single file) and `site/vendor/OrbitControls.js` are already there.
     Use an import map: `{"imports":{"three":"./vendor/three.module.min.js"}}`.
   - `site/assets/pack.json` — CAD geometry (already there, see §3). Fetch it with a relative URL.
   - `site/fonts/*.woff2` — you create these (see §7).
   - `<title>` = `CubeSat Assembly Simulator — WSO`, and directly after it
     `<meta name="claude:search" content="…">` (2–4 plain sentences, < 600 chars: what the page is, what a person
     does in it, how it looks; no personal names).
   - Add `@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}`.
2. `dist/CubeSat_Assembly_Simulator.html` — ONE self-contained file built from `site/` by `tools/build-standalone.mjs`
   (esbuild at `/opt/npm-tools/node_modules/.bin/esbuild` bundles the modules incl. three into an IIFE; pack.json and
   fonts are inlined as base64). It must open by double-click from `file://` with no network. Verify it under
   Playwright from a `file://` URL.
3. `NOTES.md` — what was built, what was simplified, every assumption a domain expert must check, how to run tests.

## 2. Workspace, tools, testing (do this — it is how you will know it works)

- Work in `/home/claude/sim`. A static server may already run on port 8765 serving `/home/claude/sim`
  (`python3 -m http.server 8765`); start it if not. Page URL: `http://localhost:8765/site/index.html`.
- Headless browser: Playwright at `/opt/npm-tools/node_modules/playwright/index.mjs`, Chrome via
  `chromium.launch({channel:'chrome', args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})`.
  `tools/shot.mjs` + `tools/preview.html` are a working example that decodes pack.json and renders it — read them first.
- The machine has 2 CPU cores and no GPU: software WebGL is slow. For tests, stop the render loop and render single
  frames (`renderer.render` on demand), keep screenshots JPEG, and don't run long real-time animations in tests —
  expose a way to fast-forward (see `__sim` below).
- Required debug API on `window.__sim`: `state`, `steps` (flat list), `goto(stepId)`, `completeAction()` (finishes the
  current action exactly as a correct user would, skipping animation time), `completeStep()`, `setLang(l)`,
  `renderOnce()`. URL params: `?lang=ru|kk|en`, `?step=<id>`, `?debug=1`.
- Write `tools/smoke.mjs`: loads the page, walks ALL steps with `completeAction()` until the end in each of the 3
  languages, fails on any console error / page error / missing i18n key / step that cannot be completed, and saves a
  screenshot per step (1280×800) plus a mobile pass (390×844) for at least 8 representative steps into `shots/`.
  LOOK at the screenshots yourself (Read tool) and fix what is ugly, clipped, overlapping, unreadable or wrong.
  Also test real pointer interaction for each action type at least once with Playwright mouse events
  (press-and-hold soldering, drag/click placement, pot rotation, pin-to-pin wiring) — `completeAction()` passing is
  not enough.
- Reference material (read/look before designing): `ref/edl_v1.py`, `ref/edl2.py` (all caption texts in kk/ru/en —
  reuse them, they are approved wording), `ref/D_*.png` (approved diagrams: power chain, board interconnect, I2C,
  SPI, regulator, tools, cells, voltage, microSD…), `ref/A_*.png` (annotated wiring frames),
  `ref/frames_sheet_a.jpg`, `ref/frames_sheet_b.jpg`, `ref/sheet1.jpg`, `ref/frames/*.jpg` (video stills: real
  boards, battery block, bottom plate, jumpers), `prev/sheet.jpg` (CAD previews).

## 3. CAD data (`site/assets/pack.json`)

JSON array, one record per line. Decode exactly like `tools/preview.html` does.
- `{"kind":"meta"}` — frame: millimetres, **Y-up**, satellite centred on X/Z, underside of the bottom plate at Y=0.
  Whole satellite: X,Z ∈ [−50,50], Y ∈ [0,194] (a 2U CubeSat, 100×100×194 mm).
- `{"kind":"part", id, src, floor, color, appearance, min, max, nv, nt, pos, nrm, idx, idx32}` — 42 real parts in
  their ASSEMBLED position. `pos` = uint16 quantised between min/max, `nrm` = int8/127, `idx` = uint16 (or uint32).
  Part ids:
  `plate_bottom` (Y 0–6, has the round DC-jack hole and the rectangular switch slot + big central opening),
  `plate_mid` (Y 94–100), `plate_top` (Y 188–194),
  `rail_f1_{XpYp,XpYm,XmYp,XmYm}` (corner rails floor 1, Y 6–97), `rail_f2_*` (Y 97–188),
  `rod_{..}` (4 steel rods ø6, Y 0–194, at X,Z = ±40 — low-poly in the export: replace with a CylinderGeometry),
  `panel_f1_{Xp,Xm,Yp,Ym}` and `panel_f2_{Xp,Xm}` (black louvred side panels, 53.5×88×2),
  `plexi_f2_{Yp,Ym}` (clear plexiglass panels, floor 2),
  `batt_holder_{XmYp,XpYm}`, `batt_block` (black printed battery box, X,Z ±33.9, Y 4–86),
  `cell1..3` (18650, low-poly: replace with cylinders ø18.4×65, keep positions), `lm_pcb, lm_ic, lm_inductor,
  lm_pot, lm_cap_in, lm_cap_out` (LM2596 step-down module sitting on top of the battery block, Y 83–96),
  `board_holder_{..}` (4 printed corner holders in floor 2, each carries two shelves for the upper boards),
  `board1_pcb` (Y 100–101.5, sits on the mid plate), `board2_pcb` (Y 143–144.5), `board3_pcb` (Y 165.5–167).
  The three PCBs are 73×73×1.5 mm octagons with real hole patterns. In "Y±" part names Y is the Fusion axis = ∓Z here.
- `{"kind":"comp", key, sub, centre_on_board_xz, cad_y_rel_board_top, …mesh}` — Board 1 components in a LOCAL frame
  (origin = footprint centre, Y=0 at the board's top surface): `esp32` (subs `pcb`, `shield`, `smd` — ESP32 DevKit
  V1; in the CAD it is modelled pins-up: flip it so the header pins go DOWN through Board 1 and the module sits on
  top), `header_1x10`, `header_1x07`, `cap_a`, `cap_b`. `centre_on_board_xz` is where it sits relative to the board
  centre. Mount all of them on the TOP side of Board 1 (the CAD import has some on the underside — ignore that).
- Colours: all printed parts are black PETG/PLA (render ~#17181c, slightly rough, visible layer sheen is a bonus);
  PCBs are **blue** with white silkscreen (customers only ever get blue boards — never show green PCBs);
  rods brushed steel; plexi clear.
- Everything not in the CAD you model procedurally (boxes/cylinders + CanvasTexture labels are fine, but make them
  recognisable): sensor breakout modules (purple/blue small PCBs: BMP280, SHT3x, BH1750, HMC5883L, GY-521/MPU-6050),
  GPS module (NEO-6M style) with square ceramic patch antenna on a short coax, microSD module, LoRa Ra-01 module with
  helical spring antenna, regulator LM1117T-3.3 in TO-220, electrolytic caps, male pin headers, dupont jumper wires
  (rainbow), DC barrel jack with green 2-way screw terminal, rocker power switch, BMS 3S board (green, long, with
  labelled pads 0V / 4.2V / 8.4V / 12.6V and P+ / P−), M3 screws and self-tapping screws, USB-C cable, and the tools:
  soldering iron, flux syringe (green label), solder spool, wire stripper, side cutters, screwdriver, multimeter with
  two probes and an LCD. Wires are tubes along smooth curves (red = plus, black = minus, coloured signal jumpers).
- Board silkscreen via CanvasTexture: "WSO", "ROCKET RISE ENGINEERING", "Board 1/2/3", pin labels next to headers.

## 4. What the simulator is

A full-viewport 3D scene (three.js) with a guided, step-by-step assembly in 7 chapters that mirror the video. In
each step the learner does the work with their own hands: picks the right tool, applies flux, heats the joint,
feeds solder, strips and tins wires, routes them to the right pad, sets the DC-DC voltage with a multimeter,
plugs jumpers pin-to-pin, drops cells in by polarity, slides panels, drives screws criss-cross. Wrong moves are
caught and explained with the same warnings the video gives. At the end: power-on, live current-flow animation,
and a free inspection mode with exploded view and wiring nets.

### Modes
- **Guided assembly** (default). Linear steps; the chapter list lets you jump to any chapter/step already reached
  (and, with a small "open all" toggle in settings, to any step — teachers need that). When jumping, the scene is
  rebuilt to the correct state for that step (derive scene state from step index: every step declares what it
  adds/changes; `applyUpTo(stepIndex)` builds the world without animations).
- **Inspect** (always reachable from a button, and the final step): orbit freely, explode slider (0–100 %),
  layer toggles (case / panels / boards / battery / wiring), net highlighting (power 12 V, 5 V, 3.3 V, GND, SPI, I2C,
  UART), click any part or wire → info card (name, what it does, where it connects, in 3 languages). This is where
  "you can see exactly how every wire runs" must be true: every wire in the satellite is individually pickable and
  shows `from → to`.

### Interaction primitives (implement as generic, data-driven action types — steps are data, not code)
1. `info` — a card to read; continue button. Use sparingly; most steps must have something to do.
2. `pick` — click named objects in the scene (e.g. identify the tools / check the kit).
3. `place` — take a part from the parts tray and put it on a glowing ghost target (click part → click target, and
   drag-and-drop also works on desktop). Variant `choice`: two or more candidate orientations/positions are shown
   as ghosts (e.g. regulator facing the ESP32 vs facing away); picking a wrong one plays the consequence
   (spark + red flash for a short circuit, etc.), shows the explanation and lets the learner retry.
4. `flux` — flux syringe: click the pads → a wet glossy sheen appears on them.
5. `solder` — the core mechanic. With the iron selected, press and HOLD on a joint: a heat ring fills (≈1 s to
   reach working temperature, green window ≈1–3 s, red after 3 s = overheated). While in the green window feed
   solder (tap the solder button / press Space / second finger on mobile — also auto-feed if the learner picked up
   solder as secondary tool; keep it comfortable on touch): the joint grows into a shiny cone. Release.
   Outcomes: released too early → dull "cold joint" blob (must reheat), good → shiny cone, held too long →
   warning "don't keep the tip on a pad longer than 2–3 s" (joint still accepted the second time).
   No flux applied first → solder beads up / poor wetting hint. A little smoke puff when solder melts.
   Rows of many pins (ESP32 has 30, headers 10 and 7): after the learner makes the first 2–3 joints properly, enable
   **sweep mode** — keep the iron down and glide along the row; each pin solders after a short dwell. Never force
   30 slow joints. Show a small counter "7 / 30".
   "Tack one end pin → check the header is straight → solder the rest" is its own taught pattern for pin headers.
6. `strip` — wire stripper on a wire end: insulation slides off ≈5 mm, bare strands visible.
7. `tin` — twist the strands (click) then iron + solder on the bare end → it turns silver. Also used for the
   switch legs and pads ("this is what tinned legs look like").
8. `route` — connect a prepared wire end to a pad/terminal: click wire end → click destination. Destinations carry
   labels (0V, 4.2V, 8.4V, 12.6V, P+, P−, IN+, IN−, OUT+, OUT−, VIN, GND, +, −). Wrong destination → blocked with
   the polarity warning. Soldered ends then need a `solder` hold; screw terminals need the screwdriver + a "tug test".
9. `adjust` — multimeter on DC-DC output: LCD shows the voltage; rotating the brass screw of the blue potentiometer
   (drag in a circle around it, or use the ◀ ▶ nudge buttons; keyboard arrows) changes it from ≈5.99 V. Target
   4.90–4.99 V, ideal 4.95 V. ≥ 5.00 V is shown red ("5 V or more — the board can burn out"). Confirm only in range.
10. `connect` — jumper wires pin-to-pin between headers: click a pin on Board 1 then the pin with the SAME label on
    the other board. Mismatched labels are refused. After 3 correct wires offer "connect the rest the same way".
11. `screw` — screwdriver on screw positions; hold to drive; a torque arc fills; overtighten → "threads in plastic
    strip easily" warning. For plates: criss-cross order is checked (adjacent order → gentle correction).
12. `melt` — iron held on the plastic hole of the bottom plate: plastic softens (glow, smoke puff, ventilation
    warning), then the DC jack must be inserted while it is still hot (a cooling timer bar).
13. `insertCell` — 18650 cells: each cell can be flipped; flat end = minus goes to the spring. Wrong way → refused.
14. `toggle`/`plug` — power switch, USB-C cable, peel protective film.
15. `trace` — "run your finger along every wire": hover/tap each wire, it lights up from start to end with its
    from → to label; step completes when all were traced.

Every action has: target highlight (pulsing yellow outline/ghost), a one-line instruction, an optional "why", a
hint button (camera flies to the target and it blinks), and a mistake path. Count mistakes per chapter and show a
friendly summary at the end (no numbers-as-grades shaming; e.g. "Clean build" / "3 things to re-check" with the list).

### Tools bar
Hand (default), flux, soldering iron (with a temperature dial that must be set to 300–350 °C once, in the intro),
solder, wire stripper, side cutters, screwdriver, multimeter. Only tools relevant to the current chapter are
enabled; the needed one is subtly marked when the learner is stuck for >8 s or asks for a hint. The 3D iron /
syringe / screwdriver / probes follow the pointer near the work surface so it feels like using the tool, with the
tip at the pointer.

### Camera
Each step has an authored camera pose (bench close-up for soldering, three-quarter view for mechanics); smooth
fly-to on step change; the learner can always orbit/zoom (OrbitControls, touch supported) and press "recentre".
Bench scenes: the work lies on a teal-blue silicone mat (like the video); mechanical scenes: dark navy studio.

## 5. Content — chapters and steps

Chapter names (kk / ru / en) and video timecodes (v2 video) — show a small chip "in the video · mm:ss" per step:

| id | kk | ru | en | video |
|---|---|---|---|---|
| intro | Кіріспе | Вступление | Intro | 00:00 |
| solder | Платаларды дәнекерлеу | Пайка плат | Soldering the boards | 00:46 |
| frame | Қаңқа мен тіректер | Каркас и стойки | Frame and rails | 09:57 |
| bottom | Төменгі пластина және қуат | Нижняя плита и питание | Bottom plate and power | 13:09 |
| battery | Аккумулятор блогы | Батарейный блок | Battery pack | 15:45 |
| case | Корпусты жинау | Сборка корпуса | Closing the case | 24:35 |
| wrap | Қорытынды | Итог | Wrap-up | 32:07 |

Do NOT number chapters or steps with "01 / 02 / 03"-style labels anywhere in the UI (client's explicit rule);
progress is shown as a bar/dots and "step name", not numerals as decoration. (Counters like "7 / 30 pins" are fine.)

Steps. Texts: take the approved caption wording from `ref/edl2.py` / `ref/edl_v1.py` wherever a caption exists
(all three languages are there); write the rest yourself in the same voice, in all three languages (Kazakh must be
real, careful Kazakh — same register as the captions; keep «стабилизаторы», «пыж» style loanwords as the captions do).

**intro**
- `intro-welcome` (info): the satellite = three boards: Board 1 — ESP32 flight computer; Board 2 — microSD + LoRa
  radio; Board 3 — sensors + GPS. "Watch the whole video first, then repeat each step." Show the finished satellite
  slowly rotating; the three boards glow in turn.
- `intro-tools` (pick + dial): identify each tool on the bench: soldering iron 300–350 °C (set the dial into range),
  flux RELIFE RL-422S-IM, solder SANKI 60/40 with rosin 0.6–0.8 mm, side cutters, wire stripper, multimeter,
  screwdrivers. Note: solder contains lead — wash hands, ventilate. No glue or tape needed.

**solder** (00:46–09:57)
- `solder-kit` (pick): lay out and check the kit on the mat: sensors, GPS with ceramic antenna, pin headers.
- `solder-header` (place + flux + solder): solder a pin header to a sensor module (BMP280): short legs into the
  module, long legs stick down; keep the header at a right angle; tack one end pin, align, then solder the rest.
  Then "all modules are soldered the same way": the other modules get theirs with one tap each (quick animation).
- `solder-joints` (info, interactive 3D samples): good joint = smooth shiny cone; cold joint (dull ball), too much
  solder (blob), bridge between two pins. Tap each sample to see its name. Max 2–3 s per pad.
- `solder-board3` (place ×6 + solder sweep): put each finished module into ITS footprint on Board 3 by the label on
  the board, from the front; solder from the back (flip the board with a button/animation). The GPS module goes on
  upside down (choice). Sensors: BMP280 (pressure), SHT3x (temperature+humidity), BH1750 (light), HMC5883L
  (magnetometer), GY-521/MPU-6050 (accelerometer+gyro) on I2C; GPS on UART.
- `solder-esp32` (place choice + solder sweep): Board 1 — ESP32 goes in with the USB connector at the board edge
  (firmware is uploaded through it); solder from below.
- `solder-reg` (place choice ×2): regulator LM1117T-3.3 (TO-220; pins 1 GND, 2 OUT 3.3 V = tab, 3 IN 5 V): the black
  marked side faces the ESP32, the metal tab faces the capacitors. Reversed = short circuit (show it). Capacitors
  (optional): long leg (+) → ROUND pad, short leg (−, stripe) → SQUARE pad; note that the "+" printed on the board
  near C1 and C2 is misleading — go by round/square. Then solder.
- `solder-headers` (place + solder): the 10-pin side header (to Board 2) and the 7-pin header (to Board 3).
- `solder-power` (strip + tin + route + solder): two power wires on Board 1. Version with pads: to the +5V and GND
  pads under Board 1. Version without pads: straight to the ESP32's VIN (plus) and GND (minus) pins. Let the learner
  flip between the two versions with a small switch (default: with pads). Use red for plus and black for minus; tip:
  if both wires are the same colour, mark the minus right away.
- `solder-board2` (place choice + solder + place): microSD module goes in from UNDERNEATH the board and its pins
  are soldered from the TOP (factory-soldered pins) — on top is the "not like this" option. LoRa Ra-01: orient by
  the pin labels (versions differ in which way the antenna points). Helical antenna.
- `solder-spi` / `solder-i2c` — fold these explanations into the relevant steps as an expandable "how it talks"
  mini-diagram drawn in HTML/SVG in the WSO style: SPI (ESP32 ↔ microSD + LoRa share SCK/MOSI/MISO, each has its own
  CS/NSS) and I2C (5 sensors share SDA+SCL, each has its own address; GPS separately on UART RX/TX).

**frame** (09:57)
- `frame-board1` (place + route + screw): Board 1 is screwed to the black printed mid plate; thread the two power
  wires through the plate opening first.
- `frame-holders` (place + screw): black corner holders are screwed to the corners of the boards (Board 2 and
  Board 3). Don't overtighten — threads in plastic strip easily. Check they are straight and parallel.
- `frame-gps` (place): GPS ceramic antenna — ceramic side UP, on double-sided tape directly on the GPS module.
- `frame-rods` (place ×4): steel rods go through the corner holes of the end plate — the load-bearing frame.
- `frame-stack` (place): rails slide onto the rods, boards stack above each other; if it sticks, check the rails.

**bottom** (13:09)
- `bottom-melt` (melt + place): soften the DC-jack hole in the bottom plate with the iron (fumes → ventilate),
  push the jack in while the plastic is hot; it grips as it cools. Alternative: any glue, or both. Check it does not
  wobble and cannot be pushed out.
- `bottom-switch` (place + flux + tin): the power switch sits in the slot of the bottom plate; pre-tin its legs.

**battery** (15:45) — the most important chapter: a wiring mistake can burn the boards.
- `battery-chain` (info, interactive): the power chain diagram — 3×18650 (3S, 9–12.6 V) → BMS 3S (overcharge,
  deep-discharge, short protection) → switch → DC-DC LM2596 (4.90–4.99 V) → VIN on Board 1 → LM1117 makes 3.3 V for
  sensors; the DC jack charges the cells through the BMS. Build it as a live HTML/SVG diagram (see `ref/D_power_2.png`)
  whose blocks light up the matching 3D parts when tapped.
- `battery-volt` (adjust): set the DC-DC output (see primitive 9). Turn with a small screwdriver, a little at a
  time, watching the display.
- `battery-bms` (strip + tin + route + solder): wires to the BMS strictly by its markings: cell taps to 0V, 4.2V,
  8.4V, 12.6V. Strip ≈5 mm, twist the strands, tin. Reversed polarity can destroy board and cells.
- `battery-jack` (route + screw): two wires from the BMS output go into the DC jack's screw terminals; tighten; tug.
- `battery-switch` (route + solder): red wire from BMS plus → switch → DC-DC IN+; BMS minus → DC-DC IN−.
- `battery-trace` (trace): final check — trace every wire with your finger, from where it starts to where it ends.
- `battery-out` (route choice + solder): DC-DC OUT+ → VIN, OUT− → GND of Board 1's power wires. Swapped → warning.
  Route the wires along the rails so they do not block the case.
- `battery-rules` (info, must tick): flash over USB only with the satellite switched OFF; charge only when OFF;
  never USB and charger at the same time; charge only with the kit charger.
- `battery-cells` (insertCell ×3 + place): LiitoKala 18650: the flat end is MINUS → to the spring; the end with
  notches is PLUS → to the flat contact. Then the pack goes into the lower section — straight, all the way down.

**case** (24:35)
- `case-lower` (place ×4 choice): close the lower section; black louvred side panels slide into the rail grooves.
  Louvre orientation matters: slats slope so that a water drop runs OUTSIDE (show a drop animation for both
  options). Don't launch in rain.
- `case-usb` (plug): before closing the upper section plug USB-C into the ESP32 to upload firmware and test the
  sensors — the satellite must be switched OFF (if the learner left the switch on → the rule warning).
- `case-jumpers` (connect): Board 1 → Board 2 (10 wires): +5V, 3V3, GND, SD CS, SCK, MOSI, MISO, DIO, NSS, RST.
  Board 1 → Board 3 (7 wires): RX, TX, +5V, SDA, SCL, GND, 3V3. Pin to pin by identical labels.
- `case-plexi` (toggle + place): upper section gets clear PLEXIGLASS panels ("оргстекло" in Russian — never
  "акрил"); peel the protective film first. The octagonal plexiglass top plate is optional (sealing only).
- `case-top` (place + screw + tap): top plate on; tap it down with a tool to close the gaps; THEN drive the
  self-tapping screws criss-cross without force (the screw cuts its own thread in plastic).

**wrap** (32:07)
- `wrap-check` (checklist): before first power-on — voltage 4.90–4.99 V, OUT+→VIN / OUT−→GND, regulator the right
  way, cells by polarity, no stray strands or solder bridges, wires tucked, USB unplugged.
- `wrap-power` (toggle): flip the switch → current-flow animation along the power wires (bright moving dashes:
  12 V red, 5 V orange, 3.3 V green, GND grey), ESP32 LED on, LoRa "packets" ripple from the antenna, a mock telemetry
  card (pressure, temperature, humidity, light, GPS fix…) clearly labelled as simulated values.
  "If the ESP32 does not turn on": check the switch, the DC-DC voltage, OUT polarity, the regulator orientation.
- `wrap-inspect`: free Inspect mode + "Firmware, ESP32 drivers and Arduino IDE — in the next video".

Electrical model used for wiring, colours and the flow animation (nets):
`BAT` (cell taps → BMS 0V/4.2V/8.4V/12.6V), `PACK+` (BMS P+ → DC jack +, → switch → DC-DC IN+), `PACK−`
(BMS P− → DC jack −, → DC-DC IN−), `5V` (DC-DC OUT+ → Board 1 VIN/+5V → header +5V pins → Boards 2, 3),
`3V3` (LM1117 out → 3V3 pins), `GND`, `SPI` (SCK, MOSI, MISO, SD CS, NSS, DIO, RST), `I2C` (SDA, SCL), `UART` (RX, TX).

Assumptions that are NOT confirmed by the client — implement them but list them in NOTES.md and keep each one easy
to change (single config object): (a) stack order in floor 2: Board 1 on the mid plate, Board 2 in the middle,
Board 3 on top; (b) exact module positions on Boards 2/3; (c) regulator and BMS exact positions; (d) the switch is
in the plus line between BMS and DC-DC and the jack is wired directly to the BMS output; (e) LM2596 sits on top of
the battery block as in the CAD (in the video it is on the side of the block).

## 6. UI

- Layout desktop: 3D canvas fills the window. Left: slim chapter rail (chapter names, progress, expandable step
  list). Right: step card (chapter eyebrow in yellow caps with wide tracking, step title, instruction, "why"
  expandable, warning block with a yellow left bar, action checklist that ticks itself, hint / back / next buttons,
  video timecode chip). Bottom centre: tools bar; above it the parts tray when a step has parts. Top right: language
  switch ҚАЗ / РУС / ENG, Inspect button, settings (sound off by default, reduced motion, open all steps, reset
  progress with an in-page confirm dialog). Brand mark top-left: text "WSO · CubeSat Assembly Simulator" (text only —
  do not draw any logo artwork).
- Layout mobile (≤ 760 px, portrait): canvas on top (~55 vh), step card as a bottom sheet (collapsible), tools as a
  horizontally scrolling strip, chapter rail behind a menu button. Touch: one-finger orbit only when the Hand tool is
  active or when dragging on empty space; press-and-hold soldering must not scroll/zoom the page
  (`touch-action:none` on the canvas). All tap targets ≥ 44 px. Test at 390×844.
- Keyboard: Space = feed solder, ←/→ = nudge pot / prev-next step when not in an action, H = hint, 1–8 tools, Esc
  closes dialogs. Visible focus rings. Buttons are real `<button>`s with labels.
- Persistence: progress, language and settings in `localStorage` under one key (try/catch; must work without it),
  and also `window.claude?.hot?.snapshot(()=>state)`; boot with
  `window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {})`.
- Loading: show the shell and a progress line at once; never a blank screen. If WebGL is unavailable show a clear
  message in three languages.
- Performance: cap pixel ratio at 2, render only when something changes or animates, total draw calls modest
  (merge static geometry, instancing for pins/screws), must feel smooth on a mid-range phone.

## 7. Visual design — WSO style (the client dislikes generic "AI-made" looks; match HIS materials)

Look at `ref/D_power_2.png`, `ref/D_inter_0.png`, `ref/D_reg_0.png`, `ref/D_tools_0.png` — that is the brand look:
- Background: deep navy → royal blue vertical gradient (`#0A1245` → `#17309F` → `#2450E8`) with very subtle
  diagonal pinstripes. Panels: translucent navy (`rgba(16,26,110,.78)`) with 2 px white (or yellow for the active
  one) borders, 14–18 px radius, backdrop blur.
- Accent yellow `#FFD21A` (eyebrows, key lines, active states, the short rule under eyebrows), cyan `#5BCBFF`,
  green `#3EDC81` (correct), red `#FF4B4B` (danger/plus wires), orange `#FF9A2E` (3.3 V / UART), white text,
  secondary text `#B9C6FF`.
- Typography: headings **URW Gothic Demi** (geometric, like the diagrams), body **Lato** (Regular/Bold/Black).
  Source fonts are in `assets/` (`URWGothic-Demi.otf`, `URWGothic-Book.otf`, `Lato-Regular.ttf`, `Lato-Bold.ttf`,
  `Lato-Black.ttf`). Subset them with fonttools (`pip install brotli --break-system-packages`, then `pyftsubset`
  → woff2) to Basic Latin, Latin-1 punctuation, Cyrillic U+0400–04FF (covers Kazakh), and the symbols you use
  (→ ← × · – — ° ± ✓ ✕ ≈ Ω). Check Kazakh letters (Ә Ғ Қ Ң Ө Ұ Ү Һ І) render in both families; if URW Gothic
  lacks a glyph, fall back to Lato Black for headings in that language rather than tofu.
- Trilingual convention in the brand: KZ first/large, RU second, EN third in yellow. In the simulator the UI shows
  ONE language at a time (switchable), default Russian (`?lang=` overrides; remember the choice).
- No emoji. No "01 / 02 / 03" numerals as labels. Icons: simple inline SVG line icons you draw yourself.
- 3D look: clean, slightly stylised, physically plausible materials; soft key light + rim light; contact shadow
  under the work; yellow outline/ghost for targets; no bloom-heavy sci-fi look. It should feel like a tidy
  electronics bench, and the satellite must look like the real black-and-steel WSO CubeSat from the stills.

## 8. Priorities

P0 (must work end-to-end): engine + all steps above completable with the described mechanics; real CAD parts;
three languages; desktop + mobile layout; Inspect mode with pickable wires and nets; persistence; smoke test green;
standalone build opens from file://.
P1: tool-follows-pointer models, smoke/sparks, power-flow animation, sweep soldering feel, mistakes summary.
P2: subtle WebAudio ticks/hiss (off by default), extra polish.
If you must cut, cut P2 then P1 details — never leave a step that cannot be completed or a broken layout.
Keep the code readable and data-driven (`js/steps.js`, `js/i18n.js` separate from engine code) — it will be edited.

## 9. When you finish

Run the smoke test in all three languages and the standalone check; re-read the screenshots; then report back:
files written, how to run, test results (what passed, what you verified by looking), everything you simplified
or could not do, and the assumptions list. Do not publish anything and do not send files to the user — the lead
does that after reviewing.
