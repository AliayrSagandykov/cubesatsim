# CubeSat Assembly Simulator — v3 change spec (client feedback after playing v2, 20 Dec late evening)

SPEC.md and CHANGES_v2.md still apply where this file does not change them. The client's verdict on v2:
"очень хорошая игра", but (1) the Next button is in the wrong place, (2) he played by clicking buttons without
reading — the coach needs a VOICE and the game needs real "blockers" so nobody can click through without
understanding, (3) "в итоге это симулятор не постройки кубсата, а симулятор паяния — нужно что-то с этим сделать",
(4) difficulty levels chosen at the start, content adapting to the level.

## 1. Next button: bottom-right corner of the SCREEN

- Take «Далее / Келесі / Next» out of the step card. It is one large primary button fixed in the bottom-right
  corner of the viewport on desktop and mobile (thumb zone), nothing else near it.
- Locked while the step is unfinished (dim, small lock icon); tapping it locked makes the coach say what is still to
  do. When the step completes it unlocks with one soft pulse + sound. It stays locked until the step's
  understanding check (§3) is passed.
- Attention map to keep: progress top-left, current task top-right, coach bottom-left, tools bottom-centre,
  Next bottom-right. «Назад» and «Подсказка» stay small in the task card. Nothing may overlap Next (tools bar,
  parts tray, sheet). Mobile: the bottom sheet content leaves room for it.

## 2. Coach voice

- New `js/voice.js`. For every coach line (key + language + level):
  1. if a recorded clip is listed in `audio/manifest.json` (key → file, shipped empty for now) play it (HTMLAudio);
  2. else speak with the Web Speech API (`speechSynthesis`): pick the best installed voice for the language
     (ru-RU, en-US/en-GB, kk-KZ; prefer natural/enhanced/Google/Microsoft "Online" voices by name), calm delivery:
     rate ≈ 0.92, pitch 1.0, short pause between sentences; never read Kazakh with a Russian voice;
  3. else stay text-only. Feature-detect everything, no errors if the API is missing or blocked (the artifact host
     runs the page in a sandboxed frame — it may be unavailable there).
- While speaking: the avatar's mouth animates, the bubble reveals text in step with the speech (use `boundary`
  events when they fire, otherwise time it to the estimated duration). A small replay button on the bubble.
- Voice follows pause (pause/cancel and resume from the current sentence), the master sound toggle, its own on/off
  and speed (медленно / обычно) in settings. Voice ON by default.
- Speech starts only after the first user gesture (the main-menu click).
- `tools/export-voice-script.mjs` writes `dist/voice-script.csv` (key, level, lang, text) with every coach/quiz line
  so the client can record or generate real voice-over later; document in NOTES.md how to drop clips in.
- Smoke test: with a stubbed `speechSynthesis` verify that lines are spoken in order, cancelled on pause, and that a
  manifest clip takes precedence; with the API absent the game still works.

## 3. Understanding gates ("блокеры")

The client must not be able to "просто натыкать и ничего не понять". Build these, scaled by difficulty (§5):

- **Listen first.** The first time a step intro, a choice question or a mistake explanation plays, it cannot be
  skipped: options, tools-on-target and Next stay locked until the line has been spoken (or, text-only, until a
  reading time of about one second per 18 characters, min 1.5 s, max 7 s). A thin progress line on the bubble shows
  it. Replays and already-heard lines are skippable. Pause still works.
- **Check questions.** After the key ideas (list below) the coach asks ONE question about WHY, with 2–3 answers,
  shuffled, drawn from a small pool so replays differ. Wrong → he explains calmly and asks a different question on
  the same idea; the step is not complete (Next locked) until one is answered correctly. Questions never repeat the
  thing just clicked; they test the reason.
  Key ideas (facts strictly from the specs): what each board does; short legs in the module / long through the
  board; a good joint = shiny cone, 2–3 s per pad; USB at the board edge and why; regulator orientation and what a
  short circuit is; long capacitor leg → round pad; microSD from underneath and why; I2C = many sensors on two wires;
  SPI = shared SCK/MOSI/MISO, own CS; GPS on UART; the power chain order and what the BMS protects from; why the
  DC-DC must give 4.90–4.99 V and not 5.00 or more; OUT+ → VIN, OUT− → GND; LiitoKala flat end = minus → spring;
  never USB and charger together; louvres let water run outside; screws criss-cross and not overtightened.
- **Chapter gate.** At the end of each chapter: a short recap round (easy 1, medium 2, hard 3 questions). All must
  be answered correctly (with re-explanation and a new question after a miss) to open the next chapter.
- **Anti-spam.** Three wrong clicks within 10 s (on choices, pads, pins, answers) → the coach pauses the action:
  «Давай не наугад. Послушай ещё раз.» — the explanation replays unskippable, then play continues.
- **Hard level only: predict first.** Before measuring / powering, pick the expected value (e.g. DC-DC target among
  3,3 В / 4,95 В / 12,6 В); and a final **"find the fault"** round: three finished satellites, each with one hidden
  fault from the sandbox fault list — run the power-on test, read the symptoms, name the fault. Medium: one such
  satellite. Easy: none.
- The end screen lists "что ты теперь знаешь" from the ideas actually passed, not a score.
- All of this must be completable by `__sim` helpers for the smoke test (e.g. `__sim.answer(correct=true)`), and
  the smoke test must prove: Next is locked before the check question is answered; a wrong answer yields a new
  question; the chapter gate blocks the next chapter; anti-spam triggers.

## 4. It must be a CubeSat simulator, not a soldering simulator

Reframe and rebalance so the learner comes away understanding the SATELLITE: what it is for, its subsystems, how
they talk, how it is tested — soldering is one skill among several, not the whole game.

- **Mission briefing** (new first step after the menu): what a CubeSat is (a 10×10×10 cm unit = 1U; this kit is 2U,
  100×100×194 mm); what THIS satellite does — measures pressure, temperature, humidity, light, magnetic field,
  motion and position, saves everything to microSD and radios it to the ground over LoRa. An interactive subsystem
  map of the finished satellite: Structure (plates, rails, rods, panels), Power (cells → BMS → switch → DC-DC),
  Flight computer (Board 1, ESP32), Radio + storage (Board 2), Sensors + GPS (Board 3). Tap each to see it light up
  and hear one sentence. Every chapter intro then says which subsystem we are building and what it will do in flight.
- **Subsystem bring-up steps** (new, interactive, no soldering) — each ends with its check question:
  - `test-sensors` (after Board 3): a sensor playground with live read-outs driven by the learner: cover the BH1750
    with a hand → lux drops; warm/breathe on the SHT3x → temperature and humidity rise; tilt/rotate the board → the
    MPU-6050 attitude follows; move a magnet → HMC5883L heading swings; raise an "altitude" slider → BMP280 pressure
    falls; GPS needs the ceramic antenna facing the sky to get a fix. Task: match each read-out to its sensor.
    Values are simulated and labelled so.
  - `test-radio` (after Board 2): follow one data packet: sensors → ESP32 → SPI → LoRa Ra-01 → antenna → ground
    station, and the same line written to the microSD as a CSV row. The learner routes the packet by tapping the
    right bus at each hop (I2C from sensors, UART from GPS, SPI to radio and card).
  - `test-brain` (after Board 1): which header goes where — the 10-pin header carries power + SPI to Board 2, the
    7-pin header power + I2C + UART to Board 3; drag the bus names onto the two headers.
  - `test-power` (end of the battery chapter): tap along the power chain with the multimeter probe and read the
    voltage at each point (cells 9–12.6 V, after the DC-DC 4.90–4.99 V, after the regulator 3.3 V); easy level: just
    follow the glowing path.
  - `test-functional` (replaces/extends the USB step before closing the case): a simulated serial monitor lists each
    sensor, the card and the radio as OK/FAIL according to which jumpers are actually connected; fix the missing
    ones until all are OK.
- **Flight finale** (after power-on): a short simulated mission — the satellite is launched (keep the vehicle
  generic; `config.mission` holds the wording so the client can set it), altitude climbs, pressure and temperature
  fall on live charts, GPS track draws, LoRa packets arrive at a ground-station panel with signal strength, the
  microSD log fills; then descent and "данные получены". The learner is the ground operator and answers 1–3 questions
  read from the data (by level). Everything labelled as a simulation.
- **Less soldering time in guided mode.** Hand-soldering shrinks to: the BMP280 header (fully by hand, medium/hard),
  then on every other part ONE good hand joint and the labelled time-skip (medium), three on hard, none on easy.
  Chapter and UI wording should say "сборка плат"/building where it is not literally about the iron.
- Chapter structure still mirrors the video, with the new steps inserted. Free build gains the bring-up tests as
  optional tasks.

## 5. Difficulty levels (chosen when starting a new build; changeable in settings from the next step on)

Three cards on «Новая сборка» (and for Free build): **Лёгкая · 1–4 класс**, **Средняя · 5–7 класс**,
**Высокая · 8–11 класс**, each with a one-line description. Saved with the game; shown in the pause menu.

- **Лёгкая (grades 1–4)**: the coach speaks in very short simple sentences with everyday comparisons (BMS — «охранник
  батареи»), always voiced; no decimals or bus names — colours and pictures instead; soldering is tap-and-watch with
  the time-skip and the line that a real iron is hot and is used only with an adult; wires are stripped/tinned
  automatically, wiring is "match the colours/labels"; the voltage step is "turn until the needle is in the green
  zone"; choices always have 2 options with a picture hint; jumpers: three by hand, the rest automatic; one simple
  check question per key idea group (about half of the list), with pictures; no bus diagrams; no fault-finding round.
- **Средняя (grades 5–7)**: the v2 experience with §3 gates: numbers shown, 2–3 options, one hand joint + time-skip,
  hints available, the coach reveals the right option after two misses, one fault-finding satellite.
- **Высокая (grades 8–11)**: full detail — bus diagrams (SPI/I2C/UART), pin names, exact voltages, three hand joints,
  3 options with plausible distractors, no automatic ghost highlight until a hint is asked, no reveal after misses
  (the explanation replays instead), predict-first questions, three fault-finding satellites, stricter chapter gate.
- Implementation: steps and actions take a `levels` filter and per-level parameters; strings resolve
  `key@easy` / `key@hard` → `key` so only lines that differ need variants. Every coach and question line must exist
  for all three levels in kk/ru/en (via fallback or variant). Old saves default to Средняя.
- Smoke test: walk the whole game on each level in ru (and one other language per level), assert the level
  differences above (e.g. easy never shows a decimal voltage or a bus diagram; hard has 3-option choices and the
  three-satellite round).

## 6. Facts updated from the newest cut of the video (apply everywhere, all levels)

- The battery pack ARRIVES UNSOLDERED with the three 18650 cells in the holder. The DC-DC is adjusted BEFORE the pack
  is soldered: the DC-DC input wires are pressed by hand onto the battery contacts (no soldering yet), probes on the
  output, the multimeter first shows **12,19 В**, then the screw is turned down to 4,90–4,99 В (ideal 4,95). Only
  then the whole pack is soldered by the diagram: cells → BMS → switch → DC-DC. So: start the adjust step at 12.19 V
  (not 5.99), add the "press the input wires onto the battery contacts" action, and move the cell-polarity task
  (flat end = minus → spring) BEFORE the adjust step, since the cells must be in for it; the last battery step is
  then only "put the pack into the lower section, straight, all the way". Remove the v2 free-build prerequisite text
  that says soldering with the cells inside is dangerous — that was not from the client.
- GPS: the antenna pigtail sometimes arrives unplugged — push its small U.FL plug onto the GPS module until it
  clicks, BEFORE mounting the antenna (new small action in `frame-gps`).
- Video timecodes changed again; the full current list is in `ref/video_timecodes_latest.txt` — remap every step
  chip from it. Chapters: 00:00, 01:34, 10:45, 14:27, 17:10, 26:29, 34:02.
- List in NOTES.md, as questions for the client: when exactly the cells go in relative to soldering the pack; what
  the satellite is launched on (for the finale wording).

## 7. Keep

Three languages complete; «оргстекло»; blue PCBs; no "01/02/03" labels; no emoji; no logo artwork; no external
requests; flux optional; real pin counts; time-skip labelled; menu/pause/autosave; sound; Inspect; free build with
diagnosis; standalone build from file://; readable data-driven code. Keep the removal of `viewport-fit=cover`.
The lead added `sbx.t.*` short task names in i18n/ui and stabilised the time-skip pointer test — keep those.

## 8. Done means

Full smoke test green incl. the new checks; you looked at fresh desktop (1280×800) and mobile (390×844) screenshots
of: difficulty picker, mission briefing map, Next button locked/unlocked in the corner, a check question, a wrong
answer follow-up, chapter gate, anti-spam, each bring-up test, the flight finale, the fault-finding round, and one
step on each difficulty. Standalone rebuilt and verified from file://. NOTES.md updated. Report as before, honestly
listing anything simplified or not done. Do not publish; do not message the user.
Priority if time gets tight: §1, §2, §3, §5 and §6 complete and solid; in §4 the mission briefing, `test-sensors`,
`test-functional` and the flight finale first, then the other tests.
