// Power parts: BMS board, charging socket, switch, 18650 cell, contact spring.
// All sizes in millimetres, origin as described at each function.
// Must not contain wires or poses.
import * as THREE from 'three';
import { CONFIG } from '../../config.js';
import { box, cyl } from './geometry.js';
import { mats, canvasTex, txt } from './materials.js';

export function bmsBoard() {
  const M = mats();
  const g = new THREE.Group();
  const { len, h } = CONFIG.pack.bms;
  // local: X along the face, Y up, Z = outward normal. Origin: centre of the back face.
  g.add(box(len, h, 1.6, M.green, 0, 0, 0.8));
  const pads = CONFIG.pack.bmsPads;
  const tex = canvasTex(512, Math.round((512 * h) / len), (c, W, H) => {
    const s = W / len;
    const cy = CONFIG.pack.bms.y;
    for (const [k, [ps, py]] of Object.entries(pads)) {
      const x = (ps + len / 2) * s,
        y = (h / 2 - (py - cy)) * s;
      c.fillStyle = '#d9c37a';
      c.fillRect(x - 1.6 * s, y - 1.4 * s, 3.2 * s, 2.8 * s);
      const lab = k === 'P-' ? 'P−' : k;
      const above = k.startsWith('P') ? 0 : 1;
      txt(
        c,
        lab,
        x + (k.startsWith('P') ? 4.6 * s : 0),
        above ? y + 3.4 * s : y,
        2.1 * s,
        '#fff',
        k.startsWith('P') ? 'left' : 'center',
        900,
      );
    }
    txt(c, 'BMS 3S', W * 0.36, H * 0.8, 2.6 * s, '#fff');
    txt(c, '12.6V 40A', W * 0.36, H * 0.93, 1.6 * s, '#cfe9d8', 'center', 700);
  });
  const f = new THREE.Mesh(
    new THREE.PlaneGeometry(len, h),
    new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  f.position.z = 1.62;
  g.add(f);
  for (let i = 0; i < 4; i++) g.add(box(4.5, 3.6, 1.1, M.chip, -6 + i * 6.2, -2.2, 2.15));
  for (let i = 0; i < 6; i++)
    g.add(box(1.6, 0.8, 0.5, new THREE.MeshStandardMaterial({ color: 0x2b2b2b }), -12 + i * 3, 3.5, 1.85));
  return g;
}
export function dcJack() {
  const M = mats();
  const g = new THREE.Group(); // origin: plate top surface at the hole centre
  g.add(cyl(4.4, 10, M.plastic, 0, -3, 0, 28));
  const nut = cyl(5.6, 1.6, M.tin, 0, 0.8, 0, 6);
  g.add(nut);
  const term = new THREE.Group();
  term.position.set(-2.4, 2.0, 0);
  term.add(box(9, 8.6, 11, M.termGreen, 0, 4.3, 0));
  for (const z of [-2.75, 2.75]) {
    const s = cyl(1.5, 0.8, M.tin, 0, 8.9, z, 16);
    term.add(s);
    term.add(box(2.4, 0.3, 0.45, M.plastic, 0, 9.3, z));
    term.add(box(1.2, 3.2, 3.6, M.plastic, 4.55, 3.4, z));
  }
  g.add(term);
  const tex = canvasTex(128, 128, (c) => {
    txt(c, '+', 40, 64, 70, '#fff');
    txt(c, '−', 92, 64, 70, '#fff');
  });
  const f = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 9),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  f.rotation.y = -Math.PI / 2;
  f.position.set(-4.56, 4.6, 0);
  term.add(f);
  return g;
}
export function rockerSwitch() {
  const M = mats();
  const g = new THREE.Group(); // origin: plate top at slot centre; legs up
  g.add(box(8, 11, 13, M.plastic, 0, 5.5 - 1, 0));
  const rocker = box(7, 3, 11.5, M.red, 0, -6.8, 0);
  rocker.name = 'rocker';
  g.add(rocker);
  g.userData.rocker = rocker;
  g.add(box(10, 1.2, 15, M.plastic, 0, -6.0 + 0.6 - 0.6, 0));
  const legs = [];
  for (const z of [-3.2, 3.2]) {
    const l = box(0.8, 6, 3, M.tin, 0, 12.5, z);
    g.add(l);
    legs.push(l);
  }
  g.userData.legs = legs;
  return g;
}
export function cell18650() {
  const M = mats();
  const g = new THREE.Group(); // origin: centre; + end at +Y
  const tex = canvasTex(512, 256, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#1d6fd8');
    gr.addColorStop(1, '#1a55b5');
    c.fillStyle = gr;
    c.fillRect(0, 0, W, H);
    for (const off of [0, W / 2]) {
      txt(c, 'LiitoKala', off + W / 4, H * 0.42, 40, '#fff', 'center', 900, -Math.PI / 2);
      txt(c, '18650 3400mAh', off + W / 4 + 44, H * 0.5, 22, '#d8e6ff', 'center', 700, -Math.PI / 2);
    }
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.fillRect(0, 0, W, 10);
    c.fillRect(0, H - 10, W, 10);
    txt(c, '+', W * 0.04, 30, 30, '#fff');
    txt(c, '+', W * 0.54, 30, 30, '#fff');
  });
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(9.2, 9.2, 63.6, 36, 1, true),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 }),
  );
  g.add(body);
  const plus = new THREE.Group();
  plus.position.y = 31.8;
  plus.add(cyl(8.6, 0.8, M.tin, 0, 0.3, 0, 36));
  // notches around the edge of the flat plus end (LiitoKala: no raised nub)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const n = box(2.2, 0.9, 1.2, M.plastic, Math.cos(a) * 7.4, 0.45, Math.sin(a) * 7.4);
    n.rotation.y = -a;
    plus.add(n);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(8.9, 0.5, 8, 36), M.white);
  ring.rotation.x = Math.PI / 2;
  plus.add(ring);
  g.add(plus);
  const minus = cyl(9.0, 0.7, M.tin, 0, -32.1, 0, 36);
  g.add(minus);
  return g;
}
export function spring(r = 5, h = 6) {
  const pts = [];
  for (let i = 0; i <= 5 * 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pts.push(
      new THREE.Vector3(
        Math.cos(a) * r * (1 - (i / 240) * 0.4),
        (i / 120) * h,
        Math.sin(a) * r * (1 - (i / 240) * 0.4),
      ),
    );
  }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.45, 6), mats().tin);
}
