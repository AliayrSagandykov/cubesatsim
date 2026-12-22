// place — the learner drags (or taps) a part from the tray to its ghost; with options,
// chooses the right way round after the coach's question; or matches parts to footprints by label.
// Reads from the step data: items ([{part, pose, ghost, options, q, with}]), byLabel
// Writes: the pose of the parts (and of the parts in `with`)
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { MD_EDGE, Action } from './base.js';

export class Place extends Action {
  start() {
    this.placed = new Set();
    this.sel = null;
    this.ghosts = [];
    for (const it of this.d.items) {
      this.w.ws.vis[it.part] = false;
    }
    this.w.sync();
    this.trayItems();
    if (this.d.byLabel) this.showFootprints();
    else this.select(0);
  }
  trayItems() {
    const items = this.d.items.map((it, i) => ({
      id: i,
      name: t('n.' + (this.w.get(it.part)?.info || it.part)).split(' — ')[0],
      sw: this.swatch(it.part),
      used: this.placed.has(i),
      sel: this.sel === i,
    }));
    this.e.ui.setTray(
      items,
      (i) => this.select(i),
      (i, x, y) => this.dropAt(i, x, y),
    );
  }
  swatch(part) {
    const r = this.w.get(part);
    let col = '#2a2d36';
    r?.o.traverse((m) => {
      if (m.isMesh && m.material?.color && col === '#2a2d36') col = '#' + m.material.color.getHexString();
    });
    return col;
  }
  select(i) {
    if (this.placed.has(i)) return;
    this.sel = i;
    this.trayItems();
    this.clearGhosts();
    const it = this.d.items[i];
    if (this.d.byLabel && !it.options) {
      this.showFootprints();
      this.refresh();
      return;
    }
    this.ov.clear(this.prefix + 'fp');
    if (it.options && it.options.length > 1 && it.q && this.e.mode === 'guided') {
      // the coach ASKS first; the options become clickable only when the question bubble has finished
      this.locked = true;
      this.refresh();
      const ask = ++this.askSeq || (this.askSeq = 1);
      this.e.askK(['coach.q.' + it.q, 'coach.r.' + it.q]).then(() => {
        if (this.sel === i && this.askSeq === ask && !this.doneFlag && !this.dead) this.showOptions(i);
      });
      return;
    }
    this.showOptions(i);
  }
  showOptions(i, reveal = false) {
    const it = this.d.items[i];
    this.clearGhosts();
    this.locked = false;
    const opts = it.options || [{ pose: it.ghost || it.pose, ok: true }];
    // left/right order is shuffled every time, so the position of the right answer cannot be memorised
    const slots = opts.map((_, k) => k);
    for (let k = slots.length - 1; k > 0; k--) {
      const r = Math.floor(Math.random() * (k + 1));
      [slots[k], slots[r]] = [slots[r], slots[k]];
    }
    opts.forEach((o, k) =>
      this.makeGhost(
        it.part,
        o.pose,
        k,
        o.label,
        o.ok,
        opts.length > 1 ? { slot: slots[k], n: opts.length } : null,
        reveal && o.ok,
      ),
    );
    if (opts.length > 1 && !this.framed) {
      // make sure every option is in view (and the labels are not cut off)
      this.framed = true;
      const box = new THREE.Box3();
      for (const gh of this.ghosts) box.expandByObject(gh.g);
      box.expandByScalar(14);
      this.e.cam.frameBox(box);
    }
    this.refresh();
  }
  showFootprints() {
    this.ov.clear(this.prefix + 'fp');
    this.d.items.forEach((it, i) => {
      if (this.placed.has(i) || it.options) return;
      const m = this.w.poseMatrix(it.part, it.pose);
      const p = new THREE.Vector3().setFromMatrixPosition(m);
      const name = t('n.' + (this.w.get(it.part)?.info || it.part)).split(' — ')[0];
      this.ov.add(this.prefix + 'fp' + i, {
        pos: p,
        cls: this.sel != null ? 'target' : 'dim',
        text: this.d.byLabel ? CONFIG.board3.modules[it.part]?.name || name : '',
        r: 34,
      });
    });
  }
  explainKey() {
    const it = this.d.items[this.sel ?? 0];
    return it?.q ? 'coach.r.' + it.q : null;
  }
  makeGhost(part, pose, k, label, ok, spread, revealed) {
    const src = this.w.o3(part);
    const g = src.clone(true);
    const faint = !spread && !this.e.levelCfg.ghost && !this.hinted; // hard: no automatic highlight until a hint is asked
    g.traverse((m) => {
      if (m.isLineSegments || m.isSprite || m.isPoints) m.visible = false;
      else if (m.isMesh || m.isInstancedMesh) {
        m.material = faint ? this.e.ghostFaint : this.e.ghostMat;
        m.renderOrder = 3;
        m.visible = true;
      } else m.visible = true;
    });
    // crisp yellow outline on top of the translucent fill
    const edges = [];
    g.traverse((m) => {
      if (m.isMesh && !m.isInstancedMesh && m.geometry.attributes.position.count < 40000) edges.push(m);
    });
    if (!faint)
      for (const m of edges) {
        const l = new THREE.LineSegments(this.e.edgeCache(m.geometry), MD_EDGE());
        l.renderOrder = 4;
        m.add(l);
      }
    const mtx = this.w.poseMatrix(part, pose);
    this.w.root.add(g);
    mtx.decompose(g.position, g.quaternion, g.scale);
    if (spread) {
      g.updateMatrixWorld(true);
      const sz = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
      const cam = this.e.stage.camera;
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
      right.y = 0;
      right.normalize();
      const gap = Math.max(Math.max(sz.x, sz.z) * 1.15 + 14, 36);
      g.position.addScaledVector(right, (spread.slot - (spread.n - 1) / 2) * gap);
      g.position.y += Math.max(12, sz.y * 0.6);
    }
    this.ghosts.push({ g, k, part, pose });
    const box = new THREE.Box3().setFromObject(g);
    const c = box.getCenter(new THREE.Vector3());
    const narrow = this.e.stage.w < 560;
    this.ov.add(this.prefix + 'g' + k, {
      pos: c,
      cls:
        (revealed ? 'reveal' : faint ? 'dim' : 'target') +
        (narrow && spread ? ' above' : spread && spread.slot < (spread.n - 1) / 2 ? ' lblleft' : ''),
      text: label ? t(label) : '',
      r: 40,
      slot: spread ? spread.slot : 0,
    });
    this.e.stage.keepAlive.add(this);
  }
  clearGhosts() {
    for (const gh of this.ghosts) this.w.root.remove(gh.g);
    this.ghosts = [];
    this.ov.clear(this.prefix + 'g');
    this.e.stage.keepAlive.delete(this);
    this.e.stage.dirty = true;
  }
  update(dt, time) {
    const o = 0.36 + 0.14 * Math.sin(time * 4);
    this.e.ghostMat.opacity = this.e.reduced ? 0.42 : o;
  }
  hitGhost(x, y) {
    const it = this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix + 'g') || i.id.startsWith(this.prefix + 'fp'));
    if (it)
      return it.id.startsWith(this.prefix + 'fp')
        ? { fp: +it.id.slice((this.prefix + 'fp').length) }
        : { k: +it.id.slice((this.prefix + 'g').length) };
    const ray = this.e.stage.ray(x, y);
    for (const gh of this.ghosts) if (ray.intersectObject(gh.g, true).length) return { k: gh.k };
    return null;
  }
  down(x, y) {
    if (this.locked || this.e.coach.blocking) return false;
    const h = this.hitGhost(x, y);
    if (!h) return false;
    if (this.sel == null) {
      this.e.say(t('coach.idle.tray'), 'thinking');
      this.e.ui.nudgeTray();
      return true;
    }
    this.tryPlace(this.sel, h);
    return true;
  }
  dropAt(i, x, y) {
    const it = this.d.items[i];
    this.select(i);
    if (this.locked) return;
    const h = this.hitGhost(x, y);
    if (h) this.tryPlace(i, h);
  }
  async tryPlace(i, h) {
    const it = this.d.items[i];
    if (h.fp !== undefined) {
      if (h.fp !== i) {
        const other = this.d.items[h.fp];
        this.e.mistake('m.wrongFootprint', { x: CONFIG.board3.modules[other.part]?.name || other.part });
        this.ov.flash(this.prefix + 'fp' + h.fp);
        return;
      }
      return this.put(i, it.pose);
    }
    const opt = it.options ? it.options[h.k] : { pose: it.pose, ok: true };
    if (!opt.ok && this.e.mode === 'sandbox' && opt.fault) {
      // free build: a physically possible mistake is allowed; it is diagnosed at power-on
      this.e.sbxFault(opt.fault, [['pose', it.part, opt.pose]], it.part);
      this.e.say(t('sbx.accepted'), 'thinking');
      return this.put(i, opt.pose);
    }
    if (!opt.ok) {
      const gh = this.ghosts.find((g) => g.k === h.k);
      const c = new THREE.Box3().setFromObject(gh.g).getCenter(new THREE.Vector3());
      if (opt.fx === 'short' || opt.fx === 'pop') {
        this.fx.sparks(c, opt.fx === 'pop' ? 14 : 26);
        this.fx.flash('bad');
        this.fx.smoke(c, 5, 8);
        this.e.audio.zap();
      } else if (opt.fx === 'drop') {
        this.fx.drop(it.part, 'in');
        this.fx.flash('bad');
        this.e.audio.thud();
      } else {
        this.fx.flash('bad');
        this.e.audio.thud();
      }
      this.wrong = this.wrong || {};
      this.wrong[i] = (this.wrong[i] || 0) + 1;
      // anti-random-click gate: the explanation must be acknowledged before the next try
      this.locked = true;
      this.ov.clear(this.prefix + 'g');
      await this.e.mistake(opt.msg, null, { gate: true });
      if (this.doneFlag || this.sel !== i) return;
      if (this.wrong[i] >= 2 && it.q && this.e.levelCfg.reveal) {
        this.e.sayK(['coach.reveal', 'coach.r.' + it.q], 'thinking');
        this.showOptions(i, true);
      } else this.showOptions(i);
      return;
    }
    if (opt.drop) this.fx.drop(it.part, 'out');
    if (it.options && it.q && this.e.mode === 'guided') this.e.sayK('coach.good.' + it.q, 'pleased');
    return this.put(i, opt.pose);
  }
  // test helper: answer the open choice (ok = true → right option)
  answer(ok) {
    if (this.sel == null || this.locked) return false;
    const it = this.d.items[this.sel];
    const k = (it.options || [{ ok: true }]).findIndex((o) => !!o.ok === ok);
    if (k < 0) return false;
    this.tryPlace(this.sel, { k });
    return true;
  }
  async put(i, poseOk) {
    const it = this.d.items[i];
    if (this.placed.has(i)) return;
    this.placed.add(i);
    this.sel = null;
    this.clearGhosts();
    this.ov.remove(this.prefix + 'fp' + i);
    const r = this.w.get(it.part);
    // start the flight from a point in front of the camera, low in the view (where the tray is)
    const cam = this.e.stage.camera;
    const start = new THREE.Vector3(0, -0.75, 0.6).unproject(cam);
    const startM = new THREE.Matrix4().compose(
      start,
      r.o.getWorldQuaternion(new THREE.Quaternion()),
      new THREE.Vector3(1, 1, 1),
    );
    this.w.root.add(r.o);
    startM.decompose(r.o.position, r.o.quaternion, r.o.scale);
    this.w.ws.vis[it.part] = true;
    r.o.visible = true;
    this.w.updateVisibility();
    const target = poseOk || it.pose;
    const extra = (it.with || []).map(([p, ps]) => ({ r: this.w.get(p), m: this.w.poseMatrix(p, ps) }));
    const flights = [this.fx.moveTo(r.o, this.w.poseMatrix(it.part, target), 0.8, 20)];
    for (const x of extra) flights.push(this.fx.moveTo(x.r.o, x.m, 0.8, 20));
    this.trayItems();
    this.refresh();
    await Promise.all(flights);
    this.e.audio.snap();
    this.w.apply(['pose', it.part, target]);
    for (const [p, ps] of it.with || []) this.w.apply(['pose', p, ps]);
    this.w.sync();
    if (this.placed.size === this.d.items.length) this.done();
    else {
      const nxt = this.d.items.findIndex((_, k) => !this.placed.has(k));
      if (!this.d.byLabel || this.d.items.length - this.placed.size === 1) this.select(nxt);
      else this.showFootprints();
    }
  }
  hintPlan() {
    const i = this.sel ?? this.d.items.findIndex((_, k) => !this.placed.has(k));
    const it = this.d.items[i];
    if (!it) return null;
    const v = { x: this.partName(it.part), ...this.left() };
    if (it.options?.length > 1) {
      const k = it.options.findIndex((o) => o.ok);
      const at = { id: 'g' + k };
      Object.assign(v, {
        o: t(it.options[k].label),
        r: it.q
          ? t('coach.r.' + it.q)
              .split('|')
              .join(' ')
          : '',
      });
      const steps = [
        { k: 'placeq.a', at: { tile: i } },
        { k: 'placeq.b', at },
        { k: 'placeq.c', at, g: 'tap' },
      ];
      return { key: 'placeq', v, at, g: 'tap', steps: v.r ? steps : [steps[0], steps[2]], end: 'count' };
    }
    const to = { id: this.d.byLabel ? 'fp' + i : 'g0' };
    const steps = [
      { k: 'place.a', at: { tile: i }, g: 'tap' },
      { k: 'place.b', at: to, g: 'tap' },
    ];
    return { key: 'place', v, at: { tile: i, to }, g: 'drag', steps, end: 'count' };
  }
  checklist() {
    const N = this.d.items.length;
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: N > 1 ? `${this.doneFlag ? N : this.placed.size} / ${N}` : '',
      },
    ];
  }
  hint() {
    const first = !this.hinted;
    this.hinted = true;
    if (this.sel == null) {
      this.e.ui.nudgeTray();
      const i = this.d.items.findIndex((_, k) => !this.placed.has(k));
      if (i >= 0) this.select(i);
    } else if (first && !this.locked && !this.d.items[this.sel].options) this.showOptions(this.sel); // hard: a clear outline
    return super.hint();
  }
  dispose() {
    this.clearGhosts();
    super.dispose();
  }
  complete() {
    this.askSeq = (this.askSeq || 0) + 1;
    this.d.items.forEach((_, i) => this.placed.add(i));
    this.clearGhosts();
    super.complete();
  }
}
