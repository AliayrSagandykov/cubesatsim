// UI, part 5: guiding the eye — the Next button, the spotlight, the pointing hand, chapter title cards; reacts to the
// beat the engine reports. The coach's bubble itself is coach.js. Must not decide the beat.
// Styles: css/coach.css.
import { t, getLang } from '../i18n.js';
import { STEPS } from '../data/index.js';
import { R as rect } from '../layout.js';
import { $, esc, LOCK } from './dom.js';
import { UIProgress } from './progress.js';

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
    if (ck !== this._beatKey) {
      const prev = this._beat;
      this._beatKey = ck;
      this._beat = beat;
      this.onBeat(beat, prev);
    }
    const show = e.mode === 'guided' && !e.inspect;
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
      (last ? '' : '<svg class="ar" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>');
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
    const beat = this._beat;
    const on = F && (beat === 'say' || beat === 'do' || beat === 'reward') && !e.inspect && e.mode !== 'menu';
    if (!on) {
      el.style.opacity = 0;
      return;
    }
    const r = this.focusRect();
    const cx = r ? r.x + r.w / 2 : F.x + F.w / 2,
      cy = r ? r.y + r.h / 2 : F.y + F.h / 2;
    const rad = r ? Math.max(r.w, r.h) * 0.62 + 40 : Math.min(F.w, F.h) * 0.45;
    const a = beat === 'say' ? 0.62 : e.level === 'hard' ? 0.18 : 0.32;
    el.style.background = `radial-gradient(circle ${Math.round(rad)}px at ${Math.round(cx)}px ${Math.round(cy)}px, rgba(5,9,40,0) 0%, rgba(5,9,40,0) 70%, rgba(5,9,40,${a}) 100%)`;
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
        const off = e.fx.highlight(ids, 0x3edc81);
        setTimeout(off, 1400);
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
    clearTimeout(this._gT);
    this._gT = setTimeout(
      () => {
        if (e.beat === 'do') this.pointerDemo(e.callToAction(), 'first');
      },
      now ? 350 : 700,
    );
  }
  pointerDemo(c, why) {
    const p = $('#ptr');
    if (!p || !c) return;
    this.lastPointer = { ...c, why };
    p.className = 'g-' + c.gesture;
    p.style.left = c.x + 'px';
    p.style.top = c.y + 'px';
    p.style.setProperty('--dx', (c.x2 ?? c.x) - c.x + 'px');
    p.style.setProperty('--dy', (c.y2 ?? c.y) - c.y + 'px');
    if (c.kind === 'tool') this.nudgeTool(c.tool);
    clearTimeout(this._pT);
    this._pT = setTimeout(() => this.hidePointer(), 3600);
  }
  hidePointer() {
    const p = $('#ptr');
    if (p) p.className = 'hidden';
  }
  // step / chapter opening title card (non-blocking, centred in the free rect)
  titleCard(s, action) {
    const e = this.e;
    const c = $('#titleCard');
    if (!c || action || e.mode !== 'guided') return;
    const first = STEPS.findIndex((x) => x.ch === s.ch && e.stepVisible(x)) === STEPS.indexOf(s);
    c.querySelector('.tc-e').textContent = t('ch.' + s.ch);
    c.querySelector('.tc-t').textContent = t('s.' + s.id + '.t');
    c.classList.toggle('chapter', first);
    c.className = 'show' + (first ? ' chapter' : '');
    const F = this.L?.free;
    if (F) Object.assign(c.style, { left: F.x + 'px', top: F.y + 'px', width: F.w + 'px' });
    clearTimeout(this._tcT);
    this._tcT = setTimeout(
      () => {
        c.className = 'hidden';
      },
      first ? 1900 : 1300,
    );
  }
}
