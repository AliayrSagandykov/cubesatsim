// Engine, part 3: start-up from a save (old saves v1–v5 are brought up to date in init), autosave, settings, language.
// Must stay able to read every older save: when a field changes, add the conversion in init. No step logic here.
// A setting shown to the learner: default here (DEFAULT_SETTINGS), its control in ui/menu.js.
import { STEPS } from '../data/index.js';
import { t, setLang, getLang, has, LANGS, LEVELS } from '../i18n.js';
import { CONFIG } from '../config.js';
import { Coach } from '../coach.js';
import { EngineLevels } from './levels.js';

export const DEFAULT_SETTINGS = {
  sound: true,
  volume: 0.7,
  reduced: false,
  openAll: false,
  coach: 'full',
  voice: true,
  voiceSlow: false,
  music: true,
  musicVolume: 0.35,
};
export const newGuided = (level = 'medium') => ({
  step: STEPS[0].id,
  action: 0,
  maxIdx: 0,
  mistakes: {},
  version: 'pads',
  started: false,
  level,
  ideas: [],
  gates: [],
});
export class EngineSave extends EngineLevels {
  init(saved, params) {
    saved = saved || {};
    if (saved.step && !saved.guided)
      saved = {
        lang: saved.lang,
        settings: saved.settings,
        guided: {
          step: saved.step,
          action: 0,
          maxIdx: saved.maxIdx || 0,
          mistakes: saved.mistakes || {},
          version: saved.version || 'pads',
          started: true,
        },
      }; // v1 save
    this.state.lang = saved.lang || this.state.lang;
    this.state.settings = Object.assign({ ...DEFAULT_SETTINGS }, saved.settings || {});
    if (!saved.settings?.settingsV2) this.state.settings.sound = true; // v2: sound is on by default
    // v5: saves of every earlier version load; anything malformed resets that part with a short notice
    const obj = (x) => x && typeof x === 'object' && !Array.isArray(x);
    if (saved.guided != null && !obj(saved.guided)) {
      saved.guided = null;
      this.saveNotice = true;
    }
    if (saved.sandbox != null && !obj(saved.sandbox)) {
      saved.sandbox = null;
      this.saveNotice = true;
    }
    if (obj(saved.guided)) {
      const g = saved.guided;
      if (g.step != null && !STEPS.some((x) => x.id === g.step)) {
        saved.guided = null;
        this.saveNotice = true;
      } else {
        if (!Number.isFinite(+g.action)) g.action = 0;
        if (!Number.isFinite(+g.maxIdx)) g.maxIdx = 0;
        if (!['pads', 'pins'].includes(g.version)) g.version = 'pads';
        if (g.level != null && !LEVELS.includes(g.level)) g.level = 'medium';
        if (!obj(g.mistakes)) g.mistakes = {};
        if (!Array.isArray(g.ideas)) g.ideas = [];
        if (!Array.isArray(g.gates)) g.gates = [];
        if (g.replied && !Array.isArray(g.replied)) g.replied = [];
        // v5 inserted the safety step after the welcome: unlocked indices of older saves move up by one
        if ((saved.saveV || 0) < 5 && g.maxIdx >= 1) g.maxIdx = +g.maxIdx + 1;
      }
    }
    if (saved.guided) this.state.guided = Object.assign(this.state.guided, saved.guided);
    if (saved.sandbox) this.state.sandbox = Object.assign(this.state.sandbox, saved.sandbox);
    for (const g of [this.state.guided, this.state.sandbox]) if (!LEVELS.includes(g.level)) g.level = 'medium'; // saves from v2 → medium
    this.G.ideas ||= [];
    this.G.gates ||= [];
    this.state.easyIronSaid = !!saved.easyIronSaid;
    this.state.fluxSaid = !!saved.fluxSaid;
    this.state.introSaid = !!saved.introSaid;
    this.fluxSaid = this.state.fluxSaid;
    const lang = params.get('lang') || this.state.lang;
    setLang(LANGS.includes(lang) ? lang : CONFIG.defaultLang);
    this.state.lang = getLang();
    this.test = params.has('test');
    this.fastText = this.test;
    if (params.get('level') && LEVELS.includes(params.get('level')))
      this.G.level = this.state.sandbox.level = params.get('level');
    this.applyLevel(this.G.level);
    this.voice.loadManifest();
    this.voice.setLang(getLang());
    const unlockVoice = () => {
      this.voice.unlocked = true;
    };
    document.addEventListener('pointerdown', unlockVoice, { capture: true });
    document.addEventListener('keydown', unlockVoice, { capture: true });
    this.coach = new Coach(this);
    this.applySettings();
    this.ui.build();
    if (this.saveNotice) setTimeout(() => this.ui.toast(t('ui.saveReset'), 'good'), 600);
    this.bindInput();
    this.stage.initControls();
    this.buildToolModels();
    this.stage.afterRender = () => {
      this.overlay.update();
      this.fitMarkers();
    };
    this.stage.frameHooks.add((dt, time) => {
      const a = this.actions[this.actionIdx];
      if (a && !a.doneFlag) a.update(dt, time);
      this.coach.update();
      this.idleCheck();
      this.ui.updateNext();
      if (this.stage.flight) this.ui.spot();
    });
    this.coachTimer = setInterval(() => {
      if (this.stage.paused || this.paused) this.coach.update();
      this.ui.updateNext();
    }, 50); // keeps text typing in test mode / when the render loop is idle
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !this.test && (this.mode === 'guided' || this.mode === 'sandbox')) this.pause();
      if (!document.hidden && this.audio.ctx && !this.paused) this.audio.unlock();
    });
    window.addEventListener('resize', () => this.coach.place());
    const stepParam = params.get('step');
    if (stepParam || this.test) {
      let idx = STEPS.findIndex((s) => s.id === (stepParam || this.G.step));
      if (idx < 0) idx = 0;
      this.G.maxIdx = Math.max(this.G.maxIdx, idx);
      this.G.started = true;
      this.enterMode('guided');
      this.goto(idx, { force: true, instantCam: true, action: stepParam ? 0 : this.G.action });
    } else this.openMenu();
    this.stage.resize();
    this.stage.dirty = true;
  }
  applySettings() {
    const S = this.state.settings;
    this.reduced = S.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.body.classList.toggle('reduced', !!S.reduced);
    const dark = S.theme === 'dark';
    if (dark) document.body.dataset.theme = 'dark';
    else delete document.body.dataset.theme;
    this.stage.setTheme(dark);
    this.fx.reduced = this.reduced;
    this.audio.setVolume(S.volume);
    this.audio.setMusicVolume(S.musicVolume ?? 0.35);
    this.audio.musicOn = S.music !== false;
    this.audio.setEnabled(!!S.sound);
    this.voice.enabled = !!S.sound && S.voice !== false;
    this.voice.slow = !!S.voiceSlow;
    if (!this.voice.enabled) this.voice.stop();
  }
  save() {
    if (this.mode === 'guided') {
      this.G.step = STEPS[this.stepIdx].id;
      this.G.action = this.stepDone ? 999 : this.actionIdx;
      this.G.version = this.world.ws.flags.version;
    }
    this.state.lang = getLang();
    this.state.settings.settingsV2 = true;
    this.state.saveV = 5;
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(this.state));
    } catch (e) {
      /* storage unavailable: keep going */
    }
  }
  hasKey(k) {
    return has(k);
  }
  hasGuidedSave() {
    return !!this.G.started;
  }
  hasSandboxSave() {
    return !!this.state.sandbox.started;
  }
  canReach(i) {
    return this.state.settings.openAll || i <= this.G.maxIdx;
  }
  resetGuided() {
    this.state.guided = newGuided(this.G.level);
    this.save();
    if (this.mode === 'guided') this.startGuided(true);
    else this.ui.renderMenu();
  }
  setLang(l) {
    setLang(l);
    this.state.lang = l;
    this.voice.setLang(l);
    this.voice.stop();
    this.ui.applyLang();
    if (this.mode === 'menu') this.ui.renderMenu();
    this.ui.renderCard();
    this.ui.renderInspectPanel();
    this.ui.renderSbxPanel();
    if (document.getElementById('rail').classList.contains('open')) this.ui.renderRail();
    if (!this.paused) this.ui.renderPause(false);
    else this.ui.renderPause(true);
    this.overlay.clear('a:lbl');
    this.relabel();
    this.save();
  }
  relabel() {
    for (const a of this.actions) if (a && !a.doneFlag && a.mark) a.mark();
    const a = this.actions[this.actionIdx];
    if (a && a.showOptions && a.sel != null && !a.doneFlag && !a.locked) a.showOptions(a.sel);
    else if (a && a.trayItems) a.trayItems();
    if (a && a.trayUsed) a.trayUsed();
    if (a && a.updateMarkers) a.updateMarkers();
  }
  setSetting(k, v) {
    this.state.settings[k] = v;
    this.applySettings();
    this.ui.applyLang();
    if (k === 'sound' && v) {
      this.audio.unlock();
      this.audio.click();
    }
    this.save();
  }
  setVersion(v) {
    if (this.world.ws.flags.version === v) return;
    this.G.version = v;
    this.goto(this.stepIdx, { force: true, instantCam: true, action: 0 });
  }
}
