// pick — the learner finds and taps objects, wires or places (in order, or in any order; some need several taps).
// Reads from the step data: targets ([{obj | wire | dest, effect}]), ordered, taps, tool
// Writes: the `effect` operations of the picked targets
import { MEANS } from '../config.js';
import { t } from '../i18n.js';
import { Action } from './base.js';

export class Pick extends Action {
  start() {
    this.found = new Set();
    this.taps = 0;
    this.d.targets.forEach((tg, i) => {
      const id = tg.obj || 'wire:' + tg.wire;
      this.ov.add(this.prefix + i, {
        pos: () => (tg.wire ? this.wireMid(tg.wire) : tg.dest ? this.w.destWorld(tg.dest) : this.w.objCenter(tg.obj)),
        cls: 'target',
        r: 34,
        text: tg.dest ? this.w.dests.get(tg.dest).label : '',
      });
    });
    this.updateMarkers();
    if (!this.d.ordered && this.e.level !== 'hard')
      this._hl = this.fx.highlight(this.d.targets.filter((x) => x.obj).map((x) => x.obj));
  }
  wireMid(wid) {
    const w = this.w.wires.get(wid);
    return w && w.curve ? w.curve.getPoint(0.5) : null;
  }
  cur() {
    return this.d.targets.findIndex((_, i) => !this.found.has(i));
  }
  updateMarkers() {
    const c = this.cur();
    this.d.targets.forEach((tg, i) => {
      const done = this.found.has(i);
      const showName = done || !this.d.ordered;
      this.ov.set(this.prefix + i, {
        cls: done ? 'done' : this.d.ordered && i !== c ? 'dim' : 'target',
        done: done && !this.d.taps,
        text: tg.dest ? this.w.dests.get(tg.dest).label : done && tg.obj ? t(this.nameKey(tg.obj)) : '',
      });
    });
  }
  nameKey(obj) {
    return 'n.' + (this.w.get(obj)?.info || obj);
  }
  down(x, y) {
    let i = -1;
    const it = this.ov.pickAt(x, y, (it) => it.id.startsWith(this.prefix));
    if (it) i = +it.id.slice(this.prefix.length);
    else {
      const ids = this.d.targets.filter((tg) => tg.obj).map((tg) => tg.obj);
      const hit = this.pickObj(x, y, ids);
      if (hit) i = this.d.targets.findIndex((tg) => tg.obj === hit);
      if (i < 0)
        for (const [k, tg] of this.d.targets.entries())
          if (tg.wire) {
            const w = this.w.wires.get(tg.wire);
            if (w?.pick?.visible && this.e.stage.ray(x, y).intersectObject(w.pick).length) {
              i = k;
              break;
            }
          }
    }
    if (i < 0) return false;
    if (!this.needTool(this.d.tool)) return true;
    const tg = this.d.targets[i];
    if (this.d.ordered && i !== this.cur()) {
      if (!this.found.has(i)) this.e.say(t('ui.thatIs', { x: t(this.nameKey(tg.obj)) }), 'thinking');
      return true;
    }
    if (this.found.has(i) && !this.d.taps) return true;
    if (this.d.taps) {
      this.taps++;
      this.fx.smoke(this.w.objCenter(tg.obj), 2, 10);
      this.e.audio.tick();
      const o = this.w.o3(tg.obj);
      const y0 = o.position.y;
      this.fx.tween(0.18, (e) => {
        o.position.y = y0 + Math.sin(e * Math.PI) * -1.2;
        this.e.stage.dirty = true;
      });
      if (this.taps < this.d.taps) {
        this.e.ui.toast(t('ui.tapAgain', { n: this.d.taps - this.taps }), 'info');
        this.refresh();
        return true;
      }
    }
    this.found.add(i);
    // v5: in the tools step every tool is introduced by its handbook card
    if (this.step.id === 'intro-tools' && tg.obj?.startsWith('tool_') && this.e.mode === 'guided') {
      const id = tg.obj.slice(5);
      this.later(() => {
        if (!this.dead) this.e.ui.openHandbook({ tab: 'tools', id });
      }, 350);
    }
    if (tg.effect) {
      for (const op of tg.effect) this.w.apply(op);
      this.w.sync();
    }
    if (tg.dest) this.e.audio.snap();
    if (tg.wire) {
      this.e.ui.toast(t('m.tug'), 'good');
      const w = this.w.wires.get(tg.wire);
      this.fx.traceWire(w, MEANS.ok, 0.5);
    } else if (this.step.id === 'bottom-melt') this.e.ui.toast(t('m.jackFirm'), 'good');
    this.e.audio.tick();
    this.updateMarkers();
    this.refresh();
    if (this.found.size === this.d.targets.length) this.later(() => this.done(), 250);
    return true;
  }
  hintPlan() {
    const i = this.d.taps ? 0 : this.d.targets.findIndex((_, k) => !this.found.has(k));
    const tg = this.d.targets[i];
    if (!tg) return null;
    const key = this.d.taps ? 'tap' : tg.dest ? 'plug' : tg.wire ? 'tug' : this.d.tool === 'iron' ? 'align' : 'find';
    const x = tg.dest ? this.w.dests.get(tg.dest).label : tg.wire ? '' : t(this.nameKey(tg.obj)).split(' — ')[0];
    const at = { id: i };
    const steps = [
      { k: key + '.a', at },
      { k: key + '.b', at, g: 'tap' },
    ];
    return { key, v: { x, ...this.left() }, tool: this.d.tool, at, g: 'tap', steps, end: 'count' };
  }
  checklist() {
    if (this.d.ordered) {
      const N = this.d.targets.length,
        n = this.doneFlag ? N : this.found.size;
      return this.d.targets.map((tg, i) => ({
        text: i === this.cur() ? t('ui.find', { x: t(this.nameKey(tg.obj)) }) : t(this.nameKey(tg.obj)),
        state: this.found.has(i) || this.doneFlag ? 'done' : i === this.cur() ? 'cur' : 'todo',
        count: `${n} / ${N}`,
      }));
    }
    const n = this.d.taps ? Math.min(this.taps, this.d.taps) : this.found.size;
    const N = this.d.taps || this.d.targets.length;
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: N > 1 ? `${this.doneFlag ? N : n} / ${N}` : '',
      },
    ];
  }
  complete() {
    this.d.targets.forEach((_, i) => this.found.add(i));
    this.taps = this.d.taps || 0;
    super.complete();
  }
}
