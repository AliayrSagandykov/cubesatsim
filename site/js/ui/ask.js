// UI, part 10: the question pop-up. A question is ONE window: the coach's face and his line on top, the picture or the
// question, the answers, after a mistake the explanation and directly under it the yellow button.
// The question itself comes from the action (its widget()); what the coach says there is taken from coach.js, whose own
// bubble is hidden meanwhile. Must not decide what is right. Styles: css/popups.css.
import { t } from '../i18n.js';
import { coachSVG, AVATAR_VIEW } from '../coach_art.js';
import { $, h } from './dom.js';
import { UIPanels } from './panels.js';

export const ASK = ['check', 'predict', 'flightquiz', 'safety'];
export class UIAsk extends UIPanels {
  buildAsk() {
    const p = $('#askPop');
    p.tabIndex = -1;
    p.innerHTML = `<div id="askBody"><div class="ak-top"><div class="ak-face" role="img"></div><p class="ak-say" aria-live="polite"></p><button class="c-hint ak-hint"><span></span><i class="dots3"><b></b><b></b><b></b></i></button></div>
      <div class="ak-mid"><div id="askQ"></div><p class="ak-why" aria-live="polite" hidden></p></div>
      <div class="ak-foot"><button class="btn primary ak-ok"></button></div></div>`;
    const f = p.querySelector('.ak-face');
    f.innerHTML = coachSVG(AVATAR_VIEW, 'face').replace('xMidYMax', 'xMidYMid');
    this.e.coach.faces.push(f.querySelector('svg'));
    p.querySelector('.ak-ok').onclick = () => this.e.coach.ack();
    p.querySelector('.ak-hint').onclick = () => {
      this.e.audio.click();
      this.e.hint();
    };
  }
  // the coach has something new to say (or was answered) while a question is open
  askSync() {
    const e = this.e;
    const p = $('#askPop');
    const act = e.actions[e.actionIdx];
    if (!p || !act || act.doneFlag || !ASK.includes(act.d.type)) {
      this._akAct = null;
      return;
    }
    if (this._akAct !== act) {
      this._akAct = act;
      this._akLine = '';
      this._akMsg = e.coach.cur; // said before the question opened
    }
    const m = e.coach.cur;
    const gate = !!(m && m.gate === true && !m.acked);
    let why = '';
    if (gate) {
      const x = m.items.map((i) => i.text);
      this._akLine = x.length > 1 ? x[0] : t('coach.check.wrong');
      why = (x.length > 1 ? x.slice(1) : x).join(' ');
    } else if (m && m !== this._akMsg && !m.quiet) this._akLine = m.items.map((i) => i.text).join(' ');
    this._akMsg = m;
    const def = act.checklist()[0]?.text || '';
    p.querySelector('.ak-say').textContent = this._akLine || def;
    p.classList.toggle('miss', gate);
    const w = p.querySelector('.ak-why');
    w.textContent = why;
    w.hidden = !gate;
    const ok = p.querySelector('.ak-ok');
    ok.hidden = !gate;
    p.querySelector('.ak-hint').hidden = gate;
    ok.textContent = t('coach.ok');
    this.layout();
    if (gate && document.activeElement !== ok && this.top === 'ask') {
      ok.focus({ preventScroll: true });
      w.scrollIntoView({ block: 'nearest' });
    }
  }
  // a new question: his line about the previous one goes away with it
  askLineClear() {
    this._akLine = '';
  }
  // size of the pop-up: as large as it needs, never larger than the window below the top bar. Low windows get the
  // answers side by side, then slightly smaller type; the last resort is a scroll with the yellow button pinned.
  fitPop(el, A, u) {
    const low = A.h < u * 36;
    const wMax = Math.min(A.w, u * (low ? 66 : 42));
    const n = el.querySelectorAll('.qz-btn').length;
    const tries = low
      ? [
          [1, 1],
          [0.93, 1],
          [0.86, 1],
        ]
      : [
          [1, 0],
          [0.93, 0],
          [0.93, 1],
          [0.86, 1],
        ];
    let hh = 0;
    for (const [k, row] of tries) {
      el.style.setProperty('--ui', Math.max(10, u * k).toFixed(2) + 'px');
      el.classList.toggle('row', !!row && n > 1 && wMax > 480);
      Object.assign(el.style, {
        position: 'absolute',
        width: Math.round(wMax) + 'px',
        height: 'auto',
        maxHeight: 'none',
        transform: 'none',
      });
      hh = el.offsetHeight;
      if (hh <= A.h) break;
    }
    hh = Math.min(hh, A.h);
    const x = Math.round(A.x + (A.w - wMax) / 2),
      y = Math.round(A.y + (A.h - hh) / 2);
    Object.assign(el.style, { left: x + 'px', top: y + 'px', height: Math.ceil(hh) + 'px' });
    return { x, y, w: Math.round(wMax), h: Math.ceil(hh) };
  }
}
