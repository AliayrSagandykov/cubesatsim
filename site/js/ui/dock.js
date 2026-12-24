// UI, part 6: guiding the eye — the Next button, the spotlight, the pointing hand, chapter title cards; reacts to the
// beat the engine reports. The coach's bubble itself is coach.js. Must not decide the beat.
// Styles: css/coach.css.
import { MEANS } from '../config.js';
import { t, getLang } from '../i18n.js';
import { STEPS } from '../data/index.js';
import { R as rect } from '../layout.js';
import { $, esc, LOCK } from './dom.js';
import { UIProgress } from './progress.js';
import { gtimeout, gclear } from '../clock.js';

export class UIDock extends UIProgress {
  updateNext(force) {
    const e = this.e;
    const b = $('#btnNext');
    if (!b) return;
    const beat = e.beat;
    const ck = `${beat}|${e.mode}|${e.inspect}|${e.stepIdx}|${e.actionIdx}`;
    const a0 = e.actions[e.actionIdx];
    const need =
      a0 && !a0.doneFlag && beat === 'do'
        ? a0.d.tool || { solder: 'iron', tin: 'iron', melt: 'iron', strip: 'stripper', screw: 'driver' }[a0.d.type]
        : null;
    const wait = !!(need && e.tool !== need && e.toolsFor().includes(need));
    const lb = $('#labels');
    if (lb.classList.contains('wait') !== wait) {
      lb.classList.toggle('wait', wait);
      if (wait) this.nudgeTool(need);
      else document.querySelectorAll('.tool.nudge').forEach((x) => x.classList.remove('nudge'));
    }
    // … or the screen is still laid out for another beat (a line skipped faster than this check runs)
    if (ck !== this._beatKey || (!this.top && $('#app').dataset.beat !== beat)) {
      const prev = this._beat;
      this._beatKey = ck;
      this._beat = beat;
      this.onBeat(beat, prev);
    }
    e.hintTick();
    this.followPointer();
    // two mistakes in a row: when the explanation is closed, the hand shows where help is
    if (e.wrongRow >= 2 && !e.coach.blocking && !this.top.replace('ask', '') && !e.hintLevel) {
      e.wrongRow = 0;
      e.coach.say([t('hint.after2')], { mood: 'thinking', queue: true });
      this.pointAt({ sel: beat === 'ask' ? '#askPop .ak-hint' : '#btnHint' }, 'tap', 'help');
    }
    const show = e.mode === 'guided' && !e.inspect;
    const hb = $('#btnHint');
    hb.classList.toggle('hidden', !((e.mode === 'guided' || e.sbxTask) && !e.inspect));
    hb.classList.toggle('off', e.coach.blocking); // while he speaks there is nothing to hint at yet
    const locked = e.nextLocked;
    const last = e.stepIdx >= e.lastIdx();
    const key = `${show}|${locked}|${last}|${getLang()}`;
    if (!force && key === this._nk) return;
    this._nk = key;
    b.classList.toggle('hidden', !show);
    b.classList.toggle('locked', !!locked);
    if (locked) b.classList.remove('pulse');
    b.setAttribute('aria-disabled', locked ? 'true' : 'false');
    b.innerHTML =
      (locked ? LOCK : '') +
      `<span>${esc(last ? t('ui.toMenu') : t('ui.next'))}</span>` +
      (last
        ? '<svg class="ar home" viewBox="0 0 24 24"><path d="M4 11l8-7 8 7M6.5 9.5V20h11V9.5"/></svg>'
        : '<svg class="ar" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>');
    b.setAttribute(
      'aria-label',
      (last ? t('ui.toMenu') : t('ui.next')) + (locked ? ' — ' + t('ui.next.lockedShort') : ''),
    );
    if (show && !locked && this._wantPulse) {
      this._wantPulse = false;
      b.classList.remove('pulse');
      void b.offsetWidth;
      b.classList.add('pulse');
      e.audio.unlockNext();
    }
  }
  nextUnlocked() {
    this._wantPulse = true;
    this.updateNext(true);
  }
  // v5: measure the other beat's layout once at the start of a step (same frame, nothing is painted in between), so
  // the camera rect is right from the first frame and advancing the dialogue never changes it
  prime() {
    const e = this.e;
    if (!(e.mode === 'guided' || e.sbxTask) || e.inspect) return;
    const cur = e.beat === 'say' ? 'say' : 'do';
    try {
      this._priming = true;
      this._beatOv = cur === 'say' ? 'do' : 'say';
      this._inLayout = false;
      this.layout();
    } finally {
      this._priming = false;
      this._beatOv = null;
      this._inLayout = false;
    }
    this.layout();
  }
  // dimming + spotlight on the focus: one CSS overlay, no material cloning
  spot() {
    const e = this.e;
    const el = $('#spot');
    if (!el) return;
    const F = this.L?.free;
    const beat = e.beat;
    const on = F && (beat === 'say' || beat === 'do' || beat === 'reward') && !e.inspect && e.mode !== 'menu';
    if (!on) {
      el.style.opacity = 0;
      return;
    }
    let r = this.focusRect();
    let m = this.L.u * 3; // air around the subject
    if ($('#app').dataset.focus === 'hint') {
      const p = this._ptAt && e.hintPoint(this._ptAt.at.to || this._ptAt.at);
      if (p)
        r = rect(p.x - Math.max(p.w / 2, m), p.y - Math.max(p.h / 2, m), Math.max(p.w, 2 * m), Math.max(p.h, 2 * m));
      m = this.L.u * 1.5;
    }
    const w = r ? r.w / 2 + m : F.w * 0.4,
      h = r ? r.h / 2 + m : F.h * 0.4;
    // the ellipse through the corners of the subject's box; its clear part is 80 % of the gradient
    const px = (k, v) => el.style.setProperty(k, Math.round(v) + 'px');
    px('--rx', (w * 1.18) / 0.8);
    px('--ry', (h * 1.18) / 0.8);
    px('--cx', r ? r.x + r.w / 2 : F.x + F.w / 2);
    px('--cy', r ? r.y + r.h / 2 : F.y + F.h / 2);
    el.style.opacity = 1;
  }
  // projected bounding box of the focus subject (screen px)
  focusRect() {
    const e = this.e;
    const box = e.cam.focusBox;
    if (!box) return null;
    const st = e.stage;
    st.camera.updateMatrixWorld(true);
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) {
          const p = st.project(new box.min.constructor(x, y, z));
          x0 = Math.min(x0, p.x);
          x1 = Math.max(x1, p.x);
          y0 = Math.min(y0, p.y);
          y1 = Math.max(y1, p.y);
        }
    return rect(x0, y0, x1 - x0, y1 - y0);
  }
  // beat changes: lay out the screen for the beat and move the camera (say → close on the subject, do → work view)
  onBeat(beat, prev) {
    const e = this.e;
    this.hidePointer();
    this.layout();
    if ((beat === 'say' || beat === 'do' || beat === 'reward') && (e.mode === 'guided' || e.sbxTask) && !e.inspect) {
      if (beat === 'say') e.audio.duck?.();
      if (beat === 'do' && prev === 'say') {
        e.cam.workBegins();
        this.firstGesture(e.defs[e.actionIdx], true);
      } // the work starts: ease to the action pose
      if (beat === 'reward' && prev && prev !== 'reward' && !e.test) {
        const ids = (STEPS[e.stepIdx].focus || []).slice(0, 6);
        const off = e.fx.highlight(ids, MEANS.ok);
        gtimeout(off, 1400);
      }
    }
    if (beat === 'ask') e.audio.pop();
  }
  // pointer coach: an animated hand that demonstrates the gesture at the exact target; never blocks input
  firstGesture(def, now) {
    const e = this.e;
    if (!def || e.beat !== 'do') return;
    this._gSeen ||= new Set();
    const k = def.type;
    const every = e.level === 'easy';
    if (e.level === 'hard') return;
    if (!every && this._gSeen.has(k)) return;
    this._gSeen.add(k);
    gclear(this._gT);
    this._gT = gtimeout(
      () => {
        if (e.beat === 'do' && !this._ptAt) this.pointerDemo(e.callToAction(), 'first');
      },
      now ? 350 : 700,
    );
  }
  pointerDemo(c, why, moving) {
    const p = $('#ptr');
    if (!p || !c || this.top === 'pause') return;
    this._ptAt = null;
    this.lastPointer = { ...c, why };
    p.className = 'g-' + c.gesture;
    p.style.left = c.x + 'px';
    p.style.top = c.y + 'px';
    p.style.setProperty('--dx', (c.x2 ?? c.x) - c.x + 'px');
    p.style.setProperty('--dy', (c.y2 ?? c.y) - c.y + 'px');
    if (c.kind === 'tool') this.nudgeTool(c.tool);
    if (moving) return; // following a target does not make it stay longer
    gclear(this._pT);
    this._pT = gtimeout(() => this.hidePointer(), why === 'hint' ? 12000 : 3600);
  }
  // the hand on a place of engine/hints.js; it follows the target while the camera moves
  pointAt(at, g, why) {
    this._ptAt = { at, g: g || 'look', why };
    this.followPointer(true);
  }
  followPointer(first) {
    const w = this._ptAt;
    if (!w) return;
    const c = this.e.hintPoint(w.at);
    if (!c) return;
    const to = w.at.to && this.e.hintPoint(w.at.to);
    // on a wide control the hand stands on it, not beside it
    const at = { x: c.x, y: c.y, gesture: w.g, kind: 'target', ...(to ? { x2: to.x, y2: to.y } : {}) };
    const l = this.lastPointer;
    if (
      !first &&
      l &&
      !$('#ptr').classList.contains('hidden') &&
      Math.hypot(l.x - at.x, l.y - at.y) < 1 &&
      (l.x2 ?? 0) === (at.x2 ?? 0)
    )
      return;
    this.pointerDemo(at, w.why, w.shown);
    w.shown = true;
    this._ptAt = w;
  }
  hidePointer() {
    const p = $('#ptr');
    this._ptAt = null;
    if (p) p.className = 'hidden';
    const app = $('#app');
    if (app.dataset.focus) {
      delete app.dataset.focus;
      this.spot();
    }
  }
  // level 1 of a hint: the place itself blinks
  pulse(at) {
    const el = at?.tile != null ? this.trayTile(at.tile) : at?.el ? at.el() : at?.sel ? $(at.sel) : null;
    if (!el || el.matches('.tool')) return; // markers blink by themselves (action.hint), tools: nudgeTool
    el.classList.remove('pulse1');
    void el.getBoundingClientRect();
    el.classList.add('pulse1');
    gclear(this._puT);
    this._puT = gtimeout(() => el.classList.remove('pulse1'), 4000);
  }
  hintDots() {
    const n = this.e.nextHint || 1;
    document.querySelectorAll('.c-hint').forEach((b) => {
      b.dataset.n = this.e.hintLevel || 0; // lit dots: the levels already given
      b.setAttribute('aria-label', t('hint.level', { n }));
    });
  }
  // step / chapter opening title card (non-blocking, centred in the free rect)
  titleCard(s, action) {
    const e = this.e;
    const c = $('#titleCard');
    if (!c || action || e.mode !== 'guided') return;
    $('#toast').className = ''; // «done» of the last step would lie on the title of this one
    const first = STEPS.findIndex((x) => x.ch === s.ch && e.stepVisible(x)) === STEPS.indexOf(s);
    // a new chapter: «Глава» and its name; inside a chapter: its name and the step
    c.querySelector('.tc-e').textContent = first ? t('ui.chapterOf') : t('ch.' + s.ch);
    c.querySelector('.tc-t').textContent = first ? t('ch.' + s.ch) : t('s.' + s.id + '.t');
    c.classList.toggle('chapter', first);
    c.className = 'show' + (first ? ' chapter' : '');
    gclear(this._tcT);
    this._tcT = gtimeout(
      () => {
        c.className = 'hidden';
      },
      first ? 1900 : 1300,
    );
  }
}
