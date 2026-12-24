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
    if (this.mode === 'menu' && m !== 'menu') {
      this.world.root.rotation.set(0, 0, 0);
      this.world.layerHidden.delete('panels');
      this.world.updateVisibility();
    }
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
    this.world.setExplode(0); // left during the mission briefing, the satellite is still open
    // the satellite hangs in the air, a little tilted and without its side panels: the boards inside can be named.
    // It floats by CSS (css/menu.css), so the 3D view is drawn once
    this.stage.setEnv('air');
    this.world.layerHidden.add('panels');
    this.world.updateVisibility();
    this.world.root.rotation.set(0, 0, -0.13);
    this.ui.renderMenu();
    this.save();
  }
  startGuided(fresh, level) {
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
