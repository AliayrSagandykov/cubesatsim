// tin — the learner twists the strands and covers them with solder, or tins the legs of a part.
// Reads from the step data: wires, joints
// Writes: wire ends (twisted, tinned), joints
import { t } from '../i18n.js';
import { Action } from './base.js';
import { SC, HoldSolder } from './hold-solder.js';
import { Solder } from './solder.js';

export class Tin extends Action {
  start() {
    this.targets = [];
    (this.d.wires || []).forEach((w) => this.targets.push({ wire: w, pos: () => this.w.wireEndWorld(w) }));
    (this.d.joints || []).forEach((s) =>
      this.w.joints.get(s).pts.forEach((_, i) => this.targets.push({ set: s, i, pos: () => this.w.jointWorld(s, i) })),
    );
    this.targets.forEach((tg, k) => this.ov.add(this.prefix + k, { pos: tg.pos, cls: 'target', r: 28 }));
    this.hold = new HoldSolder(this);
    this.mark();
  }
  stateOf(tg) {
    return tg.wire ? this.w.ws.wend[tg.wire] : this.w.ws.joint[tg.set][tg.i];
  }
  isDone(tg) {
    return tg.wire ? this.stateOf(tg) === 'tin' : this.stateOf(tg) === 'good';
  }
  mark() {
    this.targets.forEach((tg, k) =>
      this.ov.set(this.prefix + k, { cls: this.isDone(tg) ? 'done' : 'target', done: this.isDone(tg) }),
    );
    this.e.stage.dirty = true;
  }
  down(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix));
    if (!it) return false;
    const k = +it.id.slice(this.prefix.length);
    const tg = this.targets[k];
    if (this.isDone(tg)) return true;
    if (this.e.tool === 'flux' && tg.set) {
      this.w.ws.flux[tg.set][tg.i] = true;
      this.w.syncJoints(this.w.joints.get(tg.set));
      this.refresh();
      return true;
    }
    if (this.e.tool === 'flux') return true;
    if (tg.wire && this.stateOf(tg) === 'strip') {
      if (this.e.tool !== 'hand') {
        this.e.say(t('m.twistFirst'), 'thinking');
        this.e.ui.nudgeTool('hand');
        return true;
      }
      this.w.ws.wend[tg.wire] = 'twist';
      this.w.rebuildWire(this.w.wires.get(tg.wire));
      this.e.audio.tick();
      const ep = this.w.wires.get(tg.wire).endPiece;
      if (ep)
        this.fx.tween(0.4, (e) => {
          ep.rotation.y = e * Math.PI * 2;
          this.e.stage.dirty = true;
        });
      this.refresh();
      return true;
    }
    if (!this.needTool('iron')) return true;
    this.cur = k;
    this.hold.begin({ pos: tg.pos }, x, y, tg.set ? this.w.ws.flux[tg.set][tg.i] : false);
    return true;
  }
  move(x, y) {
    if (this.hold.active) {
      this.hold.active.x = x;
      this.hold.active.y = y;
    }
  }
  key(e) {
    if (e.code === 'Space') {
      this.hold.feed();
      return true;
    }
    return false;
  }
  feedButton() {
    this.hold.feed();
  }
  secondPointer() {
    this.hold.feed();
  }
  update() {
    this.hold.update();
  }
  up() {
    if (this.cur == null) return;
    const tg = this.targets[this.cur];
    this.cur = null;
    const res = this.hold.end();
    if (res === 'good' || res === 'over') {
      if (res === 'over') this.e.say(t('m.overheatOk'), 'concerned');
      else this.e.audio.good();
      if (tg.wire) this.w.ws.wend[tg.wire] = 'tin';
      else this.w.ws.joint[tg.set][tg.i] = 'good';
      this.w.sync();
      this.fx.smoke(tg.pos(), 4, 5);
    } else if (res === 'cold') {
      this.e.audio.thud();
      this.e.mistake('m.cold');
    } else if (res === 'short') this.e.say(t('m.tooShort'), 'thinking');
    else this.e.say(t('m.noSolder'), 'thinking');
    this.mark();
    this.refresh();
    if (this.targets.every((x) => this.isDone(x))) this.later(() => this.done(), 300);
  }
  canSkip() {
    return false;
  }
  widget() {
    return Solder.prototype.widget.call(this);
  }
  hintPlan() {
    const k = this.targets.findIndex((x) => !this.isDone(x));
    if (k < 0) return null;
    const twist = this.targets[k].wire && this.stateOf(this.targets[k]) === 'strip';
    const key = twist ? 'twist' : 'tin';
    const at = { id: k };
    const g = twist ? 'tap' : 'hold';
    const steps = [
      { k: key + '.a', at },
      { k: key + '.b', at, g },
    ];
    const v = { h: t('tool.hand'), s: this.sec(SC.heat + SC.fill), ...this.left() };
    return { key, v, tool: twist ? 'hand' : 'iron', at, g, steps, end: 'count', sig: twist ? 'twist' : '' };
  }
  checklist() {
    const N = this.targets.length;
    const n = this.targets.filter((x) => this.isDone(x)).length;
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: N > 1 ? `${this.doneFlag ? N : n} / ${N}` : '',
      },
    ];
  }
  dispose() {
    this.hold.end();
    super.dispose();
  }
}
