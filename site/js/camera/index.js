// The camera director: WHEN the camera moves and to which pose. Everything that decides where the camera looks is in
// site/js/camera/; the engine, the UI and the view cube only report what happened.
//
// The rules (docs/history/CHANGES_v5.md §2 and the lead's reviews):
//  1. Step pose: the step's whole subject, seen from the authored direction (cameras.js), centred in the free part of the
//     screen at 86 % of it. It is used for the opening dialogue, for a finished step and for free build.
//  2. Action pose: when the work of an action starts, one gentle ease to its context box — the part or assembly the action
//     works on plus every target, ghost and loose part — at 80 % of the free rect as it is drawn for this action.
//     Work on a board is seen from at least 40° above it.
//  3. Dense targets only: neighbours closer than 16 px at that pose → zoom toward them until they are 16 px apart, at most
//     2.2×, and never so far that a target leaves the free rect. Otherwise the zoom is exactly 1.
//  4. The camera moves only on: a step change, a new action, a subject that changed size or no longer fits (layout, resize),
//     a detail focus (at most half of the rect, eases back), Home, a click on the view cube, the learner's own orbit / zoom.
//     Never on a tap, a dialogue line or a button.
//  5. After the learner has moved the camera it stays theirs until the action or the step changes, or Home is pressed.
//     The orbit turns around the subject's centre, which stays in the middle of the free rect (view.js).
//  6. View cube: the aligned view of the whole context box, zoom 1. Home: the action pose with its zoom while an action is
//     active, the step pose otherwise.
// Files: cameras.js (all numbers and authored directions) → base.js (state) → subject.js (what) → pose.js (where) →
// index.js (when); view.js is the other half: view offset, flights and orbit limits of the three.js camera.
import { MEANS } from '../config.js';
import * as THREE from 'three';
import { STEPS } from '../data/index.js';
import { FIXED, CAM_FILL, CAM_ACT, CAM_DETAIL } from './cameras.js';
import { visBox } from './subject.js';
import { CameraPose } from './pose.js';
import { gtimeout, gclear } from '../clock.js';

// what the main menu names: subsystem, part, side of the label
const MENU_PARTS = [
  ['structure', 'plate_top', -1],
  ['sensors', 'board3', 1],
  ['radio', 'board2', -1],
  ['brain', 'board1', 1],
  ['power', 'pack', -1],
];
const ASK_TYPES = new Set(['check', 'predict', 'flightquiz', 'safety']); // questions keep the pose of the action before them

export class CameraDirector extends CameraPose {
  // ---- what the engine and the UI report
  // leaving a step: forget everything that belonged to it
  reset() {
    this.camExtra = null;
    this.actionBox = null;
    this.detailBox = null;
    this.camKey = null;
    gclear(this._detailT);
  }
  // entering step `s` (its actions `defs`, the first `action` of them already done): take the authored direction
  stepEnter(s, defs, action) {
    const camA =
      action > 0
        ? defs
            .slice(1, Math.min(action + 1, defs.length))
            .filter((a, k) => a.type !== 'flip' || k < action - 1)
            .reverse()
            .find((a) => a.cam)?.cam
        : null;
    this.camSrc = camA || s.cam;
    this.stage.userMoved = false;
    this.detailBox = null;
  }
  // the step's world, first action and layout are in place
  stepReady(working, dur) {
    this.actionBox = working ? this.workBox() : null;
    this.camBase(dur);
  }
  // the step is complete: its subject may have changed size (satellite closed, part mounted) — refit once
  stepFinished() {
    this.actionBox = null;
    this.camExtra = null;
    this.camBase(0.9);
  }
  // the opening dialogue is over: ease to the action pose
  workBegins() {
    if (this.actionBox && !this.stage.userMoved) this.camBase(0.8);
  }
  // the action turned its part over: look from its authored direction
  redirect(cam) {
    this.camSrc = cam;
    this.stage.userMoved = false;
    this.camBase(0.8);
  }
  // a place that is not a step: menu, Inspect, free-build overview, power-on
  fixed(name, dur) {
    this.stage.fly(FIXED[name], dur);
  }
  // main menu: the floating satellite fitted into the free part of the screen, and where its parts are on the screen
  menuPose() {
    const box = visBox(this.world.sat, new THREE.Box3());
    if (box.isEmpty()) return;
    const f = FIXED.menu;
    // the zoom limits of the step that was left do not apply here
    this.stage.controls.minDistance = 1;
    this.stage.controls.maxDistance = 1e5;
    this.stage.fly(this.camFit(box, this.camDirOf(f), 0.92), 0);
    this.stage.dirty = true;
  }
  menuParts() {
    // (empty while the menu is being entered: the satellite of the game has not made room for the finished one yet)
    return MENU_PARTS.flatMap(([id, part, side]) => {
      const b = visBox(this.world.o3(part), new THREE.Box3());
      if (b.isEmpty()) return [];
      const r = this.projBox(b, false);
      return { id, side, x0: r.x0, x1: r.x1, y: (r.y0 + r.y1) / 2 };
    });
  }
  // a new action takes its own authored direction if it has one
  // v5b: every action with targets gets its own working pose: the action's working subject (its targets plus a
  // margin, or the part it acts on) fitted and centred; questions and dials keep the previous pose
  camAction(def) {
    if (def.cam && def.type !== 'flip') this.camSrc = def.cam;
    const wb = this.workBox();
    if (wb || (!ASK_TYPES.has(def.type) && def.type !== 'dial')) this.actionBox = wb;
    this.stage.userMoved = false; // a learner's own orbit is kept until the action changes
    this.camBase(0.9, true);
  }
  camEnsureTargets(dur) {
    const tb = this.targetsBox();
    if (tb && !this.camFits(tb, 0.03)) {
      this.camExtra = (this.camExtra || new THREE.Box3()).union(tb);
      this.camBase(dur, true);
    }
  }
  // v5: a set of options (ghosts) must be in view: refit the base pose around subject + options only if needed
  frameBox(box) {
    if (this.actionBox) {
      this.actionBox.union(box);
      if (!this.camFits(this.actionBox, 0.06)) this.camBase(0.8, true);
      return;
    }
    if (!this.camFits(box, 0.04)) {
      this.camExtra = (this.camExtra || new THREE.Box3()).union(box);
      this.camBase(0.8);
    }
  }
  // the free rect changed (layout / resize): the view offset keeps the pivot centred; refit only if the subject no longer fits
  onFreeChange(force) {
    if (this.inspect || this.mode === 'menu' || !(this.mode === 'guided' || this.sbxTask || this.mode === 'sandbox'))
      return;
    if (this.stage.userMoved || this.stage.dragging) return;
    if (this.detailBox) {
      const k = this.camKey;
      this.camKey = null;
      this.camDetail(this.detailBox);
      if (this.camKey !== k) this.stage.finishFlight?.();
      return;
    }
    const box = this.workActive() || this.stepSubject();
    if (!box) return;
    const wk = this.workActive();
    let small = false;
    if (wk && (this.workZoom || 1) <= 1.001) {
      const r = this.projBox(box, true);
      const F = this.stage.free;
      const f = Math.max((r.x1 - r.x0) / F.w, (r.y1 - r.y0) / F.h);
      small = f < 0.72 || f > 0.84;
    }
    if (force || small || !this.camFits(box, 0.06) || !this.camCentred(box, wk ? 0.04 : 0.08) || !this.basePose) {
      this.camBase(wk && !force ? 0.45 : 0, true);
    }
  }

  // ---- poses
  camBase(dur = 0.9, force = false) {
    if ((this.inspect && !force) || this.mode === 'menu' || !STEPS[this.stepIdx]) return;
    if (!force && (this.stage.dragging || this.stage.userMoved)) return;
    const act = this.workActive();
    const box = act || this.stepSubject();
    if (!box) return;
    if (!act) {
      this.boardWork = false;
      this.workZoom = 1;
    }
    const dir = this.camDirOf(this.camSrc || STEPS[this.stepIdx].cam);
    const st = this.stage;
    const fit0 = st.fit;
    if (act) st.fit = st.free; // the work pose fills the work layout's rect as drawn
    const pose = act ? this.workPose(box, this.liftDir(dir, box)) : this.camFit(box, dir, CAM_FILL);
    st.fit = fit0;
    this.basePose = pose;
    this.baseOf = { act, zoom: this.workZoom || 1, free: st.free, fit: st.fit };
    this.focusBox = box;
    this.detailBox = null;
    this.camApply(pose, dur);
    this.camKey = 'base';
  }
  camApply(pose, dur) {
    const c = this.stage.controls;
    c.minDistance = Math.min(pose.min, new THREE.Vector3(...pose.p).distanceTo(new THREE.Vector3(...pose.t)));
    c.maxDistance = pose.max;
    this.stage.fly(pose, this.test ? 0 : dur);
  }

  // ---- detail focus
  // a gentle detail move: the detail centred, at most ~50 % of the free rect, parent still around it; eases back later
  camDetail(box, holdS = 0) {
    if (!box || this.inspect || this.stage.dragging || this.stage.userMoved) return;
    const key = box.min
      .toArray()
      .concat(box.max.toArray())
      .map((v) => v.toFixed(1))
      .join(',');
    if (this.camKey === key) return;
    this.camKey = key;
    const dir = this.stage.camera.position.clone().sub(this.stage.controls.target).normalize();
    const pose = this.camFit(box, dir, CAM_DETAIL);
    this.detailBox = box;
    this.focusBox = box;
    this.camApply(pose, 0.8);
    gclear(this._detailT);
    if (holdS > 0) this._detailT = gtimeout(() => this.camBack(), holdS * 1000);
  }
  camBack() {
    gclear(this._detailT);
    if (!this.detailBox || this.stage.userMoved || this.stage.dragging) return;
    this.detailBox = null;
    if (this.basePose) {
      this.focusBox = this.stepSubject();
      this.camApply(this.basePose, 0.8);
      this.camKey = 'base';
    }
  }
  // detail on one object, eases back after 2.4 s
  focusOn(id) {
    const o = this.world.o3(id);
    if (!o) return;
    const box = visBox(o, new THREE.Box3());
    if (box.isEmpty()) return;
    this.camDetail(box, 2.4);
    const off = this.fx.highlight([id], MEANS.info);
    gtimeout(off, 2200);
  }

  // ---- Home and the view cube
  // Home: the action pose exactly as it was set (with its zoom) while an action is active, else the step pose
  recentre() {
    this.stage.userMoved = false;
    this.detailBox = null;
    const act = this.workActive(),
      b = this.baseOf,
      st = this.stage;
    if (act && b && b.act === act && b.free === st.free && b.fit === st.fit && !this.inspect) {
      this.workZoom = b.zoom;
      this.focusBox = act;
      this.camApply(this.basePose, 0.8);
      this.camKey = 'base';
      return;
    }
    this.camBase(0.8, true);
  }
  // v5 view cube: fly to the view along `dir` (target → camera) of the current subject, fitted and centred
  camView(dir) {
    const act = this.workActive();
    const box = act || this.stepSubject();
    if (!box) return;
    const st = this.stage;
    const fit0 = st.fit;
    if (act) st.fit = st.free;
    const pose = this.camFit(box, dir, act ? CAM_ACT : CAM_FILL);
    this.workZoom = 1;
    st.fit = fit0;
    this.detailBox = null;
    this.focusBox = box;
    gclear(this._detailT); // always the whole box, never zoomed (Home goes back to the action pose with its zoom)
    this.camApply(pose, this.test ? 0 : 0.8);
    this.stage.userMoved = true;
    this.camKey = 'view';
  }
  // a face / edge / corner of the view cube, given as the sum of its face normals
  cubeView(n) {
    const d = new THREE.Vector3(...n).normalize();
    if (Math.abs(d.y) > 0.999) d.z += 0.0004;
    d.normalize(); // straight up / down: keep a defined azimuth
    this.camView(d);
  }
  // dragging the view cube
  orbitBy(dx, dy) {
    const st = this.stage;
    const c = st.controls;
    const off = st.camera.position.clone().sub(c.target);
    const s = new THREE.Spherical().setFromVector3(off);
    s.theta -= dx * 0.012;
    s.phi = Math.min(Math.PI - 0.01, Math.max(0.01, s.phi - dy * 0.012));
    off.setFromSpherical(s);
    st.flight = null;
    st.camera.position.copy(c.target).add(off);
    st.camera.lookAt(c.target);
    st.userMoved = true;
    c.update();
    st.dirty = true;
  }
}
