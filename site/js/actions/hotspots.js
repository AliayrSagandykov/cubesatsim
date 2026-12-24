// hotspots — mission briefing: the satellite opens up, the learner taps each of its parts.
// Reads from the step data: blocks (ids), say (key prefix)
// Writes: explode and the panels layer while it runs; both are put back
import * as THREE from 'three';
import { t } from '../i18n.js';
import { Action } from './base.js';

// The satellite opens up (exploded vertically, side panels away), every subsystem gets a large labelled hotspot
// with a leader line; tapping one lights it, ticks it and the coach says one sentence about it.
const HS_PARTS = {
  structure: ['plate_top'],
  power: ['pack'],
  brain: ['board1'],
  radio: ['board2'],
  sensors: ['board3'],
};
export class Hotspots extends Action {
  start() {
    this.seen = new Set();
    const W = this.w;
    this.k = 0;
    this.panelsWas = W.layerHidden.has('panels');
    W.layerHidden.add('panels');
    W.updateVisibility();
    this.d.blocks.forEach((id, i) => {
      const side = i % 2 ? 1 : -1;
      this.ov.add(this.prefix + id, {
        pos: () => this.spot(id, side),
        cls: 'target hs ' + (side > 0 ? 'hs-r' : 'hs-l'),
        r: 40,
        text: t('hs.' + id),
        side: side > 0 ? 'hs-r' : 'hs-l',
        fit: (it) => this.fitLabel(it),
      });
    });
    this.open(1);
  }
  // a point at the outer edge of the part, on the side of its label (so the rings never pile up in the middle)
  spot(id, side) {
    const box = new THREE.Box3();
    for (const o of HS_PARTS[id] || []) {
      const x = this.w.o3(o);
      if (x && x.visible) box.expandByObject(x);
    }
    if (box.isEmpty()) return null;
    const c = box.getCenter(new THREE.Vector3());
    const sz = box.getSize(new THREE.Vector3());
    const cam = this.e.stage.camera;
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    right.y = 0;
    right.normalize();
    return c.addScaledVector(right, side * Math.min(sz.x, sz.z) * 0.32);
  }
  // keep every label inside the stage: try its own side, then the other side, then above the ring
  fitLabel(it) {
    const sp = it.el.querySelector('span');
    if (!sp) return;
    const F = this.e.stage.free;
    if (!F) return;
    const cv = this.e.canvas.getBoundingClientRect();
    const L = cv.left + F.x,
      R = cv.left + F.x + F.w;
    const want = [it.side, it.side === 'hs-r' ? 'hs-l' : 'hs-r', 'hs-up'];
    for (const c of want) {
      it.el.classList.remove('hs-r', 'hs-l', 'hs-up');
      it.el.classList.add(c);
      const r = sp.getBoundingClientRect();
      if (r.left >= L - 2 && r.right <= R + 2) return;
    }
  }
  open(to) {
    const from = this.k;
    const dur = this.e.test || this.e.reduced ? 0 : 0.9;
    const W = this.w;
    const apply = (k) => {
      this.k = k;
      W.setExplode(k * 1.6);
      this.e.stage.dirty = true;
    };
    if (!dur) {
      apply(to);
      this.openBox = this.e.cam.stepSubject();
      return;
    }
    this.fx.tween(dur, (e) => !this.dead && apply(from + (to - from) * e));
    // the subject grows while it opens: refit the base pose once, gently, to the opened size
    apply(to);
    this.openBox = this.e.cam.stepSubject();
    apply(from); // the working subject = the opened satellite
  }
  workBox() {
    return this.openBox ? this.openBox.clone() : null;
  }
  down(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix));
    if (!it) return false;
    this.tap(it.id.slice(this.prefix.length));
    return true;
  }
  tap(id) {
    if (this.doneFlag || this.seen.has(id)) return;
    this.seen.add(id);
    this.e.audio.good?.();
    this.e.highlightBlock(id);
    this.ov.remove('a:blk'); // the hotspot is the label
    const it = this.ov.items.get(this.prefix + id);
    this.ov.set(this.prefix + id, { cls: 'done hs ' + (it?.side || 'hs-l'), done: true, text: t('hs.' + id) });
    this.e.sayK(this.d.say + id, 'pleased', { pose: 'point' });
    this.refresh();
    if (this.d.blocks.every((b) => this.seen.has(b))) this.later(() => this.finish(), 1200);
  }
  finish() {
    if (this.doneFlag || this._fin) return;
    this._fin = true;
    this.close();
    this.later(() => {
      if (!this.dead) this.done();
    }, 950);
  } // done (and the refit to the closed satellite) once it has closed
  close() {
    const W = this.w;
    if (!this.panelsWas) {
      W.layerHidden.delete('panels');
      W.updateVisibility();
    }
    const dur = this.e.test ? 0 : 0.9;
    const from = this.k;
    if (!dur) {
      this.k = 0;
      W.setExplode(0);
    } else
      this.fx.tween(dur, (e) => {
        if (this.dead) return; // the learner has left for the menu: that satellite stays closed
        this.k = from * (1 - e);
        W.setExplode(this.k * 1.6);
        this.e.stage.dirty = true;
      });
  }
  hintPlan() {
    const id = this.d.blocks.find((b) => !this.seen.has(b));
    if (!id) return null;
    const at = { id };
    const steps = [
      { k: 'hotspots.a', at },
      { k: 'hotspots.b', at, g: 'tap' },
    ];
    return { key: 'hotspots', v: { x: t('hs.' + id), ...this.left() }, at, g: 'tap', steps, end: 'count' };
  }
  checklist() {
    const N = this.d.blocks.length;
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: `${this.doneFlag ? N : this.seen.size} / ${N}`,
      },
    ];
  }
  complete() {
    for (const b of this.d.blocks) this.seen.add(b);
    this.close();
    super.complete();
  }
  dispose() {
    if (this.k > 0 || W_hidden(this)) this.close();
    super.dispose();
  }
}
const W_hidden = (a) => !a.panelsWas && a.w.layerHidden.has('panels');
