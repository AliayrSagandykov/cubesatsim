// UI, part 4: main menu, level cards, pause, settings and the shared dialogue window.
// Styles: css/menu.css and css/popups.css. Texts: strings/shell.js.
// Must not start or save a game itself: it calls the engine (engine/modes.js, engine/save.js).
import { t, getLang, LANGS } from '../i18n.js';
import { STEPS, SANDBOX } from '../data/index.js';
import { pauseClock, resumeClock } from '../clock.js';
import { $, esc } from './dom.js';
import { UILayers } from './layers.js';

export class UIMenu extends UILayers {
  renderMenu() {
    const e = this.e;
    const G = e.state.guided;
    const has = e.hasGuidedSave();
    const s =
      STEPS[
        Math.min(
          STEPS.length - 1,
          STEPS.findIndex((x) => x.id === G.step),
        )
      ] || STEPS[0];
    const pct = Math.round((STEPS.indexOf(s) / (STEPS.length - 1)) * 100);
    const m = $('#menu');
    m.innerHTML = `<div class="m-in"><div class="m-eyebrow">WSO · CUBESAT 2U</div><div class="m-rule"></div><h1>${esc(t('ui.brand'))}</h1><p class="m-tag">${esc(t('ui.menuTag'))}</p>
      <div class="m-langs" role="group" aria-label="${esc(t('ui.languages'))}"><span class="m-cap">${esc(t('ui.languages'))}</span><div class="m-row">${LANGS.map(
        (l) =>
          `<button class="m-btn m-lang${l === getLang() ? ' cur' : ''}" id="mLang-${l}" lang="${l}" aria-pressed="${l === getLang()}">${esc(t('ui.lang.' + l))}</button>`,
      ).join('')}</div></div>
      <div class="m-btns">
        ${has ? `<button class="m-btn primary" id="mContinue">${esc(t('ui.continue'))}<span class="m-sub">${esc(t('ch.' + s.ch))} · ${esc(t('s.' + s.id + '.t'))}</span><span class="m-prog"><b style="width:${pct}%"></b></span></button>` : ''}
        <button class="m-btn${has ? '' : ' primary'}" id="mNew">${esc(t('ui.newBuild'))}</button>
        <button class="m-btn" id="mFree">${esc(t('ui.freeBuild'))}${e.hasSandboxSave() ? `<span class="m-sub">${esc(t('sbx.done'))}: ${e.state.sandbox.done.length} / ${SANDBOX.length}</span>` : ''}</button>
        <div class="m-row"><button class="m-btn" id="mInspect">${esc(t('ui.inspectSat'))}</button><button class="m-btn" id="mSettings">${esc(t('ui.settings'))}</button></div>
      </div></div>`;
    const c = (id, fn) => {
      const b = m.querySelector(id);
      if (b)
        b.onclick = () => {
          e.audio.unlock();
          e.audio.click();
          fn();
        };
    };
    for (const l of LANGS)
      c('#mLang-' + l, () => {
        e.setLang(l); // draws the menu again
        $('#mLang-' + l)?.focus({ preventScroll: true });
      });
    c('#mContinue', () => e.startGuided(false));
    const pickNew = () => this.levelPicker(t('ui.newBuild'), e.G.level, (lv) => e.startGuided(true, lv));
    c('#mNew', () => (has ? this.confirm(t('ui.newBuild'), t('ui.newQ'), t('ui.newYes'), pickNew) : pickNew()));
    c('#mFree', () =>
      e.hasSandboxSave()
        ? e.startSandbox()
        : this.levelPicker(t('ui.freeBuild'), e.state.sandbox.level, (lv) => e.startSandbox(lv)),
    );
    c('#mInspect', () => e.openInspectFromMenu());
    c('#mSettings', () => this.settings());
    setTimeout(
      () =>
        this.top === 'menu' &&
        !m.contains(document.activeElement) &&
        m.querySelector('.m-btn.primary')?.focus({ preventScroll: true }),
      30,
    );
  }
  levelPicker(title, cur, onPick) {
    const cards = ['easy', 'medium', 'hard']
      .map(
        (lv) =>
          `<button class="lvcard${lv === cur ? ' cur' : ''}" data-lv="${lv}"><span class="lv-bars">${'<i></i>'.repeat({ easy: 1, medium: 2, hard: 3 }[lv])}</span><b>${esc(t('lvl.' + lv))}</b><span class="lv-g">${esc(t('lvl.' + lv + '.g'))}</span><span class="lv-d">${esc(t('lvl.' + lv + '.d'))}</span></button>`,
      )
      .join('');
    this.modal(
      `<h3>${esc(title)}</h3><p>${esc(t('lvl.pick'))}</p><div class="lvcards">${cards}</div><div class="btnrow"><button class="btn ghost" id="lvNo">${esc(t('ui.cancel'))}</button></div>`,
      (m, close) => {
        m.querySelectorAll('.lvcard').forEach(
          (b) =>
            (b.onclick = () => {
              this.e.audio.click();
              close();
              onPick(b.dataset.lv);
            }),
        );
        m.querySelector('#lvNo').onclick = close;
        m.querySelector('.panel').classList.add('wide');
      },
    );
  }
  renderPause(on) {
    const p = $('#pauseOv');
    p.classList.toggle('hidden', !on);
    $('#app').classList.toggle('paused', on);
    if (!on) {
      p.innerHTML = '';
      this.syncLayers();
      return;
    }
    const e = this.e;
    const S = e.state.settings;
    p.innerHTML = `<div class="panel"><h3>${esc(t('ui.pause'))}</h3>
      <p class="lvline">${esc(t('lvl.title'))}: <b>${esc(t('lvl.' + (e.mode === 'sandbox' ? e.state.sandbox.level : e.G.level)))}</b> · ${esc(t('lvl.' + (e.mode === 'sandbox' ? e.state.sandbox.level : e.G.level) + '.g'))}</p>
      <button class="btn primary" id="pResume">${esc(t('ui.resume'))}</button>
      ${e.mode === 'guided' ? `<button class="btn" id="pChapters">${esc(t('ui.chapters'))}</button><button class="btn" id="pRestart">${esc(t('ui.restartStep'))}</button>` : ''}
      <label class="vol"><input type="checkbox" id="pSound" ${S.sound ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--yellow)">${esc(t('ui.sound'))}<input type="range" id="pVol" min="0" max="100" value="${Math.round(S.volume * 100)}" aria-label="${esc(t('ui.volume'))}"></label>
      <label class="vol"><input type="checkbox" id="pMusic" ${S.music !== false ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--yellow)">${esc(t('ui.music'))}<input type="range" id="pMusicVol" min="0" max="100" value="${Math.round((S.musicVolume ?? 0.35) * 100)}" aria-label="${esc(t('ui.musicVolume'))}"></label>
      <button class="btn" id="pBook">${esc(t('hb.title'))}</button>
      <button class="btn" id="pSettings">${esc(t('ui.settings'))}</button>
      <button class="btn ghost" id="pMenu">${esc(t('ui.toMenu'))}</button></div>`;
    const c = (id, fn) => {
      const b = p.querySelector(id);
      if (b)
        b.onclick = () => {
          e.audio.click();
          fn();
        };
    };
    c('#pResume', () => e.resume());
    c('#pChapters', () => {
      e.resume();
      this.toggleDrawer(true);
    });
    c('#pRestart', () => {
      e.resume();
      e.goto(e.stepIdx, { force: true });
    });
    c('#pSettings', () => this.settings());
    c('#pBook', () => this.openHandbook());
    c('#pMenu', () => {
      e.resume();
      e.openMenu();
    });
    p.querySelector('#pSound').onchange = (ev) => e.setSetting('sound', ev.target.checked);
    p.querySelector('#pVol').oninput = (ev) => e.setSetting('volume', ev.target.value / 100);
    p.querySelector('#pMusic').onchange = (ev) => e.setSetting('music', ev.target.checked);
    p.querySelector('#pMusicVol').oninput = (ev) => e.setSetting('musicVolume', ev.target.value / 100);
    p.onclick = (ev) => {
      if (ev.target === p) e.resume();
    };
    this.syncLayers();
  }
  modal(html, onBind) {
    const m = $('#modal');
    m.innerHTML = `<div class="panel">${html}</div>`;
    m.classList.remove('hidden');
    const close = () => {
      m.classList.add('hidden');
      m.innerHTML = '';
      this.modalClose = null;
      resumeClock('dialog');
      this.syncLayers();
    };
    m.onclick = (ev) => {
      if (ev.target === m) close();
    };
    onBind?.(m, close);
    pauseClock('dialog'); // a dialogue opened over the game (free build: start over) stops it as well
    this.modalClose = close;
    this.syncLayers();
    return close;
  }
  settings() {
    const S = this.e.state.settings;
    this.modal(
      `<h3>${esc(t('ui.settings'))}</h3>
      <label class="row">${esc(t('ui.sound'))}<input type="checkbox" id="setSound" ${S.sound ? 'checked' : ''}></label>
      <label class="row">${esc(t('ui.volume'))}<input type="range" id="setVol" min="0" max="100" value="${Math.round(S.volume * 100)}" style="max-width:180px"></label>
      <label class="row">${esc(t('ui.music'))}<input type="checkbox" id="setMusic" ${S.music !== false ? 'checked' : ''}></label>
      <label class="row">${esc(t('ui.musicVolume'))}<input type="range" id="setMusicVol" min="0" max="100" value="${Math.round((S.musicVolume ?? 0.35) * 100)}" style="max-width:180px"></label>
      <div class="row" style="display:flex;justify-content:space-between;align-items:center;min-height:52px;border-bottom:1px solid var(--line2);font:700 14px var(--body)">${esc(t('ui.coachMode'))}<div class="seg" style="margin:0;width:200px"><button data-cm="full" aria-pressed="${S.coach !== 'brief'}">${esc(t('ui.coach.full'))}</button><button data-cm="brief" aria-pressed="${S.coach === 'brief'}">${esc(t('ui.coach.brief'))}</button></div></div>
      <div class="row setrow">${esc(t('lvl.title'))}<div class="seg" style="margin:0;width:240px">${['easy', 'medium', 'hard'].map((lv) => `<button data-lv="${lv}" aria-pressed="${(this.e.mode === 'sandbox' ? this.e.state.sandbox.level : this.e.G.level) === lv}">${esc(t('lvl.' + lv))}</button>`).join('')}</div></div>
      ${
        this.e.voice.usable()
          ? `<label class="row">${esc(t('ui.voice'))}<input type="checkbox" id="setVoice" ${S.voice !== false ? 'checked' : ''}></label>
      <div class="row setrow">${esc(t('ui.voiceSpeed'))}<div class="seg" style="margin:0;width:200px"><button data-vs="0" aria-pressed="${!S.voiceSlow}">${esc(t('ui.voice.normal'))}</button><button data-vs="1" aria-pressed="${!!S.voiceSlow}">${esc(t('ui.voice.slow'))}</button></div></div>`
          : ''
      }
      <label class="row">${esc(t('ui.reduced'))}<input type="checkbox" id="setReduced" ${S.reduced ? 'checked' : ''}></label>
      <label class="row">${esc(t('ui.openAll'))}<input type="checkbox" id="setOpen" ${S.openAll ? 'checked' : ''}></label>
      <div class="btnrow" style="margin-top:16px"><button class="btn ghost" id="setReset">${esc(t('ui.reset'))}</button><button class="btn primary grow" id="setClose">${esc(t('ui.close'))}</button></div>`,
      (m, close) => {
        m.querySelector('#setSound').onchange = (ev) => this.e.setSetting('sound', ev.target.checked);
        m.querySelector('#setVol').oninput = (ev) => this.e.setSetting('volume', ev.target.value / 100);
        m.querySelector('#setMusic').onchange = (ev) => this.e.setSetting('music', ev.target.checked);
        m.querySelector('#setMusicVol').oninput = (ev) => this.e.setSetting('musicVolume', ev.target.value / 100);
        m.querySelectorAll('[data-cm]').forEach(
          (b) =>
            (b.onclick = () => {
              this.e.setSetting('coach', b.dataset.cm);
              m.querySelectorAll('[data-cm]').forEach((x) =>
                x.setAttribute('aria-pressed', x === b ? 'true' : 'false'),
              );
            }),
        );
        m.querySelectorAll('[data-lv]').forEach(
          (b) =>
            (b.onclick = () => {
              this.e.setLevelPref(b.dataset.lv);
              m.querySelectorAll('[data-lv]').forEach((x) =>
                x.setAttribute('aria-pressed', x === b ? 'true' : 'false'),
              );
            }),
        );
        const sv = m.querySelector('#setVoice');
        if (sv) sv.onchange = (ev) => this.e.setSetting('voice', ev.target.checked);
        m.querySelectorAll('[data-vs]').forEach(
          (b) =>
            (b.onclick = () => {
              this.e.setSetting('voiceSlow', b.dataset.vs === '1');
              m.querySelectorAll('[data-vs]').forEach((x) =>
                x.setAttribute('aria-pressed', x === b ? 'true' : 'false'),
              );
            }),
        );
        m.querySelector('#setReduced').onchange = (ev) => this.e.setSetting('reduced', ev.target.checked);
        m.querySelector('#setOpen').onchange = (ev) => this.e.setSetting('openAll', ev.target.checked);
        m.querySelector('#setClose').onclick = close;
        m.querySelector('#setReset').onclick = () => {
          close();
          this.confirm(t('ui.reset'), t('ui.resetQ'), t('ui.resetYes'), () => this.e.resetGuided());
        };
      },
    );
  }
  confirm(title, text, yes, onYes) {
    this.modal(
      `<h3>${esc(title)}</h3><p>${esc(text)}</p><div class="btnrow"><button class="btn ghost" id="cNo">${esc(t('ui.cancel'))}</button><button class="btn primary grow" id="cYes">${esc(yes)}</button></div>`,
      (m, close) => {
        m.querySelector('#cNo').onclick = close;
        m.querySelector('#cYes').onclick = () => {
          close();
          onYes();
        };
      },
    );
  }
}
