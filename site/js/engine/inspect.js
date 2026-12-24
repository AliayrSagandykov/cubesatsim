// Engine, part 10: the Inspect mode — explode, layers, one wire network at a time, tapping a part for its card.
// Only looks: must never change the learner's progress.
// The panel is ui/panels.js, the networks are config.js (NET_FILTERS).
import { t, has } from '../i18n.js';
import { NET_FILTERS, MEANS } from '../config.js';
import { EngineSandbox } from './sandbox.js';

export class EngineInspect extends EngineSandbox {
  toggleInspect(on = !this.inspect, silent = false) {
    if (on === this.inspect) return;
    if (this.mode === 'menu') return;
    this.inspect = on;
    document.getElementById('btnInspect').setAttribute('aria-pressed', on ? 'true' : 'false');
    const W = this.world;
    if (on) {
      for (const a of this.actions)
        if (a && !a.doneFlag) {
          this.overlay.clear(a.prefix);
        }
      this.overlay.clear();
      this.ui.setTray(null);
      this.coach.show(false);
      document.getElementById('sbxPanel').classList.add('hidden');
      W.setFocus(this.mode === 'sandbox' ? null : ['sat']);
      this.stage.setEnv('studio');
      W.layerHidden = new Set();
      W.updateVisibility();
      W.rebuildWires();
      this.cam.fixed('inspect', 0.9);
      if (innerWidth < 700 || innerHeight < 480) this.cam.recentre(); // a phone: fitted, as the Home button does
    } else {
      W.setExplode(0);
      W.setNetFocus(null);
      this.clearInspectSel();
      this.ui.hidePop();
      this.coach.show(this.mode !== 'menu');
      if (!silent) {
        if (this.inspectFromMenu) {
          this.inspect = false;
          this.openMenu();
          return;
        }
        if (this.mode === 'sandbox') {
          this.inspect = false;
          this.sbxTask ? this.goto(this.stepIdx, { force: true, sandbox: true }) : this.sbxOverview();
        } else this.goto(this.stepIdx, { force: true, action: this.actionIdx });
      }
    }
    this.updateTools();
    this.ui.renderInspectPanel();
    this.ui.renderCard();
  }
  setExplode(k) {
    this.world.setExplode(k);
    this.stage.dirty = true;
  }
  setLayer(l, on) {
    if (on) this.world.layerHidden.delete(l);
    else this.world.layerHidden.add(l);
    this.world.updateVisibility();
    this.world.rebuildWires();
    this.stage.dirty = true;
  }
  setNet(id) {
    const f = NET_FILTERS.find((n) => n.id === id) || null;
    this.world.setNetFocus(f);
    this.ui.renderInspectPanel();
    this.stage.dirty = true;
  }
  clearInspectSel() {
    if (this._selOff) {
      this._selOff();
      this._selOff = null;
    }
    if (this._selWire) {
      this._selWire.mat.emissiveIntensity = this.world.netFocus ? 0.55 : 0;
      if (this._selWire.glow) this._selWire.glow.visible = false;
      this._selWire = null;
    }
    this.overlay.clear('ins:');
    this.stage.dirty = true;
  }
  inspectPick(x, y) {
    const W = this.world;
    const ray = this.stage.ray(x, y);
    const wireHits = ray.intersectObjects(
      [...W.wires.values()].filter((w) => w.pick?.visible && w.mesh?.visible).map((w) => w.pick),
      false,
    );
    const shown = (o) => {
      while (o) {
        if (!o.visible) return false;
        o = o.parent;
      }
      return true;
    };
    const ownerInfo = (o) => {
      while (o) {
        if (W.objs.has(o.name)) return W.get(o.name).info;
        o = o.parent;
      }
      return null;
    };
    const objHits = ray
      .intersectObjects([W.sat, ...W.root.children.filter((o) => o !== W.sat && !o.userData.wireId)], true)
      .filter(
        (h) =>
          !h.object.userData.wireId &&
          h.object.material?.visible !== false &&
          !h.object.isLineSegments &&
          shown(h.object) &&
          ownerInfo(h.object) !== 'plexi',
      );
    this.clearInspectSel();
    let wh = null,
      best = 1e9;
    for (const h of wireHits) {
      const w = W.wires.get(h.object.userData.wireId);
      if (!w?.curve) continue;
      w._samples ||= {};
      const key = w._key;
      if (w._samples.key !== key)
        w._samples = { key, pts: w.curve.getSpacedPoints(Math.max(24, Math.round(w.len / 1.5))) };
      let d = 1e9;
      for (const p of w._samples.pts) d = Math.min(d, ray.ray.distanceSqToPoint(p));
      const score = d + h.distance * 1e-4;
      if (score < best) {
        best = score;
        wh = h;
      }
    }
    const oh = objHits[0];
    if (wh && (!oh || wh.distance <= oh.distance + 4)) {
      const w = W.wires.get(wh.object.userData.wireId);
      this._selWire = w;
      w.mat.emissive.set(MEANS.act);
      w.mat.emissiveIntensity = 0.7;
      this.fx.traceWire(w, MEANS.act, 0.5);
      const [a, b] = this.wireText(w);
      const netName =
        w.net === 'PACK+' || w.net === 'BAT'
          ? '12 V'
          : w.net === 'PACK-'
            ? 'GND'
            : w.net === '5V'
              ? '5 V'
              : w.net === '3V3'
                ? '3,3 V'
                : w.net;
      this.ui.infoPop(
        (w.jumper ? t('ui.jumper') : t('ui.wire')) + ' · ' + netName,
        [t('ui.net') + ': ' + netName],
        a,
        b,
      );
      this.stage.dirty = true;
      return;
    }
    if (oh) {
      let o = oh.object,
        id = null;
      while (o) {
        if (W.objs.has(o.name)) {
          id = o.name;
          break;
        }
        o = o.parent;
      }
      if (!id) return;
      const r = W.get(id);
      const info = r.info || id;
      this._selOff = this.fx.highlight([id], MEANS.info);
      const d = has('d.' + info) ? [t('d.' + info)] : [];
      this.ui.infoPop(t('n.' + info), d);
    } else this.ui.hidePop();
  }
}
