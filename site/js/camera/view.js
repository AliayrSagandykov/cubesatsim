// The three.js camera itself: optical centre in the middle of the free rect (view offset), flights between poses, orbit
// controls and their limits, projection and picking rays, and the exact fit of a box on the screen.
// Stage (scene.js) extends this class. Does not decide where to look — that is index.js.
import * as THREE from 'three';
import { OrbitControls } from '../../vendor/OrbitControls.js';

export class StageView {
  initControls() {
    // created after the engine registered its own pointerdown listener, so the engine can veto an orbit
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.12;
    this.controls.minDistance = 20;
    this.controls.maxDistance = 5000;
    this.controls.zoomSpeed = 0.9;
    this.controls.target.set(0, 60, 0);
    this.controls.addEventListener('change', () => {
      this.dirty = true;
    });
    // a plain tap on the stage is not a camera move: the learner has moved the camera only after a real drag / wheel
    this.controls.addEventListener('start', () => {
      this.dragging = true;
    });
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => {
      this._pd = { x: e.clientX, y: e.clientY };
    });
    c.addEventListener('pointermove', (e) => {
      if (
        this.dragging &&
        this.controls.enabled &&
        this._pd &&
        Math.hypot(e.clientX - this._pd.x, e.clientY - this._pd.y) > 4
      ) {
        this.userMoved = true;
        this.flight = null;
      }
    });
    c.addEventListener(
      'wheel',
      () => {
        if (this.controls.enabled && this.controls.enableZoom) {
          this.userMoved = true;
          this.flight = null;
        }
      },
      { passive: true },
    );
    this.controls.addEventListener('end', () => {
      this.dragging = false;
    });
    // v5: orbit about the subject centre, pinch to zoom, no panning (the pivot must stay the subject centre)
    this.controls.enablePan = false;
    this.controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };
  }
  // v4: the camera's optical centre sits in the middle of the free rect (stage area not covered by any UI)
  // v5: `r` = the free rect of the current beat (the optical centre goes to its middle, eased when it moves);
  // `fit` = the rect that stays free in every beat of the step (subjects are sized for it, so they fit in both)
  setFree(r, fit = r, animate = false) {
    this.fit = fit;
    const from = this.freeNow || r;
    this.free = r;
    if (animate && this.freeNow && !this.instant) {
      this.freeAnim = { a: { ...from }, s: 0 };
      this.dirty = true;
    } else {
      this.freeAnim = null;
      this.freeNow = { ...r };
    }
    this.resize();
  }
  resize() {
    const r = this.canvas.getBoundingClientRect();
    const w = Math.max(1, r.width),
      h = Math.max(1, r.height);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = 34;
    const f = this.freeNow && this.freeNow.w > 10 && this.freeNow.h > 10 ? this.freeNow : { x: 0, y: 0, w, h };
    const offX = Math.round(w / 2 - (f.x + f.w / 2)),
      offY = Math.round(h / 2 - (f.y + f.h / 2));
    if (offX || offY) this.camera.setViewOffset(w, h, offX, offY, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.w = w;
    this.h = h;
    this.dirty = true;
  }
  // camera pose that shows `box` filling `fill` of the free rect, looking along `dir` (unit vector target → camera)
  framePose(box, dir, fill = 0.78) {
    const f0 = this.free && this.free.w > 10 ? this.free : { x: 0, y: 0, w: this.w, h: this.h };
    const fit = this.fit && this.fit.w > 10 ? this.fit : f0;
    const f = {
      x: f0.x + (f0.w - Math.min(f0.w, fit.w)) / 2,
      y: f0.y + (f0.h - Math.min(f0.h, fit.h)) / 2,
      w: Math.min(f0.w, fit.w),
      h: Math.min(f0.h, fit.h),
    };
    // project with the END view offset (the optical centre in the middle of f0), not the one still easing
    const FN = this.freeNow;
    this.freeNow = f0;
    this.resize();
    const c = box.getCenter(new THREE.Vector3());
    const cam = this.camera;
    const P0 = cam.position.clone(),
      Q0 = cam.quaternion.clone();
    const corners = [];
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) corners.push(new THREE.Vector3(x, y, z));
    const cx = f.x + f.w / 2,
      cy = f.y + f.h / 2;
    // the box's half-extent around the free-rect centre, as a fraction of the free rect, seen from distance d
    const scale = (d) => {
      cam.position.copy(c).addScaledVector(dir, d);
      cam.lookAt(c);
      cam.updateMatrixWorld(true);
      let s = 0;
      for (const v of corners) {
        const q = v.clone().applyMatrix4(cam.matrixWorldInverse);
        if (q.z > -1) return 1e9;
        const p = this.project(v);
        s = Math.max(s, (2 * Math.abs(p.x - cx)) / f.w, (2 * Math.abs(p.y - cy)) / f.h);
      }
      return s;
    };
    // the extent shrinks monotonically with distance: bisection gives the exact distance for `fill`
    let lo = 1,
      hi = 6000;
    for (let it = 0; it < 40; it++) {
      const m = (lo + hi) / 2;
      if (scale(m) > fill) lo = m;
      else hi = m;
    }
    let d = Math.min(5000, hi);
    // perspective makes the projected box lopsided around its 3D centre: shift the aim so the projected box itself is
    // centred, then refit the distance (two rounds are enough)
    for (let round = 0; round < 6; round++) {
      cam.position.copy(c).addScaledVector(dir, d);
      cam.lookAt(c);
      cam.updateMatrixWorld(true);
      let x0 = 1e9,
        x1 = -1e9,
        y0 = 1e9,
        y1 = -1e9;
      for (const v of corners) {
        const p = this.project(v);
        x0 = Math.min(x0, p.x);
        x1 = Math.max(x1, p.x);
        y0 = Math.min(y0, p.y);
        y1 = Math.max(y1, p.y);
      }
      const dx = (x0 + x1) / 2 - cx,
        dy = (y0 + y1) / 2 - cy;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) break;
      const k = (2 * d * Math.tan((cam.fov * Math.PI) / 360)) / this.h;
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0),
        up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      c.addScaledVector(right, dx * k).addScaledVector(up, -dy * k);
      lo = 1;
      hi = 6000;
      for (let it = 0; it < 40; it++) {
        const m = (lo + hi) / 2;
        if (scale(m) > fill) lo = m;
        else hi = m;
      }
      d = Math.min(5000, hi);
    }
    cam.position.copy(P0);
    cam.quaternion.copy(Q0);
    cam.updateMatrixWorld(true);
    this.freeNow = FN;
    this.resize();
    return { p: c.clone().addScaledVector(dir, d).toArray(), t: c.toArray() };
  }
  // camera flight. pose = {p:[x,y,z], t:[x,y,z]}
  fly(pose, dur = 0.9) {
    if (!pose) return;
    const p = new THREE.Vector3(...pose.p),
      t = new THREE.Vector3(...pose.t);
    if (dur <= 0 || this.instant) {
      this.camera.position.copy(p);
      this.controls.target.copy(t);
      this.controls.update();
      this.flight = null;
      this.dirty = true;
      return;
    }
    this.flight = { p0: this.camera.position.clone(), t0: this.controls.target.clone(), p1: p, t1: t, s: 0, dur };
    this.dirty = true;
  }
  finishFlight() {
    if (this.flight) {
      this.camera.position.copy(this.flight.p1);
      this.controls.target.copy(this.flight.t1);
      this.flight = null;
      this.controls.update();
      this.dirty = true;
    }
  }
  // one frame of a running flight / of the optical centre easing to a new free rect; true while something moves
  tickView(dt) {
    let active = false;
    if (this.flight) {
      const f = this.flight;
      f.s = Math.min(1, f.s + dt / f.dur);
      const e = f.s < 0.5 ? 4 * f.s ** 3 : 1 - (-2 * f.s + 2) ** 3 / 2;
      this.camera.position.lerpVectors(f.p0, f.p1, e);
      this.controls.target.lerpVectors(f.t0, f.t1, e);
      if (f.s >= 1) this.flight = null;
      active = true;
    }
    if (this.freeAnim) {
      const A = this.freeAnim;
      A.s = Math.min(1, A.s + dt / 0.45);
      const e = A.s < 0.5 ? 4 * A.s ** 3 : 1 - (-2 * A.s + 2) ** 3 / 2;
      this.freeNow = {
        x: A.a.x + (this.free.x - A.a.x) * e,
        y: A.a.y + (this.free.y - A.a.y) * e,
        w: A.a.w + (this.free.w - A.a.w) * e,
        h: A.a.h + (this.free.h - A.a.h) * e,
      };
      if (A.s >= 1) {
        this.freeAnim = null;
        this.freeNow = { ...this.free };
      }
      this.resize();
      active = true;
    }
    return active;
  }
  finishView() {
    if (this.freeAnim) {
      this.freeAnim = null;
      this.freeNow = { ...this.free };
      this.resize();
    }
    if (this.flight) {
      this.camera.position.copy(this.flight.p1);
      this.controls.target.copy(this.flight.t1);
      this.flight = null;
    }
  }
  project(v) {
    const p = v.clone().project(this.camera);
    return { x: ((p.x + 1) / 2) * this.w, y: ((1 - p.y) / 2) * this.h, z: p.z, behind: p.z > 1 };
  }
  ray(x, y) {
    const r = new THREE.Raycaster();
    r.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, -(y / this.h) * 2 + 1), this.camera);
    return r;
  }
}
