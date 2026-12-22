// powertest — the learner measures the voltage at three points in the order of the power chain.
// Reads from the step data: points
// Writes: nothing in the world
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { Action } from './base.js';

// tap along the power chain with the probe and read each voltage
export class PowerTest extends Action {
  start() {
    this.k = 0;
    this.log = [];
    this.easy = this.e.level === 'easy';
    this.d.points.forEach((p, i) =>
      this.ov.add(this.prefix + p, {
        pos: () => this.w.destWorld('pt_' + p),
        cls: 'target',
        r: 30,
        text: t('tp.p.' + p),
      }),
    );
    this.mark();
  }
  mark() {
    this.d.points.forEach((p, i) =>
      this.ov.set(this.prefix + p, {
        cls: i < this.k ? 'done' : this.easy && i > this.k ? 'dim' : 'target',
        done: i < this.k,
        hidden: this.easy && i > this.k,
      }),
    );
  }
  reading(p) {
    if (this.easy) return t('tp.easy.' + p);
    const v = p === 'cells' ? CONFIG.volt.start : p === 'dcdc' ? this.w.ws.flags.volt : 3.3;
    return this.e.fmtNum(v, p === 'reg' ? 1 : 2) + ' ' + this.e.unitV();
  }
  probe(p) {
    const i = this.d.points.indexOf(p);
    if (i < 0 || i < this.k) return false;
    if (i !== this.k) {
      this.e.wrongClick();
      this.e.audio.thud();
      this.e.sayK('tp.order', 'thinking');
      return false;
    }
    this.e.audio.beep();
    this.log.push([p, this.reading(p)]);
    this.k++;
    this.mark();
    this.refresh();
    this.e.sayK('tp.say.' + p, 'calm');
    if (this.k >= this.d.points.length) this.later(() => this.done(), 500);
    return true;
  }
  down(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix));
    if (!it) return false;
    this.probe(it.id.slice(this.prefix.length));
    return true;
  }
  answer() {
    return this.probe(this.d.points[this.k]);
  }
  widget() {
    const d = document.createElement('div');
    d.className = 'tp';
    d.innerHTML =
      this.log.map(([p, v]) => `<div class="tp-row"><span>${t('tp.p.' + p)}</span><b>${v}</b></div>`).join('') ||
      `<p class="text" style="color:var(--muted)">${t('tp.hint')}</p>`;
    return d;
  }
  hintPlan() {
    const p = this.d.points[this.k];
    if (!p) return null;
    const at = { id: p };
    const steps = [
      { k: 'probe.a', at },
      { k: 'probe.b', at, g: 'tap' },
    ];
    return { key: 'probe', v: { x: t('tp.p.' + p), ...this.left() }, at, g: 'tap', steps, end: 'count' };
  }
  checklist() {
    const N = this.d.points.length;
    return [
      { text: this.prompt(), state: this.doneFlag ? 'done' : 'cur', count: `${this.doneFlag ? N : this.k} / ${N}` },
    ];
  }
}
