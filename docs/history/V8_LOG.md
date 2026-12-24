# v8 log

## §1 tokens, font, background; §2 header; §3 menu; §5 layout — first full pass DONE (looks checked in pairs)
- All eight CSS files written anew (old ones were seven versions on top of each other); colour literals only in `css/base.css`.
  `--px` = one pixel of the shared design (1px up to 1470×800, larger on larger windows).
- `layout.js`: right column Hint over Next in every beat; dialogue = bust 42vh + box; free part of the dialogue = the larger
  of «above everything» and «right of the bust». Phone: tools beside Next, tray / card beside Hint, no avatar in the card.
- `tools/compare-v6.mjs --ref=/home/claude/ref_v7/CubeSat_v7.html`: work states ≥ 97 % of v7.
- `tools/design-sheet.mjs`: pairs CanSat | CubeSat → `shots/v8_ref/`.
- Two camera helpers became independent of how small the dialogue picture is (`targetsStacked`, STACK_PX).

## §4 mentor DONE
- `coach_art.js` = CanSat's drawing on the same grid; new: poses `pointLeft`, `lean`, mood `surprised`. `tests/coach.mjs`: 8 poses × 5
  moods × 3 mouths × blink = 240 states, 0 problems; sheets in `shots/v8_coach/`, `pair_cansat_cubesat.png` = both mentors in one pose.

## §5 second pass, §6 windows DONE
- Phone dialogue: the bust now shrinks when the box needs a second row of replies (before: «А зачем это?» lay under the edge).
- Upright tablet: work arrangement of the phone (card and tray over the tools, Hint over Next at the right); the task card had 26 px
  for its title. Phone on its side: safety card with its yellow button on the screen, step chip beside the card, Inspect fitted.
- Card with «что это?» on windows up to 1100 px: Back gives way (key ← and the «?» window have it).
- Question: focus on the first answer, not on Hint. Last step on a phone: Next shows a house. Help: chapter over the title, chevron
  on the folded key table. Safety drawings use Inter.
- `:has()` removed (not in Safari below 15.4).

## §7 scenes DONE
- 'studio' has no floor, only the contact shadow; 'air' (menu) not even that. Light theme needs no other light: black and blue read on
  the gradient. Looked at all 158 desktop frames and 44 phone frames.
- Menu opened during the mission briefing: satellite still open → framed small. Closed first now; its running tween is dropped, and
  the zoom limits of the step left behind are lifted.

## §8 dark theme DONE
- Mat multiplied with `MAT_DARK`; scenes on the page get more light from the side, behind, above and from the camera (`setEnv`),
  otherwise the black frame merges with the page.

## Contrast
- `tests/contrast.mjs`, called for every scene of the matrix. Found: main menu 2.65 (CanSat's own menu is the same: white on the sky),
  grade line on the chosen level card 3.6. Fixed by a shade under the words (`--menuShade`), a full-strength second line, `--cyan2`.

## Where CanSat has no answer — what was decided
1. Work with a tool bar and tray (CanSat puts the parts into a side panel and keeps the large mentor): small avatar + task card, tray over
   tools in the middle, Hint over Next where CanSat has them.
2. Back and «?»: round buttons in the task card. CanSat has neither.
3. During the opening dialogue Next is locked and Hint dim (v7 rule: first the replies); «Понятно» is the yellow button.
4. Dots on Hint: levels already given (as CanSat), v7 showed the coming one.
5. Question: one window on the scrim (v7 rule) in the style of CanSat's question card; «Понял» after a mistake is ours.
6. Pause also has «Начать шаг заново», «Справочник», volumes and language (functions of v7).
7. Chapters: CanSat's window, with the steps of the open chapter.
8. View cube, Home, time-skip badge, free-build list, side panels, fault diagnosis: panel, tile and round-button styles.
9. Dialogue picture on the bench: the spotlight stays; CanSat has it only at work.

## Proofs
- Tests changed because the selector or the intended look changed: `shell` (language links), `hints` (`#btnHint`, dots = levels given),
  `guidance` (pose `lean` for the reminder), `reach` (`#btnHint`), `pointer` (waits until the view is fitted to the options), `coach`
  (folder, colours of the sheet), `matrix` (contrast, dark sizes, `v8_matrix`), `lib` (90 s for loading).
- Focus of the settings now lies on the language row: Enter on a choice that is already made means the yellow button (`input.js`), so
  Enter closes the window as before.
