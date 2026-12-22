// The build as pure data: chapters → steps → actions. This file joins the chapters and attaches the cameras.
// Texts live in strings/ under the keys s.<stepId>.* and p.<stepId>.<actionId>, camera directions in camera/cameras.js.
// Each step: env ('bench' | 'studio'), focus (ids visible), tools, enter/exit ops, actions.
// Every action's end state is derived from its parameters (see actions/effects.js) plus optional `effect` ops,
// so jumping to any step rebuilds the world exactly (engine/flow.js applyUpTo).
import { STEP_CAMS } from '../camera/cameras.js';
import { CHAPTERS } from './chapters.js';
import intro from './steps/intro.js';
import solder from './steps/solder.js';
import frame from './steps/frame.js';
import bottom from './steps/bottom.js';
import battery from './steps/battery.js';
import caseSteps from './steps/case.js';
import wrap from './steps/wrap.js';

export * from './chapters.js';
export * from './sandbox.js';

export const STEPS = [...intro, ...solder, ...frame, ...bottom, ...battery, ...caseSteps, ...wrap];
for (const s of STEPS) {
  const c = STEP_CAMS[s.id];
  s.cam = c.step;
  for (const a of s.actions) if (c.actions?.[a.id]) a.cam = c.actions[a.id];
}

// --- static checks used by the engine and the smoke test
export function validateSteps() {
  const ids = new Set();
  const errs = [];
  for (const s of STEPS) {
    if (ids.has(s.id)) errs.push('dup ' + s.id);
    ids.add(s.id);
    if (!CHAPTERS.find((c) => c.id === s.ch)) errs.push('chapter ' + s.ch);
  }
  return errs;
}
