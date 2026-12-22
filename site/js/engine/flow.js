// Engine, part 5: the step machine — go to a step (the world is rebuilt from the end states of everything before it),
// start its actions one after another, finish it, next / back, the gates added at run time (safety, chapter questions).
// The steps themselves are data (data/steps/), what an action does is in actions/. Must not contain a particular step.
import { STEPS, CHAPTERS, TOOLS, FAULTS } from '../data/index.js';
import { ACTIONS } from '../actions/index.js';
import { effectsOf } from '../actions/effects.js';
import { IDEAS, chapterIdeas } from '../quiz.js';
import { t, has } from '../i18n.js';
import { gnow } from '../clock.js';
import { EngineTalk } from './talk.js';

export const TOOL_OF = {
  solder: 'iron',
  tin: 'iron',
  melt: 'iron',
  strip: 'stripper',
  screw: 'driver',
  adjust: 'driver',
};
export class EngineFlow extends EngineTalk {
  applyUpTo(i) {
    const W = this.world;
    W.reset();
    W.ws.flags.version = this.G.version || 'pads';
    W.sat.rotation.set(0, 0, 0);
    const run = (s) => {
      for (const op of s.enter || []) W.apply(op);
      for (const a of s.actions) for (const op of effectsOf(a, this)) W.apply(op);
      for (const op of s.exit || []) W.apply(op);
    };
    for (let j = 0; j < i; j++) if (!STEPS[j].preview) run(STEPS[j]);
    const s = STEPS[i];
    if (s.preview === 'final') {
      for (const x of STEPS) if (!x.preview) run(x);
      W.ws.flags.switchOn = false;
    }
    for (const op of s.enter || []) W.apply(op);
    this.finishWorld(s.env, s.focus, s.hideLayers);
  }
  finishWorld(env, focus, hideLayers) {
    const W = this.world;
    W.layerHidden = new Set(hideLayers || []);
    W.explode = 0;
    W.setNetFocus(null);
    W.sync();
    this.stage.setEnv(env);
    W.setFocus(focus || null);
  }
  cleanupStep() {
    for (const a of this.actions) if (a && !a.doneFlag) a.dispose();
    this.actions = [];
    this.overlay.clear();
    this.fx.stopFlow();
    this.fx.stopRipples();
    this.fx.clearGlows();
    if (this.world.espLed) {
      this.world.espLed.material.emissive.set(0x000000);
    }
    this.powered = false;
    this.stage.controls.autoRotate = false;
    this.stage.keepAlive.clear();
    this.cam.reset();
    if (this._previewHook) {
      this.stage.frameHooks.delete(this._previewHook);
      this._previewUnHl?.();
      this._previewHook = null;
    }
    if (this._blockHl) {
      this._blockHl();
      this._blockHl = null;
    }
    if (this._diagHl) {
      this._diagHl();
      this._diagHl = null;
    }
    this.diagramHandler = null;
    this.seenBlocks = new Set();
    this.audio.stopAll();
    this.ui.setTray(null);
    this.ui.hideRing();
    this.ui.hidePop();
    this.ui.showSkip(false);
    if (!document.getElementById('helpPop')?.classList.contains('hidden')) this.ui.helpPop(false);
    this.ui.hidePointer?.();
  }
  goto(i, { force = false, instantCam = false, action = 0, sandbox = false } = {}) {
    if (typeof i === 'string') i = STEPS.findIndex((s) => s.id === i);
    if (i < 0 || i >= STEPS.length) return;
    if (!force && !this.canReach(i)) return;
    if (this.inspect) this.toggleInspect(false, true);
    const prevCh = STEPS[this.stepIdx]?.ch;
    const prevIdx = this.stepIdx;
    this.cleanupStep();
    this.coach.flush();
    this.stepIdx = i;
    this.actionIdx = 0;
    this.stepDone = false;
    const s = STEPS[i];
    this.applyLevel();
    if (sandbox) this.sbxApply(s);
    else this.applyUpTo(i);
    this.world.ws.flags.level = this.level;
    // the actions of this level (+ understanding checks); actions of other levels are done for the learner
    this.defs = this.runtimeDefs(s);
    let pre = false;
    for (const a of s.actions)
      if (!this.defs.includes(a)) {
        for (const op of effectsOf(a, this)) this.world.apply(op);
        pre = true;
      }
    // resume inside a step: apply the end state of the actions already done
    action = Math.min(action || 0, this.defs.length);
    if (action > 0) {
      for (let k = 0; k < action; k++) for (const op of effectsOf(this.defs[k], this)) this.world.apply(op);
      pre = true;
    }
    if (pre) this.world.sync();
    if (!sandbox) this.G.maxIdx = Math.max(this.G.maxIdx, i);
    const ch = CHAPTERS.find((c) => c.id === s.ch);
    if (!this.toolsFor().includes(this.tool)) this.tool = 'hand';
    this.cam.stepEnter(s, this.defs, action);
    this._inGoto = true;
    this.ui.titleCard(s, action);
    this.actions = this.defs.map(() => null);
    if (s.preview && !s.actions.some((a) => a.type === 'hotspots')) this.previewGlow();
    if (this.mode === 'guided') this.introLines(s, prevCh, prevIdx, action);
    this.lastActivity = gnow();
    if (action >= this.defs.length) {
      this.actionIdx = this.defs.length;
      this.stepComplete(true);
    } else this.startAction(action);
    this._inGoto = false;
    this.ui.prime();
    const d0 = this.defs[this.actionIdx];
    this.cam.stepReady(!!d0 && !this.stepDone, instantCam ? 0 : 1.0);
    this.updateTools();
    this.ui.renderProgress();
    this.save();
  }
  // the runtime action list of a step: level filter + "why" check after its key ideas + chapter recap gate
  runtimeDefs(s) {
    const lv = this.level;
    const list = s.actions.filter((a) => !a.levels || a.levels.includes(lv));
    if (this.mode !== 'guided') return list;
    if (s.ideas && s.ideas.some((id) => IDEAS[id] && (lv !== 'easy' || IDEAS[id].easy))) {
      // easy: a simple check for about half of the ideas only
      const ok = lv !== 'easy' || s.ideas.some((id) => IDEAS[id]?.easy && this.easyPick(id));
      if (ok) list.push({ id: 'check', type: 'check', ideas: s.ideas, auto: true });
    }
    const nxt = STEPS.slice(STEPS.indexOf(s) + 1).find((x) => !x.levels || x.levels.includes(lv));
    if (nxt && nxt.ch !== s.ch && s.ch !== 'intro' && chapterIdeas(s.ch, lv).length)
      list.push({ id: 'gate', type: 'check', recap: true, ch: s.ch, auto: true });
    return list;
  }
  defPrompt(s, a) {
    if (a.type === 'check') return t(a.recap ? 'ui.gate.task' : 'ui.check.task');
    return t('p.' + s.id + '.' + a.id);
  }
  passIdea(id) {
    if (!id || this.mode !== 'guided') return;
    if (!this.G.ideas.includes(id)) this.G.ideas.push(id);
    this.save();
  }
  lastIdx() {
    for (let i = STEPS.length - 1; i >= 0; i--) if (this.stepVisible(STEPS[i])) return i;
    return STEPS.length - 1;
  }
  // fault round: a finished satellite with one hidden fault
  buildFaultWorld(f) {
    const W = this.world;
    const final = STEPS.findIndex((s) => s.id === 'wrap-inspect');
    this.fx.stopFlow();
    this.fx.stopRipples();
    this.fx.clearGlows();
    W.reset();
    W.ws.flags.version = this.G.version || 'pads';
    W.sat.rotation.set(0, 0, 0);
    for (let j = 0; j < final; j++) {
      const s = STEPS[j];
      if (s.preview) continue;
      for (const op of s.enter || []) W.apply(op);
      for (const a of s.actions) for (const op of effectsOf(a, this)) W.apply(op);
      for (const op of s.exit || []) W.apply(op);
    }
    for (const op of FAULTS[f]?.ops || []) W.apply(op);
    W.ws.flags.switchOn = false;
    W.ws.flags.level = this.level;
    this.finishWorld('studio', null, ['panels']);
    this.cam.fixed('fault', 0.8);
  }
  // v4: only the tools this step uses are offered (the hand is always there)
  toolsFor() {
    if (this.mode === 'sandbox' && !this.sbxTask) return ['hand'];
    const set = new Set(['hand']);
    for (const d of this.defs || []) {
      if (d.tool) set.add(d.tool);
      if (TOOL_OF[d.type] && d.type !== 'adjust') set.add(TOOL_OF[d.type]);
      if (d.type === 'adjust') set.add('driver');
      if (d.type === 'tin') set.add('hand');
    }
    if (set.has('iron')) {
      set.add('solder');
      set.add('flux');
    }
    return TOOLS.filter((x) => set.has(x));
  }
  startAction(k) {
    const s = STEPS[this.stepIdx];
    this.actionIdx = k;
    this.hintLevel = 0;
    this.hintSig = null;
    if (k >= this.defs.length) {
      this.stepComplete();
      return;
    }
    const def = this.defs[k];
    const C = ACTIONS[def.type];
    const act = new C(this, def, s);
    this.actions[k] = act;
    act.start();
    if (!this._inGoto) this.cam.camAction(def);
    this.idleStage = 0;
    this.ui.firstGesture?.(def);
    // v5: the first time a tool is needed after the tools step, the coach names it and the pill links to its card
    const need = def.tool || (def.type === 'adjust' ? 'driver' : TOOL_OF[def.type]);
    if (need && need !== 'hand' && this.mode === 'guided' && s.id !== 'intro-tools') {
      const met = (this.G.toolsMet ||= []);
      if (!met.includes(need)) {
        met.push(need);
        this.pillTool = k + ':' + this.stepIdx;
        this.pillToolId = need;
        this.sayK('coach.tool.first', 'calm', { queue: true }, { x: t('tool.' + need) });
      }
    }
    if (def.type === 'info') {
      this.stepDone = true;
    }
    this.ui.renderCard();
  }
  actionDone(act) {
    if (this.actions[this.actionIdx] !== act) return;
    const s = STEPS[this.stepIdx];
    this.wrongTimes = [];
    this.wrongRow = 0;
    if (this.actionIdx + 1 < this.defs.length) {
      this.startAction(this.actionIdx + 1);
      this.save();
    } else this.stepComplete();
  }
  stepComplete(silent) {
    const s = STEPS[this.stepIdx];
    this.stepDone = true;
    this.actionIdx = this.defs.length;
    if (!silent && this.mode !== 'menu') this.cam.stepFinished();
    if (this.mode === 'sandbox') {
      this.sbxFinishTask();
      return;
    }
    const ni = this.nextIdx(this.stepIdx);
    this.G.maxIdx = Math.max(this.G.maxIdx, ni);
    if (this.defs.some((a) => a.recap) && !this.G.gates.includes(s.ch)) this.G.gates.push(s.ch);
    const nxt = ni !== this.stepIdx ? STEPS[ni] : null;
    this.ui.nextUnlocked?.();
    if (!silent) {
      if (this.defs.some((a) => a.type !== 'info')) this.ui.toast(t('ui.stepDone'), 'good');
      if (nxt && nxt.ch !== s.ch) {
        this.audio.melody();
        if (this.state.settings.coach !== 'brief' && has('coach.ch.' + s.ch + '.end'))
          this.coach.say(t('coach.ch.' + s.ch + '.end'), { mood: 'pleased' });
      } else this.audio.done();
    }
    this.ui.renderCard();
    this.save();
    if (!this.test) document.getElementById('btnNext')?.focus({ preventScroll: true });
  }
  nextIdx(i) {
    for (let j = i + 1; j < STEPS.length; j++) if (this.stepVisible(STEPS[j])) return j;
    return i;
  }
  prevIdx(i) {
    for (let j = i - 1; j >= 0; j--) if (this.stepVisible(STEPS[j])) return j;
    return i;
  }
  next() {
    const j = this.nextIdx(this.stepIdx);
    if (j !== this.stepIdx) this.goto(j, { force: true });
  }
  back() {
    const j = this.prevIdx(this.stepIdx);
    if (j !== this.stepIdx) this.goto(j, { force: true });
  }
  completeAction() {
    const a = this.actions[this.actionIdx];
    this.coach.flush();
    this.stage.finishAll();
    if (a && !a.doneFlag) a.complete();
    else if (!a && !this.stepDone) this.stepComplete();
    this.stage.finishAll();
    this.coach.flush();
  }
  completeStep() {
    let guard = 0;
    while (!this.stepDone && guard++ < 30) this.completeAction();
  }
}
