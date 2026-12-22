// v5 handbook («Справочник»): tools, parts & terms, safety rules. A pop-up over the game (full-screen on phones);
// while it is open the game clock and the coach are paused, and closing it returns to exactly the same state.
// The card texts are strings/handbook.js; the pictures are drawn here. Must not change progress.
import { t, has } from './i18n.js';
import { pauseClock, resumeClock, isPaused } from './clock.js';
import { safetyRules, safetySVG } from './safety_art.js';

export const HB_TOOLS = ['iron', 'solder', 'flux', 'stripper', 'cutters', 'driver', 'mm', 'hand'];
export const HB_PARTS = [
  'header',
  'module',
  'esp32',
  'sd',
  'lora',
  'gps',
  'reg',
  'cap',
  'bms',
  'dcdc',
  'cell',
  'switch',
  'jack',
  'jumpers',
];
export const HB_TERMS = ['soldering', 'tinning', 'polarity', 'short', 'i2c', 'spi', 'uart'];
const BUS = new Set(['i2c', 'spi', 'uart']);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export class Handbook {
  constructor(e, icons) {
    this.e = e;
    this.icons = icons;
    this.open = false;
    const app = document.getElementById('app');
    app.insertAdjacentHTML(
      'beforeend',
      '<div id="hbBack" class="hidden"></div><section id="hbPop" class="panel hidden" role="dialog" aria-modal="true"></section>',
    );
    this.el = document.getElementById('hbPop');
    this.back = document.getElementById('hbBack');
    this.back.addEventListener('click', () => this.close());
    for (const ev of ['pointerdown', 'pointerup', 'click', 'wheel'])
      this.el.addEventListener(ev, (x) => x.stopPropagation());
  }
  terms() {
    return HB_TERMS.filter((k) => this.e.level !== 'easy' || !BUS.has(k));
  }
  // open({tab:'tools'|'parts'|'safety', id})
  show({ tab = 'tools', id = null } = {}) {
    const e = this.e;
    if (!this.open) {
      this.open = true;
      this.ownClock = !isPaused();
      if (this.ownClock) pauseClock();
      e.coach.pause?.();
      this.focusBack = document.activeElement;
    }
    this.tab = tab;
    this.id = id;
    this.render();
    this.el.classList.remove('hidden');
    this.back.classList.remove('hidden');
    this.place();
    this.el.querySelector('.hb-x')?.focus({ preventScroll: true });
  }
  close() {
    if (!this.open) return;
    const e = this.e;
    this.open = false;
    this.el.classList.add('hidden');
    this.back.classList.add('hidden');
    this.el.innerHTML = '';
    if (this.ownClock) resumeClock();
    if (!e.paused) e.coach.resume?.();
    e.lastActivity = Math.max(e.lastActivity || 0, 0);
    try {
      this.focusBack?.focus?.({ preventScroll: true });
    } catch (x) {
      /* */
    }
    this.onClose?.();
    this.onClose = null;
    e.stage.dirty = true;
  }
  // layout: centred card on desktop/tablet, full screen on phones; scales with --ui
  place() {
    if (!this.open) return;
    const vw = innerWidth,
      vh = innerHeight;
    const u = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui')) || 14;
    const phone = vw < 700 || vh < 480;
    const pad = phone ? 0 : Math.max(12, u);
    const w = phone ? vw : Math.min(vw - 2 * pad, Math.round(u * 50));
    const hh = phone ? vh : Math.min(vh - 2 * pad, Math.round(u * 44));
    Object.assign(this.el.style, {
      position: 'fixed',
      left: Math.round((vw - w) / 2) + 'px',
      top: Math.round((vh - hh) / 2) + 'px',
      width: w + 'px',
      height: hh + 'px',
      right: 'auto',
      bottom: 'auto',
      maxWidth: 'none',
      maxHeight: 'none',
    });
    this.el.classList.toggle('full', phone);
  }
  render() {
    const T = (k) => esc(t(k));
    const tabs = ['tools', 'parts', 'safety'];
    let body = '';
    if (this.id && this.tab === 'tools') body = this.toolCard(this.id);
    else if (this.id && this.tab === 'parts') body = this.partCard(this.id);
    else if (this.tab === 'tools')
      body = `<div class="hb-grid">${HB_TOOLS.map((k) => `<button class="hb-item" data-id="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${this.icons[k] || ''}</svg><span>${T('tool.' + k)}</span></button>`).join('')}</div>`;
    else if (this.tab === 'parts')
      body = `<h4 class="hb-sub">${T('hb.parts')}</h4><div class="hb-list">${HB_PARTS.map((k) => `<button class="hb-row" data-id="${k}">${T('hb.part.' + k + '.n')}</button>`).join('')}</div><h4 class="hb-sub">${T('hb.terms')}</h4><div class="hb-list">${this.terms()
        .map((k) => `<button class="hb-row" data-id="t:${k}">${T('hb.term.' + k + '.n')}</button>`)
        .join('')}</div>`;
    else
      body = `<div class="hb-safety">${safetyRules(this.e.level)
        .map(
          (k) =>
            `<div class="hb-rule">${safetySVG(k)}<div><b>${T('sf.' + k + '.t')}</b><p>${T('sf.' + k)}</p></div></div>`,
        )
        .join('')}<p class="hb-note">${T('hb.safety.again')}</p></div>`;
    this.el.innerHTML = `<div class="hb-top"><h2>${T('hb.title')}</h2><button class="iconbtn hb-x" aria-label="${T('hb.close')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="hb-tabs" role="tablist">${tabs.map((k) => `<button role="tab" class="hb-tab" data-tab="${k}" aria-selected="${k === this.tab}">${T('hb.tab.' + k)}</button>`).join('')}</div>
      <div class="hb-body">${this.id ? `<button class="btn ghost small hb-backbtn">${T('hb.back')}</button>` : ''}${body}</div>`;
    this.el.querySelector('.hb-x').onclick = () => {
      this.e.audio.click();
      this.close();
    };
    this.el.querySelectorAll('.hb-tab').forEach(
      (b) =>
        (b.onclick = () => {
          this.e.audio.click();
          this.tab = b.dataset.tab;
          this.id = null;
          this.render();
        }),
    );
    this.el.querySelectorAll('[data-id]').forEach(
      (b) =>
        (b.onclick = () => {
          this.e.audio.click();
          this.id = b.dataset.id;
          this.render();
        }),
    );
    const bb = this.el.querySelector('.hb-backbtn');
    if (bb)
      bb.onclick = () => {
        this.e.audio.click();
        this.id = null;
        this.render();
      };
    this.el.querySelector('.hb-body').scrollTop = 0;
  }
  toolCard(k) {
    const T = (x) => esc(t(x));
    const sec = (f) => (has(`hb.tool.${k}.${f}`) ? `<h4>${T('hb.' + f)}</h4><p>${T(`hb.tool.${k}.${f}`)}</p>` : '');
    return `<article class="hb-card" data-card="tool:${k}"><div class="hb-pic"><svg viewBox="0 0 24 24" aria-hidden="true">${this.icons[k] || ''}</svg></div><h3>${T('tool.' + k)}</h3>${sec('what')}${sec('for')}${sec('use')}${sec('safe')}</article>`;
  }
  partCard(id) {
    const T = (x) => esc(t(x));
    if (id.startsWith('t:')) {
      const k = id.slice(2);
      return `<article class="hb-card" data-card="term:${k}"><h3>${T('hb.term.' + k + '.n')}</h3><p>${T('hb.term.' + k + '.what')}</p></article>`;
    }
    return `<article class="hb-card" data-card="part:${id}"><h3>${T('hb.part.' + id + '.n')}</h3><p>${T('hb.part.' + id + '.what')}</p></article>`;
  }
}
