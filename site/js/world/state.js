// World, last part: the state (poses, joints, wires, screws, flags) and bringing the picture in line with it.
// apply(op) is the only way to change the state; the operations are listed there. Must not know steps or actions.
// This class has all the parts above it: base → boards → pack → frame → bench → joints → wires.
import * as THREE from 'three';
import * as MD from './models/index.js';
import { D2R, C } from './base.js';
import { WorldWires } from './wires.js';

export class World extends WorldWires {
  initialState() {
    const ws = {
      vis: {},
      pose: {},
      wire: {},
      wend: {},
      joint: {},
      flux: {},
      screw: {},
      flags: {
        switchOn: false,
        usb: false,
        ufl: false,
        level: 'medium',
        version: 'pads',
        volt: C.volt.start,
        iron: C.iron.start,
        filmYp: true,
        filmYm: true,
        xray: false,
        cellsIn: 0,
      },
    };
    for (const r of this.objs.values()) {
      ws.vis[r.id] = !!r.visible;
      ws.pose[r.id] = r.start in r.poses ? r.start : Object.keys(r.poses)[0] || null;
    }
    for (const w of this.wires.values()) {
      ws.wire[w.id] = null;
      ws.wend[w.id] = 'ins';
    }
    for (const j of this.joints.values()) {
      ws.joint[j.id] = j.pts.map(() => 'none');
      ws.flux[j.id] = j.pts.map(() => false);
    }
    for (const s of this.screws.keys()) ws.screw[s] = -1; // -1 hidden, 0 loose, 1 driven
    return ws;
  }
  reset() {
    this.ws = this.initialState();
    this.version = 'pads';
  }
  // ops: arrays like ['show', id...], ['pose', id, name], ...
  apply(op) {
    const ws = this.ws;
    const [k, ...a] = op;
    switch (k) {
      case 'show':
        a.forEach((id) => {
          ws.vis[id] = true;
        });
        break;
      case 'hide':
        a.forEach((id) => {
          ws.vis[id] = false;
        });
        break;
      case 'pose':
        ws.pose[a[0]] = a[1];
        if (a[2] !== false) ws.vis[a[0]] = true;
        break;
      case 'wire':
        ws.wire[a[0]] = a[1];
        break;
      case 'wires':
        a[0].forEach((id) => {
          ws.wire[id] = a[1];
        });
        break;
      case 'wend':
        a[1].forEach
          ? a[1].forEach((id) => {
              ws.wend[id] = a[0];
            })
          : (ws.wend[a[1]] = a[0]);
        break;
      case 'joints':
        ws.joint[a[0]] = ws.joint[a[0]].map(() => a[1]);
        break;
      case 'joint':
        ws.joint[a[0]][a[1]] = a[2];
        break;
      case 'flux':
        ws.flux[a[0]] = ws.flux[a[0]].map(() => a[1]);
        break;
      case 'screws':
        a[0].forEach((id) => {
          ws.screw[id] = a[1];
        });
        break;
      case 'set':
        ws.flags[a[0]] = a[1];
        break;
      default:
        console.error('unknown op', k);
    }
  }
  // push ws to the scene (instant)
  sync() {
    const ws = this.ws;
    this.version = ws.flags.version;
    for (const r of this.objs.values()) {
      const pn = ws.pose[r.id];
      if (pn && r.poses[pn]) this.setPose(r, r.poses[pn]);
    }
    this.updateVisibility();
    for (const js of this.joints.values()) this.syncJoints(js);
    for (const [id, s] of this.screws) {
      const v = ws.screw[id];
      s.o.visible = v >= 0 && !s.noMesh;
      s.o.position.y = s.p[1] + (v >= 1 ? 0 : v >= 0 ? 4 : 0);
    }
    // flags
    this.swRocker.rotation.x = ws.flags.switchOn ? -0.28 : 0.28;
    for (const k of ['Yp', 'Ym']) {
      const r = this.get('plexi_f2_' + k);
      r.film.visible = ws.flags['film' + k];
    }
    this.blockMat.opacity = ws.flags.xray ? 0.28 : 1;
    this.blockMat.depthWrite = !ws.flags.xray;
    this.potScrew.rotation.y = ((C.volt.start - ws.flags.volt) / C.volt.perTurn) * Math.PI * 2;
    MD.drawLCD(
      this.mm,
      ws.flags.level === 'easy' ? null : ws.flags.volt.toFixed(2),
      ws.flags.volt >= C.volt.burn,
      ws.flags.volt,
    );
    if (this.uflMesh) this.uflMesh.visible = !!ws.flags.ufl;
    this.meltGlow.material.opacity = ws.flags.melt || 0;
    this.rebuildWires();
  }
  updateVisibility() {
    const ws = this.ws;
    for (const r of this.objs.values()) {
      let v = !!ws.vis[r.id];
      if (v && this.focus && !this.inFocus(r)) v = false;
      if (v && this.layerHidden.has(r.layer)) v = false;
      r.o.visible = v;
    }
  }
  inFocus(r) {
    // focus = list of ids; an object is in focus if it or any ancestor object is listed
    let o = r.o;
    while (o && o !== this.root) {
      if (this.focus.includes(o.name)) return true;
      o = o.parent;
    }
    return false;
  }
  setFocus(list) {
    this.focus = list && list.length ? list : null;
    this.updateVisibility();
    this.rebuildWires();
  }
  setPose(r, pose, keepWorld = false) {
    const parent = pose.parent === null ? this.root : this.o3(pose.parent);
    if (!parent) {
      console.error('no parent for', r.id, pose.parent);
      return;
    }
    if (r.o.parent !== parent) parent.add(r.o);
    r.o.position.set(pose.p[0], pose.p[1], pose.p[2]);
    const rr = pose.r || [0, 0, 0];
    r.o.rotation.set(rr[0] * D2R, rr[1] * D2R, rr[2] * D2R);
    r.o.updateMatrixWorld(true);
  }
  // world matrix an object would have at a pose (for ghosts / tweens)
  poseMatrix(id, poseName) {
    const r = this.get(id);
    const pose = r.poses[poseName];
    const parent = pose.parent === null ? this.root : this.o3(pose.parent);
    parent.updateMatrixWorld(true);
    const rr = pose.r || [0, 0, 0];
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...pose.p),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rr[0] * D2R, rr[1] * D2R, rr[2] * D2R)),
      new THREE.Vector3(1, 1, 1),
    );
    return parent.matrixWorld.clone().multiply(m);
  }
  pt(p) {
    const [parent, x, y, z] = p;
    const v = new THREE.Vector3(x, y, z);
    const o = parent === null ? this.root : this.o3(parent);
    if (!o) return v;
    o.updateMatrixWorld(true);
    return o.localToWorld(v);
  }
  objCenter(id) {
    const o = this.o3(id);
    if (!o) return new THREE.Vector3();
    o.updateMatrixWorld(true);
    // v5c: the centre of what is actually drawn (hidden children — ghosts, parts not yet shown — would pull it away)
    const box = new THREE.Box3();
    o.traverseVisible((m) => {
      if (m.isMesh && !(m.material && m.material.visible === false)) box.expandByObject(m);
    });
    if (box.isEmpty()) box.setFromObject(o);
    return box.isEmpty()
      ? new THREE.Vector3().setFromMatrixPosition(o.matrixWorld)
      : box.getCenter(new THREE.Vector3());
  }
  setExplode(k) {
    this.explode = k;
    for (const r of this.objs.values()) {
      if (!r.explode) continue;
      const pn = this.ws.pose[r.id];
      const pose = r.poses[pn];
      if (!pose) continue;
      if (pn !== 'sat' && pn !== 'mounted') continue;
      this.setPose(r, pose);
      r.o.position.x += r.explode[0] * k;
      r.o.position.y += r.explode[1] * k;
      r.o.position.z += r.explode[2] * k;
      r.o.updateMatrixWorld(true);
    }
    this.rebuildWires();
  }
  setNetFocus(filter) {
    this.netFocus = filter;
    for (const w of this.wires.values()) {
      if (!w.mat) continue;
      const on = !filter || filter.nets.includes(w.net);
      w.mat.emissive = new THREE.Color(on && filter ? filter.color : 0x000000);
      w.mat.emissiveIntensity = on && filter ? 0.55 : 0;
      w.mat.transparent = !on;
      w.mat.opacity = on ? 1 : 0.15;
    }
  }
}
