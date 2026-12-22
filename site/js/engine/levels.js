// Engine, part 2: the three difficulty levels — which one is active, which steps it shows.
// The numbers of a level are in config.js (CONFIG.levels), its wording in strings/easy.js and the *@hard keys.
// Must not contain texts or numbers of a level.
import { IDEAS } from '../quiz.js';
import { t, setLevel, LEVELS } from '../i18n.js';
import { CONFIG } from '../config.js';
import { EngineBase } from './base.js';

export class EngineLevels extends EngineBase {
  get level() {
    return this._level;
  }
  get levelCfg() {
    return CONFIG.levels[this._level] || CONFIG.levels.medium;
  }
  modeLevel() {
    return (this.mode === 'sandbox' ? this.state.sandbox.level : this.G.level) || 'medium';
  }
  applyLevel(lv = this.modeLevel()) {
    if (!LEVELS.includes(lv)) lv = 'medium';
    this._level = lv;
    setLevel(lv);
    this.world.ws.flags.level = lv;
  }
  // the level chosen in settings applies from the next step on
  setLevelPref(lv) {
    if (!LEVELS.includes(lv)) return;
    if (this.mode === 'sandbox') this.state.sandbox.level = lv;
    else this.G.level = lv;
    this.save();
    this.ui.toast(t('ui.level.later'), 'good');
  }
  easyPick(id) {
    return (
      Object.keys(IDEAS)
        .filter((x) => IDEAS[x].easy)
        .indexOf(id) %
        2 ===
      0
    );
  }
  stepVisible(s) {
    return !s.levels || s.levels.includes(this.level) || this.mode === 'sandbox';
  }
}
