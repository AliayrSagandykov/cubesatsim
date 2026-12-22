// World, part 1: the registry of all objects (id → 3D object with its poses, layer, explode offset) and measures shared by
// the other parts. Must not contain a particular part of the satellite.
// Numbers that come from the CAD or the kit are in config.js, not here.
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import * as MD from './models/index.js';

export const D2R = Math.PI / 180;
export const C = CONFIG;
export const B1 = C.board1;
export const PK = C.pack;
// face-local helper for the BMS side of the battery block: s along the face, y height, o outward offset
export function F(s, y, o = 0) {
  const f = PK.face;
  return [f.c[0] + s * f.dir[0] + o * f.n[0], y, f.c[1] + s * f.dir[1] + o * f.n[1]];
}
export const lmPad = (k) => {
  const p = PK.lm.pads[k];
  return [p[0], PK.lm.y + 0.15, p[1]];
};
export const jackTerm = (sign) => [C.bottom.jack.c[0] + 2.15, 11.4, C.bottom.jack.c[1] + (sign === '+' ? -2.75 : 2.75)];
export const swLeg = (i) => [C.bottom.sw.c[0], 15.2, C.bottom.sw.c[1] + (i === 1 ? -3.2 : 3.2)];
export class WorldBase {
  constructor(scene, pack) {
    this.scene = scene;
    this.pack = pack;
    this.M = MD.mats();
    this.objs = new Map();
    this.joints = new Map();
    this.wires = new Map();
    this.dests = new Map();
    this.root = new THREE.Group();
    scene.add(this.root);
    this.sat = new THREE.Group();
    this.sat.name = 'sat';
    this.root.add(this.sat);
    this.focus = null;
    this.explode = 0;
    this.layerHidden = new Set();
    this.netFocus = null;
    this.version = 'pads';
    this.build();
    this.ws = this.initialState();
  }
  add(
    id,
    obj3d,
    { poses = {}, layer = 'misc', pick = true, info = id, explode = null, start = 'sat', visible = false } = {},
  ) {
    obj3d.name = id;
    const rec = { id, o: obj3d, poses, layer, info, explode, start, visible, pickable: pick };
    obj3d.traverse((m) => {
      m.userData.objId = m.userData.objId || id;
    });
    this.objs.set(id, rec);
    return rec;
  }
  cad(id, partId, mat, opts = {}) {
    const d = this.pack.parts[partId];
    const g = MD.decodeGeo(d);
    const c = [(d.min[0] + d.max[0]) / 2, (d.min[1] + d.max[1]) / 2, (d.min[2] + d.max[2]) / 2];
    g.translate(-c[0], -c[1], -c[2]);
    const mesh = new THREE.Mesh(g, mat);
    const grp = new THREE.Group();
    grp.add(mesh);
    const poses = Object.assign({ sat: { parent: opts.parent || 'sat', p: c } }, opts.poses || {});
    return this.add(id, grp, { ...opts, poses });
  }
  get(id) {
    return this.objs.get(id);
  }
  o3(id) {
    if (id === 'sat') return this.sat;
    const r = this.objs.get(id);
    return r ? r.o : null;
  }
}
