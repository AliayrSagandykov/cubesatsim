// safety — safety briefing: one illustrated rule per card, «Понятно» goes on.
// Reads from the step data: nothing (the rules depend on the level: safety_art.js)
// Writes: nothing in the world
import { t } from '../i18n.js';
import { safetyRules, safetySVG } from '../safety_art.js';
import { Action } from './base.js';

export class Safety extends Action {
  start() {
    this.rules = safetyRules(this.e.level);
    this.i = 0;
    this.show();
  }
  show() {
    const id = this.rules[this.i];
    this.e.sayK('sf.' + id, 'calm', { pose: 'explain', quiet: true });
    this.refresh();
  }
  next() {
    if (this.doneFlag) return;
    this.e.audio.click();
    this.i++;
    if (this.i >= this.rules.length) this.done();
    else this.show();
  }
  answer() {
    this.e.coach.flush();
    this.next();
    return true;
  }
  widget() {
    if (this.doneFlag) return null;
    const id = this.rules[this.i];
    const d = document.createElement('div');
    d.className = 'sf-card';
    d.innerHTML = `<div class="qz-h">${t('ui.safety.title')}</div>${safetySVG(id)}<p class="sf-t"></p><p class="sf-x"></p><button class="btn primary sf-ok"></button>`;
    d.querySelector('.sf-t').textContent = t('sf.' + id + '.t');
    d.querySelector('.sf-x').textContent = t('sf.' + id)
      .split('|')
      .join(' ');
    const b = d.querySelector('.sf-ok');
    b.textContent = t('ui.safety.ok');
    b.onclick = () => this.next();
    return d;
  }
  hintPlan() {
    const v = { x: t('sf.' + this.rules[this.i] + '.t'), b: t('ui.safety.ok'), n: this.rules.length - this.i };
    return {
      key: 'rule',
      v,
      at: { sel: '#askQ .sf-ok' },
      g: 'tap',
      steps: [{ k: 'rule.3', at: { sel: '#askQ .sf-ok' }, g: 'tap' }],
    };
  }
  checklist() {
    const N = this.rules?.length || 0;
    return [
      { text: this.prompt(), state: this.doneFlag ? 'done' : 'cur', count: `${this.doneFlag ? N : this.i} / ${N}` },
    ];
  }
  complete() {
    this.i = this.rules.length;
    super.complete();
  }
}
