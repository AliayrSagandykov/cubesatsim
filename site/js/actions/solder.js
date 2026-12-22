// solder — press and hold on every pin of the given rows; flux is optional; the rest of a long row can be fast-forwarded.
// Reads from the step data: sets (joint rows, may differ for pads / pins), idx (only these joints), hand (no time-skip)
// Writes: joints, flux
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { gnow as now, gtimeout, isPaused } from '../clock.js';
import { solderSets, Action } from './base.js';
import { SC, HoldSolder } from './hold-solder.js';

export class Solder extends Action {
  start() {
    this.sets = solderSets(this.e, this.d);
    this.list = []; // {set, i}
    for (const s of this.sets) {
      const js = this.w.joints.get(s);
      const idx = this.d.idx?.[s] || js.pts.map((_, i) => i);
      for (const i of idx) this.list.push({ set: s, i });
    }
    this.good = 0;
    this.hand = 0;
    this.overOnce = false;
    this.hold = new HoldSolder(this);
    this.skipOffered = false;
    this.skipping = null;
    this.list.forEach((j, k) =>
      this.ov.add(this.prefix + k, { pos: () => this.w.jointWorld(j.set, j.i), cls: 'small', r: 18 }),
    );
    this.mark();
    if (this.e.level === 'easy' && !this.e.state.easyIronSaid && this.e.mode === 'guided') {
      this.e.state.easyIronSaid = true;
      this.e.sayK('coach.easy.iron', 'calm', { queue: true });
    } else if (!this.e.fluxSaid && this.e.mode === 'guided' && this.e.level !== 'easy') {
      this.e.fluxSaid = true;
      this.e.state.fluxSaid = true;
      this.e.sayK('coach.flux', 'calm', { queue: true });
    }
    // the video's note on every pin-soldering clip: don't be stingy with solder (once per step)
    if (this.e.mode === 'guided' && this.e.level !== 'easy' && this.e._floodStep !== this.step.id) {
      this.e._floodStep = this.step.id;
      this.e.sayK('coach.solder.flood', 'calm', { queue: true });
    }
    if (this.canSkip() && this.e.level === 'easy' && this.list.length > 1) {
      this.skipOffered = true;
    }
  }
  canSkip() {
    if (this.good >= this.list.length) return false;
    if (this.e.level === 'easy') return true; // easy: tap-and-watch, the time-skip is always there
    if (this.d.hand) return false; // the BMP280 header is soldered fully by hand
    const n = this.e.levelCfg.handJoints;
    return this.list.length > n && this.hand >= n;
  }
  // v5c context: the part(s) carrying these joints (the module or the board being soldered)
  ctxObjects() {
    const out = [];
    for (const s of this.sets) {
      const g = this.w.joints.get(s)?.group?.parent;
      if (g && g !== this.w.root && g !== this.w.sat && !out.includes(g)) out.push(g);
    }
    return out.length ? out : null;
  }
  st(j) {
    return this.w.ws.joint[j.set][j.i];
  }
  fluxed(j) {
    return this.w.ws.flux[j.set][j.i];
  }
  mark() {
    this.list.forEach((j, k) => {
      const s = this.st(j);
      this.ov.set(this.prefix + k, {
        cls: s === 'good' ? 'done small' : s === 'cold' ? 'bad small' : 'small',
        done: s === 'good',
      });
    });
    this.good = this.list.filter((j) => this.st(j) === 'good').length;
    this.e.stage.dirty = true;
  }
  near(x, y, r) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix), r);
    return it ? +it.id.slice(this.prefix.length) : -1;
  }
  setJ(k, s, scale) {
    const j = this.list[k];
    this.w.ws.joint[j.set][j.i] = s;
    this.w.setJointScale(j.set, j.i, scale ?? 1);
    this.w.syncJoints(this.w.joints.get(j.set));
  }
  down(x, y) {
    if (this.skipping) return true;
    const k = this.near(x, y, 24);
    if (k < 0) return false;
    const j = this.list[k];
    if (this.e.tool === 'flux') {
      // optional: a thin line of flux along the whole row → solder flows a little sooner
      this.w.ws.flux[j.set] = this.w.ws.flux[j.set].map(() => true);
      this.w.syncJoints(this.w.joints.get(j.set));
      this.e.audio.tick();
      this.refresh();
      return true;
    }
    if (this.e.level !== 'easy' && !this.needTool('iron')) return true;
    if (this.st(j) === 'good') return true;
    this.cur = k;
    this.watching = this.e.level === 'easy';
    this.hold.begin(
      {
        pos: () => this.w.jointWorld(j.set, j.i),
        grow: (p) => {
          if (p > 0) this.setJ(k, 'grow', 0.25 + 0.75 * p);
        },
      },
      x,
      y,
      this.fluxed(j),
    );
    if (this.watching) this.hold.active.auto = true;
    this.setJ(k, 'heat');
    return true;
  }
  move(x, y) {
    if (this.hold.active) {
      this.hold.active.x = x;
      this.hold.active.y = y;
    }
  }
  key(e) {
    if (e.code === 'Space') {
      if (this.hold.active) this.hold.feed();
      return true;
    }
    return false;
  }
  feedButton() {
    if (this.hold.active) this.hold.feed();
  }
  secondPointer() {
    if (this.hold.active) this.hold.feed();
  }
  update() {
    this.hold.update();
    // easy: tap and watch — the joint completes by itself after the real ~2 s
    if (this.watching && this.hold.active && now() - this.hold.active.t0 >= SC.heat + SC.fill + 0.05) {
      this.watching = false;
      this.up(0, 0, null, true);
    }
  }
  up(x, y, ev, forced) {
    if (this.cur == null) return;
    if (this.watching && !forced) return;
    const k = this.cur;
    this.cur = null;
    const res = this.hold.end();
    if (res === 'short') {
      this.setJ(k, 'none');
      this.e.say(t('m.tooShort'), 'thinking');
    } else if (res === 'nosolder') {
      this.setJ(k, 'none');
      this.e.say(t('m.noSolder'), 'thinking');
    } else if (res === 'cold') {
      this.setJ(k, 'cold');
      this.e.audio.thud();
      this.e.mistake('m.cold');
    } else if (res === 'over') {
      if (!this.overOnce) {
        this.overOnce = true;
        this.setJ(k, 'none');
        this.e.mistake('m.overheat');
      } else {
        this.setJ(k, 'good');
        this.hand++;
        this.e.say(t('m.overheatOk'), 'concerned');
      }
    } else {
      this.setJ(k, 'good');
      this.hand++;
      this.e.audio.good();
    }
    this.mark();
    if (this.e.level === 'easy') {
      if (this.list.length > 1 && this.good < this.list.length && res !== 'short' && res !== 'nosolder')
        this.later(() => this.runSkip(), 500);
    } else if (this.canSkip() && !this.skipOffered) {
      this.skipOffered = true;
      this.e.sayK('coach.skip.offer', 'calm');
    }
    this.refresh();
    this.checkDone();
  }
  // ---- explicit, clearly labelled fast-forward of the remaining joints
  runSkip() {
    if (this.skipping || this.doneFlag) return;
    const rest = this.list.map((j, k) => k).filter((k) => this.st(this.list[k]) !== 'good');
    this.skipping = { rest, i: 0, last: now(), done: 0 };
    this.e.ui.showSkip(true);
    this.e.audio.whirr(true);
    this.e.stage.keepAlive.add(this);
    this.refresh();
    this.skipTimer = setInterval(() => {
      if (isPaused()) return;
      if (this.skipping) {
        this.skipTick();
        this.e.stage.dirty = true;
      } else clearInterval(this.skipTimer);
    }, 30);
    this.skipTick();
  }
  skipTick() {
    const S = this.skipping;
    const step = CONFIG.timeSkip.stepSec;
    while (S.i < S.rest.length && now() - S.last >= step) {
      S.last += step;
      const k = S.rest[S.i++];
      const j = this.list[k];
      this.setJ(k, 'good');
      S.done++;
      if (S.i % 3 === 0) this.fx.smoke(this.w.jointWorld(j.set, j.i), 1, 4);
      if (S.i % 2 === 0) this.e.audio.tick(0.6);
    }
    this.mark();
    this.e.ui.updateSkip(
      this.good,
      this.list.length,
      S.done * CONFIG.timeSkip.realSecPerPin,
      S.rest.length * CONFIG.timeSkip.realSecPerPin,
    );
    if (S.i >= S.rest.length) this.endSkip();
  }
  endSkip() {
    const S = this.skipping;
    this.skipping = null;
    this.e.audio.whirr(false);
    this.e.stage.keepAlive.delete(this);
    gtimeout(() => this.e.ui.showSkip(false), this.e.fastText ? 0 : 900);
    const secs = S.done * CONFIG.timeSkip.realSecPerPin;
    this.e.sayK('coach.skip.done', 'pleased', {}, { n: S.done, t: fmtClock(secs) });
    this.refresh();
    this.checkDone();
  }
  checkDone() {
    if (this.list.every((j) => this.st(j) === 'good')) this.later(() => this.done(), 300);
  }
  // v5: the time-skip button sits next to the objective pill (medium: after 1 hand joint, hard: after 3)
  objAction() {
    return this.e.level !== 'easy' && this.canSkip() && !this.skipping
      ? { label: t('ui.skip'), fn: () => this.runSkip() }
      : null;
  }
  widget() {
    if (this.doneFlag) return null;
    const d = document.createElement('div');
    if (!this.e.autoFeed) {
      const b = document.createElement('button');
      b.className = 'btn feedbtn';
      b.textContent = t('ui.feed');
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.feedButton();
      });
      d.appendChild(b);
    }
    return d.children.length ? d : null;
  }
  hintPlan() {
    if (this.skipping) return { key: 'skipping', v: this.left(), only: true, at: { sel: '#ffwd .ff-count' } };
    const k = this.list.findIndex((j) => this.st(j) !== 'good');
    if (k < 0) return null;
    const o = this.ctxObjects()?.[0];
    const p = o ? this.partName(o.name) : this.prompt();
    const at = { id: k };
    const g = this.e.level === 'easy' ? 'tap' : 'hold';
    const steps = [
      { k: 'solder.a', at },
      { k: 'solder.b', at, g },
      { k: 'solder.c', at, g },
    ];
    const v = { p, s: this.sec(SC.heat + SC.fill), o: this.sec(SC.over), ...this.left() };
    return { key: 'solder', v, tool: 'iron', at, g, steps, end: 'count' };
  }
  checklist() {
    const N = this.list.length;
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: N > 1 ? `${this.doneFlag ? N : this.good} / ${N}` : '',
      },
    ];
  }
  hint() {
    this.e.ui.nudgeTool('iron');
    return super.hint();
  }
  complete() {
    if (this.skipping) {
      this.skipping = null;
      this.e.audio.whirr(false);
      this.e.ui.showSkip(false);
    }
    super.complete();
  }
  dispose() {
    this.hold.end();
    if (this.skipping) {
      this.skipping = null;
      this.e.audio.whirr(false);
      this.e.ui.showSkip(false);
    }
    this.e.stage.keepAlive.delete(this);
    super.dispose();
  }
}
const fmtClock = (secs) => `${Math.floor(secs / 60)}:${String(Math.round(secs % 60)).padStart(2, '0')}`;
