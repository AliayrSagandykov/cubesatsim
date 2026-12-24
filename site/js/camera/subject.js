// WHAT the camera looks at: world boxes of the step's subject, of the action's context and of its targets.
// Only measures; does not know about the screen and does not move anything.
// Which subject is used when: index.js.
import * as THREE from 'three';
import { STEPS } from '../data/index.js';
import { CameraBase } from './base.js';

// box of the VISIBLE meshes of an object (Box3.expandByObject also counts hidden children)
export function visBox(o, box) {
  o.updateMatrixWorld(true);
  o.traverseVisible((m) => {
    if (m.isMesh && !m.isInstancedMesh && m.geometry && !(m.material && m.material.visible === false)) {
      m.geometry.computeBoundingBox?.();
      if (m.geometry.boundingBox) box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld));
    }
  });
  return box;
}

export class CameraSubject extends CameraBase {
  // ------------------------------------------------------------ v5 camera
  // base pose of a step = its authored viewing direction (v3 cams), with the step's whole subject centred in the
  // free rect at CAM_FILL (≥ 6 % margin on the tighter axis). The orbit pivot is the subject centre.
  stepSubject() {
    const W = this.world;
    const box = new THREE.Box3();
    const s = STEPS[this.stepIdx];
    const ids =
      this.inspect || (this.mode === 'sandbox' && !this.sbxTask) ? ['sat'] : (s && (s.subject || s.focus)) || null;
    if (ids)
      for (const id of ids) {
        const o = W.o3(id);
        if (o && this.visChain(o)) visBox(o, box);
      }
    if (box.isEmpty()) visBox(W.root, box);
    if (this.camExtra) box.union(this.camExtra);
    return box.isEmpty() ? null : box;
  }
  visChain(o) {
    while (o) {
      if (!o.visible) return false;
      o = o.parent;
    }
    return true;
  }
  // v5c: the context box of an action = the part / assembly it works on (what a person would hold or look at),
  // united with every target, ghost / drop zone and loose part it uses — never just the targets
  workBox() {
    const a = this.actions[this.actionIdx];
    if (!a || a.doneFlag) {
      this.actionTargets = null;
      return null;
    }
    const tb = this.targetsBox(true);
    this.actionTargets = tb;
    if (a.workBox) {
      const b = a.workBox();
      if (b) return b;
    }
    const W = this.world,
      s = STEPS[this.stepIdx],
      box = new THREE.Box3();
    const add = (o) => {
      if (o && this.visChain(o)) box.union(visBox(o, new THREE.Box3()));
    };
    let ids = a.d.ctx || (a.ctxObjects ? a.ctxObjects() : null);
    if (!ids && a.d.type === 'place') {
      ids = [];
      for (const it of a.d.items || []) {
        const pose = W.get(it.part)?.poses?.[it.pose];
        const par = pose?.parent;
        if (par && par !== 'sat') ids.push(par);
        else ids = null;
        if (!ids) break;
      }
      if (ids && !ids.length) ids = null;
    }
    if (!ids && a.d.obj && ['flip', 'toggle'].includes(a.d.type)) ids = [a.d.obj];
    // pick: the picked objects and what they are mounted on
    if (!ids && a.d.type === 'pick' && (a.d.targets || []).every((tg) => tg.obj)) {
      ids = [];
      for (const tg of a.d.targets) {
        const o = W.o3(tg.obj);
        if (o && this.visChain(o)) {
          ids.push(o);
          const par = o.parent;
          if (par && par !== W.root && par !== W.sat && W.objs && [...W.objs.values()].some((r) => r.o === par))
            ids.push(par);
          else ids.push('__step');
        }
      }
      if (!ids.length) ids = null;
    }
    if (ids)
      for (const id of ids) {
        if (id === '__step') {
          const sb = this.stepSubject();
          if (sb) box.union(sb);
        } else add(typeof id === 'string' ? W.o3(id) : id);
      } // '__step': mounted directly on the assembly
    if (box.isEmpty()) {
      const sb = this.stepSubject();
      if (sb) box.union(sb);
    }
    for (const gh of a.ghosts || []) if (gh?.g) add(gh.g);
    if (tb) box.union(tb);
    return box.isEmpty() ? null : box.expandByScalar(1.5);
  }
  // world points of the action's targets
  targetPoints() {
    const a = this.actions[this.actionIdx];
    if (!a) return [];
    const pts = [];
    for (const i of this.overlay.items.values())
      // (_clHide: hidden for the moment because it lay on another ring — in the small picture of the dialogue — still a target)
      if (
        i.id.startsWith(a.prefix) &&
        !i.isLabel &&
        !/\blbl\b/.test(i.el.className) &&
        (i.pick !== false || i._clHide) &&
        i.pos
      ) {
        const p = typeof i.pos === 'function' ? i.pos() : i.pos;
        if (p) pts.push(p.clone ? p.clone() : p);
      }
    return pts;
  }
  targetsStacked() {
    const a = this.actions[this.actionIdx];
    return !!a && [...this.overlay.items.values()].some((i) => i._clHide && i.id.startsWith(a.prefix));
  }
  targetsBox() {
    const a = this.actions[this.actionIdx];
    if (!a) return null;
    const box = new THREE.Box3();
    for (const i of this.overlay.items.values())
      if (i.id.startsWith(a.prefix) && !i.isLabel && i.pos) {
        const p = typeof i.pos === 'function' ? i.pos() : i.pos;
        if (p) box.expandByPoint(p);
      }
    return box.isEmpty() ? null : box.expandByScalar(6);
  }
  // the action pose applies while the learner works (not during the step's opening dialogue)
  workActive() {
    return !this.inspect && this.actionBox && this.beat !== 'say' ? this.actionBox : null;
  }
  visBoxOf(o) {
    return visBox(o, new THREE.Box3());
  }
  subjectNow() {
    return this.detailBox || this.workActive() || this.stepSubject();
  }
}
