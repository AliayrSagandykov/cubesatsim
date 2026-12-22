// ticks — a checklist: the learner reads and ticks every line; a line may show its place on the model.
// Reads from the step data: items (keys tk.*), focus ([[parent, object], …])
// Writes: nothing in the world
import { t } from '../i18n.js';
import { Action } from './base.js';

export class Ticks extends Action {
  start() {
    this.ticked = new Set();
  }
  widget() {
    const ul = document.createElement('ul');
    ul.className = 'ticks';
    this.d.items.forEach((k, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.setAttribute('aria-pressed', this.ticked.has(k) || this.doneFlag ? 'true' : 'false');
      b.innerHTML = `<span class="box"><svg viewBox="0 0 16 16"><path d="M3 8.5l3 3 7-7"/></svg></span><span></span>`;
      b.lastChild.textContent = t('tk.' + k);
      b.onclick = () => {
        if (this.ticked.has(k)) this.ticked.delete(k);
        else this.ticked.add(k);
        if (this.d.focus && this.d.focus[i]) this.e.cam.focusOn(this.d.focus[i][1]);
        if (this.d.items.every((x) => this.ticked.has(x))) this.done();
        else this.refresh();
      };
      li.appendChild(b);
      ul.appendChild(li);
    });
    return ul;
  }
  hintPlan() {
    const i = this.d.items.findIndex((k) => !this.ticked.has(k));
    const at = { sel: `#cardBody .ticks li:nth-child(${i + 1}) button` };
    const steps = [
      { k: 'ticks.a', at },
      { k: 'ticks.b', at, g: 'tap' },
    ];
    return { key: 'ticks', v: { x: t('tk.' + this.d.items[i]), ...this.left() }, at, g: 'tap', steps, end: 'count' };
  }
  checklist() {
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: `${this.doneFlag ? this.d.items.length : this.ticked.size} / ${this.d.items.length}`,
      },
    ];
  }
  complete() {
    this.ticked = new Set(this.d.items);
    super.complete();
  }
}
