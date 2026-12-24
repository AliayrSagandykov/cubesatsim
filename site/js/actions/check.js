// check / predict / flightquiz — understanding questions: wrong → explanation behind «Понял» → another question on the same idea.
// Reads from the step data: ideas, recap + ch (chapter gate), safety, predict + q
// Writes: passed ideas and gates in the save
import { t, tIn } from '../i18n.js';
import { STEPS } from '../data/index.js';
import { ideasFor, chapterIdeas, makeQuestion, shuffle, PREDICT, FLIGHT_QS } from '../quiz.js';
import { Action } from './base.js';
import { flightData } from './flight.js';

const ICONS = {
  sensor: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  battery: '<rect x="5" y="7" width="13" height="10" rx="2"/><path d="M18 10h2v4h-2"/>',
  cone: '<path d="M6 19h12L12 6z"/>',
  dull: '<ellipse cx="12" cy="15" rx="5" ry="3.5" stroke-dasharray="2 2"/>',
  spark: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  fast: '<path d="M4 6l8 6-8 6zM12 6l8 6-8 6z"/>',
  down: '<path d="M12 4v14M6 12l6 6 6-6"/>',
  up: '<path d="M12 20V6M6 12l6-6 6 6"/>',
  gentle: '<path d="M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM8 12h8"/>',
  force: '<path d="M4 12h12M12 6l6 6-6 6M20 4v16"/>',
  hot: '<path d="M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-2 1-4 2-5 0 2 1 3 2 3 0-3 1-5 1-8z"/>',
  cold: '<path d="M12 2v20M3 7l18 10M21 7L3 17"/>',
  shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
  radio: '<path d="M12 12v9M8 8a6 6 0 0 1 8 0M5 5a10 10 0 0 1 14 0"/>',
  spring: '<path d="M6 4h12M6 8h12M6 12h12M6 16h12M6 20h12"/>',
  plate: '<rect x="4" y="10" width="16" height="4" rx="1"/>',
  green: '<circle cx="12" cy="12" r="8" fill="var(--ok)" stroke="none"/>',
  red: '<circle cx="12" cy="12" r="8" fill="var(--no)" stroke="none"/>',
  black: '<circle cx="12" cy="12" r="8" fill="#1b1c22" stroke="#fff"/>',
  no: '<circle cx="12" cy="12" r="9"/><path d="M6 18L18 6"/>',
  yes: '<path d="M5 12l5 5 9-10"/>',
  out: '<path d="M4 12h14M13 7l5 5-5 5"/>',
  in: '<path d="M20 12H6M11 7l-5 5 5 5"/>',
};
const icon = (n) => (n ? `<svg class="qi" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>` : '');
// One or more "why" questions. Wrong → calm explanation behind «Понял» → a different question on the same idea.
export class Check extends Action {
  start() {
    const lv = this.e.level;
    this.k = 0;
    this.asked = this.e.askedQs;
    if (this.d.recap) {
      const ids = shuffle(chapterIdeas(this.d.ch, lv));
      const n = this.e.levelCfg.gateQs;
      this.queue = Array.from({ length: Math.max(1, n) }, (_, i) => ids[i % ids.length]);
    } else if (this.d.safety)
      this.queue = Array.from({ length: { easy: 2, medium: 3, hard: 4 }[lv] || 3 }, () => 'safety');
    else this.queue = ideasFor(lv, this.d.ideas);
    if (!this.queue.length) {
      this.later(() => this.done(), 0);
      return;
    }
    this.ask();
  }
  makeQ() {
    return makeQuestion(this.queue[this.k], this.e.level, this.asked);
  }
  ask(sameQ) {
    const q = sameQ ? this.q : this.makeQ();
    this.q = q;
    this.asked.add(q.key);
    this.order = shuffle(q.answers);
    this.wrong = null;
    this.out = null;
    this.show = false;
    this.locked = false;
    if (this.k === 0 && this.d.recap && !sameQ && !this.saidIntro) {
      this.saidIntro = true;
      this.e.sayK('coach.gate.intro', 'calm');
    }
    this.e.askK([q.key], { vars: q.vars });
    this.refresh();
  }
  text(k) {
    return t(k, this.q?.vars);
  }
  pick(i) {
    if (this.locked || this.doneFlag || this.e.coach.blocking) return false;
    const a = this.order[i];
    if (!a) return false;
    if (a.ok) {
      this.e.audio.good();
      this.e.passIdea(this.q.idea);
      this.e.sayK(this.q.whyKey, 'pleased', {}, this.q.vars);
      this.k++;
      if (this.k >= this.queue.length) {
        this.done();
        return true;
      }
      this.ask();
      return true;
    }
    const spam = this.e.wrongClick();
    this.locked = true;
    this.wrong = i;
    this.refresh();
    this.e.audio.thud();
    const q = this.q;
    (spam || this.e.sayK(['coach.check.wrong', q.whyKey], 'concerned', { gate: true }, q.vars)).then(() => {
      if (this.q !== q || this.doneFlag || this.dead) return;
      this.e.ui.askLineClear();
      this.ask(this.sameAfterMiss);
    });
    return true;
  }
  answer(ok = true) {
    this.e.coach.flush();
    this.locked = false;
    const i = this.order.findIndex((a) => !!a.ok === !!ok);
    return this.pick(i);
  } // test API: answer as a learner who has listened
  explainKey() {
    return this.q?.whyKey;
  }
  widget() {
    if (this.doneFlag || !this.q) return null;
    const d = document.createElement('div');
    d.className = 'quiz' + (this.locked ? ' locked' : '');
    d.innerHTML = `<div class="qz-h">${t(this.d.safety ? 'ui.safety.gate' : this.d.recap ? 'ui.gate.title' : this.d.predict ? 'ui.predict.title' : 'ui.check.title')}</div><p class="qz-q"></p><div class="qz-a"></div>`;
    d.querySelector('.qz-q').textContent = this.text(this.q.key);
    this.order.forEach((a, i) => {
      const b = document.createElement('button');
      b.className = 'btn qz-btn' + (this.wrong === i ? ' bad' : '') + (a.icon ? ' pic' : '');
      b.disabled = this.locked || !!this.out?.has(i);
      if (this.show && a.ok) b.classList.add('right');
      b.innerHTML = icon(a.icon) + '<span></span>';
      b.lastChild.textContent = this.text(a.key);
      b.onclick = () => {
        this.e.audio.click();
        this.pick(i);
      };
      d.querySelector('.qz-a').appendChild(b);
    });
    return d;
  }
  // the three hints of a question: what it is about · one wrong answer less · the simplest words, the answer marked
  hintAsk(level) {
    const q = this.q;
    const idea = q.idea || (this.d.predict ? 'predict' : 'flight');
    const from =
      STEPS.find((s) => (idea === 'safety' ? s.id === 'intro-safety' : s.ideas?.includes(idea))) || this.step;
    if (level === 1) return t('hint.ask.1', { i: t('hint.idea.' + idea), s: t('s.' + from.id + '.t') });
    if (level === 2) {
      this.out ||= new Set();
      const i = this.order.findIndex((a, k) => !a.ok && !this.out.has(k));
      if (i >= 0) this.out.add(i);
      return t('hint.ask.2', { n: this.order.length - this.out.size });
    }
    this.show = true;
    return t('hint.ask.3', { r: tIn(q.whyKey, 'easy', this.e.lang, q.vars).split('|').join(' ') });
  }
  checklist() {
    const N = this.queue?.length || 0;
    return [
      {
        text: t(
          this.d.safety
            ? 'p.intro-safety.gate'
            : this.d.recap
              ? 'ui.gate.task'
              : this.d.predict
                ? 'ui.predict.task'
                : 'ui.check.task',
        ),
        state: this.doneFlag ? 'done' : 'cur',
        count: N > 1 ? `${this.doneFlag ? N : this.k} / ${N}` : '',
      },
    ];
  }
  complete() {
    for (const id of this.queue || []) this.e.passIdea(id);
    super.complete();
  }
}
// hard level: predict the value before measuring / powering
export class Predict extends Check {
  start() {
    this.d = { ...this.d, predict: true };
    this.queue = ['predict'];
    this.k = 0;
    this.asked = new Set();
    this.sameAfterMiss = true;
    this.ask();
  }
  makeQ() {
    const P = PREDICT[this.d.q];
    return { idea: null, key: this.d.q, answers: P.answers.map((k, i) => ({ key: k, ok: i === 0 })), whyKey: P.why };
  }
  complete() {
    this.done();
  }
}
// questions read from the simulated flight data
export class FlightQuiz extends Check {
  start() {
    const n = { easy: 1, medium: 2, hard: 3 }[this.e.level];
    this.queue = FLIGHT_QS.slice(0, n);
    this.k = 0;
    this.asked = new Set();
    this.ask();
  }
  makeQ() {
    const key = this.queue[this.k];
    const F = this.e.flightData || flightData();
    const alt = Math.round(F.maxAlt);
    const vars = { a0: this.e.fmtInt(alt), a1: this.e.fmtInt(Math.round(alt / 2)), a2: this.e.fmtInt(alt * 2) };
    const n = this.e.level === 'hard' ? 3 : 2;
    return {
      idea: null,
      key,
      vars,
      answers: Array.from({ length: n }, (_, i) => ({ key: `${key}.a${i}`, ok: i === 0 })),
      whyKey: key + '.why',
    };
  }
  complete() {
    this.done();
  }
}
