// Renderer, lights, environment and the render-on-demand loop. The camera's side of the stage is camera/view.js.
// Draws only when something changed (stage.dirty); knows nothing about steps, actions or texts.
// Must not decide where the camera looks.
import * as THREE from 'three';
import * as MD from './world/models/index.js';
import { StageView } from './camera/view.js';

const MAT_DARK = 0x5e7480; // the colour the mat is multiplied with in the dark theme

export class Stage extends StageView {
  constructor(canvas) {
    super();
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('webgl');
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      context: gl,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, 1, 1, 12000);
    this.camera.position.set(260, 240, 320);
    this.env();
    this.lights();
    this.mat = MD.siliconeMat();
    this.scene.add(this.mat);
    this.shadow = MD.contactShadow(110, 0.5);
    this.scene.add(this.shadow);
    this.studioShadow = MD.contactShadow(95, 0.6);
    this.studioShadow.position.y = -1;
    this.scene.add(this.studioShadow);
    this.dirty = true;
    this.anims = new Set();
    this.frameHooks = new Set();
    this.keepAlive = new Set();
    this.paused = false;
    this.flight = null;
    this.clock = new THREE.Clock();
    this.time = 0;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }
  env() {
    // small procedural studio environment for metal/solder reflections
    const pm = new THREE.PMREMGenerator(this.renderer);
    const es = new THREE.Scene();
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(50, 32, 16),
      new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true }),
    );
    const g = sky.geometry;
    const cols = [];
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 50;
      const c = new THREE.Color().setHSL(0.63, 0.55, 0.12 + Math.max(0, y) * 0.35);
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    es.add(sky);
    const panel = (w, h, x, y, z, I) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(I, I, I), side: THREE.DoubleSide }),
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      es.add(m);
    };
    panel(30, 14, 0, 40, 10, 6);
    panel(14, 30, -40, 10, 20, 3.2);
    panel(14, 30, 40, 16, -18, 2.4);
    panel(40, 6, 0, -10, -40, 1.2);
    this.scene.environment = pm.fromScene(es, 0.03).texture;
    this.scene.environmentIntensity = 0.75;
  }
  lights() {
    this.sky = new THREE.HemisphereLight(0xdfe6ff, 0x24305e, 1.1);
    this.scene.add(this.sky);
    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(160, 300, 220);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x8fb4ff, 1.4);
    rim.position.set(-220, 160, -260);
    this.scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.5);
    this.fill = fill;
    this.rim = rim;
    fill.position.set(-200, 80, 180);
    this.scene.add(fill);
    // dark theme only: from the camera, so that black panels seen from their unlit side have a surface
    this.head = new THREE.DirectionalLight(0xc4d6ff, 0);
    this.camera.add(this.head);
    this.scene.add(this.camera);
  }
  // dark theme: the mat is toned down so that it does not glare; the page behind the transparent canvas is css/base.css
  setTheme(dark) {
    this.dark = dark;
    this.mat.material.color.set(dark ? MAT_DARK : 0xffffff);
    this.setEnv(this.envKind);
  }
  // 'bench': the work mat. Everything else ('studio') stands free on the page background: no floor, only a soft shadow;
  // 'air': the satellite of the main menu, without even that (its shadow is css/menu.css)
  setEnv(kind) {
    this.envKind = kind;
    this.mat.visible = kind === 'bench';
    this.shadow.visible = kind === 'bench';
    this.studioShadow.visible = kind === 'studio';
    // black frame on the dark page: more light from the side and from behind, so that its edges stay visible
    const lift = this.dark && kind !== 'bench';
    this.fill.intensity = lift ? 1.4 : 0.5;
    this.rim.intensity = lift ? 3 : 1.4;
    this.head.intensity = lift ? 1.6 : 0;
    this.sky.intensity = lift ? 1.7 : 1.1;
    this.scene.environmentIntensity = lift ? 1.15 : 0.75;
    this.dirty = true;
  }
  addAnim(fn) {
    this.anims.add(fn);
    this.dirty = true;
    return fn;
  }
  removeAnim(fn) {
    this.anims.delete(fn);
  }
  tick() {
    const dt = Math.min(0.05, this.clock.getDelta());
    this.time += dt;
    let active = false;
    if (this.tickView(dt)) active = true;
    if (this.controls.update()) active = true;
    for (const fn of [...this.anims]) {
      if (fn(dt, this.time) === false) this.anims.delete(fn);
      active = true;
    }
    for (const fn of this.frameHooks) fn(dt, this.time);
    if (this.keepAlive.size) active = true;
    if (active || this.dirty) {
      this.renderer.render(this.scene, this.camera);
      this.dirty = false;
      this.afterRender?.();
    }
  }
  start() {
    const loop = () => {
      if (!this.paused && !this.frozen) this.tick();
      else if (this.frozen && this.dirty) {
        this.renderer.render(this.scene, this.camera);
        this.dirty = false;
        this.afterRender?.();
      }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  renderOnce() {
    this.camera.updateMatrixWorld();
    this.renderer.render(this.scene, this.camera);
    this.afterRender?.();
  }
  // finish every running animation immediately (tests / fast-forward)
  finishAll() {
    this.finishView();
    for (let i = 0; i < 400 && this.anims.size; i++)
      for (const fn of [...this.anims]) if (fn(1, (this.time += 1)) === false) this.anims.delete(fn);
    this.controls.update();
    this.dirty = true;
  }
}
