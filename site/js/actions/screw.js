// screw — press and hold the screwdriver on every screw; corner screws criss-cross.
// Reads from the step data: screws, crisscross, over (may be over-tightened)
// Writes: screws
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { gnow as now } from '../clock.js';
import { Action } from './base.js';

export class Screw extends Action {
  start() {
    this.order = [];
    this.prog = {};
    for (const s of this.d.screws) {
      this.prog[s] = 0;
      this.w.ws.screw[s] = 0;
    }
    this.w.sync();
    this.d.screws.forEach((s, k) =>
      this.ov.add(this.prefix + k, { pos: () => this.w.screwWorld(s), cls: 'target', r: 28 }),
    );
  }
  down(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix));
    if (!it) return false;
    if (!this.needTool('driver')) return true;
    const k = +it.id.slice(this.prefix.length);
    const s = this.d.screws[k];
    if (this.order.includes(s)) return true;
    if (this.d.crisscross && this.order.length % 2 === 1) {
      const last = this.d.screws.indexOf(this.order[this.order.length - 1]);
      const opp = (last + 2) % 4;
      if (k !== opp) {
        this.e.mistake('m.crisscross');
        this.ov.flash(this.prefix + opp);
        return true;
      }
    }
    this.cur = { k, s, t0: now() - this.prog[s] * CONFIG.screw.fill, x, y, warned: false };
    this.e.ui.showRing(x, y);
    this.e.stage.keepAlive.add(this);
    return true;
  }
  move(x, y) {
    if (this.cur) {
      this.cur.x = x;
      this.cur.y = y;
    }
  }
  update() {
    const c = this.cur;
    if (!c) return;
    const C = CONFIG.screw;
    const p = (now() - c.t0) / C.fill;
    this.prog[c.s] = Math.min(1, p);
    const so = this.w.screws.get(c.s);
    so.o.position.y = so.p[1] + 4 * (1 - Math.min(1, p));
    so.o.rotation.y = p * 14;
    if (Math.floor(p * 6) !== c.lastTick) {
      c.lastTick = Math.floor(p * 6);
      this.e.audio.ratchet();
    }
    const over = p > 1 + C.over / C.fill;
    this.e.ui.updateRing(c.x, c.y, Math.min(1, p), 0, over ? 'red' : p >= C.okFrom ? 'green' : '', '');
    if (over && !c.warned && this.d.over) {
      c.warned = true;
      this.e.audio.warn();
    }
    this.e.stage.dirty = true;
  }
  up() {
    const c = this.cur;
    if (!c) return;
    this.cur = null;
    this.e.ui.hideRing();
    this.e.stage.keepAlive.delete(this);
    const C = CONFIG.screw;
    const p = (now() - c.t0) / C.fill;
    this.prog[c.s] = Math.min(1, p);
    if (p < C.okFrom) {
      this.e.say(t('m.loose'), 'thinking');
      this.update();
      return;
    }
    if (this.d.over && p > 1 + C.over / C.fill) this.e.mistake('m.overtighten');
    this.order.push(c.s);
    this.w.ws.screw[c.s] = 1;
    this.w.sync();
    this.e.audio.seated();
    this.ov.set(this.prefix + c.k, { cls: 'done', done: true });
    this.refresh();
    if (this.order.length === this.d.screws.length) this.later(() => this.done(), 300);
  }
  // the next screw: after an odd number of corner screws the one opposite the last
  nextScrew() {
    if (this.d.crisscross && this.order.length % 2 === 1)
      return (this.d.screws.indexOf(this.order[this.order.length - 1]) + 2) % 4;
    return this.d.screws.findIndex((s) => !this.order.includes(s));
  }
  hintPlan() {
    const at = { id: this.nextScrew() };
    const steps = [
      { k: this.d.crisscross ? 'screwx.a' : 'screw.a', at },
      { k: 'screw.b', at, g: 'hold' },
    ];
    const v = { s: this.sec(CONFIG.screw.fill), ...this.left() };
    return { key: 'screw', v, tool: 'driver', at, g: 'hold', steps, end: 'count' };
  }
  checklist() {
    const N = this.d.screws.length;
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: N > 1 ? `${this.doneFlag ? N : this.order.length} / ${N}` : '',
      },
    ];
  }
  hint() {
    this.e.ui.nudgeTool('driver');
    return super.hint();
  }
  dispose() {
    this.cur = null;
    this.e.stage.keepAlive.delete(this);
    super.dispose();
  }
}
