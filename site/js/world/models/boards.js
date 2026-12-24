// Boards and what is soldered on them: pin headers, sensor modules, SD, LoRa, antennas, ESP32, regulator, capacitor,
// the printing on the boards. The boards are blue, never green.
// Labels on the boards must match the real kit: change them only from the specification.
import * as THREE from 'three';
import { CONFIG } from '../../config.js';
import { decodeGeo, box, cyl } from './geometry.js';
import { mats, canvasTex, txt, decal } from './materials.js';

// Origin: centre of the plastic body bottom. Pins run along X. Long legs go -Y, short legs +Y.
export function headerStrip(n, { long = 6, short = 3, body = 2.5, pins = true } = {}) {
  const M = mats();
  const g = new THREE.Group();
  const L = n * 2.54;
  g.add(box(L, body, 2.5, M.plastic, 0, body / 2, 0));
  if (pins) {
    const total = long + body + short;
    const pg = new THREE.BoxGeometry(0.64, total, 0.64);
    const im = new THREE.InstancedMesh(pg, M.pinMetal, n);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      m4.makeTranslation(-L / 2 + 1.27 + i * 2.54, -long + total / 2, 0);
      im.setMatrixAt(i, m4);
    }
    g.add(im);
  }
  return g;
}
// Origin: centre of the module PCB bottom face. Header row along X at local z = -d/2 + 1.6, long legs down.
export function breakout(cfg, { withHeader = true, compsDown = false, flipText = false } = {}) {
  const M = mats();
  const g = new THREE.Group();
  const [w, d] = cfg.size;
  const t = 1.6;
  const pcbM = new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.42 });
  g.add(box(w, t, d, pcbM, 0, t / 2, 0));
  const n = cfg.pins.length;
  const rowZ = -d / 2 + 1.6;
  const tex = canvasTex(256, Math.round((256 * d) / w), (c, W, H) => {
    const s = W / w;
    c.fillStyle = 'rgba(0,0,0,0)';
    c.fillRect(0, 0, W, H);
    // pin labels sit beside the pads; when the module will be read from the other side, the labels are turned round
    const lab = (str, x, y, px) => txt(c, str, x, y, px, '#fff', 'center', 700, flipText ? Math.PI : 0);
    for (const [hx, hz] of [
      [-w / 2 + 1.8, d / 2 - 1.8],
      [w / 2 - 1.8, d / 2 - 1.8],
    ]) {
      c.fillStyle = '#c9b062';
      c.beginPath();
      c.arc((hx + w / 2) * s, (hz + d / 2) * s, 1.4 * s, 0, 7);
      c.fill();
      c.fillStyle = '#0d0f1a';
      c.beginPath();
      c.arc((hx + w / 2) * s, (hz + d / 2) * s, 0.8 * s, 0, 7);
      c.fill();
    }
    for (let i = 0; i < n; i++) {
      const px = (-((n - 1) * 2.54) / 2 + i * 2.54 + w / 2) * s;
      c.fillStyle = '#d7c06a';
      c.beginPath();
      c.arc(px, (rowZ + d / 2) * s, 0.95 * s, 0, 7);
      c.fill();
      // vertical pin labels beside each pad, like the real breakout silkscreen
      const fs = Math.min(1.15 * s, 17);
      c.save();
      c.translate(px, (rowZ + d / 2 + 1.7) * s);
      c.rotate(flipText ? Math.PI / 2 : -Math.PI / 2 + Math.PI);
      c.font = `700 ${fs}px Inter, sans-serif`;
      c.fillStyle = '#fff';
      c.textAlign = flipText ? 'right' : 'left';
      c.textBaseline = 'middle';
      c.fillText(cfg.pins[i], 0, 0);
      c.restore();
    }
    txt(
      c,
      cfg.name,
      W / 2,
      H * 0.86,
      Math.min(2.6 * s, W / (cfg.name.length * 0.62)),
      '#fff',
      'center',
      900,
      flipText ? Math.PI : 0,
    );
  });
  g.add(decal(tex, w, d, t + 0.03));
  // components
  const chipS = Math.min(w, d) * (cfg.name === 'GPS' ? 0.55 : 0.28);
  const top = new THREE.Group();
  top.position.y = t;
  if (cfg.name === 'GPS') {
    top.add(box(16, 2.4, 12.2, M.shield, 0, 1.2, 2));
    top.add(cyl(3.4, 1.6, M.shield, -6, 0.8, -8.5, 20));
    top.add(box(2.6, 1.2, 2.6, M.pinMetal, 7.8, 0.6, -10));
  } else {
    top.add(box(chipS, 1.0, chipS, M.chip, 0, 0.5, 1));
    top.add(box(1.6, 0.6, 0.9, M.chip, w * 0.28, 0.3, d * 0.22));
    top.add(box(1.6, 0.6, 0.9, M.chip, -w * 0.28, 0.3, d * 0.22));
    top.add(
      box(
        1.1,
        0.5,
        0.6,
        new THREE.MeshStandardMaterial({ color: 0xb88a3c, roughness: 0.4 }),
        w * 0.25,
        0.25,
        -d * 0.05,
      ),
    );
  }
  if (compsDown) {
    top.rotation.x = Math.PI;
    top.position.y = 0;
  }
  if (cfg.flip) {
    // bare underside (seen when mounted upside down): black solder mask, gold pads and mounting rings
    const ut = canvasTex(256, Math.round((256 * d) / w), (c, W, H) => {
      const s = W / w;
      c.fillStyle = '#111215';
      c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.05)';
      for (let i = 0; i < 400; i++) c.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5);
      c.fillStyle = '#d6b45a';
      for (const [x, z, a, b] of [
        [0.12, 0.2, 3.2, 3.2],
        [0.88, 0.2, 3.2, 3.2],
        [0.12, 0.78, 3.2, 3.2],
        [0.88, 0.78, 3.2, 3.2],
        [0.32, 0.06, 1.8, 4],
        [0.45, 0.06, 1.8, 4],
      ])
        c.fillRect(x * W - (a * s) / 2, z * H - (b * s) / 2, a * s, b * s);
      for (const [x, z] of [
        [0.09, 0.06],
        [0.91, 0.06],
        [0.09, 0.94],
        [0.91, 0.94],
      ]) {
        c.strokeStyle = '#d6b45a';
        c.lineWidth = 0.8 * s;
        c.beginPath();
        c.arc(x * W, z * H, 1.6 * s, 0, 7);
        c.stroke();
      }
      for (let i = 0; i < n; i++) {
        const px = (-((n - 1) * 2.54) / 2 + i * 2.54 + w / 2) * s;
        c.beginPath();
        c.arc(px, (rowZ + d / 2) * s, 0.95 * s, 0, 7);
        c.fill();
      }
    });
    const u = decal(ut, w, d, -0.03);
    u.rotation.x = Math.PI / 2;
    g.add(u);
  }
  g.add(top);
  if (withHeader) {
    const h = headerStrip(n, { long: 6, short: 2.6, body: 2.5 });
    h.position.set(0, -2.5, rowZ);
    g.add(h);
    g.userData.header = h;
  }
  g.userData.pinLocal = Array.from({ length: n }, (_, i) => [-((n - 1) * 2.54) / 2 + i * 2.54, rowZ]);
  return g;
}
// microSD module: components face DOWN, header on top with pins pointing UP (it mounts under the board).
// Origin: centre of the PCB top face.
export function sdModule(cfg) {
  const M = mats();
  const g = new THREE.Group();
  const [w, d] = cfg.size;
  const t = 1.6;
  g.add(box(w, t, d, new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.42 }), 0, -t / 2, 0));
  const slot = box(15, 2, 15.5, M.shield, 0, -t - 1, d / 2 - 8);
  g.add(slot);
  g.add(box(4, 1.2, 5, M.chip, -5, -t - 0.6, -3));
  g.add(box(3, 1, 3, M.chip, 5, -t - 0.5, -6));
  const tex = canvasTex(256, Math.round((256 * d) / w), (c, W, H) => {
    const s = W / w;
    const n = cfg.pins.length;
    for (let i = 0; i < n; i++) {
      const px = (-((n - 1) * 2.54) / 2 + i * 2.54 + w / 2) * s;
      txt(c, cfg.pins[i], px, 6 * s, 1.35 * s, '#fff', 'center', 700);
    }
    txt(c, 'MICRO SD', W / 2, H * 0.55, 2.4 * s, '#fff');
    txt(c, 'CARD ADAPTER', W / 2, H * 0.63, 1.6 * s, '#cfd6ff', 'center', 700);
  });
  g.add(decal(tex, w, d, 0.03));
  const n = cfg.pins.length;
  const rowZ = -d / 2 + 2;
  const h = headerStrip(n, { long: 2.5, short: 6.5, body: 2.5 }); // pins up: "short" side points up through the board
  h.position.set(0, 0, rowZ);
  g.add(h);
  g.userData.pinLocal = Array.from({ length: n }, (_, i) => [-((n - 1) * 2.54) / 2 + i * 2.54, rowZ]);
  return g;
}
// LoRa Ra-01 SMD module (metal can). Origin: bottom centre.
export function loraModule() {
  const M = mats();
  const g = new THREE.Group();
  g.add(box(17, 0.9, 16, new THREE.MeshStandardMaterial({ color: 0x2a62c9, roughness: 0.45 }), 0, 0.45, 0));
  const can = box(15.2, 1.8, 14.4, M.shield, 0, 0.9 + 0.9, 0);
  g.add(can);
  const tex = canvasTex(256, 242, (c, W, H) => {
    c.strokeStyle = '#7d828a';
    c.lineWidth = 6;
    c.beginPath();
    c.arc(54, 54, 26, 0, 7);
    c.stroke();
    txt(c, 'Ra-01', W / 2 + 20, 56, 40, '#33373d');
    txt(c, 'LoRa', W / 2, 120, 30, '#33373d');
    txt(c, 'SX1278', W / 2, 160, 24, '#4a4f57', 'center', 700);
  });
  const dl = decal(tex, 15.2, 14.4, 2.72);
  g.add(dl);
  const padG = new THREE.BoxGeometry(1.0, 0.95, 1.4);
  const im = new THREE.InstancedMesh(padG, M.pinMetal, 16);
  const m4 = new THREE.Matrix4();
  let k = 0;
  for (const side of [-1, 1])
    for (let i = 0; i < 8; i++) {
      m4.makeTranslation(side * 8.3, 0.45, -7 * 1.0 + i * 2.0);
      im.setMatrixAt(k++, m4);
    }
  g.add(im);
  g.userData.padsLocal = [];
  for (const side of [-1, 1]) for (let i = 0; i < 8; i++) g.userData.padsLocal.push([side * 8.6, -7 + i * 2.0]);
  return g;
}
export function helixAntenna() {
  const M = mats();
  const pts = [];
  const turns = 11,
    h = 13,
    r = 2.6;
  for (let i = 0; i <= turns * 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, 1.5 + (i / (turns * 24)) * h, Math.sin(a) * r));
  }
  pts.unshift(new THREE.Vector3(r, -2.0, 0));
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.32, 6), M.copper));
  return g;
}
export function patchAntenna() {
  const M = mats();
  const g = new THREE.Group();
  g.add(box(25, 4, 25, M.ceramic, 0, 2, 0));
  g.add(box(18.5, 0.12, 18.5, M.shield, 0, 4.06, 0));
  g.add(cyl(0.9, 0.3, M.shield, 3, 4.2, 3, 12));
  g.add(box(23, 0.6, 23, new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.9 }), 0, -0.3, 0)); // double-sided tape
  // short coax pigtail to the module's u.FL connector
  const pts = [
    [11, 1.2, 9],
    [14.5, 1.0, 10.5],
    [17.5, -1.5, 11],
    [17, -5.5, 9.5],
    [13, -7.2, 8],
  ].map((p) => new THREE.Vector3(...p));
  g.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.55, 6),
      new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.6 }),
    ),
  );
  g.add(cyl(1.1, 1.2, M.pinMetal, 13, -7.4, 8, 12));
  return g;
}
// ESP32 DevKit V1 from the CAD (flipped so the header pins go down and the module sits on top). Origin = footprint centre at board top.
export function esp32FromCad(comps) {
  const M = mats();
  const g = new THREE.Group();
  const C = comps.esp32;
  const sub = [
    ['pcb', M.blackPcb],
    ['shield', M.shield],
    ['smd', new THREE.MeshStandardMaterial({ color: 0x3a3c42, roughness: 0.5, metalness: 0.2 })],
  ];
  const inner = new THREE.Group();
  inner.rotation.x = Math.PI; // pins-up → pins-down
  for (const [k, m] of sub) if (C[k]) inner.add(new THREE.Mesh(decodeGeo(C[k]), m));
  g.add(inner);
  // the CAD smd mesh is pins + passives; add the USB port and a labelled can so it reads as a DevKit
  g.add(box(8, 3, 7.5, M.shield, -24.2, 6.4 + 1.5, 0));
  const tex = canvasTex(256, 220, (c, W, H) => {
    txt(c, 'ESP32-WROOM-32', W / 2, 70, 26, '#3b3f46');
    txt(c, 'Espressif', W / 2, 120, 22, '#555a62', 'center', 700);
  });
  g.add(decal(tex, 15.6, 13.6, 8.7, 9.9, 0));
  const led = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.8, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x3a0a0a, emissive: 0x000000, roughness: 0.3 }),
  );
  led.position.set(-15, 6.9, 9);
  g.add(led);
  g.userData.led = led;
  return g;
}
// TO-220 regulator, standing. Origin: board top at the middle leg. Front (marking) faces +Z, metal tab faces -Z.
export function regulatorTO220() {
  const M = mats();
  const g = new THREE.Group();
  const body = box(10, 9, 4.4, M.chip, 0, 4 + 4.5, 0.3);
  g.add(body);
  const tab = box(10, 15.5, 1.3, M.tin, 0, 4 + 7.6, -1.6);
  g.add(tab);
  const hole = cyl(1.8, 1.4, M.plastic, 0, 4 + 12.4, -1.6, 20);
  hole.rotation.x = Math.PI / 2;
  g.add(hole);
  for (const x of [-2.54, 0, 2.54]) g.add(box(0.8, 6, 0.5, M.tin, x, 1.6, 0.3));
  const tex = canvasTex(256, 230, (c, W, H) => {
    txt(c, 'LM1117', W / 2, 80, 52, '#e9ecf2');
    txt(c, 'T-3.3', W / 2, 140, 40, '#c5cad3', 'center', 700);
  });
  const f = new THREE.Mesh(
    new THREE.PlaneGeometry(9.2, 8.2),
    new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  f.position.set(0, 8.5, 2.52);
  g.add(f);
  return g;
}
// Electrolytic capacitor, origin board top centre between legs. Stripe (−) faces -Z by default; legs at z = ±1.25.
export function elcap() {
  const M = mats();
  const g = new THREE.Group();
  const tex = canvasTex(256, 128, (c, W, H) => {
    c.fillStyle = '#1b2a6a';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#c7cbd6';
    c.fillRect(W * 0.62, 0, W * 0.22, H);
    for (let i = 0; i < 3; i++) txt(c, '−', W * 0.73, 28 + i * 36, 34, '#1b2a6a');
    txt(c, '470µF', W * 0.28, H * 0.5, 26, '#d8dcf0', 'center', 700, -Math.PI / 2);
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.15, 7.7, 28), [
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }),
    M.shield,
    M.shield,
  ]);
  body.position.y = 2 + 3.85;
  body.rotation.y = -Math.PI / 2; // stripe toward -Z (the SQUARE pad)
  g.add(body);
  g.add(box(0.5, 2.6, 0.5, M.tin, 0, 1.0, 1.25));
  g.add(box(0.5, 2.6, 0.5, M.tin, 0, 1.0, -1.25));
  return g;
}
export function boardDecal(which, side = 'top') {
  const W = 1024,
    S = W / 73.03;
  const X = (x) => (x + 36.5) * S,
    Z = (z) => (z + 36.5) * S;
  const tex = canvasTex(W, W, (c) => {
    c.save();
    c.beginPath();
    const o = [
      [-23.5, -36.5],
      [23.5, -36.5],
      [36.5, -23.5],
      [36.5, 23.5],
      [23.5, 36.5],
      [-23.5, 36.5],
      [-36.5, 23.5],
      [-36.5, -23.5],
    ];
    o.forEach(([x, z], i) => (i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z))));
    c.closePath();
    c.clip();
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.fillStyle = '#fff';
    c.lineWidth = 3;
    const B = CONFIG.board1;
    if (side === 'top') {
      if (which !== 'board3') {
        txt(c, 'WSO', X(27), Z(-4), 54, '#fff', 'center', 900, Math.PI / 2);
        txt(c, 'ROCKET RISE ENGINEERING', X(23.6), Z(-1), 19, '#fff', 'center', 900, Math.PI / 2);
        txt(c, CONFIG.boards[which].label, X(-30), Z(31), 34, '#fff', 'left', 900);
      }
      if (which === 'board1') {
        c.strokeRect(X(-26.5), Z(-4.5), X(13.5) - X(-26.5), Z(18.2) - Z(-4.5));
        txt(c, 'ESP32', X(-6.5), Z(6.85), 40, 'rgba(255,255,255,.9)');
        txt(c, 'USB', X(-29.5), Z(6.85), 22, '#fff', 'center', 900, -Math.PI / 2);
        B.hdr10.labels.forEach((l, i) =>
          txt(c, l, X(B.hdr10.x - 2.2), Z(B.hdr10.z0 + i * 2.54), 15, '#fff', 'right', 900),
        );
        B.hdr7.labels.forEach((l, i) =>
          txt(c, l, X(B.hdr7.x0 + i * 2.54), Z(B.hdr7.z + 2.4), 14, '#fff', 'left', 900, Math.PI / 2),
        );
        c.strokeRect(X(-23), Z(-14.5), X(-14.5) - X(-23), Z(-11) - Z(-14.5));
        txt(c, 'LM1117', X(-18.8), Z(-9.6), 16, '#fff');
        for (const k of ['cap1', 'cap2']) {
          const cp = B.caps[k];
          c.beginPath();
          c.arc(X(cp.c[0]), Z(cp.c[1]), 3.3 * S, 0, 7);
          c.stroke();
          txt(c, cp.label, X(cp.c[0] + 4.6), Z(cp.c[1]), 17, '#fff', 'left');
          txt(c, '+', X(cp.square[0] - 2.4), Z(cp.square[1]), 26, '#fff'); // the misleading "+" next to the SQUARE pad
        }
        txt(c, '+5V', X(-29.6), Z(B.pads['+5V'][1]), 14, '#fff', 'left');
        txt(c, 'GND', X(-29.6), Z(B.pads.GND[1]), 14, '#fff', 'left');
      }
      if (which === 'board2') {
        B.hdr10.labels.forEach((l, i) =>
          txt(c, l, X(B.hdr10.x - 2.2), Z(B.hdr10.z0 + i * 2.54), 15, '#fff', 'right', 900),
        );
        const sd = CONFIG.board2.sd;
        c.setLineDash([8, 6]);
        c.strokeRect(X(sd.c[0] - sd.size[0] / 2), Z(sd.c[1] - sd.size[1] / 2), sd.size[0] * S, sd.size[1] * S);
        c.setLineDash([]);
        txt(c, 'MICRO SD MODULE', X(sd.c[0]), Z(sd.c[1] + 8), 18, '#fff', 'center', 900, -Math.PI / 2);
        sd.pins.forEach((p, i) =>
          txt(
            c,
            p,
            X(sd.c[0] - 6.35 + i * 2.54),
            Z(sd.c[1] - sd.size[1] / 2 + 5.2),
            12,
            '#fff',
            'center',
            900,
            -Math.PI / 2,
          ),
        );
        const lo = CONFIG.board2.lora;
        c.strokeRect(X(lo.c[0] - 8.5), Z(lo.c[1] - 8), 17 * S, 16 * S);
        const lab = ['GND', 'ANT', 'GND', '3V3', 'RST', 'DIO0', 'DIO1', 'DIO2'];
        lab.forEach((l, i) => txt(c, l, X(lo.c[0] + 10.6), Z(lo.c[1] - 7 + i * 2), 11, '#fff', 'left', 900));
        ['GND', 'NSS', 'MOSI', 'MISO', 'SCK', 'DIO5', 'DIO4', 'DIO3'].forEach((l, i) =>
          txt(c, l, X(lo.c[0] - 10.6), Z(lo.c[1] - 7 + i * 2), 11, '#fff', 'right', 900),
        );
        txt(c, 'LoRa Ra-01', X(lo.c[0]), Z(lo.c[1] + 10.5), 16, '#fff');
      }
      if (which === 'board3') {
        // read from the 7-pin-header edge (−Z), like the real board photo: text is turned round
        const R = Math.PI;
        txt(c, 'ROCKET RISE', X(20), Z(21), 36, '#fff', 'center', 900, R);
        txt(c, 'ENGINEERING', X(20), Z(17.5), 17, '#fff', 'center', 900, R);
        txt(c, 'Board 3', X(29), Z(13), 25, '#fff', 'left', 900, R);
        txt(c, 'Sensors', X(29), Z(10), 25, '#fff', 'left', 900, R);
        txt(c, 'I2C  UART', X(29), Z(7), 25, '#fff', 'left', 900, R);
        let u = 2;
        for (const [k, m] of Object.entries(CONFIG.board3.modules)) {
          c.strokeRect(
            X(m.c[0] - m.size[0] / 2 - 0.8),
            Z(m.c[1] - m.size[1] / 2 - 0.8),
            (m.size[0] + 1.6) * S,
            (m.size[1] + 1.6) * S,
          );
          if (!m.flip)
            txt(c, 'U' + u++, X(m.c[0] + m.size[0] / 2 + 2.2), Z(m.c[1]), 13, '#fff', 'center', 900, R + Math.PI / 2);
        }
        B.hdr7.labels.forEach((l, i) =>
          txt(c, l, X(B.hdr7.x0 + i * 2.54), Z(B.hdr7.z + 2.4), 13, '#fff', 'right', 900, -Math.PI / 2),
        );
        c.lineWidth = 2;
        c.strokeStyle = 'rgba(160,190,255,.45)'; // a few traces like the real board
        for (const [a, b] of [
          [
            [-1, -15],
            [-1, -28],
          ],
          [
            [11, -9],
            [5, -9],
          ],
          [
            [-6, 12],
            [-6, 8],
          ],
          [
            [-9, -20],
            [-9, -30],
          ],
        ]) {
          c.beginPath();
          c.moveTo(X(a[0]), Z(a[1]));
          c.lineTo(X(b[0]), Z(b[1]));
          c.stroke();
        }
      }
    } else {
      txt(c, CONFIG.boards[which].label, X(0), Z(0), 40, 'rgba(255,255,255,.8)', 'center', 900);
      txt(c, 'WSO · CUBESAT', X(0), Z(6), 20, 'rgba(255,255,255,.7)', 'center', 900);
    }
    c.restore();
  });
  return tex;
}
