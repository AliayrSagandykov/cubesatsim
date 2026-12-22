// trace — the learner runs along every wire (hover or tap) and reads where it goes.
// Reads from the step data: wires
// Writes: nothing in the world
import { MEANS } from '../config.js';
import { Action } from './base.js';

export class Trace extends Action {
  start() {
    this.traced = new Set();
    this.d.wires.forEach((wid, k) =>
      this.ov.add(this.prefix + k, {
        pos: () => {
          const w = this.w.wires.get(wid);
          return w?.curve ? w.curve.getPoint(0.5) : null;
        },
        cls: 'target small',
        r: 26,
      }),
    );
  }
  hitWire(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix));
    if (it) return +it.id.slice(this.prefix.length);
    const ray = this.e.stage.ray(x, y);
    for (const [k, wid] of this.d.wires.entries()) {
      const w = this.w.wires.get(wid);
      if (w?.pick?.visible && ray.intersectObject(w.pick).length) return k;
    }
    return -1;
  }
  down(x, y) {
    const k = this.hitWire(x, y);
    if (k < 0) return false;
    this.trace(k);
    return true;
  }
  move(x, y, ev) {
    if (ev && ev.pointerType === 'mouse') {
      const k = this.hitWire(x, y);
      if (k >= 0) this.trace(k);
    }
  }
  async trace(k) {
    if (this.traced.has(k) || this.busyK === k) return;
    this.busyK = k;
    const wid = this.d.wires[k];
    const w = this.w.wires.get(wid);
    const col = w.net === 'GND' || w.net === 'PACK-' ? 0xb9c6ff : MEANS.act;
    this.e.showWireLabel(wid, this.prefix + 'lbl');
    await this.fx.traceWire(w, col, 0.7);
    this.traced.add(k);
    this.ov.set(this.prefix + k, { cls: 'done small', done: true });
    this.busyK = null;
    this.e.audio.tick();
    this.refresh();
    if (this.traced.size === this.d.wires.length) this.later(() => this.done(), 500);
  }
  hintPlan() {
    const k = this.d.wires.findIndex((_, i) => !this.traced.has(i));
    if (k < 0) return null;
    const at = { id: k };
    const steps = [
      { k: 'trace.a', at },
      { k: 'trace.b', at, g: 'tap' },
    ];
    const x = this.e.wireText(this.w.wires.get(this.d.wires[k])).join(' → ');
    return { key: 'trace', v: { x, ...this.left() }, at, g: 'tap', steps, end: 'count' };
  }
  checklist() {
    const N = this.d.wires.length;
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: `${this.doneFlag ? N : this.traced.size} / ${N}`,
      },
    ];
  }
  dispose() {
    this.fx.clearGlows();
    super.dispose();
  }
}
