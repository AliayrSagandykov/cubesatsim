// melt — the learner softens the edge of a hole with the iron and pushes the part in while it is hot.
// Reads from the step data: hole, part, pose
// Writes: the pose of the part, flag `melt`
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { gnow as now } from '../clock.js';
import { Action } from './base.js';

export class Melt extends Action {
  start() {
    this.phase = 'heat';
    this.heat = 0;
    this.ov.add(this.prefix + 'h', { pos: () => this.w.destWorld(this.d.hole), cls: 'target', r: 34 });
  }
  down(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix));
    if (!it) return false;
    if (this.phase === 'insert') {
      this.insert();
      return true;
    }
    if (!this.needTool('iron')) return true;
    this.cur = { t0: now() - this.heat * CONFIG.melt.heat, x, y, puff: 0 };
    if (!this.warned) {
      this.warned = true;
      this.e.say(t('m.ventilate'), 'concerned');
    }
    this.e.ui.showRing(x, y);
    this.e.ironGlow(true);
    this.e.audio.sizzle(true);
    this.e.stage.keepAlive.add(this);
    return true;
  }
  move(x, y) {
    if (this.cur) {
      this.cur.x = x;
      this.cur.y = y;
    }
  }
  update() {
    if (this.phase === 'insert') {
      const left = CONFIG.melt.cool - (now() - this.hotAt);
      this.paintTimer(left);
      this.w.meltGlow.material.opacity = Math.max(0, (0.75 * left) / CONFIG.melt.cool);
      if (left <= 0) this.cooled();
      return;
    }
    const c = this.cur;
    if (!c) return;
    this.heat = Math.min(1, (now() - c.t0) / CONFIG.melt.heat);
    this.w.meltGlow.material.opacity = 0.75 * this.heat;
    this.w.ws.flags.melt = 0.75 * this.heat;
    this.e.ui.updateRing(c.x, c.y, this.heat, 0, this.heat >= 1 ? 'green' : '', '');
    if (now() - c.puff > 0.5) {
      c.puff = now();
      this.fx.smoke(this.w.destWorld(this.d.hole), 2, 9);
    }
    if (this.heat >= 1) this.becomeHot();
  }
  becomeHot() {
    if (this.phase === 'insert') return;
    this.cur = null;
    this.e.ui.hideRing();
    this.e.ironGlow(false);
    this.e.audio.sizzle(false);
    this.e.stage.keepAlive.add(this);
    this.phase = 'insert';
    this.hotAt = now();
    this.e.say(t('m.hot'), 'pleased');
    this.e.ui.setTray(
      [{ id: 0, name: t('n.jack'), sw: '#1f9e55' }],
      () => {},
      (i, x, y) => {
        if (this.ov.pickAt(x, y, (it) => it.id.startsWith(this.prefix), 60)) this.insert();
      },
    );
    this.refresh();
  }
  up() {
    if (!this.cur) return;
    const c = this.cur;
    this.cur = null;
    this.e.ui.hideRing();
    this.e.ironGlow(false);
    this.e.audio.sizzle(false);
    if (this.phase === 'heat') {
      this.heat = Math.min(1, (now() - c.t0) / CONFIG.melt.heat);
      this.w.ws.flags.melt = 0.75 * this.heat;
      this.w.meltGlow.material.opacity = 0.75 * this.heat;
      if (this.heat >= 1) this.becomeHot();
      else {
        this.e.stage.keepAlive.delete(this);
        this.refresh();
      }
    }
  }
  cooled() {
    this.phase = 'heat';
    this.heat = 0;
    this.w.ws.flags.melt = 0;
    this.e.ui.setTray(null);
    this.e.stage.keepAlive.delete(this);
    this.e.mistake('m.cooled');
    this.w.meltGlow.material.opacity = 0;
    this.refresh();
  }
  paintTimer(left) {
    const b = document.querySelector('#cardBody .timer span');
    if (b) b.style.width = Math.max(0, (left / CONFIG.melt.cool) * 100) + '%';
  }
  async insert() {
    if (this.phase !== 'insert' || this.busy) return;
    this.busy = true;
    if (now() - this.hotAt > CONFIG.melt.cool) {
      this.busy = false;
      this.cooled();
      return;
    }
    this.e.stage.keepAlive.delete(this);
    this.e.ui.setTray(null);
    const r = this.w.get(this.d.part);
    this.w.ws.vis[this.d.part] = true;
    const m = this.w.poseMatrix(this.d.part, this.d.pose);
    const above = m.clone();
    above.elements[13] += 40;
    this.w.root.add(r.o);
    above.decompose(r.o.position, r.o.quaternion, r.o.scale);
    this.w.updateVisibility();
    await this.fx.moveTo(r.o, m, 0.6);
    this.w.apply(['pose', this.d.part, this.d.pose]);
    this.w.ws.flags.melt = 0;
    this.w.sync();
    this.fx.smoke(this.w.destWorld(this.d.hole), 4, 9);
    this.done();
  }
  widget() {
    if (this.phase !== 'insert' || this.doneFlag) return null;
    const d = document.createElement('div');
    d.innerHTML = `<p class="text" style="color:var(--orange);font-weight:700">${t('ui.cooling')}</p><div class="ld-bar timer" style="width:100%;margin:0 0 12px"><span style="width:100%;background:var(--orange)"></span></div>`;
    const b = document.createElement('button');
    b.className = 'btn primary';
    b.textContent = t('n.jack');
    b.style.marginBottom = '12px';
    b.onclick = () => this.insert();
    d.appendChild(b);
    return d;
  }
  hintPlan() {
    const b = t('n.jack');
    if (this.phase === 'insert') {
      const btn = { sel: '#cardBody .btn.primary' };
      const steps = [
        { k: 'meltin.a', at: { sel: '#cardBody .timer' } },
        { k: 'meltin.b', at: btn, g: 'tap' },
      ];
      return {
        key: 'meltin',
        v: { b, s: this.sec(CONFIG.melt.cool) },
        at: btn,
        g: 'tap',
        steps,
        end: 'one',
        sig: 'insert',
      };
    }
    const at = { id: 'h' };
    const steps = [
      { k: 'melt.a', at },
      { k: 'melt.b', at, g: 'hold' },
    ];
    return {
      key: 'melt',
      v: { b, s: this.sec(CONFIG.melt.heat) },
      tool: 'iron',
      at,
      g: 'hold',
      steps,
      end: 'one',
      sig: 'heat',
    };
  }
  checklist() {
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: this.phase === 'insert' ? '' : Math.round(this.heat * 100) + '%',
      },
    ];
  }
  hint() {
    if (this.phase === 'heat') this.e.ui.nudgeTool('iron');
    return super.hint();
  }
  dispose() {
    this.e.stage.keepAlive.delete(this);
    super.dispose();
  }
}
