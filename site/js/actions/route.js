// route — the learner takes a wire end and brings it to the right terminal or hole; wrong polarity is refused with a reason.
// Reads from the step data: routes ([{wire, to, state}]), dests, label, q, wrongMsg, wrongFx, swapFault
// Writes: wire states
import { CONFIG, MEANS } from '../config.js';
import { t } from '../i18n.js';
import { V, Action } from './base.js';
import { gtimeout } from '../clock.js';

export class Route extends Action {
  start() {
    this.routes = this.d.routes.map((r) => ({ ...r, to: V(this.e, r.to) }));
    this.connected = new Set();
    this.sel = null;
    this.routes.forEach((r, k) =>
      this.ov.add(this.prefix + 'w' + k, { pos: () => this.w.wireEndWorld(r.wire), cls: 'target', r: 30 }),
    );
    const dests = this.d.dests || this.routes.map((r) => r.to).concat(this.extraDests());
    this.dests = [...new Set(dests)];
    // easy: match by colour — each wire end and its pad share a colour, no labels with numbers
    this.colours = null;
    if (this.e.level === 'easy' && this.routes.length > 1) {
      const pal = ['#FF4B4B', '#3EDC81', '#5BCBFF', '#FF9A2E', '#C08BFF'];
      this.colours = {};
      this.routes.forEach((r, k) => {
        this.colours['w' + k] = pal[k % pal.length];
        this.colours['d:' + r.to] = pal[k % pal.length];
      });
      this.dests = this.dests.filter((id) => this.routes.some((r) => r.to === id));
      this.routes.forEach((r, k) => this.ov.set(this.prefix + 'w' + k, { color: this.colours['w' + k] }));
    }
    this.dests.forEach((id) => {
      const d = this.w.dests.get(id);
      this.ov.add(this.prefix + 'd:' + id, {
        pos: () => this.w.destWorld(id),
        cls: 'dim small',
        text: this.colours ? '' : d.label,
        r: 26,
        color: this.colours?.['d:' + id],
      });
    });
    if (this.d.q && this.e.mode === 'guided') this.e.askK(['coach.q.' + this.d.q, 'coach.r.' + this.d.q]);
  }
  extraDests() {
    // show the opposite-polarity pads as plausible wrong answers
    const v = this.w.ws.flags.version;
    if (this.step.id === 'solder-power') return v === 'pads' ? ['b1_+5V', 'b1_GND'] : ['esp_VIN', 'esp_GND'];
    if (this.step.id === 'battery-bms') return Object.keys(CONFIG.pack.taps).map((k) => 'bms_' + k);
    if (this.step.id === 'battery-jack') return ['jack_+', 'jack_-'];
    return [];
  }
  down(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix));
    if (!it) return false;
    const id = it.id.slice(this.prefix.length);
    if (id[0] === 'w') {
      const k = +id.slice(1);
      if (this.connected.has(k)) return true;
      this.sel = k;
      this.mark();
      this.e.audio.tick();
      return true;
    }
    const dest = id.slice(2);
    if (this.sel == null) {
      this.e.say(t('m.pickWire'), 'thinking');
      return true;
    }
    const r = this.routes[this.sel];
    if (r.to !== dest && this.d.swapFault && this.e.mode === 'sandbox' && this.routes.some((o) => o.to === dest)) {
      // free build: both output wires end up crossed — allowed here, diagnosed at power-on
      const ops = this.routes.map((o) => ['wire', o.wire, 'connx']);
      this.e.sbxFault(this.d.swapFault, ops, 'esp32');
      for (const op of ops) this.w.apply(op);
      this.w.sync();
      this.routes.forEach((_, k) => this.connected.add(k));
      this.sel = null;
      this.mark();
      this.e.audio.snap();
      this.e.say(t('sbx.accepted'), 'thinking');
      this.later(() => this.done(), 500);
      return true;
    }
    if (r.to !== dest && !(this.dests.length === 1)) {
      const p = this.w.destWorld(dest);
      if (this.d.wrongFx === 'short') {
        this.fx.sparks(p, 20);
        this.e.audio.zap();
      }
      this.fx.flash('bad');
      this.e.mistake(this.d.wrongMsg || 'm.wrongDest');
      this.sel = null;
      this.mark();
      return true;
    }
    const k = this.sel;
    this.sel = null;
    this.connected.add(k);
    this.w.apply(['wire', r.wire, r.state]);
    this.w.sync();
    this.e.audio.snap();
    const w = this.w.wires.get(r.wire);
    this.fx.traceWire(w, MEANS.ok, 0.5).then(() =>
      gtimeout(() => {
        if (w.glow) w.glow.visible = false;
        this.e.stage.dirty = true;
      }, 400),
    );
    this.mark();
    this.refresh();
    if (this.connected.size === this.routes.length) this.later(() => this.done(), 600);
    return true;
  }
  mark() {
    this.routes.forEach((r, k) =>
      this.ov.set(this.prefix + 'w' + k, {
        cls: this.connected.has(k) ? 'done' : this.sel === k ? 'sel' : 'target',
        done: this.connected.has(k),
        hidden: this.connected.has(k),
      }),
    );
    for (const id of this.dests) {
      const used = this.routes.some((r, k) => this.connected.has(k) && r.to === id) && this.dests.length > 1;
      this.ov.set(this.prefix + 'd:' + id, {
        cls: (this.sel != null ? 'target small' : 'dim small') + (used ? ' done' : ''),
        done: used,
      });
    }
    for (const [k, r] of this.routes.entries()) {
      const w = this.w.wires.get(r.wire);
      if (w?.mat) {
        w.mat.emissive.set(this.sel === k ? MEANS.info : 0x000000);
        w.mat.emissiveIntensity = this.sel === k ? 0.6 : 0;
      }
    }
    this.e.stage.dirty = true;
  }
  explainKey() {
    return this.d.wrongMsg || null;
  }
  hintPlan() {
    const k = this.sel ?? this.routes.findIndex((_, i) => !this.connected.has(i));
    const r = this.routes[k];
    if (!r) return null;
    const d = this.w.dests.get(r.to);
    const at = { id: 'w' + k },
      to = { id: 'd:' + r.to };
    const steps = [
      { k: 'route.a', at, g: 'tap' },
      { k: 'route.b', at: to, g: 'tap' },
    ];
    const v = { x: this.e.wireText(this.w.wires.get(r.wire))[0], d: d?.label || r.to, ...this.left() };
    return { key: 'route', v, at: { ...at, to }, g: 'pin', steps, end: 'count' };
  }
  checklist() {
    const N = this.routes.length;
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: N > 1 ? `${this.doneFlag ? N : this.connected.size} / ${N}` : '',
      },
    ];
  }
  dispose() {
    for (const r of this.routes || []) {
      const w = this.w.wires.get(r.wire);
      if (w?.mat) w.mat.emissiveIntensity = 0;
      if (w?.glow) w.glow.visible = false;
    }
    super.dispose();
  }
}
