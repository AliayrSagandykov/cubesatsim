// World, part 5: what lies on the work bench and is not part of the satellite — mat, tools, multimeter, practice pieces.
// Shapes: models/tools.js. The tool in the learner's hand is engine/tools.js.
// Must not contain parts of the satellite.
import * as THREE from 'three';
import * as MD from './models/index.js';
import { D2R, lmPad } from './base.js';
import { WorldFrame } from './frame.js';

export class WorldBench extends WorldFrame {
  buildBenchProps() {
    const M = this.M;
    const tools = {
      tool_iron: [MD.toolIron(), [-125, 6, -42], [0, 0, -90]],
      tool_flux: [MD.toolSyringe(), [-125, 6.5, -12], [0, 0, -90]],
      tool_driver: [MD.toolDriver(), [-125, 6.5, 16], [0, 0, -90]],
      tool_stripper: [MD.toolPliers('strip'), [-125, 3.2, 48], [0, 0, -90]],
      tool_cutters: [MD.toolPliers('cut'), [-40, 3.2, 48], [0, 0, -90]],
      tool_solder: [MD.solderSpool(), [5, 0, -40], [0, 0, 0]],
      tool_mm: [MD.multimeter(), [70, 0, 8], [0, -8, 0]],
    };
    for (const [id, [o, p, r]] of Object.entries(tools))
      this.add(id, o, { layer: 'misc', info: id, poses: { mat: { parent: null, p, r } }, start: 'mat' });
    this.mmLcdModel = tools.tool_mm[0];
    // multimeter used in battery-volt (separate instance)
    const mm = MD.multimeter();
    this.mm = mm;
    this.add('mm', mm, {
      layer: 'misc',
      info: 'tool_mm',
      poses: { mat: { parent: null, p: [70, 0, -150], r: [0, -40, 0] } },
      start: 'mat',
    });
    const pr = MD.toolProbe(0xd8262a),
      pb = MD.toolProbe(0x1b1c20);
    // probes lean toward the multimeter; their cables run to its sockets (pack stands at the origin on the bench)
    const mmPos = new THREE.Vector3(70, 0, -150);
    const lean = (pad, off) => {
      const tip = new THREE.Vector3(...pad);
      const dir = mmPos
        .clone()
        .sub(tip)
        .setY(0)
        .normalize()
        .multiplyScalar(0.55)
        .add(new THREE.Vector3(off, 0.8, 0))
        .normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const e = new THREE.Euler().setFromQuaternion(q);
      return { tip, dir, r: [e.x / D2R, e.y / D2R, e.z / D2R] };
    };
    const L1 = lean(lmPad('OUT+'), 0.12),
      L2 = lean(lmPad('OUT-'), -0.12);
    this.add('probe_r', pr, {
      layer: 'misc',
      info: 'tool_mm',
      pick: false,
      poses: { on: { parent: 'pack', p: lmPad('OUT+'), r: L1.r } },
    });
    this.add('probe_b', pb, {
      layer: 'misc',
      info: 'tool_mm',
      pick: false,
      poses: { on: { parent: 'pack', p: lmPad('OUT-'), r: L2.r } },
    });
    const mmM = new THREE.Matrix4().compose(
      mmPos,
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -40 * D2R, 0)),
      new THREE.Vector3(1, 1, 1),
    );
    for (const [L, jx, col] of [
      [L1, 22, 0xd8262a],
      [L2, -22, 0x1b1c20],
    ]) {
      const top = L.tip.clone().addScaledVector(L.dir, 74);
      const jack = new THREE.Vector3(jx, 33, 56).applyMatrix4(mmM);
      const mid = top.clone().lerp(jack, 0.5);
      mid.y = Math.max(top.y, jack.y) + 25;
      const cab = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            top,
            top.clone().addScaledVector(L.dir, 18),
            mid,
            jack.clone().add(new THREE.Vector3(0, 18, 0)),
            jack,
          ]),
          60,
          1.3,
          8,
        ),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }),
      );
      const inv = mmM.clone().invert();
      cab.applyMatrix4(inv);
      mm.add(cab);
    }
    // solder joint samples on a test coupon
    const coupon = new THREE.Group();
    {
      const cm = new THREE.Mesh(new THREE.BoxGeometry(56, 1.6, 18), M.pcb);
      cm.position.y = 0.8;
      coupon.add(cm);
    }
    this.add('coupon', coupon, {
      layer: 'misc',
      pick: false,
      poses: { mat: { parent: null, p: [0, 0, 0] } },
      start: 'mat',
    });
    const G = MD.jointGeos();
    const sample = (kind, x) => {
      const g = new THREE.Group();
      g.position.set(x, 1.6, 0);
      const pinA = new THREE.Mesh(new THREE.BoxGeometry(0.64, 7, 0.64), M.pinMetal);
      pinA.position.y = 2.6;
      g.add(pinA);
      const pad = new THREE.Mesh(G.pad, M.pinMetal);
      g.add(pad);
      if (kind === 'good') {
        const j = new THREE.Mesh(G.cone, M.solder);
        j.scale.setScalar(1.6);
        g.add(j);
      }
      if (kind === 'cold') {
        const j = new THREE.Mesh(G.blob, M.cold);
        j.scale.set(1.1, 0.9, 1.1);
        j.position.y = 0.8;
        g.add(j);
      }
      if (kind === 'bridge') {
        const pinB = pinA.clone();
        pinB.position.x = 2.54;
        g.add(pinB);
        const padB = pad.clone();
        padB.position.x = 2.54;
        g.add(padB);
        const j = new THREE.Mesh(new THREE.CapsuleGeometry(0.9, 2.6, 6, 12), M.solder);
        j.rotation.z = Math.PI / 2;
        j.position.set(1.27, 0.75, 0);
        g.add(j);
      }
      return g;
    };
    const xs = { good: -14, cold: 0, bridge: 14 }; // v3: a generous joint is not a defect, so no 'too much' sample
    for (const [k, x] of Object.entries(xs))
      this.add('js_' + k, sample(k, 0), {
        layer: 'misc',
        info: 'js_' + k,
        poses: { mat: { parent: 'coupon', p: [x, 1.6, 0] } },
        start: 'mat',
      });
    // water drop for the louvre demo
    const drop = new THREE.Mesh(
      new THREE.SphereGeometry(1.8, 16, 12),
      new THREE.MeshPhysicalMaterial({ color: 0x8fd8ff, roughness: 0.05, transparent: true, opacity: 0.85 }),
    );
    this.add('drop', drop, { layer: 'misc', pick: false, poses: { at: { parent: 'sat', p: [0, 0, 0] } }, start: 'at' });
  }
}
