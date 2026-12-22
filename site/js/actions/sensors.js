// sensors — bring-up of Board 3: the learner covers, breathes on, tilts the board and matches every read-out to its sensor.
// Reads from the step data: nothing
// Writes: nothing in the world (simulated values)
import { CONFIG, MEANS } from '../config.js';
import { t } from '../i18n.js';
import { shuffle } from '../quiz.js';
import { Action } from './base.js';
import { gtimeout, gclear } from '../clock.js';

const SENS = ['bh', 'sht', 'gy', 'hmc', 'bmp', 'gps'];
export function pressureAt(h) {
  return CONFIG.mission.groundPressure * Math.pow(1 - 2.25577e-5 * h, 5.25588);
}
export class Sensors extends Action {
  start() {
    this.S = { hand: false, breath: 0, tilt: 0, magnet: 0, alt: 0, sky: true };
    this.rows = shuffle(SENS);
    this.matched = new Set();
    this.sel = null;
    this.timer = setInterval(() => {
      if (this.S.breath > 0 && !this.e.paused) this.S.breath = Math.max(0, this.S.breath - 0.025);
      this.paintValues();
    }, 100);
    this._hl = null;
  }
  vals() {
    const S = this.S;
    const e = this.e;
    const hard = e.level === 'hard';
    const u = (x) => (hard ? '' : ' ' + x);
    const temp = 23.4 + S.breath * 3.1,
      hum = 41 + S.breath * 25;
    return {
      bh: e.fmtNum(S.hand ? 15 : 512, 0) + u(t('ui.unit.lx')),
      sht: `${e.fmtNum(temp, e.level === 'easy' ? 0 : 1)}${u('°C')} · ${e.fmtNum(hum, 0)}${u('%')}`,
      gy: `${e.fmtNum(S.tilt, 0)}${hard ? '' : '°'}`,
      hmc: `${e.fmtNum((((120 + S.magnet * 1.6) % 360) + 360) % 360, 0)}${hard ? '' : '°'}`,
      bmp: e.fmtNum(pressureAt(S.alt), e.level === 'easy' ? 0 : 1) + u(t('ui.unit.hpa')),
      gps: S.sky ? t('ts.fix', { n: 7 }) : t('ts.nofix'),
    };
  }
  poke(k) {
    const m = { hand: 'bh', breath: 'sht', tilt: 'gy', magnet: 'hmc', alt: 'bmp', sky: 'gps' }[k];
    if (this._hl) this._hl();
    this._hl = this.fx.highlight([m], MEANS.info);
    gclear(this._hlT);
    this._hlT = gtimeout(() => {
      if (this._hl) {
        this._hl();
        this._hl = null;
      }
    }, 1500);
    this.paintValues();
  }
  paintValues() {
    if (!this.el) return;
    const v = this.vals();
    this.el.querySelectorAll('[data-row]').forEach((r) => {
      r.querySelector('.ts-v').textContent = v[r.dataset.row];
    });
  }
  name(k) {
    return this.e.level === 'easy' ? t('n.' + k) : CONFIG.board3.modules[k].name;
  }
  choose(row, k) {
    if (this.matched.has(row)) return;
    if (row === k) {
      this.matched.add(row);
      this.sel = null;
      this.e.audio.good();
      this.refresh();
      if (this.matched.size === SENS.length) this.later(() => this.done(), 300);
      return true;
    }
    this.e.wrongClick();
    this.e.audio.thud();
    this.sel = null;
    this.refresh();
    this.e.sayK('ts.hint.' + row, 'thinking');
    return false;
  }
  answer() {
    const row = this.rows.find((r) => !this.matched.has(r));
    if (row) this.choose(row, row);
    return !!row;
  }
  widget() {
    if (this.doneFlag) return null;
    const d = document.createElement('div');
    d.className = 'ts';
    this.el = d;
    const S = this.S;
    d.innerHTML = `<div class="simtag">${t('ui.simulated')}</div>
      <div class="ts-ctl">
        <button class="btn small" data-c="hand" aria-pressed="${S.hand}">${t('ts.hand')}</button>
        <button class="btn small" data-c="breath">${t('ts.breath')}</button>
        <button class="btn small" data-c="sky" aria-pressed="${!S.sky}">${t('ts.down')}</button>
        <label>${t('ts.tilt')}<input type="range" min="-90" max="90" value="${S.tilt}" data-c="tilt"></label>
        <label>${t('ts.magnet')}<input type="range" min="-100" max="100" value="${S.magnet}" data-c="magnet"></label>
        <label>${t('ts.alt')}<input type="range" min="0" max="2000" step="50" value="${S.alt}" data-c="alt"></label>
      </div><div class="ts-rows"></div>`;
    const rows = d.querySelector('.ts-rows');
    for (const r of this.rows) {
      const row = document.createElement('div');
      row.className = 'ts-row' + (this.matched.has(r) ? ' ok' : '');
      row.dataset.row = r;
      row.innerHTML = `<span class="ts-v"></span><button class="btn small ts-who"></button>`;
      const b = row.querySelector('.ts-who');
      b.textContent = this.matched.has(r) ? this.name(r) : t('ts.which');
      b.disabled = this.matched.has(r);
      b.onclick = () => {
        this.sel = this.sel === r ? null : r;
        this.refresh();
      };
      rows.appendChild(row);
      if (this.sel === r) {
        const pk = document.createElement('div');
        pk.className = 'ts-pick';
        for (const k of shuffle(SENS.filter((x) => !this.matched.has(x)))) {
          const c = document.createElement('button');
          c.className = 'btn small';
          c.textContent = this.name(k);
          c.onclick = () => this.choose(r, k);
          pk.appendChild(c);
        }
        rows.appendChild(pk);
      }
    }
    d.querySelectorAll('button[data-c]').forEach(
      (b) =>
        (b.onclick = () => {
          const c = b.dataset.c;
          if (c === 'hand') S.hand = !S.hand;
          if (c === 'breath') S.breath = 1;
          if (c === 'sky') S.sky = !S.sky;
          this.e.audio.click();
          b.setAttribute('aria-pressed', c === 'sky' ? String(!S.sky) : String(S[c]));
          this.poke(c);
        }),
    );
    d.querySelectorAll('input[data-c]').forEach(
      (i) =>
        (i.oninput = () => {
          S[i.dataset.c] = +i.value;
          this.poke(i.dataset.c);
        }),
    );
    this.paintValues();
    return d;
  }
  hintPlan() {
    const r = this.rows.find((x) => !this.matched.has(x));
    if (!r) return null;
    const ctl = { bh: 'hand', sht: 'breath', gy: 'tilt', hmc: 'magnet', bmp: 'alt', gps: 'sky' }[r];
    const row = { sel: `#cardBody [data-row="${r}"] .ts-who` };
    const steps = [
      { k: 'sensors.a', at: { sel: `#cardBody [data-c="${ctl}"]` }, g: 'tap' },
      { k: 'sensors.b', at: row, g: 'tap' },
      { k: 'sensors.c', at: row },
    ];
    const v = { v: this.vals()[r], r: t('ts.hint.' + r), q: t('ts.which'), x: this.name(r), ...this.left() };
    return { key: 'sensors', v, at: row, g: 'tap', steps, end: 'count' };
  }
  checklist() {
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: `${this.doneFlag ? 6 : this.matched.size} / 6`,
      },
    ];
  }
  dispose() {
    clearInterval(this.timer);
    gclear(this._hlT);
    super.dispose();
  }
}
