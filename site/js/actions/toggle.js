// toggle — switches, USB plug, protective film: one tap each, with a guard against a dangerous order.
// Reads from the step data: items ([{obj, flag, value, pose, film}]), extras, guard, power, startOps
// Writes: flags and poses of the items; may power the satellite on
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { Action } from './base.js';

export class Toggle extends Action {
  start() {
    this.k = 0;
    for (const op of this.d.startOps || []) this.w.apply(op);
    this.w.sync();
    this.d.items.forEach((it, i) => {
      if (!this.ov.items.has(this.prefix + it.obj))
        this.ov.add(this.prefix + it.obj, {
          pos: () =>
            it.obj === 'switch'
              ? this.w.pt(['bottom', CONFIG.bottom.sw.c[0], -1, CONFIG.bottom.sw.c[1]])
              : it.obj === 'usb'
                ? this.w.o3('usb').localToWorld(new THREE.Vector3(0, 0, 8))
                : this.w.objCenter(it.obj),
          cls: 'target',
          r: 40,
        });
    });
    for (const x of this.d.extras || [])
      this.ov.add(this.prefix + 'x:' + x.obj, {
        pos: () => this.w.pt(['bottom', CONFIG.bottom.sw.c[0], -1, CONFIG.bottom.sw.c[1]]),
        cls: 'dim',
        text: t('n.switch'),
        r: 34,
      });
    this.mark();
  }
  mark() {
    this.d.items.forEach((it, i) => {
      const id = this.prefix + it.obj;
      const sameObjLater = this.d.items.some((o, j) => j > i && o.obj === it.obj);
      if (i < this.k && !sameObjLater) this.ov.set(id, { cls: 'done', done: true });
      else if (i >= this.k) this.ov.set(id, { cls: 'target', done: false });
    });
  }
  down(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix));
    if (!it) return false;
    const id = it.id.slice(this.prefix.length);
    if (id.startsWith('x:')) {
      // extra: power switch toggle
      const x0 = this.d.extras.find((x) => 'x:' + x.obj === id);
      this.w.ws.flags[x0.flag] = !this.w.ws.flags[x0.flag];
      this.w.sync();
      this.e.audio.tick();
      this.ov.set(it.id, { text: t('n.switch') + (this.w.ws.flags[x0.flag] ? ' · ON' : ' · OFF') });
      return true;
    }
    const cur = this.d.items[this.k];
    if (!cur || id !== cur.obj) return true;
    if (this.d.guard && this.w.ws.flags[this.d.guard.flag] === this.d.guard.is && cur.value === true) {
      this.fx.flash('bad');
      this.e.mistake(this.d.guard.msg);
      return true;
    }
    this.apply(cur);
    return true;
  }
  async apply(cur) {
    if (this.busy) return;
    this.busy = true;
    this.w.ws.flags[cur.flag] = cur.value;
    cur.obj === 'switch' ? this.e.audio.switchClick() : this.e.audio.snap();
    if (cur.pose) {
      const r = this.w.get(cur.obj);
      await this.fx.moveTo(r.o, this.w.poseMatrix(cur.obj, cur.pose), 0.5);
      this.w.apply(['pose', cur.obj, cur.pose]);
    }
    if (cur.flag.startsWith('film')) {
      const r = this.w.get(cur.obj);
      const f = r.film;
      f.visible = true;
      const p0 = f.position.clone();
      await this.fx.tween(0.6, (e) => {
        f.position.set(p0.x + e * 30, p0.y + e * 20, p0.z + (p0.z > 0 ? 1 : -1) * e * 10);
        f.rotation.z = e * 0.8;
        this.e.stage.dirty = true;
      });
      f.position.copy(p0);
      f.rotation.z = 0;
    }
    this.w.sync();
    this.k++;
    this.busy = false;
    this.mark();
    this.refresh();
    if (this.d.power) await this.e.powerOn();
    if (this.k >= this.d.items.length) this.done();
  }
  widget() {
    if (!this.d.extras || this.doneFlag) return null;
    const x0 = this.d.extras[0];
    const on = !!this.w.ws.flags[x0.flag];
    const d = document.createElement('div');
    d.className = 'seg';
    d.setAttribute('role', 'group');
    d.setAttribute('aria-label', t('n.switch'));
    for (const v of [false, true]) {
      const b = document.createElement('button');
      b.textContent = t('n.switch') + ' · ' + (v ? 'ON' : 'OFF');
      b.setAttribute('aria-pressed', on === v ? 'true' : 'false');
      b.className = 'swbtn';
      b.onclick = () => {
        this.w.ws.flags[x0.flag] = v;
        this.w.sync();
        this.e.audio.switchClick();
        this.e.stage.dirty = true;
        this.refresh();
      };
      d.appendChild(b);
    }
    return d;
  }
  hintPlan() {
    const cur = this.d.items[this.k];
    if (!cur) return null;
    const G = this.d.guard;
    if (G && this.w.ws.flags[G.flag] === G.is && cur.value === true) {
      const at = { sel: '#cardBody .swbtn' };
      const v = { b: t('n.switch') + ' · OFF' };
      return { key: 'guard', v, at, g: 'tap', steps: [{ k: 'guard.a', at, g: 'tap' }], end: 'one', sig: 'on' };
    }
    const at = { id: cur.obj };
    const steps = [
      { k: 'toggle.a', at },
      { k: 'toggle.b', at, g: 'tap' },
    ];
    const x = (this.checklist().find((i) => i.state === 'cur') || this.checklist()[0]).text;
    return { key: 'toggle', v: { x }, at, g: 'tap', steps, end: 'one', sig: String(this.k) };
  }
  checklist() {
    if (this.d.items.length === 1) return [{ text: this.prompt(), state: this.doneFlag ? 'done' : 'cur' }];
    return this.d.items.map((it, i) => ({
      text: this.prompt(it.key || it.flag),
      state: this.doneFlag || i < this.k ? 'done' : i === this.k ? 'cur' : 'todo',
    }));
  }
  complete() {
    this.k = this.d.items.length;
    super.complete();
    if (this.d.power) this.e.powerOn(true);
  }
}
