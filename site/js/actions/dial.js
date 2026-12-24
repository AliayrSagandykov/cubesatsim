// dial — a temperature knob: drag it or press the buttons, then confirm.
// Reads from the step data: flag, min, max (accepted range), lo, hi, step, unit, set
// Writes: world flag `flag`
import { t } from '../i18n.js';
import { Action } from './base.js';

export class Dial extends Action {
  start() {
    this.val = this.w.ws.flags[this.d.flag];
  }
  ok() {
    return this.val >= this.d.min && this.val <= this.d.max;
  }
  setVal(v) {
    this.val = Math.max(this.d.lo, Math.min(this.d.hi, Math.round(v / this.d.step) * this.d.step));
    this.w.ws.flags[this.d.flag] = this.val;
    this.paint();
  }
  paint() {
    if (!this.el) return;
    this.el.querySelector('.lcd').innerHTML = `${this.val}<small>${this.d.unit}</small>`;
    const st = this.el.querySelector('.state');
    st.className = 'state ' + (this.ok() ? 'good' : 'bad');
    st.textContent = this.ok() ? t('ui.t.ok') : this.val < this.d.min ? t('ui.t.low') : t('ui.t.high');
    this.el
      .querySelector('.ind')
      .setAttribute('transform', `rotate(${((this.val - this.d.lo) / (this.d.hi - this.d.lo)) * 270 - 135} 44 44)`);
    this.el.querySelector('.go').disabled = !this.ok();
  }
  widget() {
    const el = document.createElement('div');
    this.el = el;
    el.innerHTML = `<div class="dial"><svg class="knob" viewBox="0 0 88 88" role="slider" tabindex="0" aria-label="${t('tool.iron')}" aria-valuemin="${this.d.lo}" aria-valuemax="${this.d.hi}">
      <circle cx="44" cy="44" r="40" fill="#0b49a6" stroke="#fff" stroke-width="2"/>
      <path d="M ${44 + 34 * Math.cos(((-225 + ((this.d.min - this.d.lo) / (this.d.hi - this.d.lo)) * 270) * Math.PI) / 180)} ${44 + 34 * Math.sin(((-225 + ((this.d.min - this.d.lo) / (this.d.hi - this.d.lo)) * 270) * Math.PI) / 180)} A 34 34 0 0 1 ${44 + 34 * Math.cos(((-225 + ((this.d.max - this.d.lo) / (this.d.hi - this.d.lo)) * 270) * Math.PI) / 180)} ${44 + 34 * Math.sin(((-225 + ((this.d.max - this.d.lo) / (this.d.hi - this.d.lo)) * 270) * Math.PI) / 180)}" stroke="var(--ok)" stroke-width="6" fill="none"/>
      <g class="ind"><line x1="44" y1="44" x2="44" y2="12" stroke="var(--act)" stroke-width="5" stroke-linecap="round"/></g><circle cx="44" cy="44" r="8" fill="var(--act)"/></svg>
      <div class="readout"><div class="lcd"></div><div class="state"></div></div>
      <div class="nudges"><button class="btn small up" aria-label="+">▲</button><button class="btn small dn" aria-label="−">▼</button></div></div>
      <button class="btn primary go">${t('ui.set')}</button>`;
    el.querySelector('.up').onclick = () => this.setVal(this.val + 10);
    el.querySelector('.dn').onclick = () => this.setVal(this.val - 10);
    el.querySelector('.go').onclick = () => {
      if (this.ok()) this.done();
    };
    const knob = el.querySelector('.knob');
    knob.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        this.setVal(this.val + 5);
        e.preventDefault();
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        this.setVal(this.val - 5);
        e.preventDefault();
      }
    });
    knob.addEventListener('pointerdown', (e) => {
      knob.setPointerCapture(e.pointerId);
      const r = knob.getBoundingClientRect();
      const cx = r.left + r.width / 2,
        cy = r.top + r.height / 2;
      let a0 = Math.atan2(e.clientY - cy, e.clientX - cx);
      const mv = (ev) => {
        const a = Math.atan2(ev.clientY - cy, ev.clientX - cx);
        let d = a - a0;
        if (d > Math.PI) d -= 2 * Math.PI;
        if (d < -Math.PI) d += 2 * Math.PI;
        a0 = a;
        this.acc = (this.acc || 0) + (d / (1.5 * Math.PI)) * (this.d.hi - this.d.lo);
        const s = Math.trunc(this.acc / this.d.step) * this.d.step;
        if (s) {
          this.acc -= s;
          this.setVal(this.val + s);
        }
      };
      const up = () => {
        knob.removeEventListener('pointermove', mv);
        knob.removeEventListener('pointerup', up);
        knob.removeEventListener('pointercancel', up);
      };
      knob.addEventListener('pointermove', mv);
      knob.addEventListener('pointerup', up);
      knob.addEventListener('pointercancel', up);
    });
    requestAnimationFrame(() => this.paint());
    this.paint();
    return el;
  }
  hintPlan() {
    const btn = { sel: this.val < this.d.min ? '#cardBody .up' : '#cardBody .dn' };
    const go = { sel: '#cardBody .go' };
    const ok = this.ok();
    const v = { a: this.d.min, z: this.d.max, u: this.d.unit, v: this.val, s: this.d.set, b: t('ui.set') };
    const steps = [
      { k: 'dial.a', at: btn, g: 'tap' },
      { k: 'dial.b', at: { sel: '#cardBody .lcd' } },
      { k: 'dial.c', at: go, g: 'tap' },
    ];
    return { key: 'dial', v, at: ok ? go : btn, g: 'tap', steps: ok ? steps.slice(1) : steps, sig: String(ok) };
  }
  checklist() {
    return [{ text: this.prompt(), state: this.doneFlag ? 'done' : 'cur', count: `${this.val} °C` }];
  }
  complete() {
    this.val = this.d.set;
    super.complete();
  }
}
