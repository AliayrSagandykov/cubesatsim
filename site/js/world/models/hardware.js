// Small hardware: M3 screws, jumper wire housings, solder joint shapes, USB cable.
// Geometry is made once and shared by all copies.
// Must not contain positions (world/frame.js, world/joints.js).
import * as THREE from 'three';
import { box, mergeGeos } from './geometry.js';
import { mats } from './materials.js';

let _screwGeo = null;
export function screwM3({ selfTap = false } = {}) {
  const M = mats();
  if (!_screwGeo) {
    const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
    _screwGeo = mergeGeos([
      [new THREE.CylinderGeometry(2.8, 2.8, 1.8, 20), T(0, 0.9, 0)],
      [new THREE.BoxGeometry(3.6, 0.5, 0.6), T(0, 1.85, 0)],
      [new THREE.BoxGeometry(0.6, 0.5, 3.6), T(0, 1.85, 0)],
      [new THREE.CylinderGeometry(1.4, 1.4, 8, 10), T(0, -4, 0)],
    ]);
  }
  const g = new THREE.Group();
  g.add(
    new THREE.Mesh(
      _screwGeo,
      selfTap ? M.tin : new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.4, metalness: 0.6 }),
    ),
  );
  return g;
}
export function usbCable() {
  const M = mats();
  const g = new THREE.Group();
  g.add(box(8.4, 2.6, 7, M.shield, 0, 0, 3.5));
  g.add(box(11, 6, 18, new THREE.MeshStandardMaterial({ color: 0x1b1c20, roughness: 0.6 }), 0, 0, 7 + 9));
  const pts = [
    new THREE.Vector3(0, 0, 25),
    new THREE.Vector3(0, -6, 45),
    new THREE.Vector3(10, -40, 60),
    new THREE.Vector3(30, -90, 80),
  ];
  g.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 2, 8),
      new THREE.MeshStandardMaterial({ color: 0x1b1c20, roughness: 0.7 }),
    ),
  );
  return g;
}
export function dupontHousing() {
  const M = mats();
  return box(2.5, 10, 2.5, M.plastic, 0, 5, 0);
}
let _jg = null;
export function jointGeos() {
  if (_jg) return _jg;
  _jg = {
    cone: new THREE.CylinderGeometry(0.42, 1.05, 1.15, 16).translate(0, 0.58, 0),
    blob: new THREE.SphereGeometry(0.95, 16, 10).translate(0, 0.65, 0),
    bead: new THREE.SphereGeometry(0.55, 12, 8).translate(0.55, 0.9, 0.3),
    flux: new THREE.CylinderGeometry(1.25, 1.25, 0.12, 16).translate(0, 0.06, 0),
    ring: new THREE.RingGeometry(0.5, 1.0, 16).rotateX(-Math.PI / 2).translate(0, 0.02, 0),
    pad: new THREE.CylinderGeometry(1.0, 1.0, 0.06, 16).translate(0, 0.03, 0),
  };
  return _jg;
}
