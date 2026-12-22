// connect — jumper wires pin to pin between two boards by equal labels; the rest can be connected by a button.
// Reads from the step data: labels, board (b2 | b3)
// Writes: wires j2_* / j3_*
import { t } from '../i18n.js';
import { Action } from './base.js';

export class Connect extends Action {
  start() {
    this.b = this.d.board;
    this.done_ = new Set();
    this.sel = null;
    const pre = this.b === 'b2' ? 'j2_' : 'j3_';
    this.wid = (l) => pre + l;
    this.d.labels.forEach((l) => {
      const src = this.b === 'b2' ? 'p1_' + l : 'p1_' + l + '_7',
        dst = (this.b === 'b2' ? 'p2_' : 'p3_') + l;
      this.ov.add(this.prefix + 's:' + l, {
        pos: () => this.w.destWorld(src),
        cls: 'target small pin vert',
        text: l,
        r: 14,
      });
      this.ov.add(this.prefix + 'd:' + l, {
        pos: () => this.w.destWorld(dst),
        cls: 'dim small pin vert up',
        text: l,
        r: 14,
      });
    });
    this.mark();
  }
  mark() {
    for (const l of this.d.labels) {
      const dn = this.done_.has(l);
      this.ov.set(this.prefix + 's:' + l, {
        cls: (dn ? 'done' : this.sel === l ? 'sel' : 'target') + ' small pin vert',
        done: dn,
      });
      this.ov.set(this.prefix + 'd:' + l, {
        cls: (dn ? 'done' : this.sel ? 'target' : 'dim') + ' small pin vert up',
        done: dn,
      });
    }
    this.e.stage.dirty = true;
  }
  down(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix), 18);
    if (!it) return false;
    const [kind, l] = it.id.slice(this.prefix.length).split(':');
    if (kind === 's') {
      if (!this.done_.has(l)) {
        this.sel = l;
        this.mark();
        this.e.audio.tick();
      }
      return true;
    }
    if (this.sel == null) {
      this.e.say(t('m.pickWire'), 'thinking');
      return true;
    }
    if (l !== this.sel) {
      this.e.mistake('m.wrongPin', { a: this.sel, b: l });
      this.fx.flash('bad');
      this.sel = null;
      this.mark();
      return true;
    }
    this.connectOne(l);
    this.sel = null;
    this.mark();
    this.refresh();
    return true;
  }
  connectOne(l) {
    this.done_.add(l);
    this.w.apply(['wire', this.wid(l), 'conn']);
    this.w.sync();
    this.e.audio.tick();
    if (this.done_.size === this.d.labels.length) this.later(() => this.done(), 500);
  }
  async rest() {
    for (const l of this.d.labels) {
      if (this.done_.has(l)) continue;
      this.connectOne(l);
      this.mark();
      this.refresh();
      await new Promise((r) => setTimeout(r, this.e.reduced ? 10 : 120));
    }
  }
  widget() {
    if (this.done_.size < 3 || this.doneFlag || this.done_.size === this.d.labels.length) return null;
    const b = document.createElement('button');
    b.className = 'btn primary';
    b.style.marginBottom = '12px';
    b.textContent = t('ui.connectRest');
    b.onclick = () => this.rest();
    return b;
  }
  checklist() {
    const N = this.d.labels.length;
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: `${this.doneFlag ? N : this.done_.size} / ${N}`,
      },
    ];
  }
}
