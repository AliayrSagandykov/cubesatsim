// Engine, part 6: things shown on top of the model — size and labels of the target markers, highlighted parts,
// wire labels, the glow at power-on. Must not decide what is right or wrong.
// Where a marker stands is given by the action; drawing it is overlay.js.
import { MEANS } from '../config.js';
import * as THREE from 'three';
import { t } from '../i18n.js';
import { EngineFlow } from './flow.js';

const BLOCK_PARTS = {
  structure: ['plate_top', 'plate_mid', 'rod_XpYp', 'rod_XmYm', 'rod_XpYm', 'rod_XmYp'],
  power: ['batt_block', 'lm', 'bms'],
  brain: ['board1'],
  radio: ['board2'],
  sensors: ['board3'],
  cells: ['batt_block'],
  bms: ['bms'],
  jack: ['jack'],
  switch: ['switch'],
  dcdc: ['lm'],
  board1: ['board1'],
  v33: ['reg'],
};
export class EngineMarkers extends EngineFlow {
  // v5b: target rings never overlap: ring ≤ 0.8 × the nearest neighbour distance (natural size as maximum, ≥ 10 px);
  // when labels would pile up, only the next (and the hovered) target keeps its label
  fitMarkers() {
    const a = this.actions[this.actionIdx];
    const its = [];
    for (const i of this.overlay.items.values()) {
      if (i._clHide) {
        i._clHide = false;
        i.el.style.visibility = '';
        i.pick = true;
      }
      if (i.isLabel || /\blbl\b/.test(i.el.className) || i.sx == null || !a || !i.id.startsWith(a.prefix)) {
        if (i._mkd) {
          i.el.style.removeProperty('--ringd');
          i._mkd = 0;
        }
        continue;
      }
      its.push(i);
    }
    const u = parseFloat(document.documentElement.style.getPropertyValue('--ui')) || 14;
    // targets practically on top of each other (< 8 px): show one at a time, the next appears when it is done
    for (let x = 0; x < its.length; x++)
      for (let y = x + 1; y < its.length; y++) {
        const A = its[x],
          B = its[y];
        if (A._clHide || B._clHide || A.done || B.done || !B.pick) continue;
        // (pin tags on a phone a little earlier: a ring that lies on a tag would hide the tags of the whole row)
        const pins = this.ui.L?.cls === 'phone' && /\bpin\b/.test(A.el.className);
        if (Math.hypot(A.sx - B.sx, A.sy - B.sy) < (pins ? 8.8 : 8)) {
          B._clHide = true;
          B.el.style.visibility = 'hidden';
          B.pick = false;
        }
      }
    const shown = its.filter((i) => !i._clHide);
    for (const i of shown) {
      let nd = 1e9;
      for (const j of shown) if (j !== i) nd = Math.min(nd, Math.hypot(i.sx - j.sx, i.sy - j.sy));
      const cl = i.el.className;
      const nat = /\bhs\b/.test(cl)
        ? /\bdone\b/.test(cl)
          ? u * 2.2
          : u * 3
        : /\bdone\b/.test(cl)
          ? 10
          : /\bsmall\b/.test(cl)
            ? u * 1.3
            : u * 2;
      const d = Math.max(6, Math.min(nat, nd * 0.8)); // never touching a neighbour; 10 px or more wherever the spacing allows
      if (Math.abs((i._mkd || nat) - d) > 0.5) {
        if (d < nat - 0.5) {
          i.el.style.setProperty('--ringd', d.toFixed(1) + 'px');
          i._mkd = d;
        } else {
          i.el.style.removeProperty('--ringd');
          i._mkd = 0;
        }
      }
    }
    const lab = shown.filter((i) => i.el.querySelector('span') && i.el.querySelector('span').textContent);
    if (lab.length) {
      for (const i of lab) i.el.classList.remove('nolbl', 'lblleft', 'above');
      const R = lab.map((i) => i.el.querySelector('span').getBoundingClientRect());
      let pile = false;
      const hit = (A, B) =>
        A.width && B.width && A.left < B.right && B.left < A.right && A.top < B.bottom && B.top < A.bottom;
      for (let x = 0; x < R.length && !pile; x++)
        for (let y = x + 1; y < R.length; y++)
          if (hit(R[x], R[y])) {
            pile = true;
            break;
          }
      // a label must not be covered by another target's ring either
      if (!pile) {
        const cv = this.canvas.getBoundingClientRect();
        for (let x = 0; x < lab.length && !pile; x++)
          for (const j of shown) {
            if (j === lab[x]) continue;
            const r = (j._mkd || parseFloat(getComputedStyle(j.el, '::before').width) || 20) / 2;
            const RR = {
              left: cv.left + j.sx - r,
              right: cv.left + j.sx + r,
              top: cv.top + j.sy - r,
              bottom: cv.top + j.sy + r,
              width: 2 * r,
            };
            if (hit(R[x], RR)) {
              pile = true;
              break;
            }
          }
      }
      if (pile) {
        const next = lab.find((i) => !i.done && !/dim|done/.test(i.el.className));
        const hv = this.hoverItem(lab);
        for (const i of lab) if (i !== next && i !== hv) i.el.classList.add('nolbl');
      }
      // a label that is still covered by a ring or another label tries the other side, then above; else it is hidden
      const cv = this.canvas.getBoundingClientRect();
      const ringR = (j) => {
        const r = (j._mkd || parseFloat(getComputedStyle(j.el, '::before').width) || 20) / 2;
        return {
          left: cv.left + j.sx - r,
          right: cv.left + j.sx + r,
          top: cv.top + j.sy - r,
          bottom: cv.top + j.sy + r,
          width: 2 * r,
        };
      };
      const vis = lab.filter((i) => !i.el.classList.contains('nolbl'));
      for (const i of vis) {
        const sp = i.el.querySelector('span');
        const others = () => [
          ...shown.filter((j) => j !== i).map(ringR),
          ...vis
            .filter((j) => j !== i && !j.el.classList.contains('nolbl'))
            .map((j) => j.el.querySelector('span').getBoundingClientRect()),
        ];
        const free = () => {
          const R0 = sp.getBoundingClientRect();
          return !others().some((o) => hit(R0, o));
        };
        if (free()) continue;
        let ok = false;
        for (const c of ['lblleft', 'above']) {
          i.el.classList.remove('lblleft', 'above');
          i.el.classList.add(c);
          if (free()) {
            ok = true;
            break;
          }
        }
        if (!ok) {
          i.el.classList.remove('lblleft', 'above');
          i.el.classList.add('nolbl');
        }
      }
    }
  }
  hoverItem(list) {
    const p = this._ptr;
    if (!p) return null;
    let best = null,
      bd = 40;
    for (const i of list) {
      const d = Math.hypot(i.sx - p.x, i.sy - p.y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  }
  tapBlock(id) {
    this.seenBlocks.add(id);
    this.audio.click();
    if (this.diagramHandler) this.diagramHandler(id);
    else this.highlightBlock(id);
  }
  highlightBlock(id) {
    if (this._blockHl) this._blockHl();
    const ids = (BLOCK_PARTS[id] || []).filter((x) => this.world.o3(x)?.visible);
    this._blockHl = this.fx.highlight(ids, MEANS.act);
    if (ids[0]) {
      const p = this.world.objCenter(ids[0]);
      this.overlay.label('a:blk', { pos: p, text: t('blk.' + id), cls: 'lbl target big' });
    }
    this.stage.dirty = true;
  }
  wireText(w) {
    const nm = (o) => {
      const r = this.world.get(o);
      return t('n.' + (r?.info || o)).split(' — ')[0];
    };
    return [nm(w.from[0]) + ' · ' + w.from[1], nm(w.to[0]) + ' · ' + w.to[1]];
  }
  showWireLabel(wid, ovId) {
    const w = this.world.wires.get(wid);
    if (!w?.curve) return;
    const [a, b] = this.wireText(w);
    this.overlay.label(ovId, { pos: () => w.curve.getPoint(0.5), text: `${a} → ${b}`, cls: 'lbl target big' });
  }
  previewGlow() {
    const boards = ['board1', 'board2', 'board3'];
    let k = -1;
    let tAcc = 10;
    this._previewHook = (dt) => {
      tAcc += dt;
      if (tAcc < 1.6) return;
      tAcc = 0;
      k = (k + 1) % 3;
      this._previewUnHl?.();
      this._previewUnHl = this.fx.highlight([boards[k]], MEANS.act);
      this.overlay.label('a:pv', {
        pos: () => this.world.objCenter(boards[k]),
        text: t('n.' + boards[k]),
        cls: 'lbl target big',
      });
    };
    this.stage.frameHooks.add(this._previewHook);
  }
  async powerOn(instant) {
    this.powered = true;
    const W = this.world;
    W.ws.flags.switchOn = true;
    W.sync();
    const col = {
      BAT: 0xff4b4b,
      'PACK+': 0xff4b4b,
      '5V': 0xff9a2e,
      '3V3': 0x3edc81,
      GND: 0x9aa3b8,
      'PACK-': 0x9aa3b8,
      SPI: 0x5bcbff,
      I2C: 0xc08bff,
      UART: 0xffb35c,
    };
    const entries = [...W.wires.values()]
      .filter((w) => W.ws.wire[w.id])
      .map((w) => ({
        w,
        color: col[w.net] || 0xffffff,
        speed: w.net === 'GND' || w.net === 'PACK-' ? -0.8 : ['SPI', 'I2C', 'UART'].includes(w.net) ? 2.2 : 1.2,
      }));
    this.fx.startFlow(entries);
    if (W.espLed) {
      W.espLed.material.emissive.set(0xff2a2a);
      W.espLed.material.emissiveIntensity = 3;
    }
    const ant = W.o3('ant');
    if (ant && ant.visible) {
      ant.updateMatrixWorld(true);
      this.fx.ripples(new THREE.Vector3().setFromMatrixPosition(ant.matrixWorld).add(new THREE.Vector3(0, 12, 0)));
    }
    this.audio.powerOn();
    clearInterval(this._loraT);
    this._loraT = setInterval(() => {
      if (this.powered && !this.paused) this.audio.lora();
      else clearInterval(this._loraT);
    }, 1800);
    this.ui.toast(t('ui.powered'), 'good');
    this.ui.refreshCard();
    this.stage.dirty = true;
    if (!instant) this.cam.fixed('powerOn', 1.2);
  }
}
