// Engine, part 11: the Hint button. Three levels for every action, built from the action's own data (hintPlan() in
// actions/*.js, texts: strings/hints.js): 1 what to do · 2 where and how, with the hand on the exact target · 3 the whole
// action line by line. The level goes back to 1 when the learner gets on. A hint never does the action itself.
import { TOOLS } from '../data/index.js';
import { t } from '../i18n.js';
import { gnow } from '../clock.js';
import { EngineInspect } from './inspect.js';

const shown = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
export class EngineHints extends EngineInspect {
  // which level the next press gives (1–3); the dots on the button
  get nextHint() {
    return Math.min(3, (this.hintLevel || 0) + 1);
  }
  plan() {
    const a = this.actions[this.actionIdx];
    if (!a || a.doneFlag || this.stepDone || a.hintAsk) return null;
    const p = a.hintPlan();
    if (!p) return null;
    p.needTool = p.tool && this.tool !== p.tool && this.toolsFor().includes(p.tool) ? p.tool : null;
    return p;
  }
  // changes when the learner gets on: another action, another question, a target done, the right tool taken
  hintSign() {
    const a = this.actions[this.actionIdx];
    if (!a || a.doneFlag) return `${this.stepIdx}|${this.actionIdx}|-`;
    if (a.hintAsk) return `${this.stepIdx}|${this.actionIdx}|${a.k}|${a.q?.key}`;
    const p = this.plan();
    return `${this.stepIdx}|${this.actionIdx}|${p?.needTool || ''}|${p?.sig ?? a.checklist().map((x) => x.count + x.state)}`;
  }
  toolVars(id) {
    return { x: t('tool.' + id), k: TOOLS.indexOf(id) + 1 };
  }
  // one sentence of a level, and where it points
  hintLine(p, level) {
    if (p.only) return { text: t(`hint.${p.key}`, p.v), at: p.at };
    const tool = p.needTool && { at: { sel: `.tool[data-tool="${p.needTool}"]` }, v: this.toolVars(p.needTool) };
    if (level === 1) {
      const s = t(`hint.${p.key}.1`, p.v);
      return { text: tool ? t('hint.tool.1', tool.v) + ' ' + s : s, at: tool ? tool.at : p.at, tool: p.needTool };
    }
    if (tool) return { text: t('hint.tool.2', tool.v), at: tool.at, g: 'tap', tool: p.needTool };
    return { text: t(`hint.${p.key}.2`, p.v), at: p.at, g: p.g };
  }
  // level 3: every line with its place on the screen; the last one says how to see that it is done
  hintSteps(p) {
    const out = [];
    if (p.needTool)
      out.push({
        text: t('hint.tool.a', this.toolVars(p.needTool)),
        at: { sel: `.tool[data-tool="${p.needTool}"]` },
        g: 'tap',
      });
    for (const s of p.steps) out.push({ text: t('hint.' + s.k, p.v), at: s.at, g: s.g });
    const { m } = p.v;
    if (p.end)
      out.push(
        p.end === 'count' && m > 1
          ? { text: t('hint.end.count', { m }), at: { sel: '#coach .c-obj-n' } }
          : { text: t('hint.end.one'), at: { sel: '#coach .c-obj-t' } },
      );
    return out.map((s, i) => ({
      ...s,
      text: out.length > 1 ? t('hint.seq', { i: i + 1, m: out.length, x: s.text }) : s.text,
    }));
  }
  hint() {
    if ((this.mode !== 'guided' && !this.sbxTask) || this.inspect || this.coach.blocking) return;
    const a = this.actions[this.actionIdx];
    this.lastActivity = gnow();
    this.idleStage = 9; // the reminders have nothing to add now
    if (this.stepDone || !a || a.doneFlag) {
      if (this.mode !== 'guided') return;
      const last = this.stepIdx >= this.lastIdx();
      this.coach.say([t('hint.done', { x: t(last ? 'ui.toMenu' : 'ui.next') })], { mood: 'thinking', pose: 'lean' });
      this.ui.pointAt({ sel: '#btnNext' }, 'tap', 'hint');
      return;
    }
    this.hintTick();
    const level = this.nextHint;
    if (a.hintAsk) {
      this.hintLevel = level;
      this.coach.say([a.hintAsk(level)], { mood: 'thinking', pose: 'lean' });
      this.ui.renderCard();
      if (level > 1)
        this.ui.pointAt(
          level === 3 ? { sel: '#askQ .qz-btn.right' } : { sel: '#askQ .qz-btn:not(:disabled)' },
          'tap',
          'hint',
        );
      this.ui.hintDots();
      return;
    }
    a.hint(); // makes the target blink, puts the next part into the hand
    const p = this.plan();
    if (!p) return;
    this.hintSig = this.hintSign();
    this.hintLevel = p.only ? 0 : level;
    this.ui.hintDots();
    if (level < 3 || p.only || a.d.type === 'safety') {
      const l =
        level === 3 && !p.only
          ? { text: this.hintSteps(p)[0].text, at: p.steps[0].at, g: 'tap' }
          : this.hintLine(p, level);
      this.coach.say([l.text], { mood: 'thinking', pose: 'lean' });
      if (l.tool) this.ui.nudgeTool(l.tool);
      if (level > 1) this.hintShow(l.at, l.g);
      else this.ui.pulse(l.at);
      return;
    }
    const steps = this.hintSteps(p);
    this.coach.say(
      steps.map((s) => ({ k: null, text: s.text })),
      { mood: 'thinking', pose: 'lean', steps: (i) => this.hintShow(steps[i].at, steps[i].g) },
    );
  }
  // levels 2 and 3: the hand on the place, everything else steps back, the camera brings the target into view
  hintShow(at, g) {
    if (!this.hintPoint(at)) this.cam.camEnsureTargets(0.8);
    document.getElementById('app').dataset.focus = 'hint';
    this.ui.pointAt(at, g || 'look', 'hint');
    this.ui.spot();
  }
  // runs with every frame of the interface: did the learner get on? then the hint has done its work
  hintTick() {
    const s = this.hintSig;
    if (this._dots !== this.nextHint) {
      this._dots = this.nextHint;
      this.ui.hintDots();
    }
    if (!this.hintLevel && !s) return;
    if (s && s === this.hintSign()) return;
    if (!s) {
      this.hintSig = this.hintSign();
      return;
    }
    this.hintLevel = 0;
    this.hintSig = null;
    this.wrongRow = 0;
    this.ui.hidePointer();
    this.coach.endSteps();
    this.ui.hintDots();
  }
  // a place on the screen: { id } marker · { tile } in the tray · { sel } / { el } element → { x, y, w, h } or null
  hintPoint(at) {
    if (!at) return null;
    if (at.id != null) {
      const a = this.actions[this.actionIdx];
      const it = a && this.overlay.items.get(a.prefix + at.id);
      if (!it || it.sx == null) return null;
      const c = this.canvas.getBoundingClientRect();
      return { x: c.left + it.sx, y: c.top + it.sy, w: 0, h: 0 };
    }
    let el;
    if (at.tile != null) el = this.ui.trayTile(at.tile);
    else el = at.el ? at.el() : document.querySelector(at.sel);
    if (!shown(el)) return null;
    let r = el.getBoundingClientRect();
    for (let box = el.parentElement; box && box.id !== 'app'; box = box.parentElement) {
      if (box.scrollHeight <= box.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(box).overflowY)) continue;
      const b = box.getBoundingClientRect();
      if (r.top >= b.top - 1 && r.bottom <= b.bottom + 1) break;
      el.scrollIntoView({ block: 'nearest' }); // a list or a panel longer than its place
      r = el.getBoundingClientRect();
      break;
    }
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }
}
