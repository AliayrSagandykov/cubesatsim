// Not an action: the press-and-hold behaviour shared by solder.js and tin.js — the iron heats the joint, the solder
// flows, the ring shows the time, releasing gives short / no solder / cold / good / overheated.
// Times come from config.js (CONFIG.solder). Does not know which joint it is: the caller passes position and growth.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { gnow as now } from '../clock.js';

export const SC = CONFIG.solder;
// Real timing: the tip rests ≥ heat (1.0 s; 0.75 s with flux) before solder flows, then the solder takes `fill`
// (1.0 s) to form a cone → a good joint is about 2 s of contact. Past `over` (3 s) = overheating.
// Solder is fed automatically (solder in the other hand) or with Space / the button / a second finger.
let LEVEL_OF = () => 'medium';
export function setLevelSource(fn) {
  LEVEL_OF = fn;
}
const fmtSec = (x) =>
  LEVEL_OF() === 'easy' ? '' : x.toFixed(1).replace('.', t('ui.sec') === 's' ? '.' : ',') + ' ' + t('ui.sec');
export class HoldSolder {
  constructor(act) {
    this.a = act;
    this.e = act.e;
    this.active = null;
  }
  begin(target, x, y, fluxed) {
    this.active = {
      target,
      t0: now(),
      fedAt: null,
      early: false,
      x,
      y,
      warned: false,
      heat: fluxed ? SC.heatFlux : SC.heat,
      auto: this.e.autoFeed,
    };
    this.e.ui.showRing(x, y);
    this.e.ironGlow(true);
    this.e.audio.sizzle(true);
    this.e.stage.keepAlive.add(this);
  }
  feed() {
    const A = this.active;
    if (!A || A.fedAt) return;
    const dt = now() - A.t0;
    if (dt < A.heat) {
      A.early = true;
      A.fedAt = now();
      this.e.audio.thud();
      return;
    }
    A.fedAt = now();
    this.a.fx.smoke(A.target.pos(), 5, 6);
    this.e.audio.tss();
  }
  // solder in the other hand flows as soon as the joint is hot (computed from the clock, so it is frame-rate independent)
  autoFeed(A) {
    if (A.auto && !A.fedAt && now() - A.t0 >= A.heat) {
      A.fedAt = A.t0 + A.heat;
      this.a.fx.smoke(A.target.pos(), 5, 6);
      this.e.audio.tss();
    }
  }
  fillProgress() {
    const A = this.active;
    return A && A.fedAt && !A.early ? Math.min(1, (now() - A.fedAt) / SC.fill) : 0;
  }
  update() {
    const A = this.active;
    if (!A) return;
    const dt = now() - A.t0;
    this.autoFeed(A);
    const fp = this.fillProgress();
    A.target.grow?.(fp);
    const state = dt < A.heat ? '' : dt <= SC.over ? 'green' : 'red';
    this.e.ui.updateRing(A.x, A.y, Math.min(1, dt / SC.over), fp, state, fmtSec(dt));
    if (state === 'red' && !A.warned) {
      A.warned = true;
      this.e.audio.warn();
    }
  }
  end() {
    const A = this.active;
    if (!A) return null;
    this.autoFeed(A);
    this.active = null;
    this.e.ui.hideRing();
    this.e.ironGlow(false);
    this.e.audio.sizzle(false);
    this.e.stage.keepAlive.delete(this);
    const dt = now() - A.t0;
    if (A.early) return 'cold';
    if (!A.fedAt) return dt < A.heat ? 'short' : 'nosolder';
    if (now() - A.fedAt < SC.fill * 0.98) return 'cold';
    if (dt > SC.over) return 'over';
    return 'good';
  }
}
