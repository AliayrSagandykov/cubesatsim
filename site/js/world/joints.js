// World, part 6: solder joints — where they are, how they look (empty, good, cold, overheated).
// Which joints a step solders is data (data/steps/, field sets).
// Must not contain timings or judge the quality: actions/hold-solder.js.
import * as THREE from 'three';
import * as MD from './models/index.js';
import { C, B1, PK, F, lmPad, swLeg } from './base.js';
import { WorldBench } from './bench.js';

export class WorldJoints extends WorldBench {
  jset(id, parent, pts, dir, opts = {}) {
    this.joints.set(id, { id, parent, pts, dir, size: opts.size || 1, label: opts.label || null, meshes: [] });
  }
  buildJoints() {
    const b1 = C.boards.board1,
      b2 = C.boards.board2,
      b3 = C.boards.board3;
    this.jset(
      'b1_esp',
      'board1',
      B1.esp32.pins.map(([x, z]) => [x, b1.bottom, z]),
      -1,
    );
    this.jset(
      'b1_reg',
      'board1',
      B1.reg.pins.map(([x, z]) => [x, b1.bottom, z]),
      -1,
      { size: 1.1 },
    );
    this.jset(
      'b1_cap',
      'board1',
      ['cap1', 'cap2'].flatMap((k) => [B1.caps[k].round, B1.caps[k].square]).map(([x, z]) => [x, b1.bottom, z]),
      -1,
      { size: 0.9 },
    );
    this.jset(
      'b1_h10',
      'board1',
      B1.hdr10.labels.map((_, i) => [B1.hdr10.x, b1.bottom, B1.hdr10.z0 + i * 2.54]),
      -1,
    );
    this.jset(
      'b1_h7',
      'board1',
      B1.hdr7.labels.map((_, i) => [B1.hdr7.x0 + i * 2.54, b1.bottom, B1.hdr7.z]),
      -1,
    );
    this.jset(
      'b1_pads',
      'board1',
      [B1.pads['+5V'], B1.pads.GND].map(([x, z]) => [x, b1.bottom, z]),
      -1,
      { size: 1.15 },
    );
    this.jset(
      'b1_pins',
      'board1',
      [B1.espPower.VIN, B1.espPower.GND].map(([x, z]) => [x, b1.bottom - 1.0, z]),
      -1,
      { size: 1.25 },
    );
    // module header (module side, solder-header) — BMP280 only is interactive
    const m = C.board3.modules;
    for (const k of Object.keys(m)) {
      const pins = this.modPins[k];
      if (m[k].flip)
        this.jset(
          'mj_' + k,
          k,
          pins.map(([x, z]) => [x, 0, z]),
          -1,
          { size: 0.85 },
        );
      else
        this.jset(
          'mj_' + k,
          k,
          pins.map(([x, z]) => [x, 1.6, z]),
          1,
          { size: 0.85 },
        );
      const sx = m[k].flip || m[k].rot === 180 ? -1 : 1,
        sz = m[k].rot === 180 ? -1 : 1;
      this.jset(
        'b3_' + k,
        'board3',
        pins.map(([x, z]) => [m[k].c[0] + sx * x, b3.bottom, m[k].c[1] + sz * z]),
        -1,
      );
    }
    this.jset(
      'b3_h7',
      'board3',
      B1.hdr7.labels.map((_, i) => [B1.hdr7.x0 + i * 2.54, b3.bottom, B1.hdr7.z]),
      -1,
    );
    const sd = C.board2.sd;
    this.jset(
      'b2_sd',
      'board2',
      this.sdPins.map(([x, z]) => [sd.c[0] + x, b2.top + 2.4, sd.c[1] + z]),
      1,
    );
    const lo = C.board2.lora;
    this.jset(
      'b2_lora',
      'board2',
      this.loraPads.map(([x, z]) => [lo.c[0] + x, b2.top, lo.c[1] + z]),
      1,
      { size: 0.8 },
    );
    this.jset('b2_ant', 'board2', [[C.board2.ant.at[0], b2.top, C.board2.ant.at[1]]], 1, { size: 1.0 });
    this.jset(
      'b2_h10',
      'board2',
      B1.hdr10.labels.map((_, i) => [B1.hdr10.x, b2.bottom, B1.hdr10.z0 + i * 2.54]),
      -1,
    );
    // power
    this.jset(
      'sw_legs',
      'bottom',
      [swLeg(1), swLeg(2)].map((p) => [p[0], p[1] - 0.6, p[2]]),
      1,
      { size: 1.0 },
    );
    this.jset(
      'bms_taps',
      'pack',
      Object.keys(PK.taps).map((k) => F(PK.bmsPads[k][0], PK.bmsPads[k][1], 1.7)),
      0,
      { size: 1.2 },
    );
    this.jset('lm_in', 'pack', [lmPad('IN+'), lmPad('IN-')], 1, { size: 1.2 });
    this.jset('lm_out', 'pack', [lmPad('OUT+'), lmPad('OUT-')], 1, { size: 1.2 });
    this.jset('sw_wire', 'bottom', [swLeg(1), swLeg(2)], 1, { size: 1.25 });
    // meshes: one InstancedMesh per joint set and per look (flux / cone / cold blob / bead) — few draw calls
    const G = MD.jointGeos();
    const kinds = [
      ['flux', G.flux, this.M.flux],
      ['cone', G.cone, this.M.solder],
      ['blob', G.blob, this.M.cold],
      ['bead', G.bead, this.M.solder],
    ];
    for (const js of this.joints.values()) {
      const parent = this.o3(js.parent) || this.sat;
      const grp = new THREE.Group();
      grp.name = 'joints_' + js.id;
      parent.add(grp);
      js.group = grp;
      const tmp = new THREE.Object3D();
      js.local = [];
      js.pts.forEach((p) => {
        tmp.position.set(p[0], p[1], p[2]);
        tmp.rotation.set(0, 0, 0);
        tmp.quaternion.identity();
        if (js.dir === -1) tmp.rotation.x = Math.PI;
        if (js.dir === 0) {
          const f = PK.face;
          tmp.lookAt(new THREE.Vector3(p[0] + f.n[0], p[1], p[2] + f.n[1]));
          tmp.rotateX(Math.PI / 2);
        }
        tmp.scale.setScalar(js.size);
        tmp.updateMatrix();
        js.local.push(tmp.matrix.clone());
      });
      js.inst = {};
      for (const [k, geo, mat] of kinds) {
        const im = new THREE.InstancedMesh(geo, mat, js.pts.length);
        im.visible = false;
        im.frustumCulled = false;
        grp.add(im);
        js.inst[k] = im;
      }
    }
  }
  setJointScale(set, i, k) {
    const js = this.joints.get(set);
    (js.scale ||= [])[i] = k;
  }
  syncJoints(js) {
    const st = this.ws.joint[js.id],
      fl = this.ws.flux[js.id];
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    const tmp = new THREE.Matrix4();
    const show = {
      flux: (i) => fl[i] && (st[i] === 'none' || st[i] === 'heat'),
      cone: (i) => st[i] === 'good' || st[i] === 'grow',
      blob: (i) => st[i] === 'cold',
      bead: (i) => st[i] === 'beaded',
    };
    for (const [k, im] of Object.entries(js.inst)) {
      let any = false;
      js.local.forEach((m, i) => {
        const on = show[k](i);
        any ||= on;
        const sc = k === 'cone' && st[i] === 'grow' ? (js.scale?.[i] ?? 1) : 1;
        im.setMatrixAt(i, on ? (sc < 1 ? tmp.copy(m).multiply(new THREE.Matrix4().makeScale(sc, sc, sc)) : m) : zero);
      });
      im.instanceMatrix.needsUpdate = true;
      im.visible = any;
    }
  }
  jointWorld(setId, i) {
    const js = this.joints.get(setId);
    js.group.updateMatrixWorld(true);
    return new THREE.Vector3().setFromMatrixPosition(js.local[i]).applyMatrix4(js.group.matrixWorld);
  }
}
