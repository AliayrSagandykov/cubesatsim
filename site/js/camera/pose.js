// WHERE the camera has to stand: fits a box into the free part of the screen, checks whether a box is in view, zooms
// toward dense targets, lifts the view for board work. Returns poses ({p, t, min, max}); never applies them.
// The constants of the framing are in cameras.js.
import * as THREE from 'three';
import { STEPS } from '../data/index.js';
import { CAM_ACT, DENSE_PX, ZOOM_MAX, STACK_PX } from './cameras.js';
import { CameraSubject } from './subject.js';

export class CameraPose extends CameraSubject {
  camDirOf(cam) {
    return cam
      ? new THREE.Vector3(...cam.p).sub(new THREE.Vector3(...cam.t)).normalize()
      : this.stage.camera.position.clone().sub(this.stage.controls.target).normalize();
  }
  // fit a pose for `box` along `dir`; also sets the learner's zoom limits for that subject
  camFit(box, dir, fill) {
    const pose = this.stage.framePose(box, dir, fill);
    const d = new THREE.Vector3(...pose.p).distanceTo(new THREE.Vector3(...pose.t));
    pose.min = d * fill * 0.98;
    pose.max = (d * fill) / 0.18;
    return pose;
  }
  // project world points as seen from a pose (end view offset), without moving the real camera
  projAt(pose, pts) {
    const st = this.stage;
    const cam = st.camera;
    const P0 = cam.position.clone(),
      Q0 = cam.quaternion.clone();
    const FN = st.freeNow;
    if (st.freeAnim) {
      st.freeNow = st.free;
      st.resize();
    }
    cam.position.set(...pose.p);
    cam.lookAt(new THREE.Vector3(...pose.t));
    cam.updateMatrixWorld(true);
    const out = pts.map((v) => st.project(v));
    cam.position.copy(P0);
    cam.quaternion.copy(Q0);
    cam.updateMatrixWorld(true);
    if (st.freeNow !== FN) {
      st.freeNow = FN;
      st.resize();
    }
    return out;
  }
  projBox(box, atEnd) {
    const st = this.stage;
    const cam = st.camera;
    const P0 = cam.position.clone(),
      Q0 = cam.quaternion.clone();
    const FN = st.freeNow;
    if (atEnd && st.freeAnim) {
      st.freeNow = st.free;
      st.resize();
    }
    if (atEnd && st.flight) {
      cam.position.copy(st.flight.p1);
      cam.lookAt(st.flight.t1);
    } else cam.lookAt(st.controls.target);
    cam.updateMatrixWorld(true);
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) {
          const p = st.project(new THREE.Vector3(x, y, z));
          x0 = Math.min(x0, p.x);
          x1 = Math.max(x1, p.x);
          y0 = Math.min(y0, p.y);
          y1 = Math.max(y1, p.y);
        }
    cam.position.copy(P0);
    cam.quaternion.copy(Q0);
    cam.updateMatrixWorld(true);
    if (st.freeNow !== FN) {
      st.freeNow = FN;
      st.resize();
    }
    return { x0, x1, y0, y1 };
  }
  // is the projected box inside the free rect with `m` margin (fraction of the free rect) under the camera's end pose?
  camFits(box, m = 0.06) {
    const r = this.projBox(box, true);
    const F = this.stage.free;
    if (!r || !F) return true;
    return r.x0 >= F.x + F.w * m && r.x1 <= F.x + F.w * (1 - m) && r.y0 >= F.y + F.h * m && r.y1 <= F.y + F.h * (1 - m);
  }
  camCentred(box, tol) {
    const r = this.projBox(box, true);
    const F = this.stage.free;
    if (!F) return true;
    return (
      Math.abs((r.x0 + r.x1) / 2 - F.x - F.w / 2) <= F.w * tol &&
      Math.abs((r.y0 + r.y1) / 2 - F.y - F.h / 2) <= F.h * tol
    );
  }
  // base fit of the context box (80 %), then — only for dense targets — a zoom toward them (≤ 2.2×, targets kept in view)
  workPose(ctx, dir) {
    const base = this.camFit(ctx, dir, CAM_ACT);
    this.workZoom = 1;
    let pts = this.targetPoints();
    if (this.targetsStacked()) {
      // some lie on each other in the picture of the dialogue and are shown one at a time (engine/markers.js). How small
      // that picture was must not matter: only those that would also touch in this pose are left out
      const at = this.projAt(base, pts);
      const kept = [];
      at.forEach((q, i) => {
        if (kept.every((k) => Math.hypot(at[k].x - q.x, at[k].y - q.y) >= STACK_PX)) kept.push(i);
      });
      pts = kept.map((i) => pts[i]);
    }
    if (pts.length < 2) return base;
    const near = (P) => {
      let m = 1e9;
      for (let i = 0; i < P.length; i++)
        for (let j = i + 1; j < P.length; j++) m = Math.min(m, Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y));
      return m;
    };
    const d0 = near(this.projAt(base, pts));
    if (d0 >= DENSE_PX) return base;
    const tb = new THREE.Box3().setFromPoints(pts);
    const tc = tb.getCenter(new THREE.Vector3());
    const B = new THREE.Vector3(...base.p),
      T = new THREE.Vector3(...base.t);
    const dist = B.distanceTo(T);
    const dv = B.clone().sub(T).normalize();
    const F = this.stage.free;
    const ring = (parseFloat(document.documentElement.style.getPropertyValue('--ui')) || 14) * 1.1;
    const corners = [];
    for (const x of [tb.min.x, tb.max.x])
      for (const y of [tb.min.y, tb.max.y])
        for (const z of [tb.min.z, tb.max.z]) corners.push(new THREE.Vector3(x, y, z));
    let f = Math.min(ZOOM_MAX, DENSE_PX / Math.max(d0, 0.1));
    for (let it = 0; it < 24 && f > 1.01; it++) {
      // aim between the context centre and the targets' centre so the targets' box is centred at this zoom
      const k = 1 - 1 / f;
      const aim = T.clone().lerp(tc, Math.min(1, k * 1.15));
      const pose = {
        p: aim
          .clone()
          .addScaledVector(dv, dist / f)
          .toArray(),
        t: aim.toArray(),
        min: base.min / f,
        max: base.max,
      };
      const P = this.projAt(pose, corners);
      const m = 0.06;
      const ok = P.every(
        (q) =>
          q.x - ring >= F.x + F.w * m &&
          q.x + ring <= F.x + F.w * (1 - m) &&
          q.y - ring >= F.y + F.h * m &&
          q.y + ring <= F.y + F.h * (1 - m),
      );
      if (ok) {
        this.workZoom = f;
        return pose;
      }
      f = 1 + (f - 1) * 0.85;
    }
    return base;
  }
  // board work is seen from at least 40° above the board plane
  liftDir(dir, ctx) {
    const sz = ctx.getSize(new THREE.Vector3());
    const flat = sz.y < 0.35 * Math.max(sz.x, sz.z);
    const a = this.actions[this.actionIdx];
    const board =
      flat || /board|plate/.test(JSON.stringify(a?.d?.ctx || '') + (STEPS[this.stepIdx]?.focus || []).join(','));
    this.boardWork = board;
    const min = Math.sin((40 * Math.PI) / 180);
    if (!board || Math.abs(dir.y) >= min) return dir;
    const h = Math.sqrt(dir.x * dir.x + dir.z * dir.z) || 1;
    const sy = dir.y < 0 ? -min : min;
    const sh = Math.cos((40 * Math.PI) / 180);
    return new THREE.Vector3((dir.x / h) * sh, sy, (dir.z / h) * sh).normalize();
  }
}
