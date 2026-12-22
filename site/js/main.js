// Boot: loading screen, WebGL check, CAD pack, engine, persistence (localStorage + claude.hot), debug API window.__sim.
// Everything the tests and tools use goes through window.__sim: a member may be added, never removed or renamed.
// Must not contain game rules.
import { CONFIG } from './config.js';
import { STEPS, SANDBOX, validateSteps } from './data/index.js';
import { tAll, setLang, missingKeys, keysWithPrefix, STR } from './i18n.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const fill = (p) => {
  const f = $('#ldFill');
  if (f) f.style.width = Math.round(p * 100) + '%';
};
const tri = (key) => tAll(key).join('\n');

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(CONFIG.storageKey) || 'null') || {};
  } catch (e) {
    return {};
  }
}

async function loadPack() {
  if (window.__WSO_PACK__) return window.__WSO_PACK__;
  const res = await fetch('./assets/pack.json');
  if (!res.ok) throw new Error('pack ' + res.status);
  const total = +res.headers.get('content-length') || 1022000;
  if (!res.body || !res.body.getReader) return res.json();
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    fill(0.1 + 0.6 * Math.min(1, got / total));
  }
  const all = new Uint8Array(got);
  let o = 0;
  for (const c of chunks) {
    all.set(c, o);
    o += c.length;
  }
  return JSON.parse(new TextDecoder().decode(all));
}

async function start(hotData = {}) {
  fill(0.05);
  const saved = Object.assign(readSaved(), hotData && typeof hotData === 'object' ? hotData : {});
  setLang(params.get('lang') || saved.lang || CONFIG.defaultLang);
  $('#ldMsg').textContent = tri('ui.brand');
  // WebGL availability
  const probe = document.createElement('canvas');
  if (!probe.getContext('webgl2')) {
    $('#ldMsg').textContent = tri('ui.webgl');
    $('#ldFill').style.background = '#FF4B4B';
    return;
  }
  let packArr;
  try {
    packArr = await loadPack();
  } catch (e) {
    console.warn(e);
    $('#ldMsg').textContent = tri('ui.loadError');
    return;
  }
  fill(0.75);
  const [{ Stage }, { World }, { FX }, { Overlay }, { Engine }, MD] = await Promise.all([
    import('./scene.js'),
    import('./world/index.js'),
    import('./fx.js'),
    import('./overlay.js'),
    import('./engine/index.js'),
    import('./world/models/index.js'),
  ]);
  if (document.fonts?.ready) {
    try {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
    } catch (e) {
      /* */
    }
  }
  let stage;
  try {
    stage = new Stage($('#gl'));
  } catch (e) {
    $('#ldMsg').textContent = tri('ui.webgl');
    return;
  }
  const pack = MD.parsePack(packArr);
  const world = new World(stage.scene, pack);
  fill(0.9);
  const fx = new FX(stage, world);
  const overlay = new Overlay(stage, $('#labels'));
  const eng = new Engine(stage, world, fx, overlay);
  const errs = validateSteps();
  if (errs.length) console.error('steps: ' + errs.join(', '));
  eng.init(saved, params);
  stage.renderOnce();
  const test = params.has('test');
  if (!test) stage.start();
  else stage.paused = true;
  $('#app').classList.remove('booting');
  fill(1);
  setTimeout(() => $('#loading').classList.add('gone'), 120);
  setTimeout(() => $('#loading').remove(), 700);
  window.claude?.hot?.snapshot?.(() => eng.state);

  // ---- debug / test API
  window.__sim = {
    get state() {
      return {
        ...eng.state,
        mode: eng.mode,
        paused: eng.paused,
        stepIdx: eng.stepIdx,
        stepId: STEPS[eng.stepIdx].id,
        actionIdx: eng.actionIdx,
        stepDone: eng.stepDone,
        tool: eng.tool,
        inspect: eng.inspect,
        powered: !!eng.powered,
        volt: world.ws.flags.volt,
        sbxTask: eng.sbxTask,
      };
    },
    get coach() {
      const c = eng.coach;
      return {
        text: c.text,
        mood: c.mood,
        blocking: c.blocking,
        busy: !!(c.cur && !c.cur.resolved),
        queue: c.queue.length,
        visible: !c.el.classList.contains('hidden'),
        history: c.history.slice(-12),
      };
    },
    steps: STEPS.map((s) => ({ id: s.id, ch: s.ch, actions: s.actions.map((a) => a.type) })),
    goto: (id, action = 0) => {
      if (eng.mode !== 'guided') eng.enterMode('guided');
      eng.goto(typeof id === 'number' ? id : STEPS.findIndex((s) => s.id === id), {
        force: true,
        instantCam: true,
        action,
      });
      stage.finishAll();
    },
    completeAction: () => {
      eng.completeAction();
      stage.finishAll();
      return eng.stepDone;
    },
    completeStep: () => {
      eng.completeStep();
      stage.finishAll();
    },
    next: () => {
      eng.next();
      stage.finishAll();
    },
    setLang: (l) => eng.setLang(l),
    renderOnce: () => {
      stage.finishAll();
      stage.controls.update();
      stage.renderOnce();
    },
    freezeLoop: (p = true) => {
      stage.paused = p;
    },
    openMenu: () => eng.openMenu(),
    startGuided: (fresh = false) => {
      eng.startGuided(fresh);
      stage.finishAll();
    },
    startSandbox: () => {
      eng.startSandbox();
      stage.finishAll();
    },
    pause: () => eng.pause(),
    resume: () => eng.resume(),
    ack: () => eng.coach.ack(),
    tapCoach: () => eng.coach.tap(),
    flushCoach: () => eng.coach.flush(),
    answer: (ok) => {
      const a = eng.actions[eng.actionIdx];
      return a && a.answer ? a.answer(ok) : false;
    },
    action: () => eng.actions[eng.actionIdx],
    sbxTasks: () =>
      SANDBOX.map((x) => ({ id: x.id, done: eng.sbxDone(x.id), can: eng.sbxCan(x.id).ok, requires: x.requires })),
    sbxStart: (id) => {
      const r = eng.sbxStart(id);
      stage.finishAll();
      return r;
    },
    sbxPower: () => eng.sbxPowerTest(),
    sbxFaults: () => Object.values(eng.state.sandbox.faults).map((f) => f.fault),
    tool: (id) => eng.selectTool(id),
    inspect: (on) => eng.toggleInspect(on),
    explode: (k) => eng.setExplode(k),
    missingKeys,
    keysWithPrefix,
    config: CONFIG,
    strings: (pre) => Object.entries(STR).filter(([k]) => k.startsWith(pre)),
    markers: () =>
      [...overlay.items.values()]
        .filter((i) => i.sx != null)
        .map((i) => ({ id: i.id, x: i.sx, y: i.sy, done: !!i.done, cls: i.el.className, text: i.el.textContent })),
    project: (x, y, z) => {
      const p = stage.project(new stage.camera.position.constructor(x, y, z));
      return { x: p.x, y: p.y };
    },
    // v4 presentation API
    beat: () => eng.beat,
    advance: () => {
      const c = eng.coach;
      if (c.cur && !c.cur.resolved) {
        c.flush();
      }
      eng.ui.updateNext(true);
      return eng.beat;
    },
    freeRect: () => eng.ui.L?.free,
    focusRect: () => eng.ui.focusRect(),
    layoutReport: () => eng.ui.layoutReport(),
    cta: () => eng.callToAction(),
    relayout: () => {
      eng.ui.layout(true);
      stage.finishAll();
      stage.renderOnce();
    },
    // v5 camera API
    camFree: () => stage.free,
    camCheck: () => {
      stage.finishAll();
      const F = stage.free;
      const C = eng.cam;
      const det = !!C.detailBox;
      const act = !det && !!C.workActive();
      const b = C.subjectNow();
      if (!b || !F) return null;
      const r = C.projBox(b, false);
      const mx = Math.min(r.x0 - F.x, F.x + F.w - r.x1) / F.w,
        my = Math.min(r.y0 - F.y, F.y + F.h - r.y1) / F.h;
      const cx = ((r.x0 + r.x1) / 2 - (F.x + F.w / 2)) / F.w,
        cy = ((r.y0 + r.y1) / 2 - (F.y + F.h / 2)) / F.h;
      return {
        det,
        act,
        mx,
        my,
        cx,
        cy,
        fw: (r.x1 - r.x0) / F.w,
        fh: (r.y1 - r.y0) / F.h,
        fill: Math.max((r.x1 - r.x0) / F.w, (r.y1 - r.y0) / F.h),
        zoom: C.workZoom || 1,
        board: !!C.boardWork,
        elev: (Math.asin(stage.camera.position.clone().sub(stage.controls.target).normalize().y) * 180) / Math.PI,
        userMoved: !!stage.userMoved,
      };
    },
    camPose: () => ({ p: stage.camera.position.toArray(), t: stage.controls.target.toArray() }),
    pivotScreen: () => {
      const p = stage.project(stage.controls.target.clone());
      return { x: p.x, y: p.y };
    },
    home: () => {
      eng.cam.recentre();
      stage.finishAll();
    },
    eng,
    world,
    stage,
  };
  if (params.has('debug')) console.info('WSO sim debug', window.__sim.steps.length, 'steps');
}

const fail = (e) => {
  console.error(e);
  const m = $('#ldMsg');
  if (m) m.textContent = tri('ui.loadError');
};
const go = (data) => start(data ?? {}).catch(fail);
window.claude?.hot?.ready ? window.claude.hot.ready(go) : go(window.claude?.hot?.data ?? {});
