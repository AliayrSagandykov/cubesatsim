// Engine, part 1: the fields every other part uses (stage, world, UI, audio, coach, camera, state) and small helpers for
// numbers and reading time. Must not contain game rules.
// Everything here is set once in the constructor; the other parts only add methods.
import * as THREE from 'three';
import { setLevelSource } from '../actions/hold-solder.js';
import { Voice } from '../voice.js';
import { CameraDirector } from '../camera/index.js';
import { getLang } from '../i18n.js';
import { CONFIG } from '../config.js';
import * as MD from '../world/models/index.js';
import { UI } from '../ui/index.js';
import { Audio } from '../audio.js';
import { DEFAULT_SETTINGS, newGuided } from './save.js';

export class EngineBase {
  constructor(stage, world, fx, overlay) {
    this.stage = stage;
    this.world = world;
    this.fx = fx;
    this.overlay = overlay;
    this.canvas = stage.canvas;
    this.ui = new UI(this);
    this.audio = new Audio();
    this.stepIdx = 0;
    this.actionIdx = 0;
    this.actions = [];
    this.stepDone = false;
    this.tool = 'hand';
    this.autoFeed = true;
    this.inspect = false;
    this.mode = 'menu';
    this.paused = false;
    this.ghostMat = MD.mats().ghost;
    this.lastX = 0;
    this.lastY = 0;
    this.pointers = new Map();
    this.lastActivity = 0;
    this.idleStage = 0;
    this.sbxTask = null;
    this.sbxPending = [];
    this.defs = [];
    this.cam = new CameraDirector(this);
    this.voice = new Voice();
    this.askedQs = new Set();
    this.wrongTimes = [];
    this._level = 'medium';
    this.ghostFaint = this.ghostMat.clone();
    this.ghostFaint.opacity = 0.14;
    setLevelSource(() => this.level);
    this.state = {
      lang: CONFIG.defaultLang,
      settings: { ...DEFAULT_SETTINGS },
      fluxSaid: false,
      introSaid: false,
      guided: newGuided(),
      heard: {},
      sandbox: { done: [], faults: {}, started: false, introSaid: false, level: 'medium' },
    };
  }
  get G() {
    return this.state.guided;
  }
  get lang() {
    return getLang();
  }
  unitV() {
    return getLang() === 'en' ? 'V' : 'В';
  } // volt symbol: Cyrillic «В» in kk/ru
  fmtNum(v, d = 2) {
    const s = (+v).toFixed(d);
    return getLang() === 'en' ? s : s.replace('.', ',');
  }
  fmtInt(n) {
    return String(Math.round(n));
  }
  listenTime(text) {
    if (this.test && !this.listenTest) return 0;
    const L = CONFIG.listen;
    return Math.max(L.min, Math.min(L.max, String(text || '').length / L.charsPerSec));
  }
  edgeCache(geo) {
    this._edges ||= new WeakMap();
    let e = this._edges.get(geo);
    if (!e) {
      e = new THREE.EdgesGeometry(geo, 35);
      this._edges.set(geo, e);
    }
    return e;
  }
}
