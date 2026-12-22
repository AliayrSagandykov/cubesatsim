// serial — functional test over USB: the serial monitor shows which modules answer in the current wiring.
// Reads from the step data: expect (what must answer)
// Writes: nothing in the world
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { Action } from './base.js';
import { gtimeout, gclear } from '../clock.js';

// simulated serial monitor over USB: each part reports OK / no answer according to the jumpers really connected
export function functionalStatus(w) {
  const on = (id) => !!w.ws.wire[id];
  const out = {};
  for (const [part, pins] of Object.entries(CONFIG.functional)) {
    const pre = part === 'sd' || part === 'lora' ? 'j2_' : 'j3_';
    const power = on(pre + '+5V') || on(pre + '3V3');
    let ok = power && pins.every((p) => on(pre + p));
    if (part === 'sd' && w.ws.pose.sd === 'wrong') ok = false;
    if (part === 'lora' && w.ws.pose.lora === 'wrong') ok = false;
    out[part] = ok;
  }
  return out;
}
export class Serial extends Action {
  start() {
    this.ran = false;
    this.lines = 0;
  }
  run() {
    if (this.running) return;
    this.running = true;
    this.ran = false;
    this.status = functionalStatus(this.w);
    this.lines = 0;
    this.e.audio.click();
    this.refresh();
    const N = Object.keys(this.status).length;
    const tick = () => {
      if (this.doneFlag) return;
      this.lines++;
      this.e.audio.tick(0.5);
      this.paint();
      if (this.lines < N) this.tmr = gtimeout(tick, this.e.fastText ? 0 : 220);
      else this.finish();
    };
    this.tmr = gtimeout(tick, this.e.fastText ? 0 : 200);
  }
  finish() {
    this.running = false;
    this.ran = true;
    this.refresh();
    const allOk = Object.values(this.status).every(Boolean);
    if (this.d.expect === 'fail') {
      this.e.sayK(allOk ? 'sm.allok' : 'sm.fail', 'calm');
      this.later(() => this.done(), 400);
      return;
    }
    if (allOk) {
      this.e.sayK('sm.allok', 'pleased');
      this.later(() => this.done(), 400);
    } else this.e.sayK('sm.fix', 'thinking');
  }
  answer() {
    if (!this.ran) {
      this.e.fastText = true;
      this.run();
    }
    return true;
  }
  paint() {
    if (!this.el) return;
    const ks = Object.keys(this.status || {});
    this.el.querySelector('.mon').innerHTML =
      ks
        .slice(0, this.lines)
        .map(
          (k) =>
            `<div class="${this.status[k] ? 'ok' : 'bad'}">${t('sm.n.' + k)} ........ ${this.status[k] ? 'OK' : t('sm.noanswer')}</div>`,
        )
        .join('') + (this.running ? '<div>_</div>' : '');
  }
  hintPlan() {
    const at = { sel: '#cardBody .btn.primary' };
    const steps = [
      { k: 'serial.a', at, g: 'tap' },
      { k: 'serial.b', at: { sel: '#cardBody .mon' } },
    ];
    const v = { b: t(this.ran ? 'sm.rerun' : 'sm.run'), m: Object.keys(functionalStatus(this.w)).length };
    return { key: 'serial', v, at, g: 'tap', steps, end: 'one' };
  }
  widget() {
    if (this.doneFlag) return null;
    const d = document.createElement('div');
    this.el = d;
    d.innerHTML = `<div class="simtag">${t('ui.simulated')}</div><div class="mon" aria-live="polite"></div>`;
    const b = document.createElement('button');
    b.className = 'btn primary';
    b.style.margin = '0 0 12px';
    b.textContent = t(this.ran ? 'sm.rerun' : 'sm.run');
    b.disabled = !!this.running;
    b.onclick = () => this.run();
    d.appendChild(b);
    this.paint();
    return d;
  }
  complete() {
    gclear(this.tmr);
    super.complete();
  }
  dispose() {
    gclear(this.tmr);
    super.dispose();
  }
}
