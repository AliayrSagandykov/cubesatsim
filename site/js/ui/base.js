// UI, part 1: finds and fills the fixed page elements once, language of the fixed texts, which areas a mode shows.
// Must not contain game rules: the UI asks the engine (this.e) and shows the answer.
// The elements themselves are in site/index.html.
import { t, getLang } from '../i18n.js';
import { TOOLS } from '../data/index.js';
import { Handbook } from '../handbook.js';
import { ViewCube } from '../viewcube.js';
import { $, h, ICON } from './dom.js';

export class UIBase {
  constructor(eng) {
    this.e = eng;
    this.toastT = null;
  }
  build() {
    document.querySelectorAll('.langs button').forEach(
      (b) =>
        (b.onclick = () => {
          this.e.audio.click();
          this.e.setLang(b.dataset.lang);
        }),
    );
    $('#btnInspect').onclick = () => {
      this.e.audio.click();
      this.e.toggleInspect();
    };
    $('#btnPause').onclick = () => {
      this.e.audio.click();
      this.e.pause();
    };
    $('#btnSound').onclick = () => {
      this.e.setSetting('sound', !this.e.state.settings.sound);
      this.e.audio.click();
    };
    $('#progress').onclick = () => {
      this.e.audio.click();
      this.toggleDrawer();
    };
    $('#btnNext').onclick = () => {
      this.e.audio.unlock();
      if (this.e.nextTapped()) this.e.audio.click();
    };
    // v4 zones: the right step card is gone; its body becomes the action-controls panel, questions become pop-ups
    const app = $('#app');
    const add = (html) => {
      app.insertAdjacentHTML('beforeend', html);
      return app.lastElementChild;
    };
    const panel = add('<aside id="actPanel" class="panel hidden" aria-live="polite"></aside>');
    panel.appendChild($('#cardBody'));
    $('#card').classList.add('gone');
    $('#stage').insertBefore(h('div', null), $('#labels')).id = 'spot';
    add('<div id="shield" class="hidden"></div>');
    add('<section id="askPop" class="panel hidden" role="dialog" aria-modal="true"></section>');
    this.buildAsk();
    add('<section id="helpPop" class="panel hidden" role="dialog" aria-modal="true"></section>');
    add(
      '<div id="titleCard" class="hidden" aria-hidden="true"><div class="tc-e"></div><div class="tc-rule"></div><div class="tc-t"></div></div>',
    );
    add(
      '<div id="ptr" class="hidden" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M14 4c2 0 3 1.5 3 3.5V19l1.5-.5V12c0-2 3-2 3 0v6.5l1.4-.3V14c0-2 3-2 3 0v5l1.2-.2V17c0-2 3-2 3 0v9c0 6-4 11-10 11h-1c-4 0-6-2-8-5l-5-8c-1-2 1.5-3.5 3-2l3 3.5V7.5C11 5.5 12 4 14 4z" fill="#fff" stroke="#0a1245" stroke-width="2" stroke-linejoin="round"/></svg><i class="ring"></i></div>',
    );
    const cb = this.e.coach.el;
    cb.querySelector('.c-back').onclick = (ev) => {
      ev.stopPropagation();
      this.e.audio.click();
      this.e.back();
    };
    cb.querySelector('.c-hint').onclick = (ev) => {
      ev.stopPropagation();
      this.e.audio.click();
      this.e.hint();
    };
    cb.querySelector('.c-help').onclick = (ev) => {
      ev.stopPropagation();
      this.e.audio.click();
      this.helpPop(true);
    };
    window.addEventListener('resize', () => this.layout(true));
    window.visualViewport?.addEventListener('resize', () => this.layout(true));
    // v5 handbook: top-bar book button, "?" pop-up, pause menu, tools step, pill link, tool long-press / right-click / "i"
    this.hb = new Handbook(this.e, ICON);
    const book = h(
      'button',
      'iconbtn',
      '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M8 7h8M8 10.5h6"/></svg>',
    );
    book.id = 'btnBook';
    book.dataset.ia = 'hb.open';
    $('#btnInspect').before(book);
    book.onclick = () => {
      this.e.audio.click();
      this.openHandbook();
    };
    window.addEventListener('resize', () => this.hb.place());
    this.vc = new ViewCube(this.e);
    this.watchFocus();
    const tb = $('#toolbar');
    tb.innerHTML = '';
    TOOLS.forEach((id, i) => {
      const b = h('button', 'tool');
      b.dataset.tool = id;
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg><span class="k">${i + 1}</span><span class="tooltip"></span>`;
      b.onclick = () => {
        if (b._lp) {
          b._lp = false;
          return;
        }
        this.e.audio.click();
        this.e.selectTool(id);
      };
      b.addEventListener('contextmenu', (ev) => {
        ev.preventDefault();
        this.openHandbook({ tab: 'tools', id });
      });
      b.addEventListener('pointerdown', (ev) => {
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        clearTimeout(b._lpT);
        b._lp = false;
        b._lpT = setTimeout(() => {
          b._lp = true;
          this.openHandbook({ tab: 'tools', id });
        }, 600);
      });
      for (const x of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(x, () => clearTimeout(b._lpT));
      b.addEventListener('keydown', (ev) => {
        if (ev.key === 'i' || ev.key === 'I') {
          ev.preventDefault();
          ev.stopPropagation();
          this.openHandbook({ tab: 'tools', id });
        }
      });
      tb.appendChild(b);
    });
    // a soft click for every in-page button (sound starts on the first gesture)
    // the audio context is unlocked by EVERY first gesture anywhere on the page, not only the canvas
    for (const ev of ['pointerdown', 'keydown', 'touchend'])
      document.addEventListener(ev, () => this.e.audio.unlock(), { capture: true });
    this.applyLang();
  }
  applyLang() {
    const cb = this.e.coach.el;
    cb.querySelector('.c-back').textContent = t('ui.back');
    document.querySelectorAll('.c-hint span').forEach((x) => (x.textContent = t('ui.hint')));
    this.hintDots();
    cb.querySelector('.c-help').setAttribute('aria-label', t('ui.more'));
    document.querySelectorAll('[data-i]').forEach((el) => {
      el.textContent = t(el.dataset.i);
    });
    document.querySelectorAll('[data-ia]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.ia));
    });
    document
      .querySelectorAll('.langs button')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === getLang() ? 'true' : 'false'));
    document.querySelectorAll('.tool').forEach((b) => {
      const n = b.dataset.tool === 'solder' ? t('tool.solderTip') : t('tool.' + b.dataset.tool);
      b.querySelector('.tooltip').textContent = n;
      b.setAttribute('aria-label', n);
    });
    const snd = this.e.state.settings.sound;
    $('#btnSound').setAttribute('aria-pressed', snd ? 'true' : 'false');
    $('#btnSound').setAttribute('aria-label', t(snd ? 'ui.soundOn' : 'ui.soundOff'));
  }
  setMode(mode) {
    const app = $('#app');
    app.dataset.mode = mode;
    const g = mode === 'guided',
      sb = mode === 'sandbox',
      m = mode === 'menu';
    $('#progress').classList.toggle('hidden', !g);
    $('#card').classList.add('hidden');
    $('#dock').classList.toggle('hidden', m);
    $('#btnPause').classList.toggle('hidden', m);
    this.updateNext(true);
    $('#btnInspect').classList.toggle('hidden', m);
    $('#sbxPanel').classList.toggle('hidden', !(sb && !this.e.sbxTask));
    $('#menu').classList.toggle('hidden', !m);
    if (m) {
      $('#titleCard').className = 'hidden';
      this.hidePointer?.();
    }
    if (!g) this.toggleDrawer(false);
    this.e.coach.show(!m);
    this.layout(true);
    this.syncLayers();
  }
}
