// strip — the learner strips the wire ends with the stripper.
// Reads from the step data: wires
// Writes: wire ends (stripped)
import * as THREE from 'three';
import { Action } from './base.js';

export class Strip extends Action {
  start() {
    this.doneSet = new Set();
    this.d.wires.forEach((w, k) =>
      this.ov.add(this.prefix + k, { pos: () => this.w.wireEndWorld(w), cls: 'target', r: 30 }),
    );
  }
  down(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix));
    if (!it) return false;
    if (!this.needTool('stripper')) return true;
    const k = +it.id.slice(this.prefix.length);
    if (this.doneSet.has(k)) return true;
    const wid = this.d.wires[k];
    this.doneSet.add(k);
    // insulation slides off: a short sleeve moves away and fades
    const w = this.w.wires.get(wid);
    const p = this.w.wireEndWorld(wid);
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(w.r * 1.02, w.r * 1.02, 5, 10),
      new THREE.MeshStandardMaterial({ color: w.color, transparent: true }),
    );
    const dir = w.curve.getTangent(1).normalize();
    sleeve.position.copy(p).addScaledVector(dir, 2.5);
    sleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    this.w.root.add(sleeve);
    this.w.ws.wend[wid] = 'strip';
    this.w.rebuildWire(w);
    this.fx
      .tween(0.6, (e) => {
        sleeve.position.copy(p).addScaledVector(dir, 2.5 + e * 9);
        sleeve.material.opacity = 1 - e;
        this.e.stage.dirty = true;
      })
      .then(() => this.w.root.remove(sleeve));
    this.e.audio.snip();
    this.ov.set(it.id, { cls: 'done', done: true });
    this.refresh();
    if (this.doneSet.size === this.d.wires.length) this.later(() => this.done(), 400);
    return true;
  }
  hintPlan() {
    const at = { id: this.d.wires.findIndex((_, k) => !this.doneSet.has(k)) };
    const steps = [
      { k: 'strip.a', at },
      { k: 'strip.b', at, g: 'tap' },
    ];
    return { key: 'strip', v: this.left(), tool: 'stripper', at, g: 'tap', steps, end: 'count' };
  }
  checklist() {
    const N = this.d.wires.length;
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: N > 1 ? `${this.doneFlag ? N : this.doneSet.size} / ${N}` : '',
      },
    ];
  }
  hint() {
    this.e.ui.nudgeTool('stripper');
    return super.hint();
  }
}
