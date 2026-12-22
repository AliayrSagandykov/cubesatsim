// UI, part 7: the tools bar, the ring that fills while the learner holds, the time-skip badge.
// Styles: css/toolbar.css, the ring: css/stage.css.
// Must not measure time: the action gives the values (actions/hold-solder.js).
import { t } from '../i18n.js';
import { UIDock } from './dock.js';
import { $ } from './dom.js';
import { gtimeout, gclear } from '../clock.js';

export class UIToolbar extends UIDock {
  setTools(enabled, active, second) {
    document.querySelectorAll('.tool').forEach((b) => {
      const id = b.dataset.tool;
      b.disabled = !enabled.includes(id);
      b.hidden = !enabled.includes(id); // v4: only this step's tools
      b.setAttribute('aria-pressed', id === active ? 'true' : 'false');
      b.classList.toggle('second', id === 'solder' && second);
    });
    this.layout?.();
  }
  nudgeTool(id) {
    const b = document.querySelector(`.tool[data-tool="${id}"]`);
    if (!b) return;
    document.querySelectorAll('.tool.nudge').forEach((x) => x.classList.remove('nudge'));
    b.classList.add('nudge');
    gclear(this._nt);
    this._nt = gtimeout(() => b.classList.remove('nudge'), 4000);
  }
  showRing(x, y) {
    const r = $('#holdring');
    r.classList.remove('hidden', 'green', 'red');
    this.updateRing(x, y, 0, 0, '', '');
  }
  updateRing(x, y, heat, solder, state, txt) {
    const r = $('#holdring');
    r.style.left = x + 'px';
    r.style.top = y + 'px';
    r.querySelector('.ring-heat').style.strokeDasharray = `${(heat * 100).toFixed(1)} 100`;
    r.querySelector('.ring-solder').style.strokeDasharray = `${(solder * 100).toFixed(1)} 100`;
    r.classList.toggle('green', state === 'green');
    r.classList.toggle('red', state === 'red');
    r.querySelector('.ring-txt').textContent = txt || '';
  }
  hideRing() {
    $('#holdring').classList.add('hidden');
  }
  showSkip(on) {
    const f = $('#ffwd');
    f.classList.toggle('hidden', !on);
    if (on) f.querySelector('.ff-t').textContent = t('ui.skipBadge');
  }
  updateSkip(n, N, realDone, realAll) {
    const f = $('#ffwd');
    const mm = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
    f.querySelector('.ff-count').textContent = `${n} / ${N}`;
    f.querySelector('.ff-clock').textContent = `${t('ui.realTime')}: ${mm(realDone)} / ${mm(realAll)}`;
  }
}
