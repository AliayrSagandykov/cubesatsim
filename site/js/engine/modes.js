// Engine, last part: switching between menu, guided build, free build and viewer; pause and resume.
// This class has all the parts above it: base → levels → save → talk → flow → markers → tools → input → sandbox → inspect →
// hints.
// Must not contain step logic (flow.js) or screens (ui/menu.js).
import { STEPS } from '../data/index.js';
import { gnow, pauseClock, resumeClock } from '../clock.js';
import { EngineHints } from './hints.js';
import { newGuided } from './save.js';

export class Engine extends EngineHints {
  enterMode(m) {
    this.mode = m;
    this.ui.setMode(m);
    this.stage.resize();
    this.updateTools();
  }
  openMenu() {
    if (this.inspect) this.toggleInspect(false, true);
    this.cleanupStep();
    this.coach.clear();
    this.sbxTask = null;
    this.inspectFromMenu = false;
    this.enterMode('menu');
    this.applyUpTo(0);
    this.stage.controls.autoRotate = !this.reduced;
    this.stage.controls.autoRotateSpeed = 0.7;
    this.stage.keepAlive.add('menu');
    this.cam.fixed(innerWidth <= 760 ? 'menuPhone' : 'menu', 0);
    this.ui.renderMenu();
    this.save();
  }
  startGuided(fresh, level) {
    this.stage.keepAlive.delete('menu');
    if (fresh) {
      this.state.guided = { ...newGuided(level || this.G.level || 'medium'), started: true };
      this.state.introSaid = false;
      this.askedQs = new Set();
    }
    this.G.started = true;
    this.enterMode('guided');
    let idx = STEPS.findIndex((s) => s.id === this.G.step);
    if (idx < 0) idx = 0;
    this.goto(idx, { force: true, action: this.G.action || 0 });
  }
  openInspectFromMenu() {
    this.stage.keepAlive.delete('menu');
    this.stage.controls.autoRotate = false;
    this.enterMode('viewer');
    this.inspectFromMenu = true;
    this.applyUpTo(0);
    this.toggleInspect(true);
  }
  pause() {
    if (this.paused || this.mode === 'menu') return;
    this.ui.modalClose?.(); // a dialogue of the game (free build: start over) does not survive a pause
    this.paused = true;
    pauseClock();
    this.audio.suspend(true);
    this.stage.frozen = true;
    this.coach.pause();
    this.ui.renderPause(true);
  }
  resume() {
    if (!this.paused) return;
    this.paused = false;
    resumeClock();
    this.audio.suspend(false);
    this.stage.frozen = false;
    this.stage.clock.getDelta();
    if (!this.ui.hb.open) this.coach.resume();
    this.lastActivity = gnow();
    this.ui.renderPause(false);
    this.releaseHeld();
    this.stage.dirty = true;
  }
}
