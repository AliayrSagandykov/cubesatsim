// UI, last part: pop-ups — help, handbook, information about a part, short messages.
// This class has all the parts above it: base → zones → menu → progress → dock → toolbar → tray → panels.
// Styles: css/popups.css. The handbook itself: handbook.js.
import { t } from '../i18n.js';
import { STEPS } from '../data/index.js';
import { DIAGRAMS, TALK_TITLES } from '../diagrams.js';
import { $, h, esc, CHECK } from './dom.js';
import { UIPanels } from './panels.js';

export class UI extends UIPanels {
  // "?" pop-up: everything the old card held — why, details, diagram, video time code, checklist, Back / Hint
  helpPop(on) {
    const e = this.e;
    const p = $('#helpPop');
    if (!on) {
      p.classList.add('hidden');
      $('#shield').classList.add('hidden');
      this.layout();
      return;
    }
    const s = STEPS[e.stepIdx];
    p.innerHTML = '';
    const top = h('div', 'hp-top');
    top.innerHTML = `<div class="eyebrow">${esc(e.mode === 'sandbox' ? t('sbx.title') : t('ch.' + s.ch))}</div><h2 class="title">${esc(t('s.' + s.id + '.t'))}</h2>`;
    const x = h(
      'button',
      'iconbtn hp-x',
      '<svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    );
    x.setAttribute('aria-label', t('ui.close'));
    x.onclick = () => this.helpPop(false);
    top.appendChild(x);
    p.appendChild(top);
    const sc = h('div', 'hp-body');
    p.appendChild(sc);
    if (s.video)
      sc.appendChild(
        h(
          'div',
          'chiprow',
          `<span class="chip video"><svg viewBox="0 0 16 16"><rect x="1.5" y="3" width="13" height="10" rx="2"/><path d="M6.5 6v4l3.5-2z"/></svg>${esc(t('ui.inVideo'))} · ${s.video}</span>`,
        ),
      );
    sc.appendChild(h('p', 'text', esc(t('s.' + s.id + '.x'))));
    if (e.hasKey('s.' + s.id + '.warn')) sc.appendChild(h('div', 'warn', esc(t('s.' + s.id + '.warn'))));
    const easy = e.level === 'easy';
    const BUS = ['spi', 'i2c', 'inter', 'pins'];
    if (s.diagram && !(easy && BUS.includes(s.diagram))) {
      const d = h('div', 'diagram');
      d.innerHTML = s.diagram === 'pwrver' ? DIAGRAMS.pwrver(e.world.ws.flags.version) : DIAGRAMS[s.diagram]();
      sc.appendChild(d);
    }
    for (const k of easy ? [] : s.talk || []) {
      const d = h('details', 'talk');
      d.innerHTML = `<summary>${esc(t('ui.talk'))} · ${esc(t(TALK_TITLES[k]))}</summary><div class="diagram" style="margin-top:4px">${DIAGRAMS[k]()}</div>`;
      sc.appendChild(d);
    }
    if (e.hasKey('s.' + s.id + '.w'))
      sc.appendChild(h('p', 'text', `<b>${esc(t('ui.why'))}</b> ${esc(t('s.' + s.id + '.w'))}`));
    const ul = h('ul', 'checklist');
    e.defs.forEach((a, i) => {
      if (a.type === 'info') return;
      const ac = e.actions[i];
      const its = ac ? ac.checklist() : [{ text: e.defPrompt(s, a), state: 'todo' }];
      for (const it of its) {
        const state = i < e.actionIdx || e.stepDone ? 'done' : i > e.actionIdx ? 'todo' : it.state;
        const li = h('li', state);
        li.innerHTML = `<span class="box">${state === 'done' ? CHECK : ''}</span><span>${esc(it.text)}</span>${it.count ? `<span class="cnt">${esc(it.count)}</span>` : ''}`;
        ul.appendChild(li);
      }
    });
    if (ul.children.length) sc.appendChild(ul);
    if (s.id === 'wrap-power')
      sc.appendChild(h('p', 'text', `<b>${esc(t('ui.troubleTitle'))}.</b> ${esc(t('ui.trouble'))}`));
    const row = h('div', 'btnrow');
    const back = h('button', 'btn ghost small', esc(t('ui.back')));
    back.disabled = e.mode !== 'guided' || e.prevIdx(e.stepIdx) === e.stepIdx;
    back.onclick = () => {
      this.helpPop(false);
      e.back();
    };
    const hint = h('button', 'btn ghost small', esc(t('ui.hint')));
    hint.onclick = () => {
      this.helpPop(false);
      e.hint();
    };
    const rec = h('button', 'btn ghost small', esc(t('ui.recentre')));
    rec.onclick = () => {
      this.helpPop(false);
      e.cam.recentre();
    };
    const hbb = h('button', 'btn ghost small hp-book', esc(t('hb.title')));
    hbb.onclick = () => {
      this.helpPop(false);
      this.openHandbook();
    };
    row.append(back, hint, rec, hbb);
    p.appendChild(row);
    p.classList.remove('hidden');
    $('#shield').classList.remove('hidden');
    this.layout();
  }
  openHandbook(opts = {}) {
    this.hidePointer?.();
    this.hb.show(opts);
  }
  toast(text, kind = 'info') {
    if (kind !== 'good') {
      this.e.say(text, kind === 'bad' ? 'concerned' : 'thinking');
      return;
    }
    const el = $('#toast');
    el.textContent = text;
    el.className = 'show ' + kind;
    clearTimeout(this.toastT);
    this.toastT = setTimeout(() => {
      el.className = '';
    }, 2600);
  }
  infoPop(title, lines, from, to) {
    const p = $('#infoPop');
    p.className = 'panel';
    p.innerHTML = `<button class="iconbtn x" aria-label="${esc(t('ui.close'))}"><svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h4>${esc(title)}</h4>${from ? `<div class="ft">${esc(from)} → ${esc(to)}</div>` : ''}${lines.map((l) => `<p>${esc(l)}</p>`).join('')}`;
    p.querySelector('.x').onclick = () => this.hidePop();
  }
  hidePop() {
    $('#infoPop').className = 'hidden';
    this.e.clearInspectSel?.();
  }
}
