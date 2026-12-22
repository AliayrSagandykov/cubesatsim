// busmatch — bring-up of Board 1: which header carries which buses.
// Reads from the step data: nothing
// Writes: nothing in the world
import { t } from '../i18n.js';
import { shuffle } from '../quiz.js';
import { Action } from './base.js';

// which header carries which bus (drag/tap the bus label onto the header)
export class BusMatch extends Action {
  start() {
    this.chips = shuffle(['b2', 'b3', ...(this.e.level === 'hard' ? ['x'] : [])]);
    this.placed = {};
    this.sel = null;
    for (const [slot, obj] of [
      ['10', 'hdr10'],
      ['7', 'hdr7'],
    ])
      this.ov.add(this.prefix + slot, {
        pos: () => this.w.objCenter(obj),
        cls: 'target',
        text: t('tb.slot.' + slot),
        r: 36,
      });
  }
  right(slot) {
    return slot === '10' ? 'b2' : 'b3';
  }
  drop(slot) {
    if (this.sel == null || this.placed[slot]) {
      if (this.sel == null) this.e.sayK('tb.pick', 'thinking');
      return false;
    }
    if (this.sel === this.right(slot)) {
      this.placed[slot] = this.sel;
      this.sel = null;
      this.e.audio.snap();
      this.ov.set(this.prefix + slot, { cls: 'done', done: true });
      this.refresh();
      if (Object.keys(this.placed).length === 2) this.later(() => this.done(), 300);
      return true;
    }
    this.e.wrongClick();
    this.e.audio.thud();
    this.sel = null;
    this.refresh();
    this.e.sayK('tb.why', 'thinking');
    return false;
  }
  down(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix));
    if (!it) return false;
    this.drop(it.id.slice(this.prefix.length));
    return true;
  }
  answer() {
    const slot = ['10', '7'].find((s) => !this.placed[s]);
    if (!slot) return false;
    this.sel = this.right(slot);
    return this.drop(slot);
  }
  widget() {
    if (this.doneFlag) return null;
    const d = document.createElement('div');
    d.className = 'tb';
    d.innerHTML = `<div class="tb-chips"></div><div class="tb-slots"></div>`;
    for (const c of this.chips) {
      if (Object.values(this.placed).includes(c)) continue;
      const b = document.createElement('button');
      b.className = 'btn small chipbtn';
      b.setAttribute('aria-pressed', this.sel === c ? 'true' : 'false');
      b.textContent = t('tb.chip.' + c);
      b.onclick = () => {
        this.sel = c;
        this.e.audio.click();
        this.refresh();
      };
      d.querySelector('.tb-chips').appendChild(b);
    }
    for (const sl of ['10', '7']) {
      const b = document.createElement('button');
      b.className = 'btn tb-slot' + (this.placed[sl] ? ' ok' : '');
      b.textContent = t('tb.slot.' + sl) + (this.placed[sl] ? ' — ' + t('tb.chip.' + this.placed[sl]) : '');
      b.disabled = !!this.placed[sl];
      b.onclick = () => this.drop(sl);
      d.querySelector('.tb-slots').appendChild(b);
    }
    return d;
  }
  hintPlan() {
    const slot = ['10', '7'].find((s) => !this.placed[s]);
    if (!slot) return null;
    const c = this.right(slot);
    const chips = this.chips.filter((x) => !Object.values(this.placed).includes(x));
    const chip = { el: () => document.querySelectorAll('#cardBody .chipbtn')[chips.indexOf(c)] };
    const to = { el: () => document.querySelectorAll('#cardBody .tb-slot')[slot === '10' ? 0 : 1] };
    const steps = [
      { k: 'bus.a', at: chip, g: 'tap' },
      { k: 'bus.b', at: to, g: 'tap' },
    ];
    const v = { x: t('tb.chip.' + c), d: t('tb.slot.' + slot), r: t('tb.why'), ...this.left() };
    return { key: 'bus', v, at: { ...chip, to }, g: 'pin', steps, end: 'count' };
  }
  checklist() {
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: `${this.doneFlag ? 2 : Object.keys(this.placed).length} / 2`,
      },
    ];
  }
}
