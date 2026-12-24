// Engine, part 4: what the coach is given to say and what the learner is asked to do now — step narration, praise and
// mistakes, idle reminders, the current beat (say / ask / do / done), when Next is locked.
// How the coach speaks and looks is in coach.js and ui/dock.js; the wording is in strings/. Must not change the world.
import { STEPS } from '../data/index.js';
import { t, has } from '../i18n.js';
import { CONFIG } from '../config.js';
import { gnow } from '../clock.js';
import { TOOL_OF } from './flow.js';
import { EngineSave } from './save.js';

const ASK_TYPES = new Set(['check', 'predict', 'flightquiz', 'safety']);
export class EngineTalk extends EngineSave {
  introLines(s, prevCh, prevIdx, action) {
    const full = this.state.settings.coach !== 'brief';
    const keys = [];
    if (!this.state.introSaid) {
      this.state.introSaid = true;
      keys.push('coach.start');
    }
    const firstOfCh = STEPS.findIndex((x) => x.ch === s.ch && this.stepVisible(x)) === STEPS.indexOf(s);
    if (full && firstOfCh && action === 0 && has('coach.ch.' + s.ch + '.start'))
      keys.push('coach.ch.' + s.ch + '.start');
    if (action === 0 && (full || this.level === 'easy')) keys.push('coach.step.' + s.id);
    // v4: the step opening is a visual-novel `say` beat — tap / Space / Enter to continue; on easy/medium one reply prompt
    let replies = null;
    if (keys.length && this.level !== 'hard' && this.mode === 'guided' && !this.G.replied?.includes(s.id)) {
      const again = () => {
        this.sayK('coach.step.' + s.id, 'calm', { gate: 'tap', pose: 'point' });
      };
      const why =
        has('s.' + s.id + '.w') && this.level !== 'easy'
          ? () => this.sayK('s.' + s.id + '.w', 'calm', { gate: 'tap', pose: 'explain' })
          : null;
      replies = [
        { label: t('vn.ok') },
        { label: t('vn.again'), fn: again },
        ...(why ? [{ label: t('vn.why'), fn: why }] : []),
      ];
      (this.G.replied ||= []).push(s.id);
    }
    if (keys.length) this.sayK(keys, 'calm', { gate: 'tap', pose: 'point', replies });
    else if (action > 0 && action < this.defs.length) this.say(this.defPrompt(s, this.defs[action]), 'calm'); // resuming: say where we are
  }
  // anti-spam: 3 wrong clicks within 10 s → calm stop, the explanation again, closed with «Понял»
  wrongClick() {
    const now = gnow();
    const A = CONFIG.antiSpam;
    this.wrongTimes = this.wrongTimes.filter((x) => now - x < A.windowSec);
    this.wrongTimes.push(now);
    this.wrongRow = (this.wrongRow || 0) + 1; // twice in a row: the hand shows the Hint button (ui/dock.js)
    if (this.wrongTimes.length < A.clicks) return false;
    this.wrongTimes = [];
    this.spamCount = (this.spamCount || 0) + 1;
    const a = this.actions[this.actionIdx];
    const s = STEPS[this.stepIdx];
    const k = a?.explainKey?.() || 'coach.step.' + s.id;
    this.coach.flush();
    return this.sayK(['coach.spam', ...(has(k) ? [k] : [])], 'concerned', { gate: true }); // resolves with «Понял»
  }
  // say translated keys (one bubble per key; "a|b" values become several bubbles)
  sayK(keys, mood = 'calm', opts = {}, vars) {
    if (!Array.isArray(keys)) keys = [keys];
    const items = [];
    for (const k of keys) {
      if (!k || !has(k)) continue;
      t(k, vars)
        .split('|')
        .forEach((text, i, arr) => items.push({ k: arr.length > 1 ? k + '#' + i : k, text }));
    }
    this.lastActivity = gnow();
    return this.coach.say(items, {
      mood,
      gate: opts.gate || false,
      replies: opts.replies,
      pose: opts.pose,
      queue: !!opts.queue,
      quiet: !!opts.quiet,
    });
  }
  // v5: every dialogue line this step can show in its opening (the dialogue box is sized for the longest one)
  stepSayTexts() {
    const s = STEPS[this.stepIdx];
    if (!s) return [];
    const out = [];
    for (const k of ['coach.start', 'coach.ch.' + s.ch + '.start', 'coach.step.' + s.id, 's.' + s.id + '.w'])
      if (has(k)) out.push(...t(k).split('|'));
    return out;
  }
  // v5: texts the compact coach may show by itself during this step's work (prompts + the automatic lines)
  // `brief`: only the task itself; the rare lines (a tool in the hand for the first time, flux) may lie over the model
  stepDoTexts(brief) {
    const s = STEPS[this.stepIdx];
    if (!s) return [];
    const out = (this.defs || []).filter((a) => a.type !== 'info').map((a) => this.defPrompt(s, a));
    if (brief) return out;
    const solder = (this.defs || []).some((a) => a.type === 'solder');
    const tools = new Set(
      (this.defs || [])
        .map((d) => d.tool || (d.type === 'adjust' ? 'driver' : TOOL_OF[d.type]))
        .filter((x) => x && x !== 'hand'),
    );
    for (const x of tools) out.push(t('coach.tool.first', { x: t('tool.' + x) }));
    if (solder)
      for (const k of ['coach.flux', 'coach.solder.flood', 'coach.easy.iron', 'coach.skip.offer'])
        if (has(k)) out.push(t(k));
    return out;
  }
  // a question: it stands in its pop-up, the coach only reads it aloud (when he has a voice)
  askK(keys, opts = {}) {
    if (!ASK_TYPES.has(this.actions?.[this.actionIdx]?.d.type)) this.ui.newHeights();
    return this.sayK(keys, 'thinking', { queue: true, quiet: true }, opts.vars);
  }
  get nextLocked() {
    return this.mode === 'guided' && (!this.stepDone || this.coach.blocking);
  }
  // tap on a locked Next: the coach says what is left
  nextTapped() {
    const last = this.stepIdx >= this.lastIdx();
    if (!this.nextLocked) {
      last ? this.openMenu() : this.next();
      return true;
    }
    this.audio.thud();
    if (this.coach.blocking) {
      this.say(t('ui.next.listen'), 'thinking', { queue: true });
      return false;
    }
    const a = this.actions[this.actionIdx];
    const s = STEPS[this.stepIdx];
    const cur = a ? a.checklist().find((x) => x.state === 'cur') || a.checklist()[0] : null;
    this.say(
      t('ui.next.locked', { x: cur ? cur.text : this.defPrompt(s, this.defs[this.actionIdx] || {}) }),
      'thinking',
    );
    a?.hint?.();
    return false;
  }
  say(text, mood = 'calm', opts = {}) {
    this.lastActivity = gnow();
    return this.coach.say(String(text).split('|'), {
      mood,
      gate: !!opts.gate,
      queue: !!opts.queue,
    });
  }
  ask(text) {
    this.lastActivity = gnow();
    return this.coach.say([text], { mood: 'thinking', queue: true });
  }
  mistake(key, vars, opts = {}) {
    const s = STEPS[this.stepIdx];
    if (this.mode === 'guided') {
      (this.G.mistakes[s.ch] ||= []).push(key);
      this.save();
    }
    this.audio.thud();
    const spam = this.wrongClick();
    if (spam) return spam;
    return this.sayK(key, 'concerned', { gate: !!opts.gate }, vars);
  }
  // v4 idle escalation: ~5 s → pointer demo at the target; ~12 s → the coach leans in with a hint + camera nudge
  idleCheck() {
    if ((this.mode !== 'guided' && !this.sbxTask) || this.paused || this.inspect || this.stepDone) return;
    const a = this.actions[this.actionIdx];
    if (!a || a.doneFlag || a.d.type === 'info') return;
    if (this.coach.cur && !this.coach.cur.resolved) {
      this.lastActivity = Math.max(this.lastActivity, gnow() - 2);
      this.idleStage = 0;
      return;
    }
    const idle = gnow() - this.lastActivity;
    const demoAt = this.level === 'hard' ? 12 : 5;
    if (idle >= demoAt && this.idleStage < 1) {
      this.idleStage = 1;
      const l = this.plan();
      if (l) this.ui.pointAt(this.hintLine(l, 2).at, this.hintLine(l, 2).g, 'idle');
    }
    if (idle >= 12 && this.idleStage < 2) {
      this.idleStage = 2;
      const p = this.plan(); // the first level of the hint, without using up a press of the button
      if (!p) return;
      const l = this.hintLine(p, 1);
      this.coach.say([l.text], { mood: 'thinking', pose: 'lean' });
      if (l.tool) this.ui.nudgeTool(l.tool);
      this.cam.camEnsureTargets(0.8);
    }
  }
  // the one thing asking for attention now: the missing tool, or the action's next target (+ the gesture to show)
  callToAction() {
    const a = this.actions[this.actionIdx];
    if (!a || a.doneFlag || this.stepDone) return null;
    const need = a.d.tool || (a.d.type === 'adjust' ? null : TOOL_OF[a.d.type]);
    if (need && this.tool !== need && this.toolsFor().includes(need)) {
      const b = document.querySelector(`.tool[data-tool="${need}"]`);
      const r = b?.getBoundingClientRect();
      return r ? { kind: 'tool', tool: need, gesture: 'tap', x: r.x + r.width / 2, y: r.y + r.height / 2 } : null;
    }
    const all = [...this.overlay.items.values()].filter(
      (i) => i.id.startsWith(a.prefix) && i.pick && !i.done && !i.hidden && i.sx != null,
    );
    const lit = all.filter((i) => !/dim/.test(i.el.className));
    const its = lit.length ? lit : all;
    const G = {
      solder: 'hold',
      tin: 'hold',
      melt: 'hold',
      screw: 'hold',
      adjust: 'circle',
      route: 'pin',
      connect: 'pin',
      place: 'drag',
      insertCell: 'drag',
    };
    let g = G[a.d.type] || 'tap';
    const tile = document.querySelector('#tray .part:not(.used):not([hidden])');
    if (g === 'drag' && (a.sel != null || !tile)) g = 'tap';
    if (!its.length) {
      const btn = document.querySelector('#cardBody button:not(:disabled), #askBody button:not(:disabled)');
      const r = btn?.getBoundingClientRect();
      return r && r.width ? { kind: 'control', gesture: 'tap', x: r.x + r.width / 2, y: r.y + r.height / 2 } : null;
    }
    const c = this.canvas.getBoundingClientRect();
    const pt = (i) => ({ x: c.left + i.sx, y: c.top + i.sy });
    if (g === 'drag') {
      const r = tile.getBoundingClientRect();
      const to = pt(its[0]);
      return { kind: 'target', gesture: 'drag', x: r.x + r.width / 2, y: r.y + r.height / 2, x2: to.x, y2: to.y };
    }
    if (g === 'pin') {
      const src = all.find((i) => /^a:(w|s:)/.test(i.id));
      const dst = all.find((i) => /^a:d:/.test(i.id));
      if (src && dst && a.sel == null) {
        const p0 = pt(src),
          p1 = pt(dst);
        return { kind: 'target', gesture: 'pin', x: p0.x, y: p0.y, x2: p1.x, y2: p1.y };
      }
      g = 'tap';
    }
    const p0 = pt(its[0]);
    return { kind: 'target', gesture: g, x: p0.x, y: p0.y };
  }
  get beat() {
    if (this.mode !== 'guided' && !(this.mode === 'sandbox' && this.sbxTask)) return this.mode;
    if (this.inspect) return 'inspect';
    const c = this.coach.cur;
    const a = this.actions[this.actionIdx];
    const line = c && !c.resolved && c.gate;
    if (line === 'tap') return 'say'; // the opening dialogue comes before a question
    if (a && !a.doneFlag && ASK_TYPES.has(a.d.type)) return 'ask';
    if (line) return 'say';
    if (this.stepDone) return 'reward';
    return 'do';
  }
}
