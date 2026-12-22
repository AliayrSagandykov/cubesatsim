// Effects: tweens, smoke, sparks, flashes, wire glow / power flow, LoRa ripples. All finishable instantly (stage.finishAll).
// Called by the actions and the engine; draws into the scene it is given.
// Must not change the state of the world or decide when something happens.
import { MEANS } from './config.js';
import * as THREE from 'three';
import { canvasTex } from './world/models/index.js';

export class FX {
  constructor(stage, world) {
    this.stage = stage;
    this.world = world;
    this.group = new THREE.Group();
    stage.scene.add(this.group);
    this.reduced = false;
    this.smokeTex = canvasTex(64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(235,238,245,.9)');
      g.addColorStop(1, 'rgba(235,238,245,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
    });
    this.sparkTex = canvasTex(32, 32, (c) => {
      const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, 'rgba(255,255,220,1)');
      g.addColorStop(0.4, 'rgba(255,190,60,.9)');
      g.addColorStop(1, 'rgba(255,120,0,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 32, 32);
    });
    this.dashTex = canvasTex(
      64,
      8,
      (c) => {
        c.fillStyle = 'rgba(255,255,255,0)';
        c.fillRect(0, 0, 64, 8);
        c.fillStyle = '#fff';
        c.fillRect(0, 0, 26, 8);
      },
      { repeat: true },
    );
    this.flows = [];
  }
  tween(dur, fn, ease = (s) => 1 - (1 - s) ** 3) {
    return new Promise((res) => {
      if (this.reduced) dur = Math.min(dur, 0.15);
      let s = 0;
      this.stage.addAnim((dt) => {
        s = Math.min(1, s + dt / dur);
        fn(ease(s), s);
        if (s >= 1) {
          res();
          return false;
        }
        return true;
      });
    });
  }
  // move an object from its current world transform to a target world matrix, then call done()
  moveTo(o3, targetMatrix, dur = 0.7, lift = 0) {
    const p0 = new THREE.Vector3(),
      q0 = new THREE.Quaternion(),
      s0 = new THREE.Vector3();
    o3.updateMatrixWorld(true);
    o3.matrixWorld.decompose(p0, q0, s0);
    const p1 = new THREE.Vector3(),
      q1 = new THREE.Quaternion(),
      s1 = new THREE.Vector3();
    targetMatrix.decompose(p1, q1, s1);
    // reparent to scene root for the flight
    const root = this.world.root;
    root.attach(o3);
    const rootInv = root.matrixWorld.clone().invert();
    const tmp = new THREE.Matrix4();
    const pp = new THREE.Vector3();
    const qq = new THREE.Quaternion();
    return this.tween(
      dur,
      (e) => {
        pp.lerpVectors(p0, p1, e);
        pp.y += Math.sin(e * Math.PI) * lift;
        qq.slerpQuaternions(q0, q1, e);
        tmp.compose(pp, qq, s1).premultiply(rootInv);
        tmp.decompose(o3.position, o3.quaternion, o3.scale);
        this.world.rebuildWires();
      },
      (s) => (s < 0.5 ? 4 * s ** 3 : 1 - (-2 * s + 2) ** 3 / 2),
    );
  }
  smoke(pos, n = 6, size = 6) {
    if (this.reduced) n = 2;
    for (let i = 0; i < n; i++) {
      const m = new THREE.SpriteMaterial({ map: this.smokeTex, transparent: true, depthWrite: false, opacity: 0.0 });
      const s = new THREE.Sprite(m);
      s.position.copy(pos);
      s.scale.setScalar(size * 0.4);
      this.group.add(s);
      const vx = (Math.random() - 0.5) * 6,
        vz = (Math.random() - 0.5) * 6,
        delay = i * 0.08;
      let t = -delay;
      this.stage.addAnim((dt) => {
        t += dt;
        if (t < 0) return true;
        const k = t / 1.6;
        s.position.x += vx * dt;
        s.position.z += vz * dt;
        s.position.y += (14 + i) * dt;
        s.scale.setScalar(size * (0.4 + k * 1.6));
        m.opacity = Math.max(0, 0.55 * Math.sin(Math.min(1, k) * Math.PI));
        if (k >= 1) {
          this.group.remove(s);
          m.dispose();
          return false;
        }
        return true;
      });
    }
  }
  sparks(pos, n = 22, color = 0xffc040) {
    if (this.reduced) n = 6;
    const geo = new THREE.BufferGeometry();
    const P = new Float32Array(n * 3);
    const V = [];
    for (let i = 0; i < n; i++) {
      P.set([pos.x, pos.y, pos.z], i * 3);
      const a = Math.random() * Math.PI * 2,
        u = Math.random();
      V.push(new THREE.Vector3(Math.cos(a) * (20 + u * 60), 30 + Math.random() * 70, Math.sin(a) * (20 + u * 60)));
    }
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const m = new THREE.PointsMaterial({
      map: this.sparkTex,
      size: 5,
      color,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const pts = new THREE.Points(geo, m);
    this.group.add(pts);
    let t = 0;
    this.stage.addAnim((dt) => {
      t += dt;
      for (let i = 0; i < n; i++) {
        V[i].y -= 160 * dt;
        P[i * 3] += V[i].x * dt;
        P[i * 3 + 1] += V[i].y * dt;
        P[i * 3 + 2] += V[i].z * dt;
      }
      geo.attributes.position.needsUpdate = true;
      m.opacity = Math.max(0, 1 - t / 0.8);
      if (t > 0.8) {
        this.group.remove(pts);
        geo.dispose();
        m.dispose();
        return false;
      }
      return true;
    });
    const light = new THREE.PointLight(0xffa030, 3000, 200);
    light.position.copy(pos);
    this.group.add(light);
    this.tween(0.5, (e) => {
      light.intensity = 3000 * (1 - e);
    }).then(() => this.group.remove(light));
  }
  flash(kind = 'bad') {
    const el = document.getElementById('stage');
    el.classList.remove('flash-bad', 'flash-good');
    void el.offsetWidth;
    el.classList.add('flash-' + kind);
    setTimeout(() => el.classList.remove('flash-' + kind), 650);
  }
  // water drop sliding along a louvre: dir 'out' | 'in'
  drop(panelId, dir) {
    const w = this.world;
    const r = w.get(panelId);
    const d = w.get('drop');
    const c = w.objCenter(panelId);
    const k = panelId.slice(-2);
    const out = k === 'Xp' ? [1, 0, 0] : k === 'Xm' ? [-1, 0, 0] : k === 'Yp' ? [0, 0, -1] : [0, 0, 1];
    const s = dir === 'out' ? 1 : -1;
    const p0 = new THREE.Vector3(c.x + out[0] * 6 * s * -1, c.y + 16, c.z + out[2] * 6 * s * -1);
    const p1 = new THREE.Vector3(c.x + out[0] * 14 * s, c.y + 4, c.z + out[2] * 14 * s);
    w.ws.vis.drop = true;
    d.o.visible = true;
    w.root.attach(d.o);
    return this.tween(
      1.1,
      (e) => {
        d.o.position.lerpVectors(p0, p1, e);
        d.o.position.y -= e * e * 6;
      },
      (x) => x,
    ).then(() => {
      d.o.visible = false;
      w.ws.vis.drop = false;
    });
  }
  // glow a wire from start to end (trace / hint)
  traceWire(w, color = MEANS.act, dur = 0.8) {
    if (!w.mesh) return Promise.resolve();
    if (!w.glow) {
      w.glow = new THREE.Mesh(
        new THREE.TubeGeometry(w.curve, w.seg, w.r * 1.45, 8, false),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false }),
      );
      this.world.root.add(w.glow);
    }
    w.glow.material.color.set(color);
    w.glow.visible = true;
    const total = w.glow.geometry.index.count;
    return this.tween(
      dur,
      (e) => {
        w.glow.geometry.setDrawRange(0, Math.floor((total * e) / 6) * 6);
      },
      (x) => x,
    );
  }
  clearGlows() {
    for (const w of this.world.wires.values()) if (w.glow) w.glow.visible = false;
  }
  // power flow: moving dashes along wires
  startFlow(entries) {
    this.stopFlow();
    for (const { w, color, speed } of entries) {
      if (!w.mesh || !w.mesh.visible) continue;
      const tex = this.dashTex.clone();
      tex.needsUpdate = true;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(Math.max(1, w.len / 7), 1);
      const m = new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, depthWrite: false, opacity: 0.95 });
      const o = new THREE.Mesh(new THREE.TubeGeometry(w.curve, w.seg, w.r * 1.35, 8, false), m);
      this.world.root.add(o);
      this.flows.push({ o, tex, speed });
    }
    this.flowHook = (dt) => {
      for (const f of this.flows) f.tex.offset.x -= dt * f.speed;
    };
    this.stage.frameHooks.add(this.flowHook);
    this.stage.keepAlive.add('flow');
  }
  stopFlow() {
    for (const f of this.flows) {
      this.world.root.remove(f.o);
      f.o.geometry.dispose();
      f.o.material.dispose();
    }
    this.flows = [];
    if (this.flowHook) this.stage.frameHooks.delete(this.flowHook);
    this.flowHook = null;
    this.stage.keepAlive.delete('flow');
  }
  ripples(pos) {
    this.stopRipples();
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const m = new THREE.MeshBasicMaterial({
        color: MEANS.info,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const r = new THREE.Mesh(new THREE.TorusGeometry(10, 0.5, 6, 48), m);
      r.position.copy(pos);
      r.rotation.x = Math.PI / 2;
      this.group.add(r);
      rings.push(r);
    }
    this.rippleHook = (dt, t) =>
      rings.forEach((r, i) => {
        const k = (t * 0.55 + i / 3) % 1;
        r.scale.setScalar(0.4 + k * 6);
        r.material.opacity = 0.65 * (1 - k);
      });
    this.rippleRings = rings;
    this.stage.frameHooks.add(this.rippleHook);
    this.stage.keepAlive.add('ripple');
  }
  stopRipples() {
    if (this.rippleRings) this.rippleRings.forEach((r) => this.group.remove(r));
    this.rippleRings = null;
    if (this.rippleHook) this.stage.frameHooks.delete(this.rippleHook);
    this.rippleHook = null;
    this.stage.keepAlive.delete('ripple');
  }
  // highlight objects (emissive pulse) — returns a disposer
  highlight(ids, color = MEANS.act) {
    const mats = [];
    for (const id of ids) {
      const o = this.world.o3(id);
      if (!o) continue;
      o.traverse((m) => {
        if (!m.isMesh || !m.material || m.material.isMeshBasicMaterial) return;
        if (!m.userData.ownMat) {
          m.material = Array.isArray(m.material) ? m.material.map((x) => x.clone()) : m.material.clone();
          m.userData.ownMat = true;
        }
        for (const mm of [].concat(m.material)) if (mm.emissive) mats.push(mm);
      });
    }
    const c = new THREE.Color(color);
    const hook = (dt, t) => {
      const k = this.reduced ? 0.35 : 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(t * 5));
      for (const m of mats) {
        m.emissive.copy(c);
        m.emissiveIntensity = k;
      }
    };
    this.stage.frameHooks.add(hook);
    this.stage.keepAlive.add(hook);
    return () => {
      this.stage.frameHooks.delete(hook);
      this.stage.keepAlive.delete(hook);
      for (const m of mats) {
        m.emissive.set(0x000000);
        m.emissiveIntensity = 0;
      }
      this.stage.dirty = true;
    };
  }
}
