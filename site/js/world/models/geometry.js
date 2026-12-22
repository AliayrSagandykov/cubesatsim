// Geometry helpers: decoding the CAD pack (assets/pack.json), boxes, cylinders, merging. No particular parts.
// All sizes in millimetres.
// Must not create materials or textures (materials.js).
import * as THREE from 'three';

const b64 = (s, T) => {
  const b = atob(s);
  const u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return new T(u.buffer);
};
export function decodeGeo(d) {
  const q = b64(d.pos, Uint16Array),
    n = b64(d.nrm, Int8Array),
    ix = d.idx32 ? b64(d.idx, Uint32Array) : b64(d.idx, Uint16Array);
  const p = new Float32Array(d.nv * 3),
    nn = new Float32Array(d.nv * 3),
    uv = new Float32Array(d.nv * 2);
  for (let i = 0; i < d.nv; i++) {
    for (let k = 0; k < 3; k++) {
      p[i * 3 + k] = d.min[k] + (q[i * 3 + k] / 65535) * (d.max[k] - d.min[k]);
      nn[i * 3 + k] = n[i * 3 + k] / 127;
    }
    uv[i * 2] = (p[i * 3] + p[i * 3 + 2]) / 9;
    uv[i * 2 + 1] = p[i * 3 + 1] / 12.8; // layer lines every 0.2 mm
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(ix, 1));
  return g;
}
export function parsePack(arr) {
  const out = { meta: null, parts: {}, comps: {} };
  for (const r of arr) {
    if (r.kind === 'meta') out.meta = r;
    else if (r.kind === 'part') out.parts[r.id] = r;
    else if (r.kind === 'comp') {
      (out.comps[r.key] ||= {})[r.sub] = r;
    }
  }
  return out;
}
export function box(w, h, d, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z);
  return o;
}
export function cyl(r, h, m, x = 0, y = 0, z = 0, seg = 20, rt) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt ?? r, r, h, seg), m);
  o.position.set(x, y, z);
  return o;
}
export function cadMesh(rec, m) {
  return new THREE.Mesh(decodeGeo(rec), m);
}
// merge simple geometries (with transforms) into one non-indexed geometry → one draw call
export function mergeGeos(parts) {
  const P = [],
    N = [];
  for (const [g0, m] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    g.applyMatrix4(m);
    P.push(g.attributes.position.array);
    N.push(g.attributes.normal.array);
  }
  const cat = (arrs) => {
    const out = new Float32Array(arrs.reduce((a, x) => a + x.length, 0));
    let o = 0;
    for (const a of arrs) {
      out.set(a, o);
      o += a.length;
    }
    return out;
  };
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(cat(P), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(cat(N), 3));
  return g;
}
export function along(g) {
  return g;
}
