// faultfind — satellites with one fault each: switch on, read the symptoms, name the fault.
// Reads from the step data: nothing (faults in data/sandbox.js: FAULT_ROUND, FAULTS)
// Writes: the whole world, one faulty satellite per round (engine.buildFaultWorld); the next step rebuilds the world anyway
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { shuffle } from '../quiz.js';
import { FAULT_ROUND, FAULTS } from '../data/index.js';
import { Action } from './base.js';

// find the fault: finished satellites, each with one hidden fault; power on, read the symptoms, name the fault
export class FaultFind extends Action {
  start() {
    this.rounds = this.e.levelCfg.faultRounds;
    this.k = 0;
    this.pool = shuffle(FAULT_ROUND);
    this.newRound();
  }
  newRound() {
    this.f = this.pool[this.k % this.pool.length];
    this.phase = 'ready';
    this.e.buildFaultWorld(this.f);
    this.opts = shuffle([this.f, ...shuffle(FAULT_ROUND.filter((x) => x !== this.f)).slice(0, 2)]);
    this.refresh();
  }
  power() {
    if (this.phase !== 'ready') return;
    this.phase = 'wait';
    this.e.audio.switchClick();
    const F = FAULTS[this.f];
    const c = this.w.objCenter(F.part);
    if (F.severity === 'burn') {
      this.fx.smoke(c, 6, 10);
      this.e.audio.zap();
    }
    this.refresh();
    this.e.sayK('ff.sym.' + this.f, 'thinking', {}, { v: this.faultV() }).then(() => {
      if (this.phase === 'wait') {
        this.phase = 'answer';
        this.refresh();
      }
    });
  }
  pick(f) {
    if (this.phase !== 'answer') return false;
    if (f === this.f) {
      this.e.audio.good();
      this.e.sayK('coach.diag.' + this.f, 'pleased', {}, { v: this.faultV() });
      this.k++;
      if (this.k >= this.rounds) {
        this.phase = 'done';
        this.later(() => this.done(), 400);
        return true;
      }
      this.later(() => this.newRound(), 600);
      return true;
    }
    const spam = this.e.wrongClick();
    this.e.audio.thud();
    this.phase = 'wait';
    this.refresh();
    (spam || this.e.sayK(['ff.wrong', 'ff.sym.' + this.f], 'concerned', { gate: true }, { v: this.faultV() })).then(
      () => {
        if (this.doneFlag || this.dead) return;
        this.phase = 'answer';
        this.opts = shuffle(this.opts);
        this.refresh();
      },
    );
    return false;
  }
  answer(ok = true) {
    if (this.phase === 'ready') this.power();
    this.e.coach.flush();
    this.phase = 'answer';
    return this.pick(ok ? this.f : this.opts.find((x) => x !== this.f));
  }
  explainKey() {
    return 'ff.sym.' + this.f;
  }
  faultV() {
    const op = (FAULTS[this.f]?.ops || []).find((o) => o[0] === 'set' && o[1] === 'volt');
    return this.e.fmtNum(op ? op[2] : CONFIG.volt.start, 2);
  }
  widget() {
    if (this.doneFlag) return null;
    const d = document.createElement('div');
    d.className = 'quiz';
    d.innerHTML = `<div class="qz-h">${t('ff.title')} · ${this.k + 1} / ${this.rounds}</div><p class="qz-q">${t(this.phase === 'ready' ? 'ff.ready' : 'ff.q')}</p><div class="qz-a"></div>`;
    if (this.phase === 'ready') {
      const b = document.createElement('button');
      b.className = 'btn primary';
      b.textContent = t('sbx.power');
      b.onclick = () => this.power();
      d.querySelector('.qz-a').appendChild(b);
    } else
      for (const f of this.opts) {
        const b = document.createElement('button');
        b.className = 'btn qz-btn';
        b.disabled = this.phase !== 'answer';
        b.textContent = t('ff.n.' + f);
        b.onclick = () => {
          this.e.audio.click();
          this.pick(f);
        };
        d.querySelector('.qz-a').appendChild(b);
      }
    return d;
  }
  hintPlan() {
    if (this.phase === 'ready') {
      const at = { sel: '#cardBody .btn.primary' };
      return {
        key: 'faultrun',
        v: { b: t('sbx.power') },
        at,
        g: 'tap',
        steps: [{ k: 'faultrun.a', at, g: 'tap' }],
        end: 'one',
        sig: 'ready',
      };
    }
    if (this.phase === 'done') return null;
    const at = { el: () => document.querySelectorAll('#cardBody .qz-btn')[this.opts.indexOf(this.f)] };
    const f = { v: this.faultV() };
    const v = { s: t('ff.sym.' + this.f, f), r: t('coach.diag.' + this.f, f), x: t('ff.n.' + this.f) };
    const steps = [
      { k: 'fault.a', at: { sel: '#cardBody .qz-q' } },
      { k: 'fault.b', at, g: 'tap' },
    ];
    return { key: 'fault', v, at, g: 'tap', steps, end: 'count', sig: 'answer' };
  }
  checklist() {
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: `${this.doneFlag ? this.rounds : this.k} / ${this.rounds}`,
      },
    ];
  }
}
