// Engine, part 7: the tool in hand — which tools the step offers, choosing one, the 3D tool that follows the pointer.
// The tools bar itself is ui/toolbar.js, the shapes are world/models/tools.js.
// Must not check whether the tool is right: actions/base.js does that.
import * as THREE from 'three';
import { t } from '../i18n.js';
import * as MD from '../world/models/index.js';
import { gnow } from '../clock.js';
import { EngineMarkers } from './markers.js';

export class EngineTools extends EngineMarkers {
  updateTools() {
    this.ui.setTools(
      this.inspect || this.mode === 'menu' ? ['hand'] : this.toolsFor(),
      this.tool,
      this.autoFeed && this.tool === 'iron',
    );
  }
  selectTool(id) {
    if (!this.toolsFor().includes(id) || this.inspect) return;
    if (id === 'solder') {
      this.autoFeed = !this.autoFeed;
      if (this.tool !== 'iron' && this.toolsFor().includes('iron')) this.tool = 'iron';
      this.say(this.autoFeed ? t('ui.autofeed') : t('ui.feed'), 'calm');
    } else this.tool = id;
    this.lastActivity = gnow();
    this.updateTools();
    this.ui.refreshCard();
    this.updateToolModel();
  }
  buildToolModels() {
    this.toolGroup = new THREE.Group();
    this.stage.scene.add(this.toolGroup);
    this.toolModels = {
      iron: MD.toolIron(),
      flux: MD.toolSyringe(),
      driver: MD.toolDriver(),
      stripper: MD.toolPliers('strip'),
      cutters: MD.toolPliers('cut'),
      mm: MD.toolProbe(0xd8262a),
    };
    for (const m of Object.values(this.toolModels)) {
      m.visible = false;
      this.toolGroup.add(m);
    }
  }
  ironGlow(on) {
    const g = this.toolModels?.iron.userData.glow;
    if (g) {
      g.material.opacity = on ? 0.9 : 0;
      this.stage.dirty = true;
    }
  }
  updateToolModel(x = this.lastX, y = this.lastY, over = this.overCanvas) {
    for (const m of Object.values(this.toolModels)) m.visible = false;
    const m = this.toolModels[this.tool];
    if (!m || !over || this.inspect || this.mode === 'menu') {
      this.stage.dirty = true;
      return;
    }
    let p = null;
    const it = this.overlay.pickAt(x, y, null, 46);
    if (it) p = typeof it.pos === 'function' ? it.pos() : it.pos;
    if (!p) {
      const ray = this.stage.ray(x, y);
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -this.stage.controls.target.y);
      p = new THREE.Vector3();
      if (!ray.ray.intersectPlane(plane, p)) {
        this.stage.dirty = true;
        return;
      }
    }
    const cam = this.stage.camera;
    const fwd = new THREE.Vector3();
    cam.getWorldDirection(fwd);
    const right = new THREE.Vector3().crossVectors(fwd, cam.up).normalize();
    const dir = right
      .multiplyScalar(0.45)
      .add(new THREE.Vector3(0, 0.95, 0))
      .addScaledVector(fwd, -0.3)
      .normalize();
    m.position.copy(p);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const dist = cam.position.distanceTo(p);
    m.scale.setScalar(Math.max(0.22, Math.min(1.1, dist / 320)));
    m.visible = true;
    this.stage.dirty = true;
  }
}
