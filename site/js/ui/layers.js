// UI, part 3: which window lies on top. One list from top to bottom; the stacking order itself is css/base.css (--z-*).
// Everything under the top window is inert (no clicks, no keys, no Tab) and one shared scrim lies directly below it.
// Keeps the focus: into a window when it opens, back to where it was when it closes.
// To add a window: a line in LAYERS, a --z-* for it, and syncLayers() when it opens or closes.
import { $ } from './dom.js';
import { UIZones } from './zones.js';

const shown = (sel) => !$(sel).classList.contains('hidden');
// id · is it open? · elements that stay alive while it is on top · the window itself (focus, Tab) · how it is closed
const LAYERS = [
  { id: 'modal', open: () => shown('#modal'), live: ['modal'], el: '#modal', close: (ui) => ui.modalClose?.() },
  {
    id: 'handbook',
    open: (ui) => ui.hb?.open && $('#app').dataset.hb === 'over',
    live: ['hbPop', 'shield'],
    el: '#hbPop',
    close: (ui) => ui.hb.close(),
  },
  { id: 'pause', open: (ui) => ui.e.paused, live: ['pauseOv'], el: '#pauseOv' },
  { id: 'menu', open: (ui) => ui.e.mode === 'menu', live: ['menu', 'topbar'], el: '#menu' },
  {
    id: 'handbook-play',
    open: (ui) => ui.hb?.open,
    live: ['hbPop', 'shield'],
    el: '#hbPop',
    close: (ui) => ui.hb.close(),
  },
  {
    id: 'help',
    open: () => shown('#helpPop'),
    live: ['helpPop', 'shield'],
    el: '#helpPop',
    close: (ui) => ui.helpPop(false),
  },
  {
    id: 'drawer',
    open: () => $('#rail').classList.contains('open'),
    live: ['rail', 'shield'],
    el: '#rail',
    close: (ui) => ui.toggleDrawer(false),
  },
  { id: 'ask', open: () => shown('#askPop'), live: ['askPop', 'shield', 'topbar', 'ptr'], el: '#askPop' },
];
export const FOCUSABLE =
  'button:not(:disabled), input:not(:disabled), summary, a[href], [tabindex]:not([tabindex="-1"])';
export const visible = (el) =>
  !!el && el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';

export class UILayers extends UIZones {
  // id of the top window, '' while the game itself is on top
  get top() {
    return LAYERS.find((l) => l.open(this))?.id || '';
  }
  layer(id = this.top) {
    return LAYERS.find((l) => l.id === id) || null;
  }
  // Escape, a click beside the window: closes the top window if it can be closed
  closeTop() {
    const l = this.layer();
    if (!l?.close) return false;
    l.close(this);
    return true;
  }
  syncLayers() {
    const app = $('#app');
    const id = this.top;
    const prev = app.dataset.top || '';
    if (id === prev && app.dataset.top !== undefined) return;
    app.dataset.top = id;
    const l = this.layer(id);
    for (const el of app.children) el.toggleAttribute('inert', !!l && !l.live.includes(el.id));
    $('#shield').classList.toggle('hidden', !l || id === 'menu');
    if (id) this.hidePointer?.();
    this.focusLayer(id);
  }
  // the focus follows the top window; each window remembers what was focused in it
  focusLayer(id) {
    const box = id ? $(this.layer(id).el) : null;
    const inside = (el) => visible(el) && !el.closest('[inert]') && !el.disabled && (!box || box.contains(el));
    const a = document.activeElement;
    if (a && a !== document.body && inside(a)) return;
    const was = (this._focus ||= {})[id];
    const back = was && (inside(was) ? was : was.id ? document.getElementById(was.id) : null);
    const to = inside(back)
      ? back
      : box
        ? [...box.querySelectorAll('.primary, ' + FOCUSABLE)].find((el) => inside(el) && !el.matches('.ak-hint'))
        : null;
    // in a row of choices the chosen one, not the first
    const pick = to?.closest('.seg, .lvcards')?.querySelector('[aria-pressed="true"], .cur');
    if (to) (pick || to).focus({ preventScroll: true });
    else a?.blur?.();
  }
  watchFocus() {
    document.addEventListener('focusin', (ev) => {
      const l = LAYERS.find((x) => ev.target.closest?.(x.el));
      (this._focus ||= {})[l ? (l.id === 'handbook' && $('#app').dataset.hb === 'play' ? 'handbook-play' : l.id) : ''] =
        ev.target;
    });
    $('#shield').onclick = () => this.closeTop();
  }
  focusIn(id) {
    const a = document.activeElement;
    return !!a && a !== document.body && a.id !== this.layer(id)?.el.slice(1) && !!$(this.layer(id)?.el)?.contains(a);
  }
  // the one yellow button on the screen (in the top window, or in the game); null when there is none or more than one
  primary() {
    const l = this.layer();
    const all = [...(l ? $(l.el) : $('#app')).querySelectorAll('.btn.primary, .m-btn.primary, .nextbtn:not(.locked)')];
    const on = all.filter((b) => visible(b) && !b.disabled && !b.closest('[inert]'));
    return on.length === 1 ? on[0] : null;
  }
  // Tab stays inside the top window
  trapTab(ev) {
    const l = this.layer();
    if (!l) return;
    const els = [...$(l.el).querySelectorAll(FOCUSABLE)].filter(visible);
    if (l.id === 'menu') els.push(...[...$('#topbar').querySelectorAll(FOCUSABLE)].filter(visible));
    if (!els.length) return;
    const i = els.indexOf(document.activeElement);
    const j = i < 0 ? 0 : i + (ev.shiftKey ? -1 : 1);
    if (i >= 0 && j >= 0 && j < els.length) return; // the browser moves on by itself
    ev.preventDefault();
    els[(j + els.length) % els.length].focus();
  }
}
