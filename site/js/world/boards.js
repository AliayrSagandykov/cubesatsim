// World, part 2: the three boards with their modules and the poses the modules can have (right, wrong, on the mat).
// Shapes: world/models/boards.js. The boards are blue.
// Which pin carries which net: config.js (PIN_NET). Must not decide which pose is right (data/steps/).
import * as THREE from 'three';
import * as MD from './models/index.js';
import { C, B1, WorldBase } from './base.js';

export class WorldBoards extends WorldBase {
  buildBoard(b) {
    const M = this.M;
    const bc = C.boards[b];
    const g = new THREE.Group();
    const pcb = new THREE.Mesh(MD.decodeGeo(this.pack.parts[bc.pcb]), M.pcb);
    g.add(pcb);
    const top = MD.decal(MD.boardDecal(b, 'top'), 73.03, 73.03, bc.top + 0.03);
    g.add(top);
    const bot = MD.decal(MD.boardDecal(b, 'bottom'), 73.03, 73.03, bc.bottom - 0.03);
    bot.rotation.x = Math.PI / 2;
    g.add(bot);
    const flipY = bc.top + 24;
    const poses = {
      sat: { parent: b === 'board1' ? 'sat' : 'upper', p: [0, 0, 0] },
      bench: { parent: null, p: [0, -bc.bottom + 4, 0] },
      benchFlip: { parent: null, p: [0, flipY, 0], r: [180, 0, 0] },
      lift: { parent: 'sat', p: [0, 38, 0] },
      side: { parent: null, p: [0, -bc.bottom + 4, 0], r: [0, 0, 0] },
      sbx: { parent: null, p: [-125, -bc.bottom + 4, 70], r: [0, 25, 0] },
    };
    this.add(b, g, {
      layer: 'boards',
      poses,
      info: b,
      explode: b === 'board3' ? [0, 52, 0] : b === 'board2' ? [0, 26, 0] : [0, 0, 0],
    });
  }
  buildBoard1Parts() {
    const M = this.M;
    const top = C.boards.board1.top;
    const comps = this.pack.comps;
    const esp = MD.esp32FromCad(comps);
    const ec = B1.esp32.c;
    this.add('esp32', esp, {
      layer: 'boards',
      info: 'esp32',
      poses: {
        mounted: { parent: 'board1', p: [ec[0], top, ec[1]] },
        mountedRev: { parent: 'board1', p: [ec[0] + 5.16, top, ec[1]], r: [0, 180, 0] },
        mat: { parent: null, p: [95, 8.8, -20], r: [0, 15, 0] },
      },
    });
    this.espLed = esp.userData.led;
    const reg = MD.regulatorTO220();
    const rp = B1.reg.pins[1];
    this.add('reg', reg, {
      layer: 'boards',
      info: 'reg',
      poses: {
        mounted: { parent: 'board1', p: [rp[0], top, rp[1]] },
        wrong: { parent: 'board1', p: [rp[0], top, rp[1]], r: [0, 180, 0] },
        mat: { parent: null, p: [80, 2.6, 30], r: [-90, 0, 0] },
      },
    });
    for (const k of ['cap1', 'cap2']) {
      const cp = B1.caps[k];
      const cap = MD.elcap();
      // stripe (−) side must face the SQUARE pad: square pad is at lower z than the round one
      this.add(k, cap, {
        layer: 'boards',
        info: 'cap',
        poses: {
          mounted: { parent: 'board1', p: [cp.c[0], top, cp.c[1]] },
          wrong: { parent: 'board1', p: [cp.c[0], top, cp.c[1]], r: [0, 180, 0] },
        },
      });
    }
    for (const [id, key, c] of [
      ['hdr10', 'header_1x10', [B1.hdr10.x, 2.7]],
      ['hdr7', 'header_1x07', [-0.34, B1.hdr7.z]],
    ]) {
      const g = new THREE.Group();
      const inner = MD.cadMesh(comps[key].main, M.plastic);
      // CAD headers are single meshes: colour pins via a second pass is not possible, use a neutral dark metal-plastic mix
      inner.material = new THREE.MeshStandardMaterial({ color: 0x3b3a36, roughness: 0.45, metalness: 0.5 });
      inner.rotation.x = Math.PI;
      g.add(inner);
      this.add(id, g, {
        layer: 'boards',
        info: 'header',
        poses: {
          mounted: { parent: 'board1', p: [c[0], top, c[1]] },
          tilt: { parent: 'board1', p: [c[0], top + 0.5, c[1]], r: id === 'hdr10' ? [0, 0, 7] : [7, 0, 0] },
        },
      });
    }
    const usb = MD.usbCable();
    this.add('usb', usb, {
      layer: 'wiring',
      info: 'usb',
      poses: {
        plugged: { parent: 'board1', p: [ec[0] - 30.5, top + 7.9, ec[1]], r: [0, -90, 0] },
        off: { parent: 'board1', p: [ec[0] - 60, top + 7.9, ec[1]], r: [0, -90, 0] },
      },
    });
  }
  buildBoard2Parts() {
    const b2 = C.board2;
    const top = C.boards.board2.top,
      bot = C.boards.board2.bottom;
    const sd = MD.sdModule(b2.sd);
    this.sdPins = sd.userData.pinLocal;
    this.add('sd', sd, {
      layer: 'boards',
      info: 'sd',
      poses: {
        mounted: { parent: 'board2', p: [b2.sd.c[0], bot - 2.5, b2.sd.c[1]] },
        wrong: { parent: 'board2', p: [b2.sd.c[0], top + 2.6, b2.sd.c[1]] },
      },
    });
    const lo = MD.loraModule();
    this.loraPads = lo.userData.padsLocal;
    this.add('lora', lo, {
      layer: 'boards',
      info: 'lora',
      poses: {
        mounted: { parent: 'board2', p: [b2.lora.c[0], top, b2.lora.c[1]] },
        wrong: { parent: 'board2', p: [b2.lora.c[0], top, b2.lora.c[1]], r: [0, 180, 0] },
      },
    });
    const ant = MD.helixAntenna();
    this.add('ant', ant, {
      layer: 'boards',
      info: 'ant',
      poses: { mounted: { parent: 'board2', p: [b2.ant.at[0], top, b2.ant.at[1]] } },
    });
    const h = MD.headerStrip(10, { long: 3.6, short: 6, body: 2.5 });
    const hg = new THREE.Group();
    h.rotation.y = Math.PI / 2;
    hg.add(h);
    this.add('hdr10b', hg, {
      layer: 'boards',
      info: 'header',
      poses: { mounted: { parent: 'board2', p: [B1.hdr10.x, top, B1.hdr10.z0 + 4.5 * 2.54] } },
    });
  }
  buildBoard3Parts() {
    const top = C.boards.board3.top;
    this.modPins = {};
    for (const [k, m] of Object.entries(C.board3.modules)) {
      const isGps = !!m.flip;
      const g = MD.breakout(m, { withHeader: false, flipText: !m.flip && m.rot !== 180 });
      this.modPins[k] = g.userData.pinLocal;
      const poses = isGps
        ? {
            mounted: { parent: 'board3', p: [m.c[0], top + 2.5 + 1.6, m.c[1]], r: [0, 0, 180] },
            wrong: { parent: 'board3', p: [m.c[0], top + 2.5 + 0.2, m.c[1]] },
            mat: { parent: null, p: [-70, 4.2, 35], r: [0, 20, 0] },
          }
        : {
            mounted: { parent: 'board3', p: [m.c[0], top + 2.5, m.c[1]], r: [0, m.rot || 0, 0] },
            mat: { parent: null, p: this.matSpot(k), r: [0, ((k.charCodeAt(0) * 7) % 30) - 15, 0] },
            work: { parent: null, p: [0, 9.0, 0] },
          };
      this.add(k, g, { layer: 'boards', info: k, poses });
      // separate header strip per module (soldered in solder-header / quick step)
      const n = m.pins.length;
      const rowZ = -m.size[1] / 2 + 1.6;
      const hs = MD.headerStrip(n, isGps ? { long: 6, short: 2.6, body: 2.5 } : { long: 6, short: 2.6, body: 2.5 });
      const hg = new THREE.Group();
      hg.add(hs);
      const hp = isGps ? { parent: k, p: [0, 1.6 + 2.5, rowZ], r: [180, 0, 0] } : { parent: k, p: [0, -2.5, rowZ] };
      this.add('h_' + k, hg, {
        layer: 'boards',
        info: 'header',
        poses: {
          mounted: hp,
          tilt: { parent: k, p: [hp.p[0], hp.p[1] - 0.3, hp.p[2]], r: [8, 0, 0] },
          mat: { parent: null, p: [-20 + Object.keys(C.board3.modules).indexOf(k) * 9, 1.3, 58], r: [90, 90, 0] },
        },
      });
    }
    {
      const u = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.4, 14), this.M.pinMetal);
      u.position.set(8, -0.9, 13);
      this.o3('gps').add(u);
      u.visible = false;
      this.uflMesh = u;
    }
    const patch = MD.patchAntenna();
    this.add('patch', patch, {
      layer: 'boards',
      info: 'patch',
      poses: {
        mounted: { parent: 'gps', p: [0, -0.6, 2], r: [180, 0, 0] },
        wrong: { parent: 'gps', p: [0, -4.6, 2], r: [0, 0, 0] },
        mat: { parent: null, p: [-62, 0.6, -2], r: [0, 25, 0] },
      },
    });
    const h7 = MD.headerStrip(7, { long: 3.6, short: 6, body: 2.5 });
    const hg = new THREE.Group();
    hg.add(h7);
    this.add('hdr7b', hg, {
      layer: 'boards',
      info: 'header',
      poses: { mounted: { parent: 'board3', p: [B1.hdr7.x0 + 3 * 2.54, top, B1.hdr7.z] } },
    });
  }
  matSpot(k) {
    return { bmp: [-36, 4.2, -48], sht: [-12, 4.2, -52], bh: [12, 4.2, -48], hmc: [38, 4.2, -44], gy: [60, 4.2, -20] }[
      k
    ];
  }
}
