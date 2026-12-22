// Materials, textures drawn on a canvas (labels on boards), contact shadows. No shapes of particular parts.
// One set of materials is made once (mats()) and shared by all parts.
// Must not know about the state of the world.
import { MEANS } from '../../config.js';
import * as THREE from 'three';

const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
function stripeTexture() {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 64;
  const g = c.getContext('2d');
  for (let y = 0; y < 64; y++) {
    const v = 128 + (y % 2 ? 50 : -50);
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(0, y, 4, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
let _M = null;
export function mats() {
  if (_M) return _M;
  const layer = stripeTexture();
  const S = (o) => new THREE.MeshStandardMaterial(o);
  _M = {
    printed: S({
      color: 0x17181c,
      roughness: 0.62,
      metalness: 0.0,
      bumpMap: layer,
      bumpScale: 0.6,
      side: THREE.DoubleSide,
    }),
    printedPlain: S({ color: 0x17181c, roughness: 0.6, metalness: 0.0 }),
    steel: S({ color: 0xcfd3da, roughness: 0.3, metalness: 1.0 }),
    plexi: new THREE.MeshPhysicalMaterial({
      color: 0xe6f6ff,
      roughness: 0.04,
      metalness: 0,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    film: S({
      color: 0x8fb3cc,
      roughness: 0.85,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    pcb: S({ color: 0x1846c4, roughness: 0.45, metalness: 0.05, side: THREE.DoubleSide }),
    pcbEdge: S({ color: 0x1b3f9a, roughness: 0.6 }),
    green: S({ color: 0x167a43, roughness: 0.45 }),
    blackPcb: S({ color: 0x15171c, roughness: 0.45 }),
    chip: S({ color: 0x1a1b1f, roughness: 0.5 }),
    shield: S({ color: 0xc7ccd3, roughness: 0.28, metalness: 1 }),
    pinMetal: S({ color: 0xd9c37a, roughness: 0.3, metalness: 1 }),
    tin: S({ color: 0xdfe3e8, roughness: 0.2, metalness: 1 }),
    plastic: S({ color: 0x111214, roughness: 0.55 }),
    solder: S({ color: 0xe3e7ec, roughness: 0.12, metalness: 1 }),
    cold: S({ color: 0x8d939c, roughness: 0.78, metalness: 0.55 }),
    flux: S({
      color: 0xf0b84a,
      roughness: 0.02,
      metalness: 0.0,
      transparent: true,
      opacity: 0.8,
      emissive: 0x5a3a00,
      emissiveIntensity: 0.6,
    }),
    copper: S({ color: 0xd6803f, roughness: 0.35, metalness: 1 }),
    brass: S({ color: 0xc9a24a, roughness: 0.3, metalness: 1 }),
    termGreen: S({ color: 0x1f9e55, roughness: 0.5 }),
    ceramic: S({ color: 0xe8e1cf, roughness: 0.7 }),
    rubber: S({ color: 0x202226, roughness: 0.8 }),
    red: S({ color: 0xd8262a, roughness: 0.45 }),
    white: S({ color: 0xeef0f4, roughness: 0.5 }),
    ghost: new THREE.MeshBasicMaterial({ color: MEANS.act, transparent: true, opacity: 0.45, depthWrite: false }),
    ghostEdge: new THREE.LineBasicMaterial({ color: 0xffe36a, transparent: true, opacity: 0.95 }),
    ghostBad: new THREE.MeshBasicMaterial({ color: MEANS.info, transparent: true, opacity: 0.28, depthWrite: false }),
  };
  return _M;
}
export function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  return t;
}
const FONT = (w, px) => `${w} ${px}px Lato, "URW Gothic", sans-serif`;
export function txt(g, s, x, y, px, color = '#fff', align = 'center', weight = 900, rot = 0) {
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  g.font = FONT(weight, px);
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(s, 0, 0);
  g.restore();
}
// top-face decal plane (y up), size w×d, slightly above y
export function decal(tex, w, d, y = 0.02, x = 0, z = 0) {
  const m = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    roughness: 0.5,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
  o.rotation.x = -Math.PI / 2;
  o.position.set(x, y, z);
  o.renderOrder = 2;
  return o;
}
export function siliconeMat() {
  const tex = canvasTex(1024, 1024, (c, W, H) => {
    c.fillStyle = '#1e9cc4';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.16)';
    c.lineWidth = 2;
    for (let i = 0; i <= W; i += 64) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, H);
      c.stroke();
      c.beginPath();
      c.moveTo(0, i);
      c.lineTo(W, i);
      c.stroke();
    }
    c.strokeStyle = 'rgba(255,255,255,.32)';
    c.lineWidth = 3;
    for (let k = 0; k < 6; k++) {
      c.strokeRect(70 + k * 26, 700 + k * 6, 40, 40);
      c.beginPath();
      c.arc(820 + k * 30, 140, 10 + k * 3, 0, 7);
      c.stroke();
    }
    for (let k = 0; k < 12; k++) {
      c.beginPath();
      c.arc(860, 760, 20 + k * 12, Math.PI * 1.1, Math.PI * 1.6);
      c.stroke();
    }
    c.font = '700 26px Lato, sans-serif';
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.fillText('SOLDERING MAT · 500 °C', 70, 980);
  });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, metalness: 0 });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(560, 560), m);
  o.rotation.x = -Math.PI / 2;
  o.position.y = -0.05;
  return o;
}
export function contactShadow(r = 120, op = 0.45) {
  const tex = canvasTex(256, 256, (c, W) => {
    const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
    g.addColorStop(0, `rgba(0,0,20,${op})`);
    g.addColorStop(1, 'rgba(0,0,20,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, W);
  });
  const o = new THREE.Mesh(
    new THREE.PlaneGeometry(r * 2, r * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  o.rotation.x = -Math.PI / 2;
  o.position.y = 0.02;
  o.renderOrder = -1;
  return o;
}
