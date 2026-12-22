// World, part 7: every wire — its ends, path per state (loose, routed, soldered…), terminals, colour, plugs.
// Colours and networks: config.js. A wire is defined in buildWires and drawn by rebuildWire.
// Must not decide which terminal is right: actions/route.js with the step data.
import * as THREE from 'three';
import { PIN_NET, JUMPER_COLORS } from '../config.js';
import * as MD from './models/index.js';
import { C, B1, PK, F, lmPad, jackTerm, swLeg } from './base.js';
import { WorldJoints } from './joints.js';

export class WorldWires extends WorldJoints {
  wire(id, def) {
    const w = Object.assign(
      { id, r: 0.8, states: {}, mesh: null, pick: null, glow: null, endPiece: null, jumper: false },
      def,
    );
    this.wires.set(id, w);
    return w;
  }
  buildWires() {
    const RED = 0xd42a2a,
      BLACK = 0x1c1d22;
    // DC-DC input wires pressed by hand onto the battery contacts while the output is adjusted (no soldering yet)
    for (const [id, pad, tap, col] of [
      ['wpress_p', 'IN+', '12.6V', RED],
      ['wpress_n', 'IN-', '0V', BLACK],
    ]) {
      const a = lmPad(pad),
        [ts, ty] = PK.taps[tap];
      this.wire(id, {
        net: pad === 'IN+' ? 'BAT' : 'GND',
        color: col,
        r: 0.7,
        from: ['lm', pad],
        to: ['taps', tap],
        states: {
          loose: {
            loose: 'last',
            pts: [
              ['pack', a[0], a[1] + 0.3, a[2]],
              ['pack', a[0] - 4, a[1] + 6, a[2] + 4],
              ['pack', a[0] - 10, a[1] + 12, a[2] + 14],
              ['pack', ...F(ts - 6, ty + 14, 16)],
            ],
          },
          press: {
            pts: [
              ['pack', a[0], a[1] + 0.3, a[2]],
              ['pack', a[0] - 4, a[1] + 6, a[2] + 4],
              ['pack', ...F(ts, ty + 8, 6)],
              ['pack', ...F(ts, ty, 1.0)],
            ],
          },
        },
      });
    }
    const b1t = C.boards.board1.top,
      b1b = C.boards.board1.bottom;
    // --- Board 1 power wires. The first point depends on the version (pads / pins) — see startPt().
    const pw = (id, sign) => {
      const red = sign === '+';
      const out = red ? lmPad('OUT+') : lmPad('OUT-');
      this.wire(id, {
        net: red ? '5V' : 'GND',
        color: red ? RED : BLACK,
        from: ['board1', red ? '+5V' : 'GND'],
        to: ['lm', red ? 'OUT+' : 'OUT-'],
        startKey: red ? '+' : '-',
        states: {
          mat: {
            loose: 'last',
            pts: [
              [null, -150, 1, red ? -70 : -58],
              [null, -115, 1, red ? -62 : -52],
              [null, -80, 1.2, red ? -40 : -30],
              [null, -60, 1.2, red ? -24 : -16],
            ],
          },
          bench: {
            loose: 'last',
            start: true,
            pts: [
              ['board1', -38, b1b - 2.5, red ? -18 : -9],
              ['board1', -55, b1b - 3.5, red ? -30 : -18],
              ['board1', -90, b1b - 3.8, red ? -50 : -40],
              ['board1', -130, b1b - 3.8, red ? -66 : -56],
            ],
          },
          lift: {
            loose: 'last',
            start: true,
            pts: [
              ['board1', -33, b1b - 6, red ? -16 : -12],
              ['board1', -30, b1b - 18, red ? -18 : -14],
              ['board1', -33, b1b - 34, red ? -14 : -10],
              ['board1', -40, b1b - 46, red ? -8 : -4],
            ],
          },
          dangle: {
            loose: 'last',
            start: true,
            pts: [
              ['board1', -30.5, 97.5, -17.5],
              ['sat', -29, 92, -19.5],
              ['sat', -30, 82, red ? -18 : -15],
              ['sat', -27, 68, red ? -12 : -8],
              ['sat', -24, 58, red ? -4 : 0],
            ],
          },
          conn: {
            start: true,
            pts: [
              ['board1', -30.5, 97.5, -17.5],
              ['sat', -29.5, 92, -19.5],
              ['pack', -33, 89, red ? -8 : -5],
              ['pack', -27, 89.4, 10],
              ['pack', -16, 89.2, 24],
              red ? ['pack', 0, 88.6, 25] : ['pack', 5, 88.6, 24],
              red ? ['pack', 7, 87, 21.5] : ['pack', 13, 87, 17],
              ['pack', out[0], out[1] + 0.4, out[2]],
            ],
          },
        },
      });
    };
    pw('w5v', '+');
    pw('wgnd', '-');
    {
      // crossed variant (free build fault: OUT+ and OUT− swapped)
      const a = this.wires.get('w5v'),
        b = this.wires.get('wgnd');
      const ca = a.states.conn.pts,
        cb = b.states.conn.pts;
      a.states.connx = { start: true, pts: [...ca.slice(0, -2), cb[cb.length - 2], cb[cb.length - 1]] };
      b.states.connx = { start: true, pts: [...cb.slice(0, -2), ca[ca.length - 2], ca[ca.length - 1]] };
    }
    // --- cell taps → BMS
    const tapCol = { '0V': BLACK, '4.2V': RED, '8.4V': RED, '12.6V': RED };
    Object.keys(PK.taps).forEach((k, i) => {
      const [s, ty] = PK.taps[k];
      const py = PK.bmsPads[k][1];
      this.wire('wt_' + k, {
        net: k === '0V' ? 'GND' : 'BAT',
        color: tapCol[k],
        r: 0.6,
        from: ['taps', k],
        to: ['bms', k],
        states: {
          loose: {
            loose: 'last',
            pts: [
              ['pack', ...F(s, ty, 0.8)],
              ['pack', ...F(s, ty + 1.5, 4)],
              ['pack', ...F(s - 3 + i, ty + 4, 10)],
              ['pack', ...F(s - 8 + i * 2, ty + 2, 18)],
            ],
          },
          conn: {
            pts: [
              ['pack', ...F(s, ty, 0.8)],
              ['pack', ...F(s + 1.2, ty - 2.5, 4.2)],
              ['pack', ...F(s + 1.2, py + 3.5, 4.6)],
              ['pack', ...F(s, py, 1.9)],
            ],
          },
        },
      });
    });
    // --- BMS P+/P− → DC jack (screw terminals)
    const Pp = F(PK.bmsPads['P+'][0], PK.bmsPads['P+'][1], 1.8),
      Pm = F(PK.bmsPads['P-'][0], PK.bmsPads['P-'][1], 1.8);
    const jp = jackTerm('+'),
      jm = jackTerm('-');
    this.wire('wjp', {
      net: 'PACK+',
      color: RED,
      from: ['bms', 'P+'],
      to: ['jack', '+'],
      states: {
        loose: {
          loose: 'last',
          pts: [
            ['pack', ...Pp],
            ['pack', ...F(-21, 66, 5)],
            ['pack', ...F(-23, 48, 7)],
            ['pack', -30, 30, -6],
            ['pack', -24, 22, -4.5],
          ],
        },
        conn: {
          pts: [
            ['pack', ...Pp],
            ['pack', ...F(-21, 66, 5)],
            ['pack', ...F(-22.5, 45, 6.5)],
            ['bottom', -29.5, 22, -3.2],
            ['bottom', jp[0] + 2.4, jp[1] + 1.5, jp[2]],
            ['bottom', jp[0] - 1, jp[1], jp[2]],
          ],
        },
      },
    });
    this.wire('wjn', {
      net: 'PACK-',
      color: BLACK,
      from: ['bms', 'P-'],
      to: ['jack', '−'],
      states: {
        loose: {
          loose: 'last',
          pts: [
            ['pack', ...Pm],
            ['pack', ...F(-20.5, 57, 6)],
            ['pack', ...F(-22, 44, 9)],
            ['pack', -31, 27, 2.5],
            ['pack', -25, 20, 4],
          ],
        },
        conn: {
          pts: [
            ['pack', ...Pm],
            ['pack', ...F(-20.5, 57, 6)],
            ['pack', ...F(-21.5, 42, 9)],
            ['bottom', -28.5, 21, 4.2],
            ['bottom', jm[0] + 2.4, jm[1] + 1.5, jm[2]],
            ['bottom', jm[0] - 1, jm[1], jm[2]],
          ],
        },
      },
    });
    // --- BMS P+ → switch → DC-DC IN+, BMS P− → DC-DC IN−
    const s1 = swLeg(1),
      s2 = swLeg(2),
      inp = lmPad('IN+'),
      inm = lmPad('IN-');
    this.wire('wsw1', {
      net: 'PACK+',
      color: RED,
      from: ['bms', 'P+'],
      to: ['switch', '1'],
      states: {
        loose: {
          loose: 'last',
          pts: [
            ['pack', ...Pp],
            ['pack', ...F(-21, 69, 5)],
            ['pack', -36, 70, -22],
            ['pack', -14, 64, -38],
            ['pack', 6, 50, -33],
            ['pack', 16, 38, -28],
          ],
        },
        conn: {
          pts: [
            ['pack', ...Pp],
            ['pack', ...F(-21, 69, 5)],
            ['pack', -36, 70, -22],
            ['pack', -12, 66, -38.5],
            ['pack', 18, 45, -24],
            ['bottom', 33.5, 24, -6],
            ['bottom', s1[0], s1[1] + 3, s1[2]],
            ['bottom', ...s1],
          ],
        },
      },
    });
    this.wire('wsw2', {
      net: 'PACK+',
      color: RED,
      from: ['switch', '2'],
      to: ['lm', 'IN+'],
      states: {
        loose: {
          loose: 'last',
          pts: [
            ['bottom', ...s2],
            ['bottom', s2[0], s2[1] + 3, s2[2] + 0.5],
            ['bottom', 34, 30, 8],
            ['pack', 31, 55, 2],
            ['pack', 27, 70, -4],
          ],
        },
        conn: {
          pts: [
            ['bottom', ...s2],
            ['bottom', s2[0], s2[1] + 3, s2[2] + 0.5],
            ['bottom', 34, 30, 7],
            ['pack', 30, 52, 0],
            ['pack', 18, 80, -17],
            ['pack', -4, 89.5, -28],
            ['pack', -16, 88.5, -16.5],
            ['pack', inp[0], inp[1] + 0.4, inp[2]],
          ],
        },
      },
    });
    this.wire('win', {
      net: 'PACK-',
      color: BLACK,
      from: ['bms', 'P-'],
      to: ['lm', 'IN-'],
      states: {
        loose: {
          loose: 'last',
          pts: [
            ['pack', ...Pm],
            ['pack', ...F(-22, 60, 6)],
            ['pack', -33, 70, -18],
            ['pack', -30, 76, -26],
          ],
        },
        conn: {
          pts: [
            ['pack', ...Pm],
            ['pack', ...F(-22, 60, 6)],
            ['pack', -34, 76, -20],
            ['pack', -22, 89.5, -25],
            ['pack', -15, 88.5, -19],
            ['pack', inm[0], inm[1] + 0.4, inm[2]],
          ],
        },
      },
    });
    // --- jumpers Board 1 → Board 2 (10) and Board 1 → Board 3 (7)
    const h1top = b1t + 12.6,
      b2top = C.boards.board2.top,
      b3top = C.boards.board3.top;
    B1.hdr10.labels.forEach((l, i) => {
      const z = B1.hdr10.z0 + i * 2.54,
        x = B1.hdr10.x,
        lane = 39.2 + (i % 2) * 0.9;
      this.wire('j2_' + l, {
        jumper: true,
        net: PIN_NET[l],
        color: JUMPER_COLORS[l],
        r: 0.62,
        from: ['board1', l],
        to: ['board2', l],
        states: {
          conn: {
            pts: [
              ['board1', x, h1top, z],
              ['board1', x, h1top + 4, z],
              ['board1', lane - 2, h1top + 11, z],
              ['sat', lane, 128, z],
              ['upper', lane, b2top + 10, z],
              ['upper', x + 3, b2top + 17.5, z],
              ['upper', x, b2top + 14.3, z],
            ],
          },
        },
      });
    });
    B1.hdr7.labels.forEach((l, i) => {
      const x = B1.hdr7.x0 + i * 2.54,
        z = B1.hdr7.z,
        lane = -39.4 - (i % 2) * 0.9;
      this.wire('j3_' + l, {
        jumper: true,
        net: PIN_NET[l],
        color: JUMPER_COLORS[l],
        r: 0.62,
        from: ['board1', l],
        to: ['board3', l],
        states: {
          conn: {
            pts: [
              ['board1', x, h1top, z],
              ['board1', x, h1top + 4, z],
              ['board1', x, h1top + 11, lane + 2],
              ['sat', x, 135, lane],
              ['upper', x, b3top + 8, lane],
              ['upper', x, b3top + 16, z - 3.5],
              ['upper', x, b3top + 14.3, z],
            ],
          },
        },
      });
    });
  }
  // first point of the Board 1 power wires depends on the version
  startPt(w) {
    const red = w.startKey === '+';
    if (this.version === 'pads') {
      const p = B1.pads[red ? '+5V' : 'GND'];
      return ['board1', p[0], C.boards.board1.bottom - 0.2, p[1]];
    }
    const p = B1.espPower[red ? 'VIN' : 'GND'];
    return ['board1', p[0], C.boards.board1.bottom - 1.2, p[1]];
  }
  wirePts(w, state) {
    const st = w.states[state];
    if (!st) return null;
    const pts = st.pts.slice();
    if (st.start) pts.unshift(this.startPt(w));
    return pts;
  }
  buildDests() {
    const d = (id, parent, p, label, extra = {}) => this.dests.set(id, Object.assign({ id, parent, p, label }, extra));
    const b1b = C.boards.board1.bottom;
    d('b1_+5V', 'board1', [B1.pads['+5V'][0], b1b, B1.pads['+5V'][1]], '+5V');
    d('b1_GND', 'board1', [B1.pads.GND[0], b1b, B1.pads.GND[1]], 'GND');
    d('esp_VIN', 'board1', [B1.espPower.VIN[0], b1b - 1, B1.espPower.VIN[1]], 'VIN');
    d('esp_GND', 'board1', [B1.espPower.GND[0], b1b - 1, B1.espPower.GND[1]], 'GND');
    d('slot', 'sat', [-29, 97, -19.5], '');
    for (const k of Object.keys(PK.taps)) d('bms_' + k, 'pack', F(PK.bmsPads[k][0], PK.bmsPads[k][1], 1.8), k);
    d('jack_+', 'bottom', jackTerm('+'), '+');
    d('jack_-', 'bottom', jackTerm('-'), '−');
    d('sw_1', 'bottom', swLeg(1), 'SW');
    d('sw_2', 'bottom', swLeg(2), 'SW');
    for (const k of Object.keys(PK.lm.pads)) d('lm_' + k, 'pack', lmPad(k), k.replace('-', '−'));
    d('pot', 'pack', PK.lm.pot, '');
    d('press_+', 'pack', F(PK.taps['12.6V'][0], PK.taps['12.6V'][1], 1.0), '+');
    d('press_-', 'pack', F(PK.taps['0V'][0], PK.taps['0V'][1], 1.0), '−');
    d('ufl', 'gps', [8, -0.6, 13], 'U.FL');
    // measuring points of the power test
    d('pt_cells', 'pack', F(PK.taps['12.6V'][0], PK.taps['12.6V'][1], 1.0), '');
    d('pt_dcdc', 'pack', lmPad('OUT+'), '');
    d('pt_reg', 'board1', [B1.reg.pins[1][0], C.boards.board1.top + 6, B1.reg.pins[1][1] - 1.6], '');
    d('jack_hole', 'bottom', [C.bottom.jack.c[0], 6.2, C.bottom.jack.c[1]], '');
    // jumper pins
    const b1t = C.boards.board1.top;
    B1.hdr10.labels.forEach((l, i) => {
      d('p1_' + l, 'board1', [B1.hdr10.x, b1t + 11, B1.hdr10.z0 + i * 2.54], l, { side: 'x' });
      d('p2_' + l, 'upper', [B1.hdr10.x, C.boards.board2.top + 8.5, B1.hdr10.z0 + i * 2.54], l, { side: 'x' });
    });
    B1.hdr7.labels.forEach((l, i) => {
      d('p1_' + l + '_7', 'board1', [B1.hdr7.x0 + i * 2.54, b1t + 11, B1.hdr7.z], l, { side: 'z' });
      d('p3_' + l, 'upper', [B1.hdr7.x0 + i * 2.54, C.boards.board3.top + 8.5, B1.hdr7.z], l, { side: 'z' });
    });
  }
  wireVisible(w) {
    const st = this.ws.wire[w.id];
    if (!st) return false;
    if (this.layerHidden.has('wiring')) return false;
    const pts = this.wirePts(w, st);
    // a wire is shown when every group it touches is visible
    for (const p of pts) {
      if (p[0] === null || p[0] === 'sat') continue;
      const r = this.get(p[0]);
      if (!r) continue;
      let o = r.o,
        ok = true;
      while (o && o !== this.root) {
        if (!o.visible) {
          ok = false;
          break;
        }
        o = o.parent;
      }
      if (!ok) return false;
    }
    if (pts.every((p) => p[0] === null)) return this.get('board1').o.visible;
    return true;
  }
  rebuildWires() {
    for (const w of this.wires.values()) this.rebuildWire(w);
  }
  rebuildWire(w) {
    const st = this.ws.wire[w.id];
    const vis = this.wireVisible(w);
    if (!vis) {
      for (const m of [w.mesh, w.pick, w.glow, w.endPiece, w.h1, w.h2]) if (m) m.visible = false;
      return;
    }
    const pts = this.wirePts(w, st).map((p) => this.pt(p));
    const key =
      pts
        .map((v) =>
          v
            .toArray()
            .map((n) => n.toFixed(2))
            .join(','),
        )
        .join(';') +
      '|' +
      this.explode;
    if (w._key === key && w.mesh) {
      w.mesh.visible = true;
      w.pick.visible = true;
      if (w.endPiece) w.endPiece.visible = !!w.states[st].loose && this.ws.wend[w.id] !== 'ins';
      this.setHousings(w, st);
      return;
    }
    w._key = key;
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += pts[i].distanceTo(pts[i - 1]);
    const seg = Math.min(160, Math.max(24, Math.round(len / 1.6)));
    w.curve = curve;
    w.len = len;
    w.seg = seg;
    const geo = new THREE.TubeGeometry(curve, seg, w.r, 8, false);
    if (!w.mesh) {
      w.mat = new THREE.MeshStandardMaterial({ color: w.color, roughness: 0.42, metalness: 0.0 });
      w.mesh = new THREE.Mesh(geo, w.mat);
      w.mesh.userData.wireId = w.id;
      this.root.add(w.mesh);
      w.pick = new THREE.Mesh(
        new THREE.TubeGeometry(curve, Math.max(12, seg >> 2), 3.2, 5, false),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      w.pick.userData.wireId = w.id;
      this.root.add(w.pick);
    } else {
      w.mesh.geometry.dispose();
      w.mesh.geometry = geo;
      w.pick.geometry.dispose();
      w.pick.geometry = new THREE.TubeGeometry(curve, Math.max(12, seg >> 2), 3.2, 5, false);
    }
    w.mesh.visible = true;
    w.pick.visible = true;
    if (w.glow) {
      w.glow.geometry.dispose();
      w.glow.geometry = new THREE.TubeGeometry(curve, seg, w.r * 1.45, 8, false);
    }
    // loose end: stripped / twisted / tinned copper
    const loose = w.states[st].loose;
    if (loose) {
      if (!w.endPiece) {
        w.endPiece = new THREE.Group();
        const core = new THREE.Mesh(
          new THREE.CylinderGeometry(w.r * 0.62, w.r * 0.62, 5, 10).translate(0, 2.5, 0),
          this.M.copper,
        );
        w.endPiece.add(core);
        w.endCore = core;
        const strands = new THREE.Group();
        for (let i = 0; i < 7; i++) {
          const s = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 5, 4).translate(0, 2.5, 0), this.M.copper);
          const a = (i / 7) * Math.PI * 2;
          s.position.set(Math.cos(a) * w.r * 0.45, 0, Math.sin(a) * w.r * 0.45);
          s.rotation.z = Math.cos(a) * 0.12;
          s.rotation.x = Math.sin(a) * 0.12;
          strands.add(s);
        }
        w.endPiece.add(strands);
        w.endStrands = strands;
        this.root.add(w.endPiece);
      }
      const a = loose === 'last' ? pts[pts.length - 1] : pts[0],
        b = loose === 'last' ? pts[pts.length - 2] : pts[1];
      const dir = a.clone().sub(b).normalize();
      w.endPiece.position.copy(a);
      w.endPiece.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    }
    if (w.endPiece) {
      const e = this.ws.wend[w.id];
      w.endPiece.visible = !!loose && e !== 'ins';
      w.endStrands.visible = e === 'strip';
      w.endCore.visible = e === 'twist' || e === 'tin';
      w.endCore.material = e === 'tin' ? this.M.solder : this.M.copper;
    }
    this.setHousings(w, st);
  }
  setHousings(w, st) {
    if (!w.jumper) return;
    if (!w.h1) {
      w.h1 = MD.dupontHousing();
      w.h2 = MD.dupontHousing();
      this.root.add(w.h1, w.h2);
    }
    const pts = this.wirePts(w, st);
    const a = this.pt(pts[0]),
      b = this.pt(pts[pts.length - 1]);
    w.h1.position.set(a.x, a.y - 10, a.z);
    w.h2.position.set(b.x, b.y - 10 + 0.0, b.z);
    w.h1.visible = w.h2.visible = true;
  }
  wireEndWorld(wid) {
    const w = this.wires.get(wid);
    const st = this.ws.wire[wid];
    if (!st) return null;
    const pts = this.wirePts(w, st);
    const loose = w.states[st].loose;
    const p = loose === 'first' ? pts[0] : pts[pts.length - 1];
    return this.pt(p);
  }
  destWorld(id) {
    const d = this.dests.get(id);
    return this.pt([d.parent, ...d.p]);
  }
}
