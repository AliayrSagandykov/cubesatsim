// The end state of every action type as world operations. This is what lets the game jump to any step (the engine replays
// the operations of everything before it), so an action's class must leave the world exactly as described here.
// Must not touch the 3D objects directly: only operations of world.apply (world/state.js).
import { CONFIG } from '../config.js';
import { solderSets } from './base.js';

export function effectsOf(a, eng) {
  const ops = [];
  switch (a.type) {
    case 'pick':
      for (const tg of a.targets) if (tg.effect) ops.push(...tg.effect);
      break;
    case 'dial':
      ops.push(['set', a.flag, a.set]);
      break;
    case 'place':
      for (const it of a.items) {
        ops.push(['pose', it.part, it.pose]);
        for (const [p, ps] of it.with || []) ops.push(['pose', p, ps]);
      }
      break;
    case 'flip':
      ops.push(['pose', a.obj, a.to]);
      break;
    case 'solder':
      for (const s of solderSets(eng, a)) {
        const idx = a.idx && a.idx[s];
        if (idx) idx.forEach((i) => ops.push(['joint', s, i, 'good']));
        else ops.push(['joints', s, 'good']);
      }
      break;
    case 'flux':
      for (const s of a.sets) ops.push(['flux', s, true]);
      break;
    case 'strip':
      ops.push(['wend', 'strip', a.wires]);
      break;
    case 'tin':
      if (a.wires) ops.push(['wend', 'tin', a.wires]);
      for (const s of a.joints || []) ops.push(['joints', s, 'good']);
      break;
    case 'route':
      for (const r of a.routes) ops.push(['wire', r.wire, r.state]);
      break;
    case 'adjust':
      ops.push(['set', 'volt', CONFIG.volt.ideal]);
      break;
    case 'connect':
      ops.push(['wires', a.labels.map((l) => (a.board === 'b2' ? 'j2_' : 'j3_') + l), 'conn']);
      break;
    case 'screw':
      ops.push(['screws', a.screws, 1]);
      break;
    case 'melt':
      ops.push(['pose', a.part, a.pose], ['set', 'melt', 0]);
      break;
    case 'insertCell':
      for (const c of a.cells) ops.push(['pose', c, 'in']);
      break;
    case 'toggle':
      for (const it of a.items) {
        ops.push(['set', it.flag, it.value]);
        if (it.pose) ops.push(['pose', it.obj, it.pose]);
      }
      break;
    case 'flight':
      ops.push(['set', 'flown', true]);
      break;
    default:
      break;
  }
  if (a.effect) ops.push(...a.effect);
  return ops;
}
