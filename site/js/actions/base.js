// What every action has in common: life cycle (start → input → done → dispose), the world operations at its end, the
// checklist line, tool and object checks. Interface: start(), down/move/up(x, y, ev), key(ev), update(), complete(),
// dispose(), checklist() → [{text, state, count}], widget() → HTMLElement | null, hint() → THREE.Vector3 | null.
// A new action type = one file with a class extending Action + a line in index.js + its end state in effects.js. Must not contain anything about one particular type.
import { t } from '../i18n.js';
import { mats } from '../world/models/index.js';
import { effectsOf } from './effects.js';
import { gtimeout } from '../clock.js';

export const MD_EDGE = () => mats().ghostEdge;
// resolve version-dependent params ({pads:..., pins:...})
export const V = (eng, v) =>
  v && !Array.isArray(v) && typeof v === 'object' && ('pads' in v || 'pins' in v) ? v[eng.world.ws.flags.version] : v;
export function solderSets(eng, a) {
  return V(eng, a.sets);
}
export class Action {
  constructor(eng, def, step) {
    this.e = eng;
    this.d = def;
    this.step = step;
    this.w = eng.world;
    this.ov = eng.overlay;
    this.fx = eng.fx;
    this.doneFlag = false;
    this.prefix = 'a:';
  }
  start() {}
  down() {
    return false;
  }
  move() {}
  up() {}
  key() {
    return false;
  }
  update() {}
  complete() {
    this.finishOps();
    this.done();
  }
  finishOps() {
    for (const op of effectsOf(this.d, this.e)) this.w.apply(op);
    this.w.sync();
  }
  done() {
    if (this.doneFlag) return;
    this.doneFlag = true;
    this.dispose();
    this.e.actionDone(this);
  }
  dispose() {
    this.dead = true;
    this.ov.clear(this.prefix);
    this.e.ui.setTray(null);
    this.e.ui.hideRing();
    if (this._hl) {
      this._hl();
      this._hl = null;
    }
  }
  checklist() {
    return [{ text: this.prompt(), state: this.doneFlag ? 'done' : 'cur' }];
  }
  prompt(suffix) {
    return t('p.' + this.step.id + '.' + this.d.id + (suffix ? '.' + suffix : ''));
  }
  widget() {
    return null;
  }
  // What to do next, for the three levels of the Hint button (engine/hints.js; texts: strings/hints.js, hint.<key>.*):
  // { key, v: values for the texts, tool, at: the next target, g: gesture, steps: [{ k, at, g }], end: 'count' | 'one' }
  // at: { id: marker } · { sel: css } · { tile: n } · { el: () => element }, with `to` for a drag. Every type has one.
  hintPlan() {
    return null;
  }
  // progress for the texts: how many are left, how many there are
  left() {
    const m = /(\d+)\s*\/\s*(\d+)/.exec(this.checklist().find((x) => x.count)?.count || '');
    return m ? { n: m[2] - m[1], m: +m[2] } : { n: 1, m: 1 };
  }
  partName(id) {
    return t('n.' + (this.w.get(id)?.info || id)).split(' — ')[0];
  }
  // seconds as this language writes them
  sec(x) {
    return this.e.fmtNum(x, Number.isInteger(+x.toFixed(1)) ? 0 : 1);
  }
  hint() {
    const it = [...this.ov.items.values()].find((i) => i.id.startsWith(this.prefix) && i.pick && !i.done);
    if (!it) return null;
    this.ov.flash(it.id);
    return typeof it.pos === 'function' ? it.pos() : it.pos;
  }
  needTool(tool) {
    if (!tool || this.e.tool === tool) return true;
    this.e.say(t('tool.need', { x: t('tool.' + tool) }), 'thinking');
    this.e.ui.nudgeTool(tool);
    return false;
  }
  pickObj(x, y, ids) {
    // raycast restricted to objects
    const ray = this.e.stage.ray(x, y);
    const objs = ids.map((id) => this.w.o3(id)).filter((o) => o && o.visible);
    const hits = ray.intersectObjects(objs, true);
    for (const h of hits) {
      let o = h.object;
      while (o) {
        if (ids.includes(o.name)) return o.name;
        o = o.parent;
      }
    }
    return null;
  }
  refresh() {
    this.e.ui.refreshCard();
  }
  later(fn, ms) {
    if (this.e.fastText) fn();
    else gtimeout(fn, ms);
  }
}
