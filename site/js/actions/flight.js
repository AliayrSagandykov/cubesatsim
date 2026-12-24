// flight — the finale: a simulated balloon flight with telemetry.
// Reads from the step data: nothing (example data, labelled as a simulation)
// Writes: flag `flown`
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { gnow as now, gtimeout } from '../clock.js';
import { Action } from './base.js';
import { pressureAt } from './sensors.js';

// simulated flight: launch, climb, data on live charts, packets at the ground station, descent
export function flightData() {
  const M = CONFIG.mission;
  const T = M.ascentSec + M.descentSec;
  const pts = [];
  for (let s = 0; s <= T; s++) {
    const alt =
      s <= M.ascentSec
        ? M.maxAlt * (1 - Math.pow(1 - s / M.ascentSec, 2))
        : M.maxAlt * (1 - (s - M.ascentSec) / M.descentSec);
    pts.push({
      s,
      alt,
      p: pressureAt(alt),
      temp: M.groundTemp - 0.0065 * alt,
      lat: M.start[0] + s * 0.00004,
      lon: M.start[1] + Math.sin(s / 9) * 0.0006 + s * 0.00002,
      rssi: -57 - alt / 40,
    });
  }
  return { pts, maxAlt: M.maxAlt, T };
}
export class Flight extends Action {
  start() {
    this.F = flightData();
    this.e.flightData = this.F;
    this.t = -1;
    this.packets = [];
  }
  launch() {
    if (this.t >= 0) return;
    this.t = 0;
    this.t0 = now();
    this.e.audio.powerOn();
    this.e.sayK('fl.launch', 'calm', {}, { v: CONFIG.mission.vehicle[this.e.lang] });
    this.timer = setInterval(() => this.tick(), 100);
    this.e.stage.keepAlive.add(this);
    this.refresh();
  }
  tick() {
    if (this.e.paused || this.doneFlag) return;
    const speed = this.e.fastText ? 40 : 5;
    const s = Math.min(this.F.T, (now() - this.t0) * speed);
    this.t = s;
    const p = this.F.pts[Math.floor(s)];
    const last = this.packets[this.packets.length - 1];
    if (!last || s - last.s >= CONFIG.mission.packetEverySec) {
      this.packets.push({ s, rssi: p.rssi });
      if (!this.e.fastText) this.e.audio.lora();
    }
    this.w.sat.rotation.y = s * 0.05;
    this.w.sat.rotation.z = Math.sin(s * 0.35) * 0.04;
    this.e.stage.dirty = true; // the climb is shown on the charts; the satellite stays in view
    this.paint();
    if (s >= this.F.T) this.land();
  }
  land() {
    clearInterval(this.timer);
    this.e.stage.keepAlive.delete(this);
    this.w.sat.rotation.z = 0;
    this.landed = true;
    this.e.sayK('fl.landed', 'pleased');
    this.refresh();
    gtimeout(
      () => {
        if (!this.doneFlag) this.done();
      },
      this.e.fastText ? 0 : 900,
    );
  }
  chart(cv, key, col) {
    const c = cv.getContext('2d');
    const W = cv.width,
      H = cv.height;
    c.clearRect(0, 0, W, H);
    const pts = this.F.pts;
    const vs = pts.map((p) => p[key]);
    const lo = Math.min(...vs),
      hi = Math.max(...vs);
    c.strokeStyle = 'rgba(196,226,255,.25)';
    c.strokeRect(0.5, 0.5, W - 1, H - 1);
    c.strokeStyle = col;
    c.lineWidth = 2;
    c.beginPath();
    pts
      .filter((p) => p.s <= this.t)
      .forEach((p, i) => {
        const x = (p.s / this.F.T) * (W - 4) + 2,
          y = H - 3 - ((p[key] - lo) / (hi - lo || 1)) * (H - 6);
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      });
    c.stroke();
  }
  track(cv) {
    const c = cv.getContext('2d');
    const W = cv.width,
      H = cv.height;
    c.clearRect(0, 0, W, H);
    const pts = this.F.pts;
    const la = pts.map((p) => p.lat),
      lo = pts.map((p) => p.lon);
    const [a0, a1, o0, o1] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)];
    c.strokeStyle = 'rgba(196,226,255,.25)';
    c.strokeRect(0.5, 0.5, W - 1, H - 1);
    c.strokeStyle = '#3EDC81';
    c.lineWidth = 2;
    c.beginPath();
    pts
      .filter((p) => p.s <= this.t)
      .forEach((p, i) => {
        const x = 4 + ((p.lon - o0) / (o1 - o0 || 1)) * (W - 8),
          y = H - 4 - ((p.lat - a0) / (a1 - a0 || 1)) * (H - 8);
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      });
    c.stroke();
  }
  paint() {
    if (!this.el || this.t < 0) return;
    const p = this.F.pts[Math.floor(Math.max(0, this.t))];
    const e = this.e;
    const dp = e.level === 'easy' ? 0 : 1;
    this.el.querySelector('.fl-alt b').textContent = e.fmtInt(Math.round(p.alt)) + ' ' + t('ui.unit.m');
    this.el.querySelector('.fl-p b').textContent = e.fmtNum(p.p, dp) + ' ' + t('ui.unit.hpa');
    this.el.querySelector('.fl-t b').textContent = e.fmtNum(p.temp, dp) + ' °C';
    this.el.querySelector('.fl-pk').textContent = t('fl.packets', {
      n: this.packets.length,
      r: e.fmtInt(Math.round(this.packets[this.packets.length - 1]?.rssi || -57)),
    });
    this.el.querySelector('.fl-sd').textContent = t('fl.sd', { n: Math.floor(this.t) + 1 });
    this.chart(this.el.querySelector('.c-alt'), 'alt', '#FFD21A');
    this.chart(this.el.querySelector('.c-p'), 'p', '#7FD0FF');
    this.chart(this.el.querySelector('.c-t'), 'temp', '#FF9A2E');
    this.track(this.el.querySelector('.c-gps'));
    this.el.querySelector('.fl-phase').textContent = this.landed
      ? t('fl.ph.done')
      : this.t < CONFIG.mission.ascentSec
        ? t('fl.ph.up')
        : t('fl.ph.down');
  }
  widget() {
    const d = document.createElement('div');
    d.className = 'fl';
    this.el = d;
    d.innerHTML = `<div class="simtag">${t('fl.sim')}</div><div class="fl-phase sub"></div>
      <div class="fl-grid"><div class="fl-alt"><span>${t('ui.tel.alt')}</span><b>—</b><canvas class="c-alt" width="150" height="46"></canvas></div>
      <div class="fl-p"><span>${t('ui.tel.pressure')}</span><b>—</b><canvas class="c-p" width="150" height="46"></canvas></div>
      <div class="fl-t"><span>${t('ui.tel.temp')}</span><b>—</b><canvas class="c-t" width="150" height="46"></canvas></div>
      <div class="fl-g"><span>${t('ui.tel.gps')}</span><canvas class="c-gps" width="150" height="62"></canvas></div></div>
      <div class="fl-gs"><b>${t('fl.ground')}</b> <span class="fl-pk"></span></div><div class="fl-sdw"><b>microSD</b> <span class="fl-sd"></span></div>`;
    if (this.t < 0) {
      const b = document.createElement('button');
      b.className = 'btn primary';
      b.textContent = t('fl.go');
      b.style.margin = '6px 0 12px';
      b.onclick = () => this.launch();
      d.appendChild(b);
    }
    requestAnimationFrame(() => this.paint());
    return d;
  }
  complete() {
    clearInterval(this.timer);
    this.e.stage.keepAlive.delete(this);
    this.t = this.F.T;
    this.w.sat.rotation.z = 0;
    this.e.flightData = this.F;
    super.complete();
  }
  dispose() {
    clearInterval(this.timer);
    this.e.stage.keepAlive.delete(this);
    this.w.sat.rotation.set(0, 0, 0);
    super.dispose();
  }
  hintPlan() {
    const chart = { sel: '#cardBody .c-alt' };
    if (this.t >= 0)
      return {
        key: 'flying',
        v: {},
        at: chart,
        steps: [{ k: 'flying.a', at: { sel: '#cardBody .c-p' } }],
        end: 'one',
        sig: 'up',
      };
    const at = { sel: '#cardBody .btn.primary' };
    const steps = [
      { k: 'flight.a', at, g: 'tap' },
      { k: 'flight.b', at: chart },
    ];
    return { key: 'flight', v: { b: t('fl.go') }, at, g: 'tap', steps, end: 'one', sig: 'down' };
  }
  checklist() {
    return [{ text: this.prompt(), state: this.doneFlag ? 'done' : 'cur' }];
  }
}
