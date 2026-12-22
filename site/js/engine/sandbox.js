// Engine, part 9: free build — which task is possible, replaying the finished tasks in any order, accepted mistakes
// (faults) and what they do at the power test. The tasks and faults are data: data/sandbox.js.
// Uses the same steps and actions as the guided build. Must not contain a particular fault.
import { STEPS, SANDBOX, FAULTS, POWER_PATH } from '../data/index.js';
import { effectsOf } from '../actions/effects.js';
import { t, getLang } from '../i18n.js';
import { CONFIG, MEANS } from '../config.js';
import { EngineInput } from './input.js';
import { gtimeout } from '../clock.js';

const SBX_IDS = new Set(SANDBOX.map((x) => x.id));
export class EngineSandbox extends EngineInput {
  startSandbox(level) {
    this.stage.keepAlive.delete('menu');
    const S = this.state.sandbox;
    S.started = true;
    if (level) S.level = level;
    this.mode = 'sandbox';
    this.applyLevel();
    this.enterMode('sandbox');
    this.sbxOverview();
    if (!S.introSaid) {
      S.introSaid = true;
      this.say(t('sbx.intro'), 'calm');
    } else this.say(t('sbx.pick'), 'calm');
    this.save();
  }
  sbxDone(id) {
    return this.state.sandbox.done.includes(id);
  }
  sbxCan(id) {
    const task = SANDBOX.find((x) => x.id === id);
    if (!task) return { ok: false, reason: '' };
    const miss = task.requires.filter((r) => !this.sbxDone(r));
    return miss.length ? { ok: false, reason: t(task.why || 'sbx.pick'), missing: miss } : { ok: true };
  }
  // replay the world from the SET of finished tasks (canonical order) + accepted faults
  sbxReplay(except) {
    const W = this.world;
    W.reset();
    W.ws.flags.version = 'pads';
    W.sat.rotation.set(0, 0, 0);
    const faults = Object.values(this.state.sandbox.faults);
    for (const s of STEPS) {
      if (s.preview) continue;
      if (SBX_IDS.has(s.id)) {
        if (!this.sbxDone(s.id) || s.id === except) continue;
        for (const op of s.enter || []) W.apply(op);
        for (const a of s.actions) for (const op of effectsOf(a, this)) W.apply(op);
        for (const f of faults) if (f.task === s.id) for (const op of f.ops) W.apply(op);
        for (const op of s.exit || []) W.apply(op);
      } else if (!['case-usb', 'wrap-power'].includes(s.id)) {
        for (const op of s.enter || []) W.apply(op);
        for (const op of s.exit || []) W.apply(op);
      }
    }
  }
  sbxApply(s) {
    this.sbxReplay(s.id);
    for (const op of s.enter || []) this.world.apply(op);
    this.finishWorld(s.env, s.focus, s.hideLayers);
  }
  sbxOverview() {
    if (this.inspect) this.toggleInspect(false, true);
    this.cleanupStep();
    this.sbxTask = null;
    this.tool = 'hand';
    this.stepDone = false;
    this.sbxReplay(null);
    const W = this.world;
    const d = (x) => this.sbxDone(x);
    // tidy: parts that are not in the satellite yet rest on the bench next to it
    if (!d('frame-board1')) {
      if (W.ws.vis.board1) W.apply(['pose', 'board1', 'sbx']);
    }
    if (d('solder-board2') || d('solder-board3')) {
      W.ws.vis.upper = true;
      W.apply(['pose', 'upper', d('frame-stack') ? 'sat' : 'sbx']);
      for (const b of ['board2', 'board3']) if (W.ws.vis[b]) W.apply(['pose', b, 'sat']);
    }
    if (!d('battery-cells')) {
      W.apply(['pose', 'pack', 'beside']);
      W.apply(['pose', 'bottom', 'beside']);
    }
    for (const id of [
      'tool_iron',
      'tool_flux',
      'tool_solder',
      'tool_cutters',
      'tool_stripper',
      'tool_mm',
      'tool_driver',
      'coupon',
      'mm',
      'probe_r',
      'probe_b',
    ])
      W.ws.vis[id] = false;
    this.finishWorld('bench', null, []);
    this.enterMode('sandbox');
    this.ui.renderSbxPanel();
    this.cam.fixed('bench', 0.9);
  }
  sbxStart(id) {
    const c = this.sbxCan(id);
    if (!c.ok) {
      this.say(c.reason, 'thinking');
      return { ok: false, reason: c.reason, missing: c.missing };
    }
    const S = this.state.sandbox;
    S.done = S.done.filter((x) => x !== id);
    for (const [k, f] of Object.entries(S.faults)) if (f.task === id) delete S.faults[k];
    this.sbxTask = id;
    this.sbxPending = [];
    this.enterMode('sandbox');
    this.goto(
      STEPS.findIndex((s) => s.id === id),
      { force: true, sandbox: true },
    );
    return { ok: true };
  }
  sbxFault(fault, ops, part) {
    this.sbxPending.push({ fault, ops, part });
  }
  sbxFinishTask() {
    const S = this.state.sandbox;
    const id = this.sbxTask;
    if (!id) return;
    if (!S.done.includes(id)) S.done.push(id);
    for (const p of this.sbxPending)
      S.faults[p.fault + ':' + p.part] = { fault: p.fault, task: id, part: p.part, ops: p.ops };
    this.sbxPending = [];
    this.audio.done();
    this.ui.toast(t('ui.stepDone'), 'good');
    this.save();
    gtimeout(
      () => {
        if (this.mode === 'sandbox' && this.sbxTask === id) this.sbxOverview();
      },
      this.test ? 0 : 900,
    );
  }
  sbxCancel() {
    this.sbxPending = [];
    this.sbxOverview();
  }
  sbxReset() {
    this.state.sandbox = {
      done: [],
      faults: {},
      started: true,
      introSaid: true,
      level: this.state.sandbox.level || 'medium',
    };
    this.save();
    this.sbxOverview();
  }
  sbxAsk() {
    const next = SANDBOX.find((x) => !this.sbxDone(x.id) && this.sbxCan(x.id).ok && !x.optional);
    this.say(next ? t('sbx.ask.next', { x: t('s.' + next.id + '.t') }) : t('sbx.ask.none'), 'thinking');
  }
  // power-on diagnosis: what would have happened on real hardware
  sbxPowerTest() {
    if (this.sbxTask) return null;
    this.fx.stopFlow();
    this.fx.stopRipples();
    if (this._diagHl) {
      this._diagHl();
      this._diagHl = null;
    }
    this.overlay.clear('dg:');
    const missing = POWER_PATH.filter((x) => !this.sbxDone(x));
    if (missing.length) {
      this.say(t('sbx.diag.unfinished', { x: missing.map((x) => t('s.' + x + '.t')).join(', ') }), 'thinking');
      return { status: 'unfinished', missing };
    }
    const faults = Object.values(this.state.sandbox.faults).map((f) => ({ ...f }));
    if (!this.sbxDone('battery-volt'))
      faults.push({ fault: 'voltHigh', part: 'lm', task: 'battery-volt', v: CONFIG.volt.start });
    for (const f of faults)
      if (f.fault.startsWith('volt') && f.v == null) {
        const op = f.ops?.find((o) => o[0] === 'set' && o[1] === 'volt');
        f.v = op ? op[2] : CONFIG.volt.start;
      }
    const fmtV = (v) => (getLang() === 'en' ? v.toFixed(2) : v.toFixed(2).replace('.', ','));
    if (faults.length) {
      const lines = [
        t('sbx.diag.faults', { n: faults.length }),
        ...faults.map((f) => t('coach.diag.' + f.fault, { v: fmtV(f.v ?? 0) })),
        t('sbx.diag.fix'),
      ];
      this.say(lines.join('|'), 'concerned');
      const parts = [...new Set(faults.map((f) => f.part || FAULTS[f.fault]?.part).filter(Boolean))];
      this._diagHl = this.fx.highlight(parts, MEANS.no);
      parts.forEach((p, i) =>
        this.overlay.label('dg:' + i, { pos: () => this.world.objCenter(p), text: '!', cls: 'lbl target big' }),
      );
      const burn = faults.filter((f) => FAULTS[f.fault]?.severity === 'burn');
      if (burn.length) {
        this.audio.zap();
        for (const f of burn.slice(0, 3)) this.fx.sparks(this.world.objCenter(f.part || FAULTS[f.fault].part), 18);
        this.fx.flash('bad');
      }
      this.ui.renderSbxPanel();
      return { status: 'faults', faults: faults.map((f) => f.fault) };
    }
    const rest = SANDBOX.filter((x) => !x.optional && !this.sbxDone(x.id));
    this.powerOn();
    if (rest.length) {
      this.say(t('sbx.diag.case', { x: rest.map((x) => t('s.' + x.id + '.t')).join(', ') }), 'pleased');
      return { status: 'ok-unfinished', rest: rest.map((x) => x.id) };
    }
    this.say(t('sbx.diag.ok') + '|' + t('sbx.final'), 'pleased');
    this.audio.melody();
    return { status: 'ok' };
  }
}
