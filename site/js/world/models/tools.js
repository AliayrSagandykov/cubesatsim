// Tools: soldering iron, flux syringe, screwdriver, pliers, solder, multimeter with its display.
// The multimeter display is drawn by drawLCD on its own canvas.
// Must not contain behaviour (engine/tools.js, actions/).
import * as THREE from 'three';
import { box, cyl, along } from './geometry.js';
import { mats, canvasTex, txt } from './materials.js';

export function toolIron() {
  const M = mats();
  const g = new THREE.Group();
  const tip = cyl(0.25, 6, M.tin, 0, 3, 0, 10, 1.1);
  g.add(tip);
  g.add(cyl(1.4, 28, M.shield, 0, 6 + 14, 0, 16));
  g.add(cyl(4.6, 6, M.rubber, 0, 34 + 3, 0, 20, 3));
  g.add(cyl(5.4, 52, new THREE.MeshStandardMaterial({ color: 0x1d4fd0, roughness: 0.5 }), 0, 40 + 26, 0, 24));
  g.add(cyl(3, 14, M.rubber, 0, 92 + 7, 0, 16));
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 12, 8),
    new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0 }),
  );
  g.add(glow);
  g.userData.glow = glow;
  return along(g);
}
export function toolSyringe() {
  const M = mats();
  const g = new THREE.Group();
  g.add(cyl(0.35, 10, M.tin, 0, 5, 0, 8));
  g.add(cyl(1.6, 4, new THREE.MeshStandardMaterial({ color: 0x1fa060, roughness: 0.5 }), 0, 12, 0, 12, 1));
  g.add(
    cyl(
      5,
      46,
      new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.3, transparent: true, opacity: 0.85 }),
      0,
      14 + 23,
      0,
      24,
    ),
  );
  g.add(cyl(4.4, 30, new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.3 }), 0, 14 + 16, 0, 20));
  const lab = canvasTex(256, 128, (c, W, H) => {
    c.fillStyle = '#1e9a5c';
    c.fillRect(0, 0, W, H);
    txt(c, 'RELIFE', W / 2, 40, 34, '#fff');
    txt(c, 'RL-422S-IM', W / 2, 88, 28, '#e5ffe9', 'center', 700);
  });
  const l = new THREE.Mesh(
    new THREE.CylinderGeometry(5.05, 5.05, 22, 24, 1, true),
    new THREE.MeshStandardMaterial({ map: lab, roughness: 0.5 }),
  );
  l.position.y = 40;
  g.add(l);
  g.add(cyl(6.5, 1.5, M.white, 0, 60.5, 0, 24));
  g.add(cyl(1.4, 18, M.white, 0, 70, 0, 10));
  g.add(cyl(5, 1.5, M.white, 0, 79, 0, 20));
  return g;
}
export function toolDriver() {
  const M = mats();
  const g = new THREE.Group();
  g.add(box(2.2, 0.6, 0.5, M.steel, 0, 0.3, 0));
  g.add(cyl(1.3, 50, M.steel, 0, 25, 0, 12));
  g.add(cyl(6, 44, new THREE.MeshStandardMaterial({ color: 0xf3c419, roughness: 0.45 }), 0, 50 + 22, 0, 18, 5));
  g.add(cyl(6.2, 14, M.rubber, 0, 50 + 12, 0, 18));
  g.add(cyl(5, 4, M.rubber, 0, 96, 0, 18));
  return g;
}
export function toolProbe(color) {
  const M = mats();
  const g = new THREE.Group();
  g.add(cyl(0.4, 10, M.steel, 0, 5, 0, 8, 0.15));
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.45 });
  g.add(cyl(3.2, 4, m, 0, 12, 0, 16));
  g.add(cyl(2.6, 60, m, 0, 44, 0, 16));
  return g;
}
export function toolPliers(kind) {
  const M = mats();
  const g = new THREE.Group();
  const hm1 = new THREE.MeshStandardMaterial({ color: kind === 'strip' ? 0xd8262a : 0xe0602a, roughness: 0.5 });
  const hm2 = new THREE.MeshStandardMaterial({ color: 0x1a1b20, roughness: 0.6 });
  const jaw = new THREE.Group();
  jaw.add(box(3, 16, 4, M.steel, -1.6, 8, 0));
  jaw.add(box(3, 16, 4, M.steel, 1.6, 8, 0));
  if (kind === 'strip')
    for (let i = 0; i < 4; i++) {
      const n = cyl(0.6 + i * 0.25, 4.4, M.plastic, 0, 3 + i * 2.6, 0, 10);
      n.rotation.x = Math.PI / 2;
      jaw.add(n);
    }
  g.add(jaw);
  const piv = cyl(3, 4.6, M.steel, 0, 17, 0, 16);
  piv.rotation.x = Math.PI / 2;
  g.add(piv);
  const h1 = box(5, 60, 6, hm1, -6, 48, 0);
  h1.rotation.z = -0.16;
  g.add(h1);
  const h2 = box(5, 60, 6, hm2, 6, 48, 0);
  h2.rotation.z = 0.16;
  g.add(h2);
  return g;
}
export function solderSpool() {
  const M = mats();
  const g = new THREE.Group();
  const lab = canvasTex(512, 128, (c, W, H) => {
    c.fillStyle = '#f4d000';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#1f4fbf';
    c.fillRect(0, 70, W, 58);
    txt(c, 'SANKI', W / 2, 36, 40, '#1f4fbf');
    txt(c, '60/40 · 0.6–0.8 mm', W / 2, 100, 30, '#fff', 'center', 700);
  });
  const flangeM = new THREE.MeshStandardMaterial({ map: lab, roughness: 0.5 });
  const f1 = cyl(22, 2, flangeM, 0, 1, 0, 40);
  const f2 = cyl(22, 2, flangeM, 0, 25, 0, 40);
  g.add(f1, f2);
  g.add(cyl(18, 22, M.solder, 0, 13, 0, 40));
  const hole = cyl(7, 26.2, M.plastic, 0, 13, 0, 24);
  g.add(hole);
  return g;
}
export function solderWire() {
  const M = mats();
  const pts = [];
  for (let i = 0; i <= 20; i++)
    pts.push(new THREE.Vector3(i * 2.5, 3 + Math.sin(i / 3) * 0.8, -i * 1.2 - Math.pow(i / 6, 2)));
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.45, 6), M.solder));
  return g;
}
export function multimeter() {
  const M = mats();
  const g = new THREE.Group(); // lying on the mat, display up; origin bottom centre
  const red = new THREE.MeshStandardMaterial({ color: 0xc81f27, roughness: 0.55 });
  g.add(box(80, 30, 150, red, 0, 15, 0));
  g.add(box(70, 2, 140, new THREE.MeshStandardMaterial({ color: 0x23262c, roughness: 0.6 }), 0, 30.5, 0));
  const lcdC = document.createElement('canvas');
  lcdC.width = 512;
  lcdC.height = 256;
  const lcdT = new THREE.CanvasTexture(lcdC);
  lcdT.colorSpace = THREE.SRGBColorSpace;
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(58, 29), new THREE.MeshBasicMaterial({ map: lcdT }));
  lcd.rotation.x = -Math.PI / 2;
  lcd.position.set(0, 31.6, -38);
  g.add(lcd);
  const knob = cyl(19, 6, M.rubber, 0, 34, 14, 32);
  g.add(knob);
  knob.add(box(4, 2, 26, M.white, 0, 3.2, 0));
  for (const [x, c] of [
    [-22, 0x1b1c20],
    [0, 0xd8262a],
    [22, 0xd8262a],
  ])
    g.add(cyl(4, 2, new THREE.MeshStandardMaterial({ color: c }), x, 32, 56, 16));
  g.userData.lcd = { canvas: lcdC, tex: lcdT };
  drawLCD(g, '', false);
  return g;
}
// easy-level needle gauge (degrees from straight up): the green zone 4.90–4.99 V is drawn wide so a child can hit it
export function gaugeAngle(v) {
  const seg = (x, a, b, A, B) => A + ((Math.min(b, Math.max(a, x)) - a) / (b - a)) * (B - A);
  return v < 4.9 ? seg(v, 4.2, 4.9, -90, -18) : v <= 4.99 ? seg(v, 4.9, 4.99, -18, 18) : seg(v, 4.99, 13, 18, 90);
}
export function drawLCD(mm, text, hot, v) {
  const { canvas, tex } = mm.userData.lcd;
  const c = canvas.getContext('2d');
  c.fillStyle = hot ? '#e8b0a8' : '#b9cfa8';
  c.fillRect(0, 0, 512, 256);
  c.strokeStyle = '#23282f';
  c.lineWidth = 12;
  c.strokeRect(6, 6, 500, 244);
  if (text == null) {
    // easy level: a needle gauge with a green zone instead of digits
    const k = (x) => Math.PI * 1.5 + (gaugeAngle(x) * Math.PI) / 180; // canvas angle; 0° of the gauge = straight up
    c.lineWidth = 26;
    c.strokeStyle = '#7d8b72';
    c.beginPath();
    c.arc(256, 220, 160, Math.PI, 2 * Math.PI);
    c.stroke();
    c.strokeStyle = '#2e9e4f';
    c.beginPath();
    c.arc(256, 220, 160, k(4.9), k(4.99));
    c.stroke();
    c.strokeStyle = '#c0392b';
    c.beginPath();
    c.arc(256, 220, 160, k(4.995), 2 * Math.PI);
    c.stroke();
    c.strokeStyle = '#16210f';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(256, 220);
    c.lineTo(256 + Math.cos(k(v)) * 150, 220 + Math.sin(k(v)) * 150);
    c.stroke();
    tex.needsUpdate = true;
    return;
  }
  c.font = '800 150px Inter, sans-serif';
  c.fillStyle = hot ? '#4a0b05' : '#16210f';
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  c.fillText(text, 420, 136);
  c.font = '800 56px Inter, sans-serif';
  c.fillText('V', 490, 186);
  c.font = '700 34px Inter, sans-serif';
  c.textAlign = 'left';
  c.fillText('DC', 26, 42);
  tex.needsUpdate = true;
}
