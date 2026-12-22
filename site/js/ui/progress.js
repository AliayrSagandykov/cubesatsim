// UI, part 5: the top bar — chapter and step progress, the drawer with the list of steps.
// Styles: css/topbar.css.
// Must not decide which step can be reached: engine.canReach does.
import { t } from '../i18n.js';
import { CHAPTERS, STEPS } from '../data/index.js';
import { pauseClock, resumeClock } from '../clock.js';
import { $, h, esc } from './dom.js';
import { UIMenu } from './menu.js';

export class UIProgress extends UIMenu {
  renderProgress() {
    const e = this.e;
    if (e.mode !== 'guided') return;
    const cur = STEPS[e.stepIdx];
    const p = $('#progress');
    const ci = CHAPTERS.findIndex((c) => c.id === cur.ch);
    // satellite silhouette that fills chapter by chapter (bottom = first chapter)
    const segs = CHAPTERS.map((ch, i) => {
      const st = STEPS.filter((s) => s.ch === ch.id && e.stepVisible(s));
      const k = st.indexOf(cur) + (e.stepDone ? 1 : 0);
      return i < ci ? 1 : i > ci ? 0 : Math.max(0, k) / Math.max(1, st.length);
    });
    const n = segs.length,
      H = 40,
      hh = (H - 4) / n;
    const bars = segs
      .map((v, i) => {
        const y = H - 2 - (i + 1) * hh;
        return `<rect x="5" y="${(y + 0.6).toFixed(1)}" width="18" height="${(hh - 1.2).toFixed(1)}" rx="1.2" fill="rgba(185,198,255,.18)"/><rect x="5" y="${(y + 0.6).toFixed(1)}" width="${(18 * v).toFixed(1)}" height="${(hh - 1.2).toFixed(1)}" rx="1.2" fill="${v >= 1 ? 'var(--ok)' : 'var(--act)'}"/>`;
      })
      .join('');
    p.querySelector('.pg-ch').innerHTML =
      `<svg class="pg-sat" viewBox="0 0 28 44" aria-hidden="true"><rect x="3" y="1" width="22" height="40" rx="3" fill="none" stroke="#B9C6FF" stroke-width="1.6"/>${bars}<path d="M14 1v-1" stroke="var(--act)"/></svg><span class="pg-txt"><small>${esc(t('ui.chapterOf'))} ${ci + 1} / ${n}</small>${esc(t('ch.' + cur.ch))}</span>`;
    p.setAttribute('aria-label', t('ui.chapters') + ': ' + t('ch.' + cur.ch));
    p.querySelector('.pg-bar').innerHTML = '';
  }
  toggleDrawer(force) {
    const r = $('#rail');
    const on = force ?? !r.classList.contains('open');
    r.classList.toggle('open', on);
    if (on) this.renderRail();
    on ? pauseClock('drawer') : resumeClock('drawer');
    this.syncLayers();
  }
  renderRail() {
    const e = this.e;
    const rail = $('#rail');
    const cur = STEPS[e.stepIdx];
    rail.innerHTML = `<div class="rail-h">${esc(t('ui.chapters'))}</div><div class="rule"></div><button class="iconbtn rail-x" aria-label="${esc(t('ui.close'))}"><svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
    rail.querySelector('.rail-x').onclick = () => this.toggleDrawer(false);
    CHAPTERS.forEach((ch) => {
      const steps = STEPS.map((s, i) => ({ s, i })).filter((x) => x.s.ch === ch.id && e.stepVisible(x.s));
      const reach = e.canReach(steps[0].i);
      const div = h('div', 'ch' + (ch.id === cur.ch ? ' current' : '') + (reach ? '' : ' locked'));
      const btn = h('button');
      btn.disabled = !reach;
      btn.innerHTML = `<span class="chname">${esc(t('ch.' + ch.id))}</span><span class="dots">${steps.map(({ i }) => `<i class="${i < e.G.maxIdx || (i === e.stepIdx && e.stepDone) ? 'done' : i === e.stepIdx ? 'cur' : ''}"></i>`).join('')}</span>`;
      btn.onclick = () => {
        this.openCh = this.openCh === ch.id ? null : ch.id;
        this.renderRail();
      };
      div.appendChild(btn);
      if (this.openCh === ch.id || (this.openCh === undefined && ch.id === cur.ch)) {
        const ul = h('ul', 'steps');
        for (const { s, i } of steps) {
          const li = h('li');
          const b = h('button', i === e.stepIdx ? 'cur' : i < e.G.maxIdx ? 'done' : '');
          b.innerHTML = `<span class="smk"></span><span>${esc(t('s.' + s.id + '.t'))}</span>`;
          b.disabled = !e.canReach(i);
          b.onclick = () => {
            this.toggleDrawer(false);
            e.goto(i);
          };
          li.appendChild(b);
          ul.appendChild(li);
        }
        div.appendChild(ul);
      }
      rail.appendChild(div);
    });
  }
}
