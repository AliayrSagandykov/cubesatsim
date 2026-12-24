# v8 — the unified design (23 Dec 2026)

The client redesigned the CanSat simulator ("CanSat Lab") and wants the CubeSat simulator in the same look:
"я поменял дизайн … КубСат сим — это отец рокет сима и кансата … пришло время КубСат симу тоже менять дизайн на
единый". The reference is his CanSat project, unpacked read-only at `/home/claude/cansat_in/x/cansatsim`
(`site/css/app.css` — tokens at the top, the "USTEM look" block at the end; `site/js/logo.js`, `coach_art.js`,
`mentor.js`, `ui.js`; `site/fonts/Inter.woff2`; the built `CanSat_Lab.html` opens from `file://` and has
`window.__sim` with `goto`, `beats`, `openMode`). Do not run that project's tools and do not edit it; opening its
HTML in the test browser to look and to take reference pictures is fine. The lead's first reference pictures are in
`prev/cs/` (`s1.jpg`, `s2.jpg`).

This round changes the look only. Mechanics, steps, lesson texts, questions, the hint levels, the keyboard map, the
layer hierarchy, the camera rules and old saves stay exactly as in v7. Standing rule: do only what is listed, and do
it very well. The CanSat look is the client's own design — reproduce it; do not "improve" it and do not fall back to
the old WSO navy look anywhere.

## Decisions the client made for this round (asked by the lead)

- Product name in the header stays «Симулятор сборки CubeSat» (per language, as now) — not "CubeSat Lab".
- 3D backdrop: the work mat stays on the soldering / bench scenes; every other scene loses its dark studio and sits
  on the page gradient.
- Dark theme: yes, as in CanSat, switched in settings.

## 1. Design tokens, font, background

- Take the token set of CanSat `:root` (and its dark block) as the single source: `--navy0 … --royal`, `--panel`,
  `--panel2`, `--line`, `--line2`, `--yellow`, `--cyan`, `--green`, `--red`, `--orange`, `--text`, `--muted`,
  `--r:20px`, `--scrim`, `--scrimBlur`, `--sink`, `--pan`, `--lock`, `--inset`, `--screen`, `--fade`, `--hole`, `--bg`,
  the arc variables and the header set `--hd…`. Map CubeSat's v7 variables in `css/base.css` onto them (one
  definition; the v7 meaning variables — act / ok / wrong / info, scrim, spotlight, disabled — stay as names and
  point to the new values). No colour literal outside the token block except inside drawings.
- Font: Inter (variable 400–800) for everything; copy `Inter.woff2` and `Inter-LICENSE.txt`; remove URW Gothic and
  Lato from `site/fonts`, the build and the docs. The subset has Kazakh letters and the arrows; it has no «✕» —
  use a drawn icon for close buttons.
- Page background: the sky → royal-blue gradient with the three large arcs from the lower left, exactly as CanSat's
  `body` rule; dark theme uses its dark variant.
- Type scale, radii (20 px panels, 18 px large buttons, round icon buttons), 1.5 px borders, panel fill and blur,
  shadows: as CanSat. Sizes still come through `--ui` (the responsive system of CubeSat stays); at 1470×800 and at
  390×844 the sizes must match CanSat's within a pixel or two.
- Text case: sentence case everywhere — no uppercase transforms, no spaced capitals, no yellow rule under labels.
  Small labels are cyan (`--cyan`), as CanSat's `.eyebrow`, `.d-name`, `.sub`.
- Colour roles: yellow means only "the next action" (primary button, the one call to action, targets to act on).
  A selected / current item is white with blue text or a white border — never yellow (tabs, segmented controls,
  language, level cards, tool in hand, chosen tray item, handbook category). Green = done / correct, red = wrong /
  danger, cyan = information. This replaces the v7 rule where selection was yellow.

## 2. Header

White bar as CanSat's `#topbar` with the WSO lockup from `logo.js` (round blue badge with the mark, "WSO",
"World Space Olympiad"), a thin divider, then the product name in header blue. Then the chapter chip: label
«Глава», chapter name, a segmented bar of the seven chapters (done green, current blue, rest grey) — it opens the
chapter drawer as now. On the right round icon buttons in the header style: sound, handbook, inspect, pause (the
set CubeSat has now, minus the language pills: language moves to the menu, the settings and the pause menu, as in
CanSat). Collapsing rules on narrow windows as CanSat (`@media` rules for `.brand`), phones show only the badge.
The loading screen and the tab icon use the WSO mark as CanSat's `index.html` does.

## 3. Main menu

Composition of CanSat's `#menu`: large headline on the left («Симулятор сборки CubeSat»), one-sentence tagline
(the existing subtitle), then the primary yellow button with icon and a second line — «Новая сборка» / when a save
exists «Продолжить» with chapter name and percent plus a secondary «Новая сборка» beside it, as CanSat does with
`mCont` / `mMission`; then tiles with icon, title and a short second line: «Свободная сборка», «Осмотр спутника»,
«Справочник», «Настройки»; then the language row as plain text links, the current one white, bold and underlined.
This replaces the v7 three-button language row — same function, the client's new form.
On the right the satellite floats over the gradient (slow drift as CanSat's board, soft drop shadow, no floor) with
white label chips and thin leader lines naming its subsystems — use the names and one-line roles that the mission
briefing already has (sensors board, radio board, flight computer, battery pack, frame). Phone and tablet layouts
as CanSat's `lay-phonep` / `lay-tabp` / `lay-phonel` rules. Level picker: three cards with the yellow bar marks,
grade line in cyan, description — as CanSat's «Сложность» window.

## 4. Mentor

One mentor for all simulators: redraw the CubeSat coach as CanSat's figure (`coach_art.js`: `coachSVG`, `MOODS`,
`POSES`, `setFace`, `AVATAR_VIEW`) — same face, goggles, blue jacket with the WSO mark, same proportions. Every
pose and expression the CubeSat engine uses must exist in that style (explaining, pointing left, pointing right /
up, pleased, thinking, worried, leaning in; calm / happy / concerned / surprised; mouth shapes for talking; blink).
Where CanSat's set lacks one, draw it in the same style on the same grid. The v5 rule stays: features are switched
by SVG attributes, nothing on the face moves by CSS transforms. Small avatar = the same drawing cropped.
Proof: `shots/v8_coach/` contact sheets of every state at three sizes and a geometric check as in v5; CanSat's
mentor beside ours in the same pose on one sheet.

## 5. Dialogue, hint and Next

As CanSat's visual-novel block: mentor large at the lower left (`--mH:42vh` on desktop), dialogue box to his right
with the name in cyan and a «Пропустить» text link at its top right while a line is typing (it does what a tap
does: finishes the line — the v7 skip rule), and on the right a column of two controls: the Hint button with the
three level dots above the large Next button (yellow when unlocked, lock icon and panel colour when locked). On
phones Hint and Next shrink to the two square buttons at the right of the dialogue as in CanSat. Reply buttons,
answers and the objective pill take the `.btn` / `.q-opt` look.
In work actions the same right column stays in place (Hint above Next); the task card, tools bar, tray, side
panels, view cube, time-skip button, counters and toasts are restyled with the tokens and shapes of CanSat's task
state (look at CanSat beats with tasks: `tapZones`, `tapPads`, `place`, `solder`, `probe`). Chapter and step
openings use CanSat's banner chip («Глава» + name, yellow outline).

## 6. Windows

Question, wrong-answer explanation, chapter check, safety cards, help with the key table, handbook (CanSat's
encyclopedia look: category chips with white selection, cards), settings (segmented controls incl. theme and
language), pause (WSO lockup on top, centred title, level line, buttons, one line of key legend at the bottom —
as CanSat's pause), confirm, chapter drawer, chapter-end summary, time-skip badge, free-build list and diagnosis,
Inspect cards: all in the new panel, button and label styles. One scrim (`--scrim` + `--scrimBlur`) everywhere, as
v7 required.

## 7. 3D scenes

- Renderer transparent. Every scene that used the dark studio now shows the page gradient with the arcs behind the
  model: no studio floor, no backdrop plane; keep the soft contact shadow so the model does not look pasted on.
- Soldering / bench scenes keep the work mat exactly as it is.
- Lighting of the gradient scenes is adjusted so that every part reads against the lighter blue: blue PCBs, black
  frame, plexiglass. No part may merge with the background; if needed give the blue boards a thin light rim.
- Spotlight and scrim use the new tokens; the v7 pairs (bench vs gradient) must still read as the same effect.
- 3D labels, rings, ghosts and leader lines take the new token colours (labels: panel colour, white text, as
  CanSat's pin labels read on its board). Their logic, sizes and the set shown are untouched.
- Dark theme: the gradient scenes use the dark background; the mat is toned down so it does not glare.

## 8. Dark theme

`body[data-theme="dark"]` with CanSat's dark tokens; a «Тема: светлая / тёмная» segmented control in settings;
remembered with the other settings; applies to every screen, the header included. Default is light.

## 9. What must not change

- Camera: all v5–v7 rules. The new layout moves UI zones, so the camera rect changes; the rules do not — context
  box at 80 % of the limiting dimension of the rect, centred, zoom toward dense targets only, labels never hidden
  because of UI growth. In work actions the working subject must not get smaller than in v7: compare with
  `/home/claude/ref_v7/CubeSat_v7.html` (adapt `tools/compare-v6.mjs` into a `--ref` option): projected box width
  at 1470×800 and 390×844 not below 97 % of v7 in any work action, and the same set of labels.
- Layers, inertness under pause, keyboard map, hint levels and their texts, skipping, question logic, gates,
  time-skip, saves, sound, the debug API, URL parameters, Safari precautions, `site/` running with no build step.
- Lesson texts. New interface strings are allowed only where this spec needs them (menu second lines, theme,
  key legend, «Пропустить», «Глава»): kk / ru / en, listed in NOTES for proofreading.

## Proof and acceptance

- `shots/v8_ref/`: side-by-side sheets, CanSat on the left and CubeSat on the right, light and dark, at 1470×800
  and 390×844: menu, level picker, dialogue, a work action, question, wrong answer, the three hint levels, pause,
  settings, handbook, Inspect. Look at every pair; anything that does not read as one product family is not done.
- `shots/v8_scenes/`: first frame of every step and of every action at 1470×800 (light), every step at 390×844,
  and a 12-step sample in dark. Look at all of them: no leftover navy panels, old fonts, uppercase labels, yellow
  selections or studio floors; every part readable on the gradient.
- The viewport matrix (22 sizes) in light and 6 sizes in dark: 0 problems. Text contrast: body text and labels at
  least 4.5:1 against their actual background, in both themes — add this check to the matrix.
- `npm run check`; full `npm test` green (update tests only where a selector or an intended look changed — say
  which); after looking, re-record the snap baseline; `strings:accept` for the new interface strings; rebuild
  `dist/`; version 8.0.0.
- Update `docs/DEV_RU.md` (tokens, theme, where the look lives), `README.md` table, `docs/NOTES.md`, `tests/MAP.md`.

## How to work

- Root: `/home/claude/aliayrsagandykov/cubesatsim`, branch `v8-design` (= deployed `main` with v7). Record the
  snap baseline first (`node tools/snap.mjs --out=baseline`).
- Order: §1 tokens, font, background → §2 header → §3 menu → §4 mentor → §5 dialogue / hint / Next and the work
  HUD → §6 windows → §7 3D scenes → §8 dark theme → proofs. After each, a paragraph in
  `docs/history/V8_LOG.md` (read it first if you are resumed).
- Do not commit, push, publish or message the user. Leave `tools/lead_*.mjs` unchanged.

## Report

Per section: done / partial / not started; what you looked at; numbers (pairs compared, viewports, contrast
minimum, compare-with-v7 results); every place where CanSat's design had no answer for a CubeSat screen and what
you decided; any leftover of the old look you could not remove and why.
