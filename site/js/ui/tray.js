// UI, part 8: the tray with parts — tiles, pages, dragging a part out, turning it over.
// Styles: css/toolbar.css.
// Must not know whether a part fits: it only reports the drop to the action (actions/place.js).
import { t } from '../i18n.js';
import { $, h, esc } from './dom.js';
import { UIToolbar } from './toolbar.js';

export class UITray extends UIToolbar {
  nudgeTray() {
    $('#tray').animate?.(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }],
      { duration: 400, iterations: 2 },
    );
  }
  setTray(items, onSelect, onDrop, onFlip) {
    const tr = $('#tray');
    if (!items) {
      tr.classList.add('hidden');
      tr.innerHTML = '';
      this.trayN = 0;
      this.layout();
      return;
    }
    const same = this._trayIds === items.map((x) => x.id).join('|');
    this._trayIds = items.map((x) => x.id).join('|');
    if (!same) this.trayPage = 0;
    tr.classList.remove('hidden');
    tr.innerHTML = '';
    this.trayN = items.length;
    tr.setAttribute('aria-label', t('ui.parts'));
    const prev = h('button', 'tr-nav tr-prev', '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>');
    prev.setAttribute('aria-label', '◀');
    const next = h('button', 'tr-nav tr-next', '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>');
    next.setAttribute('aria-label', '▶');
    const list = h('div', 'tr-items');
    const ind = h('div', 'tr-ind');
    prev.onclick = () => {
      this.trayPage = Math.max(0, this.trayPage - 1);
      this.applyTrayPage();
    };
    next.onclick = () => {
      this.trayPage = Math.min((this.L?.tray.pages || 1) - 1, this.trayPage + 1);
      this.applyTrayPage();
    };
    tr.onwheel = (ev) => {
      if (Math.abs(ev.deltaY) + Math.abs(ev.deltaX) < 20) return;
      ev.preventDefault();
      (ev.deltaY + ev.deltaX > 0 ? next : prev).click();
    };
    let sx0 = null;
    tr.addEventListener(
      'touchstart',
      (ev) => {
        sx0 = ev.touches[0].clientX;
      },
      { passive: true },
    );
    tr.addEventListener('touchend', (ev) => {
      if (sx0 == null) return;
      const dx = ev.changedTouches[0].clientX - sx0;
      sx0 = null;
      if (Math.abs(dx) > 50 && !this._dragging) (dx < 0 ? next : prev).click();
    });
    tr.append(prev, list, next, ind);
    for (const it of items) {
      const b = h('button', 'part' + (it.used ? ' used' : ''));
      b.disabled = !!it.used;
      b.setAttribute('aria-pressed', it.sel ? 'true' : 'false');
      b.innerHTML = `<span class="sw" style="background:${it.sw}"></span><span class="pn">${esc(it.name)}</span>${it.pol ? `<span class="pol">${esc(it.pol)}</span>` : ''}`;
      if (it.flip && !it.used) {
        const f = h('span', 'flip', esc(t('ui.flipCell')));
        b.appendChild(f);
      }
      b.addEventListener('pointerdown', (ev) => {
        if (it.used) return;
        ev.preventDefault();
        const sx = ev.clientX,
          sy = ev.clientY;
        let ghost = null;
        const id = ev.pointerId;
        const mv = (m) => {
          if (m.pointerId !== id) return;
          if (!ghost && Math.hypot(m.clientX - sx, m.clientY - sy) > 10) {
            this._dragging = true;
            ghost = h('div', 'part', b.innerHTML);
            ghost.style.cssText =
              'position:fixed;pointer-events:none;z-index:var(--z-drag);opacity:.9;transform:translate(-50%,-50%)';
            document.body.appendChild(ghost);
          }
          if (ghost) {
            ghost.style.left = m.clientX + 'px';
            ghost.style.top = m.clientY + 'px';
          }
        };
        const up = (u) => {
          if (u.pointerId !== id) return;
          this._dragging = false;
          window.removeEventListener('pointermove', mv);
          window.removeEventListener('pointerup', up);
          window.removeEventListener('pointercancel', up);
          if (this.top || !b.isConnected) return ghost?.remove(); // a window opened (or the step changed) during the drag
          if (ghost) {
            ghost.remove();
            const r = $('#gl').getBoundingClientRect();
            if (u.clientX >= r.left && u.clientX <= r.right && u.clientY >= r.top && u.clientY <= r.bottom)
              onDrop?.(it.id, u.clientX - r.left, u.clientY - r.top);
          } else if (it.flip && it.sel && u.target.closest('.flip')) onFlip?.(it.id);
          else {
            this.e.audio.click();
            onSelect?.(it.id);
          }
        };
        window.addEventListener('pointermove', mv);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
      });
      b.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          onSelect?.(it.id);
        }
      });
      list.appendChild(b);
    }
    this.layout();
    this.applyTrayPage();
  }
  // the tile of a part; turns the tray to its page
  trayTile(i) {
    const b = document.querySelectorAll('#tray .part')[i];
    if (b?.hidden) {
      this.trayPage = Math.floor(i / Math.max(1, this.L?.tray?.perPage || 1));
      this.applyTrayPage();
    }
    return b || null;
  }
  applyTrayPage() {
    const tr = $('#tray');
    const T = this.L?.tray;
    if (!T || !tr.firstChild) return;
    const tiles = [...tr.querySelectorAll('.part')];
    const per = Math.max(1, T.perPage || tiles.length);
    const pages = Math.max(1, Math.ceil(tiles.length / per));
    this.trayPage = Math.min(this.trayPage || 0, pages - 1);
    // keep the selected part visible
    const sel = tiles.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    if (sel >= 0 && this._lastSel !== sel) {
      this.trayPage = Math.floor(sel / per);
      this._lastSel = sel;
    }
    tiles.forEach((b, i) => {
      b.hidden = Math.floor(i / per) !== this.trayPage;
    });
    const paged = pages > 1;
    tr.classList.toggle('paged', paged);
    tr.querySelector('.tr-prev').disabled = !paged || this.trayPage === 0;
    tr.querySelector('.tr-next').disabled = !paged || this.trayPage >= pages - 1;
    tr.querySelector('.tr-ind').innerHTML = paged
      ? Array.from({ length: pages }, (_, i) => `<i class="${i === this.trayPage ? 'on' : ''}"></i>`).join('')
      : '';
    tr.style.setProperty('--cols', T.perRow || tiles.length);
  }
}
