// adjust — the learner turns the DC-DC screw (drag in a circle or buttons) and watches the multimeter.
// Reads from the step data: nothing (range in config.js, CONFIG.volt)
// Writes: flag `volt`
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { gaugeAngle } from '../world/models/index.js';
import { Action } from './base.js';

export class Adjust extends Action {
  start() {
    this.v = this.w.ws.flags.volt;
    this.easy = this.e.level === 'easy';
    this.ov.add(this.prefix + 'pot', { pos: () => this.w.destWorld('pot'), cls: 'target', r: 70 });
    this.paint();
  }
  setV(v) {
    const C = CONFIG.volt;
    const was = this.inRange();
    this.v = Math.max(C.floor, Math.min(13, Math.round(v * 100) / 100));
    this.w.ws.flags.volt = this.v;
    if (!was && this.inRange()) this.e.audio.beep();
    this.w.potScrew.rotation.y = ((C.start - this.v) / C.perTurn) * Math.PI * 2;
    import('../world/models/index.js').then((MD) => {
      MD.drawLCD(this.w.mm, this.easy ? null : this.v.toFixed(2), this.v >= C.burn, this.v);
      this.e.stage.dirty = true;
    });
    this.paint();
  }
  inRange() {
    const C = CONFIG.volt;
    return this.v >= C.min && this.v <= C.max + 1e-9 && this.v < C.burn;
  }
  fmt(v) {
    return this.e.fmtNum(v, 2);
  }
  paint() {
    if (!this.el) return;
    const C = CONFIG.volt;
    const lcd = this.el.querySelector('.lcd');
    if (this.easy) {
      // a needle gauge with a green zone, no numbers
      this.el.querySelector('.needle').setAttribute('transform', `rotate(${gaugeAngle(this.v).toFixed(1)} 60 62)`);
    } else {
      lcd.innerHTML = `${this.fmt(this.v)}<small>V</small>`;
      lcd.classList.toggle('hot', this.v >= C.burn);
    }
    const st = this.el.querySelector('.state');
    if (this.v >= C.burn) {
      st.className = 'state bad';
      st.textContent = t('ui.v.high');
    } else if (this.v < C.min) {
      st.className = 'state warnc';
      st.textContent = t('ui.v.low');
    } else {
      st.className = 'state good';
      st.textContent = Math.abs(this.v - C.ideal) < 0.005 ? t('ui.v.ideal') : t('ui.v.ok');
    }
    this.el.querySelector('.go').disabled = !this.inRange() && this.e.mode !== 'sandbox';
  }
  confirm() {
    if (this.e.mode === 'sandbox' && !this.inRange()) {
      const C = CONFIG.volt;
      this.e.sbxFault(this.v >= C.burn ? 'voltHigh' : 'voltLow', [['set', 'volt', this.v]], 'lm');
      this.done();
      return;
    }
    if (this.inRange()) this.done();
  }
  widget() {
    const el = document.createElement('div');
    this.el = el;
    const P = (deg) =>
      `${(60 + 50 * Math.sin((deg * Math.PI) / 180)).toFixed(1)} ${(62 - 50 * Math.cos((deg * Math.PI) / 180)).toFixed(1)}`;
    const arc = (a, b, col, w) =>
      `<path d="M${P(a)} A50 50 0 0 1 ${P(b)}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
    const gauge = `<svg class="gauge" viewBox="0 0 120 70" aria-hidden="true">${arc(-90, -18, '#cfe5ff', 10)}${arc(-18, 18, 'var(--ok)', 13)}${arc(18, 90, 'var(--no)', 10)}
      <g class="needle"><line x1="60" y1="62" x2="60" y2="18" stroke="var(--act)" stroke-width="4" stroke-linecap="round"/></g><circle cx="60" cy="62" r="5" fill="var(--act)"/></svg>`;
    el.innerHTML = `<div class="dial"><div class="nudges"><button class="btn small lo2" aria-label="${t('ui.lower')} ++">◀◀</button><button class="btn small lo" aria-label="${t('ui.lower')}">◀</button></div>
      <div class="readout">${this.easy ? gauge : '<div class="lcd"></div>'}<div class="state"></div></div>
      <div class="nudges"><button class="btn small hi2" aria-label="${t('ui.raise')} ++">▶▶</button><button class="btn small hi" aria-label="${t('ui.raise')}">▶</button></div></div>
      <p class="text" style="font-size:13px;color:var(--muted)">${t('ui.turnPot')}</p>
      <button class="btn primary go">${t('ui.confirm')}</button>`;
    const fine = this.easy ? 0.03 : CONFIG.volt.nudge;
    el.querySelector('.lo').onclick = () => this.setV(this.v - fine);
    el.querySelector('.hi').onclick = () => this.setV(this.v + fine);
    el.querySelector('.lo2').onclick = () => this.setV(this.v - CONFIG.voltCoarse * (this.easy ? 4 : 1));
    el.querySelector('.hi2').onclick = () => this.setV(this.v + CONFIG.voltCoarse * (this.easy ? 4 : 1));
    el.querySelector('.go').onclick = () => this.confirm();
    this.paint();
    return el;
  }
  down(x, y) {
    const it = this.ov.items.get(this.prefix + 'pot');
    if (!it || it.sx == null) return false;
    if (Math.hypot(x - it.sx, y - it.sy) > 110) return false;
    this.drag = { a: Math.atan2(y - it.sy, x - it.sx), cx: it.sx, cy: it.sy, acc: 0 };
    return true;
  }
  move(x, y) {
    const D = this.drag;
    if (!D) return;
    const a = Math.atan2(y - D.cy, x - D.cx);
    let d = a - D.a;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    D.a = a;
    // clockwise on screen (positive d) lowers the voltage
    D.acc += (-d / (2 * Math.PI)) * CONFIG.volt.perTurn;
    const steps = Math.trunc(D.acc / 0.01);
    if (steps) {
      D.acc -= steps * 0.01;
      this.setV(this.v + steps * 0.01);
      this.e.audio.tick(0.3);
    }
  }
  up() {
    this.drag = null;
  }
  key(e) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      this.setV(this.v - 0.01);
      return true;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      this.setV(this.v + 0.01);
      return true;
    }
    return false;
  }
  hintPlan() {
    const C = CONFIG.volt;
    const v = {
      a: this.fmt(C.min),
      z: this.fmt(C.max),
      u: this.e.unitV(),
      b: t('ui.confirm'),
      q: this.v > C.max ? '◀◀' : '▶▶',
    };
    const at = { id: 'pot' };
    const steps = [
      { k: 'adjust.a', at, g: 'circle' },
      { k: 'adjust.b', at: { sel: this.v > C.max ? '#cardBody .lo2' : '#cardBody .hi2' }, g: 'tap' },
      { k: 'adjust.c', at: { sel: '#cardBody .lcd, #cardBody .gauge' } },
      { k: 'adjust.d', at: { sel: '#cardBody .go' }, g: 'tap' },
    ];
    return { key: 'adjust', v, at, g: 'circle', steps, sig: '' };
  }
  checklist() {
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: this.easy ? '' : this.fmt(this.v) + ' ' + this.e.unitV(),
      },
    ];
  }
  complete() {
    this.v = CONFIG.volt.ideal;
    super.complete();
  }
}
