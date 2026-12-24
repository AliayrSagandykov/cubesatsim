// World, part 3: the battery pack — cells, holders, BMS, DC-DC converter and their poses.
// Its geometry in numbers: config.js (CONFIG.pack). Shapes: models/power.js.
// Must not contain wires (wires.js) or solder joints (joints.js).
import * as THREE from 'three';
import * as MD from './models/index.js';
import { D2R, C, PK, F, lmPad } from './base.js';
import { WorldBoards } from './boards.js';

export class WorldPack extends WorldBoards {
  buildPack() {
    const M = this.M;
    const P = this.pack.parts;
    const g = new THREE.Group();
    this.add('pack', g, {
      layer: 'battery',
      info: 'pack',
      pick: false,
      explode: [0, -20, 0],
      poses: {
        sat: { parent: 'sat', p: [0, 0, 0] },
        beside: { parent: 'sat', p: C.besideOffset },
        lift: { parent: 'sat', p: [C.besideOffset[0], 0, C.besideOffset[2]] },
      },
    });
    const blockMat = M.printed.clone();
    blockMat.transparent = true;
    this.blockMat = blockMat;
    this.cad('batt_block', 'batt_block', blockMat, { layer: 'battery', parent: 'pack', info: 'batt_block' });
    for (const k of ['XmYp', 'XpYm'])
      this.cad('bholder_' + k, 'batt_holder_' + k, M.printed, { layer: 'battery', parent: 'pack', info: 'bholder' });
    const lmMats = {
      lm_pcb: new THREE.MeshStandardMaterial({ color: 0x2a3fa8, roughness: 0.4 }),
      lm_ic: M.chip,
      lm_inductor: new THREE.MeshStandardMaterial({ color: 0x2b2c30, roughness: 0.7 }),
      lm_pot: new THREE.MeshStandardMaterial({ color: 0x2f5be0, roughness: 0.35 }),
      lm_cap_in: M.shield,
      lm_cap_out: M.shield,
    };
    const lm = new THREE.Group();
    for (const [k, m] of Object.entries(lmMats)) lm.add(new THREE.Mesh(MD.decodeGeo(P[k]), m));
    const pot = PK.lm.pot;
    const screw = new THREE.Group();
    screw.position.set(pot[0], pot[1], pot[2]);
    screw.add(new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 1.2, 20), M.brass));
    screw.children[0].position.y = 0.6;
    const slot = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.5, 0.6), M.chip);
    slot.position.y = 1.25;
    screw.add(slot);
    lm.add(screw);
    this.potScrew = screw;
    const lmTex = MD.canvasTex(512, 256, (c, W, H) => {
      c.font = '800 30px Inter, sans-serif';
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('IN+', 46, 60);
      c.fillText('IN−', 46, 196);
      c.fillText('OUT+', W - 56, 60);
      c.fillText('OUT−', W - 56, 196);
      c.font = '800 26px Inter, sans-serif';
      c.fillText('LM2596S DC-DC', W / 2, 232);
    });
    const lmDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(43, 21),
      new THREE.MeshStandardMaterial({
        map: lmTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    lmDecal.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
    lmDecal.position.set(PK.lm.c[0], PK.lm.y + 0.03, PK.lm.c[1]);
    // module long axis runs along (+1,+1) from IN to OUT. Rotate texture so IN is at the (-,-) end.
    lmDecal.rotation.set(-Math.PI / 2, 0, -Math.PI / 4);
    lm.add(lmDecal);
    for (const k of Object.keys(PK.lm.pads)) {
      const p = lmPad(k);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.1, 16), M.pinMetal);
      pad.position.set(p[0], p[1] - 0.1, p[2]);
      lm.add(pad);
    }
    this.add('lm', lm, {
      layer: 'battery',
      info: 'lm',
      poses: { sat: { parent: 'pack', p: [0, 0, 0] } },
      explode: [0, 14, 0],
    });
    // BMS on the block face
    const bms = MD.bmsBoard();
    const f = PK.face;
    const ang = Math.atan2(-f.n[0], f.n[1]); // local +Z → face normal
    this.add('bms', bms, {
      layer: 'battery',
      info: 'bms',
      poses: { sat: { parent: 'pack', p: F(0, PK.bms.y, 0), r: [0, ang / D2R, 0] } },
      explode: [f.n[0] * 18, 0, f.n[1] * 18],
    });
    // cell-tap terminals on the block face
    const taps = new THREE.Group();
    for (const [k, [s, y]] of Object.entries(PK.taps)) {
      const p = F(s, y, 0.2);
      const t = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3, 1.2), M.pinMetal);
      t.position.set(...p);
      t.rotation.y = ang;
      taps.add(t);
    }
    const tapTex = MD.canvasTex(512, 64, (c, W, H) => {
      c.font = '800 30px Inter, sans-serif';
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      Object.keys(PK.taps).forEach((k, i) => c.fillText(k, 56 + i * 58 * 1.6, 32));
    });
    const tl = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 3.2),
      new THREE.MeshBasicMaterial({ map: tapTex, transparent: true, depthWrite: false }),
    );
    tl.position.set(...F(12.6, 85, 0.25));
    tl.rotation.y = ang;
    taps.add(tl);
    this.add('taps', taps, { layer: 'battery', info: 'taps', poses: { sat: { parent: 'pack', p: [0, 0, 0] } } });
    // cells, springs and flat contacts
    for (const [k, cl] of Object.entries(PK.cells)) {
      const cell = MD.cell18650();
      const yc = (PK.cellY[0] + PK.cellY[1]) / 2;
      const plusUp = cl.spring === 'bottom';
      this.add(k, cell, {
        layer: 'battery',
        info: 'cell',
        poses: {
          in: { parent: 'pack', p: [cl.c[0], yc, cl.c[1]], r: plusUp ? [0, 0, 0] : [180, 0, 0] },
          inWrong: { parent: 'pack', p: [cl.c[0], yc + 70, cl.c[1]], r: plusUp ? [180, 0, 0] : [0, 0, 0] },
          rev: { parent: 'pack', p: [cl.c[0], yc, cl.c[1]], r: plusUp ? [180, 0, 0] : [0, 0, 0] },
          above: { parent: 'pack', p: [cl.c[0], yc + 80, cl.c[1]], r: plusUp ? [0, 0, 0] : [180, 0, 0] },
        },
      });
      const sp = MD.spring(5.5, 6);
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 0.6, 24), M.tin);
      const cg = new THREE.Group();
      if (cl.spring === 'bottom') {
        sp.position.set(cl.c[0], PK.cellY[0] - 1.5, cl.c[1]);
        fl.position.set(cl.c[0], PK.cellY[1] + 0.5, cl.c[1]);
      } else {
        sp.rotation.x = Math.PI;
        sp.position.set(cl.c[0], PK.cellY[1] + 1.5, cl.c[1]);
        fl.position.set(cl.c[0], PK.cellY[0] - 0.5, cl.c[1]);
      }
      cg.add(sp, fl);
      this.add('contacts_' + k, cg, {
        layer: 'battery',
        info: 'contacts',
        pick: false,
        poses: { sat: { parent: 'pack', p: [0, 0, 0] } },
      });
    }
  }
}
