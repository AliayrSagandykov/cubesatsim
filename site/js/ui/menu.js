// UI, part 4: main menu, level cards, pause, settings and the shared dialogue window.
// Styles: css/menu.css and css/popups.css. Texts: strings/shell.js.
// Must not start or save a game itself: it calls the engine (engine/modes.js, engine/save.js).
import { t, getLang, LANGS } from '../i18n.js';
import { STEPS, SANDBOX } from '../data/index.js';
import { pauseClock, resumeClock } from '../clock.js';
import { wsoLogo } from '../logo.js';
import { $, esc, MENU_ICON } from './dom.js';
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
    // the composition of the CanSat menu: headline, one sentence, the yellow button, tiles, languages as text
    const btn = (cls, id, ic, title, sub) =>
      `<button class="m-btn${cls}" id="${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${MENU_ICON[ic]}</svg><span class="m-t">${esc(title)}${sub ? `<span class="m-sub">${esc(sub)}</span>` : ''}</span></button>`;
    const at = t('ch.' + s.ch) + (pct ? ` · ${pct}%` : '');
    const free = e.hasSandboxSave()
      ? `${t('sbx.done')}: ${e.state.sandbox.done.length} / ${SANDBOX.length}`
      : t('menu.s.free');
    m.innerHTML = `<div class="m-in"><h1>${esc(t('ui.brand'))}</h1><p class="m-tag">${esc(t('ui.menuTag'))}</p>
      <div class="m-go">${has ? btn(' primary', 'mContinue', 'play', t('ui.continue'), at) + btn('', 'mNew', 'fresh', t('ui.newBuild')) : btn(' primary', 'mNew', 'play', t('ui.newBuild'), t('menu.s.new'))}</div>
      <div class="m-tiles">${btn('', 'mFree', 'free', t('ui.freeBuild'), free)}${btn('', 'mInspect', 'inspect', t('ui.inspectSat'), t('menu.s.inspect'))}${btn('', 'mBook', 'book', t('hb.title'), t('menu.s.book'))}${btn('', 'mSettings', 'settings', t('ui.settings'), t('menu.s.settings'))}</div>
      <div class="m-lang" role="group" aria-label="${esc(t('ui.languages'))}">${LANGS.map(
        (l) =>
          `<button id="mLang-${l}" lang="${l}" aria-pressed="${l === getLang()}">${esc(t('ui.lang.' + l))}</button>`,
      ).join('')}</div>
      </div><div class="m-stage" aria-hidden="true"></div>`;
    this.layout(true);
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
    c('#mBook', () => this.openHandbook());
    c('#mSettings', () => this.settings());
    setTimeout(
      () =>
        this.top === 'menu' &&
        !m.contains(document.activeElement) &&
        m.querySelector('.m-btn.primary')?.focus({ preventScroll: true }),
      30,
    );
  }
  // the free part of the menu screen: beside the text, on a tall window above it
  menuFree() {
    const m = $('#menu .m-in');
    const T = this.L.zones.top.h;
    const vw = innerWidth,
      vh = innerHeight;
    if (!m) return this.L.free;
    const r = m.getBoundingClientRect();
    if (vw > vh) {
      const low = vh < 520 ? 14 : 44;
      return { x: r.right + 20, y: T + low, w: Math.max(80, vw - r.right - 40), h: vh - T - 2 * low };
    }
    return { x: 20, y: T + 14, w: vw - 40, h: Math.max(110, r.top - T - 28) };
  }
  // labels around the satellite: each one is tied to the real part by a line; they float together with the 3D view
  menuTags() {
    const st = $('#menu .m-stage');
    if (!st) return;
    st.innerHTML = '';
    const e = this.e;
    const F = e.stage.free;
    if (e.mode !== 'menu' || innerWidth <= innerHeight || F.w < 560 || F.h < 380) return;
    const pts = e.cam.menuParts();
    if (!pts.length) return;
    const x0 = Math.min(...pts.map((q) => q.x0)),
      x1 = Math.max(...pts.map((q) => q.x1));
    let svg = '',
      html = '';
    pts.forEach((q, i) => {
      const side = q.side;
      const x = side < 0 ? q.x0 + (q.x1 - q.x0) * 0.24 : q.x0 + (q.x1 - q.x0) * 0.87;
      const ex = side < 0 ? Math.max(F.x + 200, x0 - 34) : Math.min(F.x + F.w - 170, x1 + 34);
      const ey = q.y - 14;
      const [b, s] = t('hs.' + q.id).split(' · ');
      const role = s || t('hs.' + q.id + '.s');
      svg += `<g style="--i:${i}"><path d="M${x.toFixed(0)} ${q.y.toFixed(0)}L${ex.toFixed(0)} ${ey.toFixed(0)}"/><circle cx="${x.toFixed(0)}" cy="${q.y.toFixed(0)}" r="5"/></g>`;
      html += `<div class="m-chip" style="--i:${i};top:${ey.toFixed(0)}px;${side < 0 ? `right:${(innerWidth - ex).toFixed(0)}px` : `left:${ex.toFixed(0)}px`}"><b>${esc(b)}</b><small>${esc(role[0].toUpperCase() + role.slice(1))}</small></div>`;
    });
    st.innerHTML = `<svg>${svg}</svg>${html}`;
  }
  // a row of choices; the chosen one is white
  seg(attr, items, cur) {
    return `<div class="seg" role="group">${items.map(([v, label]) => `<button data-${attr}="${v}" aria-pressed="${v === cur}">${esc(label)}</button>`).join('')}</div>`;
  }
  langSeg() {
    return this.seg(
      'l',
      [
        ['kk', 'ҚАЗ'],
        ['ru', 'РУС'],
        ['en', 'ENG'],
      ],
      getLang(),
    );
  }
  bindSeg(box, attr, fn) {
    const all = [...box.querySelectorAll(`[data-${attr}]`)];
    for (const b of all)
      b.onclick = () => {
        this.e.audio.click();
        for (const x of all) x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        fn(b.getAttribute('data-' + attr));
      };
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
    const lv = e.mode === 'sandbox' ? e.state.sandbox.level : e.G.level;
    p.innerHTML = `<div class="panel">${wsoLogo()}<h3>${esc(t('ui.pause'))}</h3>
      <p class="lvline">${esc(t('lvl.' + lv))} · ${esc(t('lvl.' + lv + '.g'))}</p>
      <button class="btn primary" id="pResume">${esc(t('ui.resume'))}</button>
      ${e.mode === 'guided' ? `<div class="two"><button class="btn" id="pChapters">${esc(t('ui.chapters'))}</button><button class="btn" id="pRestart">${esc(t('ui.restartStep'))}</button></div>` : ''}
      <div class="two"><button class="btn" id="pSettings">${esc(t('ui.settings'))}</button><button class="btn" id="pBook">${esc(t('hb.title'))}</button></div>
      <button class="btn ghost" id="pMenu">${esc(t('ui.toMenu'))}</button>
      <label class="vol"><input type="checkbox" id="pSound" ${S.sound ? 'checked' : ''}><span>${esc(t('ui.sound'))}</span><input type="range" id="pVol" min="0" max="100" value="${Math.round(S.volume * 100)}" aria-label="${esc(t('ui.volume'))}"></label>
      <label class="vol"><input type="checkbox" id="pMusic" ${S.music !== false ? 'checked' : ''}><span>${esc(t('ui.music'))}</span><input type="range" id="pMusicVol" min="0" max="100" value="${Math.round((S.musicVolume ?? 0.35) * 100)}" aria-label="${esc(t('ui.musicVolume'))}"></label>
      ${this.langSeg()}
      <p class="keysline">${esc(t('ui.keys.line'))}</p></div>`;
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
    this.bindSeg(p, 'l', (l) => {
      e.setLang(l); // draws the pause menu again
      p.querySelector(`[data-l="${l}"]`)?.focus({ preventScroll: true });
    });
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
    const chk = (id, on, key) =>
      `<label class="row"><span>${esc(t(key))}</span><input type="checkbox" id="${id}" ${on ? 'checked' : ''}></label>`;
    const vol = (id, v, key) =>
      `<label class="row"><span>${esc(t(key))}</span><input type="range" id="${id}" min="0" max="100" value="${Math.round(v * 100)}"></label>`;
    const two = (k1, v1, k2, v2) => [
      [v1, t(k1)],
      [v2, t(k2)],
    ];
    this.modal(
      `<h3>${esc(t('ui.settings'))}</h3>
      <div class="row"><span>${esc(t('ui.language'))}</span>${this.langSeg()}</div>
      <div class="row"><span>${esc(t('ui.theme'))}</span>${this.seg('th', two('theme.light', 'light', 'theme.dark', 'dark'), S.theme === 'dark' ? 'dark' : 'light')}</div>
      <div class="row"><span>${esc(t('lvl.title'))}</span>${this.seg(
        'lv',
        ['easy', 'medium', 'hard'].map((lv) => [lv, t('lvl.' + lv)]),
        this.e.mode === 'sandbox' ? this.e.state.sandbox.level : this.e.G.level,
      )}</div>
      <div class="row"><span>${esc(t('ui.coachMode'))}</span>${this.seg('cm', two('ui.coach.full', 'full', 'ui.coach.brief', 'brief'), S.coach === 'brief' ? 'brief' : 'full')}</div>
      ${
        this.e.voice.usable()
          ? `${chk('setVoice', S.voice !== false, 'ui.voice')}
      <div class="row"><span>${esc(t('ui.voiceSpeed'))}</span>${this.seg('vs', two('ui.voice.normal', '0', 'ui.voice.slow', '1'), S.voiceSlow ? '1' : '0')}</div>`
          : ''
      }
      ${chk('setSound', S.sound, 'ui.sound')}${vol('setVol', S.volume, 'ui.volume')}
      ${chk('setMusic', S.music !== false, 'ui.music')}${vol('setMusicVol', S.musicVolume ?? 0.35, 'ui.musicVolume')}
      ${chk('setReduced', S.reduced, 'ui.reduced')}${chk('setOpen', S.openAll, 'ui.openAll')}
      <div class="btnrow"><button class="btn ghost" id="setReset">${esc(t('ui.reset'))}</button><button class="btn primary grow" id="setClose">${esc(t('ui.close'))}</button></div>`,
      (m, close) => {
        m.querySelector('#setSound').onchange = (ev) => this.e.setSetting('sound', ev.target.checked);
        m.querySelector('#setVol').oninput = (ev) => this.e.setSetting('volume', ev.target.value / 100);
        m.querySelector('#setMusic').onchange = (ev) => this.e.setSetting('music', ev.target.checked);
        m.querySelector('#setMusicVol').oninput = (ev) => this.e.setSetting('musicVolume', ev.target.value / 100);
        this.bindSeg(m, 'l', (l) => {
          this.e.setLang(l);
          close();
          this.settings();
          $(`#modal [data-l="${l}"]`)?.focus({ preventScroll: true });
        });
        this.bindSeg(m, 'th', (v) => this.e.setSetting('theme', v));
        this.bindSeg(m, 'cm', (v) => this.e.setSetting('coach', v));
        this.bindSeg(m, 'lv', (v) => this.e.setLevelPref(v));
        this.bindSeg(m, 'vs', (v) => this.e.setSetting('voiceSlow', v === '1'));
        const sv = m.querySelector('#setVoice');
        if (sv) sv.onchange = (ev) => this.e.setSetting('voice', ev.target.checked);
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
