// v5 view cube, as in Fusion: a small cube that mirrors the camera, faces labelled in the current language, an
// X-Y-Z triad (Fusion axes: X red, Y green, Z blue = up). Click a face / edge / corner → the camera flies to that
// orthogonal / two-face / three-face view of the current subject, fitted and centred; Home → the step's base pose;
// dragging on the cube orbits. Drawn as SVG (orthographic projection of the cube), redrawn only when the camera turns.
import * as THREE from 'three';
import { t } from './i18n.js';

// three.js (Y up) → Fusion (Z up): Xf = X, Yf = -Z, Zf = Y
const FACES = [
  { id: 'top', n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },
  { id: 'bottom', n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { id: 'front', n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
  { id: 'back', n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
  { id: 'right', n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
  { id: 'left', n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
];
const AX = [
  { k: 'X', d: [1, 0, 0], c: '#FF4B4B' },
  { k: 'Y', d: [0, 0, -1], c: '#3EDC81' },
  { k: 'Z', d: [0, 1, 0], c: '#7FD0FF' },
];
const B = 0.26; // width of the edge / corner bands on each face (fraction of the half-size 1)
const V = (a) => new THREE.Vector3(...a);

export class ViewCube {
  constructor(e) {
    this.e = e;
    this.q = new THREE.Quaternion();
    this.lang = null;
    const app = document.getElementById('app');
    app.insertAdjacentHTML(
      'beforeend',
      `<div id="vcube" class="hidden" role="group"><svg viewBox="-1.75 -1.75 3.5 3.5" aria-hidden="false"></svg><button class="iconbtn vc-home"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7M6 9.5V20h5v-6h2v6h5V9.5"/></svg></button></div>`,
    );
    this.el = document.getElementById('vcube');
    this.svg = this.el.querySelector('svg');
    this.home = this.el.querySelector('.vc-home');
    this.home.onclick = (ev) => {
      ev.stopPropagation();
      e.audio.click();
      e.cam.recentre();
    };
    // drag on the cube orbits; a click without movement picks the region under the pointer
    let drag = null;
    this.svg.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      ev.preventDefault();
      drag = { x: ev.clientX, y: ev.clientY, moved: false, id: ev.pointerId, region: ev.target.closest('[data-dir]') };
      try {
        this.svg.setPointerCapture(ev.pointerId);
      } catch (x) {
        /* */
      }
    });
    this.svg.addEventListener('pointermove', (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const dx = ev.clientX - drag.x,
        dy = ev.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      drag.x = ev.clientX;
      drag.y = ev.clientY;
      this.e.cam.orbitBy(dx, dy);
    });
    const up = (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      if (!d.moved && d.region) {
        e.audio.click();
        this.e.cam.cubeView(d.region.dataset.dir.split(',').map(Number));
      }
    };
    this.svg.addEventListener('pointerup', up);
    this.svg.addEventListener('pointercancel', () => {
      drag = null;
    });
    for (const x of ['click', 'wheel']) this.el.addEventListener(x, (ev) => ev.stopPropagation());
    e.stage.frameHooks.add(() => this.sync());
  }
  show(on) {
    this.el.classList.toggle('hidden', !on);
    if (on) this.sync(true);
  }
  sync(force) {
    if (this.el.classList.contains('hidden')) return;
    const cam = this.e.stage.camera;
    const lang = t('vc.top');
    if (!force && this.q.equals(cam.quaternion) && this.lang === lang) return;
    this.q.copy(cam.quaternion);
    this.lang = lang;
    this.draw();
  }
  // orthographic projection with the camera's rotation: screen x = right, screen y = down
  draw() {
    const inv = this.q.clone().invert();
    const P = (v) => {
      const p = v.clone().applyQuaternion(inv);
      return [p.x, -p.y, p.z];
    };
    const S = 0.92;
    const out = [];
    const faces = [];
    for (const f of FACES) {
      const n = V(f.n),
        u = V(f.u),
        v = V(f.v);
      const nz = n.clone().applyQuaternion(inv).z;
      if (nz <= 0.02) continue;
      // 3×3 regions of the face: (i,j) ∈ {-1,0,1}; centre = face, sides = edges, corners = corners
      const cuts = [-1, -1 + B, 1 - B, 1];
      const regs = [];
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) {
          const pts = [
            [cuts[i], cuts[j]],
            [cuts[i + 1], cuts[j]],
            [cuts[i + 1], cuts[j + 1]],
            [cuts[i], cuts[j + 1]],
          ].map(([a, b]) =>
            P(n.clone().add(u.clone().multiplyScalar(a)).add(v.clone().multiplyScalar(b)).multiplyScalar(S)),
          );
          const dir = n.clone();
          if (i !== 1) dir.add(u.clone().multiplyScalar(i - 1));
          if (j !== 1) dir.add(v.clone().multiplyScalar(j - 1));
          const kind = i === 1 && j === 1 ? 'face' : i === 1 || j === 1 ? 'edge' : 'corner';
          regs.push(
            `<polygon class="vc-r vc-${kind}" data-dir="${dir
              .toArray()
              .map((x) => Math.round(x))
              .join(
                ',',
              )}" data-kind="${kind}" data-face="${f.id}" points="${pts.map((p) => p[0].toFixed(3) + ',' + p[1].toFixed(3)).join(' ')}"/>`,
          );
        }
      // the label lies on the face: an affine map from text space to the projected face (orthographic → exact)
      const c = P(n.clone().multiplyScalar(S)),
        pu = P(n.clone().add(u).multiplyScalar(S)),
        pv = P(n.clone().add(v).multiplyScalar(S));
      const a = pu[0] - c[0],
        b = pu[1] - c[1],
        cc = -(pv[0] - c[0]),
        d = -(pv[1] - c[1]);
      const label = t('vc.' + f.id);
      const fs = Math.min(0.46, 2.7 / Math.max(3, label.length));
      faces.push({
        z: nz,
        html: `<g class="vc-face" data-face="${f.id}">${regs.join('')}<text transform="matrix(${a.toFixed(4)} ${b.toFixed(4)} ${cc.toFixed(4)} ${d.toFixed(4)} ${c[0].toFixed(4)} ${c[1].toFixed(4)})" font-size="${fs.toFixed(3)}" text-anchor="middle" dominant-baseline="central" y="0">${label}</text></g>`,
      });
    }
    faces.sort((x, y) => x.z - y.z);
    out.push(...faces.map((f) => f.html));
    // the triad at the cube's corner, Fusion axes
    const o = [-1.42, 1.38];
    const tri = AX.map((A) => {
      const p = P(V(A.d));
      const x2 = o[0] + p[0] * 0.5,
        y2 = o[1] + p[1] * 0.5;
      return `<line x1="${o[0].toFixed(3)}" y1="${o[1].toFixed(3)}" x2="${x2.toFixed(3)}" y2="${y2.toFixed(3)}" stroke="${A.c}" stroke-width="0.09" stroke-linecap="round"/><text x="${(o[0] + p[0] * 0.72).toFixed(3)}" y="${(o[1] + p[1] * 0.72).toFixed(3)}" fill="${A.c}" font-size="0.28" font-weight="700" text-anchor="middle" dominant-baseline="central">${A.k}</text>`;
    });
    this.svg.innerHTML = out.join('') + `<g class="vc-triad" pointer-events="none">${tri.join('')}</g>`;
    this.svg.setAttribute('aria-label', t('vc.label'));
    this.home.setAttribute('aria-label', t('vc.home'));
    this.home.title = t('vc.home');
  }
}
