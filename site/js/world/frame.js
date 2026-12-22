// World, part 4: frame, plates, panels, bottom plate, screws; build() calls the builders of all other parts in order.
// Shapes of the printed parts come from the CAD pack (assets/pack.json), screws from models/hardware.js.
// Must not contain boards, battery or wires.
import * as THREE from 'three';
import * as MD from './models/index.js';
import { C, B1, jackTerm } from './base.js';
import { WorldPack } from './pack.js';

export class WorldFrame extends WorldPack {
  build() {
    const M = this.M;
    const P = this.pack;
    // ---- frame (CAD)
    for (const id of ['plate_mid', 'plate_top'])
      this.cad(id, id, M.printed, { layer: 'case', explode: id === 'plate_top' ? [0, 70, 0] : [0, 0, 0] });
    for (const f of ['f1', 'f2'])
      for (const k of ['XpYp', 'XpYm', 'XmYp', 'XmYm']) {
        const id = `rail_${f}_${k}`;
        const d = P.parts[id];
        const cx = (d.min[0] + d.max[0]) / 2,
          cz = (d.min[2] + d.max[2]) / 2;
        const L = Math.hypot(cx, cz);
        this.cad(id, id, M.printed, { layer: 'case', info: 'rail', explode: [(cx / L) * 40, 0, (cz / L) * 40] });
      }
    for (const k of ['XpYp', 'XpYm', 'XmYp', 'XmYm']) {
      const d = P.parts['rod_' + k];
      const cx = (d.min[0] + d.max[0]) / 2,
        cz = (d.min[2] + d.max[2]) / 2;
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 194, 24), M.steel));
      const L = Math.hypot(cx, cz);
      this.add('rod_' + k, g, {
        layer: 'case',
        info: 'rod',
        explode: [(cx / L) * 55, 0, (cz / L) * 55],
        poses: { sat: { parent: 'sat', p: [cx, 97, cz] }, low: { parent: 'sat', p: [cx, 97 - 140, cz] } },
      });
    }
    const panelRot = { Xp: [180, 0, 0], Xm: [180, 0, 0], Yp: [0, 0, 180], Ym: [0, 0, 180] };
    for (const f of ['f1', 'f2'])
      for (const k of f === 'f1' ? ['Xp', 'Xm', 'Yp', 'Ym'] : ['Xp', 'Xm']) {
        const id = `panel_${f}_${k}`;
        const d = P.parts[id];
        const c = [(d.min[0] + d.max[0]) / 2, (d.min[1] + d.max[1]) / 2, (d.min[2] + d.max[2]) / 2];
        const out = k === 'Xp' ? [1, 0, 0] : k === 'Xm' ? [-1, 0, 0] : k === 'Yp' ? [0, 0, -1] : [0, 0, 1];
        this.cad(id, id, M.printed, {
          layer: 'panels',
          info: 'panel',
          explode: out.map((v) => v * 60),
          poses: {
            wrong: { parent: 'sat', p: c, r: panelRot[k] },
            out: { parent: 'sat', p: [c[0] + out[0] * 50, c[1] + 40, c[2] + out[2] * 50] },
          },
        });
      }
    for (const k of ['Yp', 'Ym']) {
      const id = `plexi_f2_${k}`;
      const d = P.parts[id];
      const c = [(d.min[0] + d.max[0]) / 2, (d.min[1] + d.max[1]) / 2, (d.min[2] + d.max[2]) / 2];
      const sgn = k === 'Yp' ? -1 : 1;
      const rec = this.cad(id, id, M.plexi, {
        layer: 'panels',
        info: 'plexi',
        explode: [0, 0, sgn * 60],
        poses: { out: { parent: 'sat', p: [c[0] + sgn * 0, c[1] + 15, c[2] + sgn * 70], r: [0, 0, 0] } },
      });
      // protective film (peeled in case-plexi)
      const film = new THREE.Mesh(new THREE.PlaneGeometry(51, 86), M.film);
      film.position.z = (k === 'Yp' ? -1 : 1) * 1.15;
      if (k === 'Yp') film.rotation.y = Math.PI;
      rec.o.add(film);
      rec.film = film;
      const edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(rec.o.children[0].geometry),
        new THREE.LineBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.55 }),
      );
      rec.o.add(edge);
    }
    // ---- upper stack: Board 2 + Board 3 + four printed holders
    const upper = new THREE.Group();
    this.add('upper', upper, {
      layer: 'boards',
      pick: false,
      poses: {
        sat: { parent: 'sat', p: [0, 0, 0] },
        lift: { parent: 'sat', p: [0, 75, 0] },
        sbx: { parent: null, p: [-125, -139, -60], r: [0, -20, 0] },
      },
    });
    for (const k of ['XpYp', 'XpYm', 'XmYp', 'XmYm']) {
      const id = 'holder_' + k;
      const d = P.parts['board_holder_' + k];
      const cx = (d.min[0] + d.max[0]) / 2,
        cz = (d.min[2] + d.max[2]) / 2;
      this.cad(id, 'board_holder_' + k, M.printed, {
        layer: 'case',
        info: 'holder',
        parent: 'upper',
        explode: [cx * 0.6, 0, cz * 0.6],
        poses: { out: { parent: 'upper', p: [cx * 1.9, (d.min[1] + d.max[1]) / 2, cz * 1.9] } },
      });
    }
    // ---- boards
    for (const b of ['board1', 'board2', 'board3']) this.buildBoard(b);
    this.buildBoard1Parts();
    this.buildBoard2Parts();
    this.buildBoard3Parts();
    // ---- power: bottom plate group, battery pack group
    this.buildBottom();
    this.buildPack();
    // ---- tools on the mat, samples, multimeter, USB
    this.buildBenchProps();
    // ---- joints, wires, destinations
    this.buildJoints();
    this.buildWires();
    this.buildDests();
    this.buildScrews();
  }
  buildBottom() {
    const M = this.M;
    const g = new THREE.Group();
    const d = this.pack.parts.plate_bottom;
    g.add(new THREE.Mesh(MD.decodeGeo(d), M.printed));
    this.add('bottom', g, {
      layer: 'battery',
      info: 'plate_bottom',
      explode: [0, -45, 0],
      poses: {
        sat: { parent: 'sat', p: [0, 0, 0] },
        beside: { parent: 'sat', p: C.besideOffset },
        lower: { parent: 'sat', p: [C.besideOffset[0], 0, C.besideOffset[2]] },
      },
    });
    const jc = C.bottom.jack.c;
    const jack = MD.dcJack();
    jack.rotation.y = 0;
    this.add('jack', jack, {
      layer: 'battery',
      info: 'jack',
      poses: {
        mounted: { parent: 'bottom', p: [jc[0], 6, jc[1]] },
        mat: { parent: null, p: [-95, 6, 30], r: [0, 0, 0] },
      },
    });
    const sw = MD.rockerSwitch();
    this.swRocker = sw.userData.rocker;
    this.add('switch', sw, {
      layer: 'battery',
      info: 'switch',
      poses: {
        mounted: { parent: 'bottom', p: [C.bottom.sw.c[0], 6, C.bottom.sw.c[1]] },
        mat: { parent: null, p: [95, 8, 30] },
      },
    });
    // melt glow around the jack hole
    const glow = new THREE.Mesh(
      new THREE.RingGeometry(4.6, 8.5, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0, depthWrite: false }),
    );
    glow.position.set(jc[0], 6.08, jc[1]);
    g.add(glow);
    this.meltGlow = glow;
  }
  buildScrews() {
    this.screws = new Map();
    const mk = (id, parent, p, selfTap = false) => {
      const s = MD.screwM3({ selfTap });
      s.position.set(p[0], p[1], p[2]);
      const pg = this.o3(parent);
      pg.add(s);
      s.visible = false;
      this.screws.set(id, { id, parent, p, o: s });
    };
    B1.screws.forEach((p, i) => mk('sb1_' + i, 'board1', [p[0], C.boards.board1.top, p[1]]));
    B1.screws.forEach((p, i) => mk('su2_' + i, 'board2', [p[0] * 1.04, C.boards.board2.top, p[1] * 1.04]));
    B1.screws.forEach((p, i) => mk('su3_' + i, 'board3', [p[0] * 1.04, C.boards.board3.top, p[1] * 1.04]));
    const pt = this.pack.parts.plate_top;
    const ptc = [(pt.min[0] + pt.max[0]) / 2, (pt.min[1] + pt.max[1]) / 2, (pt.min[2] + pt.max[2]) / 2];
    C.topScrews.forEach((p, i) => mk('st_' + i, 'plate_top', [p[0] - ptc[0], pt.max[1] - ptc[1], p[1] - ptc[2]], true));
    // jack terminal screws
    mk('sj_+', 'bottom', [jackTerm('+')[0] - 4.55, 16.6, jackTerm('+')[2]]);
    mk('sj_-', 'bottom', [jackTerm('-')[0] - 4.55, 16.6, jackTerm('-')[2]]);
    for (const k of ['sj_+', 'sj_-']) this.screws.get(k).noMesh = true;
  }
  screwWorld(id) {
    const s = this.screws.get(id);
    return this.pt([s.parent, s.p[0], s.p[1] + 2, s.p[2]]);
  }
}
