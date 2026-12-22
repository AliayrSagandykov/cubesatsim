// insertCell — the learner puts the three cells in by polarity (turning a cell over in the tray).
// Reads from the step data: cells
// Writes: the pose of the cells
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { Action } from './base.js';

export class InsertCell extends Action {
  start() {
    this.inn = new Set();
    this.sel = null;
    this.flipState = {}; // flipState[cell] true = plus up
    for (const c of this.d.cells) {
      this.flipState[c] = false;
      this.w.ws.vis[c] = false;
    }
    this.w.sync();
    this.d.cells.forEach((c, k) => {
      const cl = CONFIG.pack.cells[c];
      this.ov.add(this.prefix + 'slot' + k, {
        pos: () => this.w.pt(['pack', cl.c[0], 74, cl.c[1]]),
        cls: 'target',
        r: 34,
      });
      const sy = cl.spring === 'bottom' ? CONFIG.pack.cellY[0] + 2 : CONFIG.pack.cellY[1] - 2;
      this.ov.label(this.prefix + 'spr' + k, {
        pos: () => this.w.pt(['pack', cl.c[0] + 10, sy, cl.c[1] + 10]),
        text: t('ui.spring'),
        cls: 'lbl',
      });
    });
    this.tray();
    if (this.e.mode === 'guided') this.e.askK(['coach.q.cell', 'coach.r.cell']);
  }
  tray() {
    const items = this.d.cells.map((c, k) => ({
      id: k,
      name: t('n.cell'),
      sw: '#1d6fd8',
      used: this.inn.has(k),
      sel: this.sel === k,
      pol: this.flipState[c] ? t('ui.plusUp') : t('ui.minusUp'),
      flip: true,
    }));
    this.e.ui.setTray(
      items,
      (k) => {
        if (this.sel === k) this.flip();
        else {
          this.sel = k;
          this.tray();
        }
      },
      (k, x, y) => {
        this.sel = k;
        this.tryAt(x, y);
      },
      (k) => {
        this.sel = k;
        this.flip();
      },
    );
  }
  flip() {
    if (this.sel == null) return;
    const c = this.d.cells[this.sel];
    this.flipState[c] = !this.flipState[c];
    this.tray();
    this.e.audio.tick();
    this.refresh();
  }
  key(e) {
    if (e.key === 'f' || e.key === 'F') {
      this.flip();
      return true;
    }
    return false;
  }
  down(x, y) {
    return this.tryAt(x, y);
  }
  tryAt(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix + 'slot'));
    if (!it) return false;
    if (this.sel == null) {
      this.e.say(t('coach.idle.tray'), 'thinking');
      this.e.ui.nudgeTray();
      return true;
    }
    const slotK = +it.id.slice((this.prefix + 'slot').length);
    const cellId = this.d.cells[slotK]; // each slot has its own cell object (same model)
    const need = CONFIG.pack.cells[cellId].spring === 'bottom'; // plus up when the spring is at the bottom
    const held = this.flipState[this.d.cells[this.sel]];
    if (held !== need && this.e.mode === 'sandbox') {
      this.e.sbxFault('cellRev', [['pose', cellId, 'rev']], cellId);
      this.e.say(t('sbx.accepted'), 'thinking');
      this.insertSlot(slotK, 'rev');
      return true;
    }
    if (held !== need) {
      this.fx.flash('bad');
      this.e.audio.thud();
      this.e.mistake('m.cellWrong');
      return true;
    }
    this.flipState[cellId] = held;
    this.insertSlot(slotK);
    return true;
  }
  async insertSlot(slotK, pose = 'in') {
    const cellId = this.d.cells[slotK];
    const trayK = this.sel;
    this.sel = null;
    this.inn.add(slotK);
    this.ov.set(this.prefix + 'slot' + slotK, { cls: 'done', done: true });
    // mark the tray cell as used (any not-yet-used tray cell)
    this.usedTray = this.usedTray || new Set();
    this.usedTray.add(trayK);
    const r = this.w.get(cellId);
    this.w.ws.vis[cellId] = true;
    this.w.root.add(r.o);
    this.w.poseMatrix(cellId, 'above').decompose(r.o.position, r.o.quaternion, r.o.scale);
    this.w.updateVisibility();
    this.trayUsed();
    await this.fx.moveTo(r.o, this.w.poseMatrix(cellId, pose), 0.6);
    this.w.apply(['pose', cellId, pose]);
    this.w.sync();
    this.e.audio.snap();
    this.refresh();
    if (this.inn.size === this.d.cells.length) this.later(() => this.done(), 300);
  }
  trayUsed() {
    const items = this.d.cells.map((c, k) => ({
      id: k,
      name: t('n.cell'),
      sw: '#1d6fd8',
      used: this.usedTray?.has(k),
      sel: this.sel === k,
      pol: this.flipState[c] ? t('ui.plusUp') : t('ui.minusUp'),
      flip: true,
    }));
    this.e.ui.setTray(
      items,
      (k) => {
        if (this.usedTray?.has(k)) return;
        if (this.sel === k) this.flip();
        else {
          this.sel = k;
          this.trayUsed();
        }
      },
      (k, x, y) => {
        if (this.usedTray?.has(k)) return;
        this.sel = k;
        this.tryAt(x, y);
      },
      (k) => {
        if (this.usedTray?.has(k)) return;
        this.sel = k;
        this.flip();
        this.trayUsed();
      },
    );
  }
  hintPlan() {
    const slot = this.d.cells.findIndex((_, k) => !this.inn.has(k));
    if (slot < 0) return null;
    const low = CONFIG.pack.cells[this.d.cells[slot]].spring === 'bottom';
    const tile = { tile: this.sel ?? this.d.cells.findIndex((_, k) => !this.usedTray?.has(k)) };
    const at = { id: 'slot' + slot };
    const steps = [
      { k: 'cell.a', at: tile, g: 'tap' },
      { k: 'cell.b', at: tile },
      { k: 'cell.c', at, g: 'tap' },
    ];
    const v = { w: t(low ? 'hint.low' : 'hint.high'), p: t(low ? 'ui.plusUp' : 'ui.minusUp'), ...this.left() };
    return { key: 'cell', v, at, g: 'tap', steps, end: 'count' };
  }
  checklist() {
    const N = this.d.cells.length;
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: `${this.doneFlag ? N : this.inn.size} / ${N}`,
      },
    ];
  }
  hint() {
    if (this.sel == null) this.e.ui.nudgeTray();
    return super.hint();
  }
}
InsertCell.prototype.tray = function () {
  this.trayUsed();
};
