// All texts of the game in one table. Each key lives in exactly one file (tools/keys-audit.mjs checks that).
// Form: key → [kk, ru, en]; key@easy / key@hard are variants for a level. This order of files does not matter.
// Must not contain texts itself: put them in the file of their area.
import shell from './shell.js';
import coachCommon from './coach-common.js';
import intro from './intro.js';
import solder from './solder.js';
import frame from './frame.js';
import bottom from './bottom.js';
import battery from './battery.js';
import caseChapter from './case.js';
import wrap from './wrap.js';
import tests from './tests.js';
import quiz from './quiz.js';
import easy from './easy.js';
import handbook from './handbook.js';
import safety from './safety.js';
import sandbox from './sandbox.js';
import inspect from './inspect.js';
import hints from './hints.js';

export const STR = {
  ...shell,
  ...coachCommon,
  ...intro,
  ...solder,
  ...frame,
  ...bottom,
  ...battery,
  ...caseChapter,
  ...wrap,
  ...tests,
  ...quiz,
  ...easy,
  ...handbook,
  ...safety,
  ...sandbox,
  ...inspect,
  ...hints,
};
