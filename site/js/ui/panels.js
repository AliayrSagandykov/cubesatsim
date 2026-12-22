// UI, part 9: the side panels — the step card (with telemetry, diagram, summary), free build list, Inspect.
// Styles: css/panels.css. The buttons inside the card belong to the action (its widget()).
// Must not change the world: it calls the engine.
import { t, getLang, has as hasKey } from '../i18n.js';
import { CHAPTERS, STEPS, SANDBOX, SANDBOX_CATS } from '../data/index.js';
import { DIAGRAMS } from '../diagrams.js';
import { NET_FILTERS, CONFIG } from '../config.js';
import { $, h, esc, CHECK, LOCK } from './dom.js';
import { UITray } from './tray.js';

export class UIPanels extends UITray {
  renderCard() {
    const e = this.e;
    const body = $('#cardBody');
    if (e.mode === 'menu') return;
    if (e.inspect) {
      body.innerHTML = '';
      this.inspectCard(body);
      this.layout();
      return;
    }
    const s = STEPS[e.stepIdx];
    const keep = body.scrollTop;
    const act = e.actions[e.actionIdx];
    const def = e.defs[e.actionIdx];
    const items = act ? act.checklist() : [];
    const cur = items.find((x) => x.state === 'cur') || items[0];
    // objective (the ONE current task) lives in the coach's compact form
    if (e.stepDone) e.coach.setObjective(s.final ? t('s.' + s.id + '.t') : t('ui.stepDone'), '');
    else if (cur && def?.type !== 'info') e.coach.setObjective(cur.text, cur.count);
    else e.coach.setObjective(t('s.' + s.id + '.t'), '');
    e.coach.setObjAction(!e.stepDone && act && !act.doneFlag && act.objAction ? act.objAction() : null);
    e.coach.setObjInfo(
      !e.stepDone && act && !act.doneFlag && e.pillTool === e.actionIdx + ':' + e.stepIdx ? e.pillToolId : null,
    );
    e.coach.el.querySelector('.c-back').disabled = e.mode !== 'guided' || e.prevIdx(e.stepIdx) === e.stepIdx;
    e.coach.el.classList.toggle('sbx', e.mode === 'sandbox');
    // action controls (dials, toggles, play-grounds …) → the panel; questions → the pop-up
    const ask = act && !act.doneFlag && ['check', 'predict', 'flightquiz', 'safety'].includes(def?.type);
    body.innerHTML = '';
    $('#askQ').innerHTML = '';
    const w = act && !act.doneFlag ? act.widget() : null;
    if (w) (ask ? $('#askQ') : body).appendChild(w);
    if (s.version && !e.stepDone) {
      const seg = h('div', 'seg');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', t('ui.versionLabel'));
      for (const v of ['pads', 'pins']) {
        const b = h('button', null, esc(t('ui.version.' + v)));
        b.setAttribute('aria-pressed', e.world.ws.flags.version === v ? 'true' : 'false');
        b.onclick = () => e.setVersion(v);
        seg.appendChild(b);
      }
      body.prepend(seg);
    }
    if (s.diagram && e.defs.some((a) => a.type === 'diagram') && !e.stepDone) {
      const d = h('div', 'diagram');
      d.innerHTML = DIAGRAMS[s.diagram]();
      body.appendChild(d);
      this.bindDiagram(d);
    }
    if (s.id === 'wrap-power' && e.powered) this.telemetry(body);
    if (s.final) {
      body.appendChild(h('h2', 'title', esc(t('s.' + s.id + '.t'))));
      body.appendChild(h('p', 'text', `<b>${esc(t('ui.nextVideo'))}</b>`));
      const b = h('button', 'btn primary', esc(t('ui.openInspect')));
      b.style.margin = '0 0 12px';
      b.onclick = () => e.toggleInspect(true);
      body.appendChild(b);
      this.knowledge(body);
      this.summary(body);
    }
    if (e.mode === 'sandbox') {
      const cancel = h('button', 'btn ghost small', esc(t('sbx.cancel')));
      cancel.onclick = () => e.sbxCancel();
      body.appendChild(cancel);
    }
    body.scrollTop = keep;
    if (!$('#helpPop').classList.contains('hidden')) this.helpPop(true);
    this.renderProgress();
    this.layout();
    this.askSync();
  }
  refreshCard() {
    clearTimeout(this._rc);
    this._rc = setTimeout(() => this.renderCard(), 0);
  }
  bindDiagram(d) {
    d.querySelectorAll('.blk').forEach((g) => {
      const go = () => {
        this.e.tapBlock(g.dataset.block);
        d.querySelectorAll('.blk').forEach((x) =>
          x.classList.toggle('act', x === g || this.e.seenBlocks?.has(x.dataset.block)),
        );
      };
      g.addEventListener('click', go);
      g.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          go();
        }
      });
      if (this.e.seenBlocks?.has(g.dataset.block)) g.classList.add('act');
    });
  }
  telemetry(body) {
    const T = CONFIG.telemetry;
    const d = h('div');
    d.innerHTML = `<div class="sub">${esc(t('ui.telemetry'))}</div><div class="simtag">${esc(t('ui.simulated'))}</div>
      <div class="telem">${[
        ['pressure', T.pressure],
        ['temp', T.temp],
        ['hum', T.hum],
        ['light', T.light],
        ['gps', T.gps],
        ['alt', T.alt],
        ['rssi', T.rssi],
      ]
        .map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(t('ui.tel.' + k))}</span></div>`)
        .join('')}</div>`;
    body.appendChild(d);
  }
  // end screen: what you now know (from the ideas whose checks were passed)
  knowledge(body) {
    const ids = this.e.G.ideas || [];
    if (!ids.length) return;
    body.appendChild(h('div', 'sub', esc(t('ui.know'))));
    const ul = h('ul', 'know');
    for (const id of ids)
      if (hasKey('qz.' + id + '.know'))
        ul.appendChild(h('li', null, `<span class="box">${CHECK}</span><span>${esc(t('qz.' + id + '.know'))}</span>`));
    body.appendChild(ul);
  }
  summary(body) {
    const e = this.e;
    body.appendChild(h('div', 'sub', esc(t('ui.summary'))));
    for (const ch of CHAPTERS) {
      if (ch.id === 'intro' || ch.id === 'wrap') continue;
      const uniq = [...new Set(e.G.mistakes[ch.id] || [])];
      const d = h('div', 'sumch');
      d.innerHTML = `<b>${esc(t('ch.' + ch.id))}</b><br>${uniq.length ? `<span class="re">${esc(t('ui.recheck', { n: uniq.length }))}</span><ul>${uniq.map((k) => `<li>${esc(t(k).split(/[.!:]/)[0])}</li>`).join('')}</ul>` : `<span class="ok">${esc(t('ui.clean'))}</span>`}`;
      body.appendChild(d);
    }
    body.appendChild(h('p', 'text', `<small style="color:var(--muted)">${esc(t('ui.summaryNote'))}</small>`));
  }
  renderSbxPanel() {
    const e = this.e;
    const p = $('#sbxPanel');
    if (e.mode !== 'sandbox' || e.sbxTask) return;
    e.coach.setObjective(t('sbx.left'), ''); // not the objective of the last guided step
    e.coach.setObjAction(null);
    e.coach.setObjInfo(null);
    const S = e.state.sandbox;
    const done = new Set(S.done);
    let html = `<div class="eyebrow">${esc(t('sbx.title'))}</div><div class="eyebrow-rule"></div><h2>${esc(t('sbx.left'))}</h2>
      <div class="sb-actions"><button class="btn primary" id="sbPower">${esc(t('sbx.power'))}</button><button class="btn ghost small" id="sbAsk">${esc(t('sbx.ask'))}</button></div>`;
    for (const cat of SANDBOX_CATS) {
      html += `<div class="sb-cat">${esc(t('sbx.cat.' + cat))}</div>`;
      for (const task of SANDBOX.filter((x) => x.cat === cat)) {
        const ok = done.has(task.id);
        const can = e.sbxCan(task.id).ok;
        const fault = Object.values(S.faults).some((f) => f.task === task.id);
        const st = ok ? (fault ? t('sbx.fault') : t('sbx.done')) : can ? '' : '';
        html += `<button class="sb-task${ok ? ' done' : ''}${!ok && !can ? ' locked' : ''}${fault ? ' fault' : ''}" data-task="${task.id}">${!ok && !can ? LOCK : ''}<span>${esc(hasKey('sbx.t.' + task.id) ? t('sbx.t.' + task.id) : t('s.' + task.id + '.t'))}${task.optional ? ` <small style="color:var(--muted)">(${esc(t('ui.optional'))})</small>` : ''}</span><span class="st">${esc(ok ? st + ' · ' + t('sbx.redo') : st)}</span></button>`;
      }
    }
    html += `<details><summary>${esc(t('ui.settings'))}</summary><button class="btn ghost small" id="sbReset" style="margin:6px 0">${esc(t('sbx.reset'))}</button></details>`;
    p.innerHTML = html;
    p.querySelectorAll('.sb-task').forEach(
      (b) =>
        (b.onclick = () => {
          e.audio.click();
          e.sbxStart(b.dataset.task);
        }),
    );
    p.querySelector('#sbPower').onclick = () => {
      e.audio.click();
      e.sbxPowerTest();
    };
    p.querySelector('#sbAsk').onclick = () => {
      e.audio.click();
      e.sbxAsk();
    };
    p.querySelector('#sbReset').onclick = () =>
      this.confirm(t('sbx.reset'), t('ui.resetQ'), t('ui.resetYes'), () => e.sbxReset());
  }
  inspectCard(body) {
    body.appendChild(h('div', 'eyebrow', esc(t('ui.inspect'))));
    body.appendChild(h('div', 'eyebrow-rule'));
    body.appendChild(h('h2', 'title', 'CubeSat 2U'));
    body.appendChild(h('p', 'text', esc(t('ui.clickPart'))));
    const b = h('button', 'btn primary', esc(this.e.inspectFromMenu ? t('ui.toMenu') : t('ui.exitInspect')));
    b.onclick = () => this.e.toggleInspect(false);
    body.appendChild(b);
  }
  renderInspectPanel() {
    const e = this.e;
    const p = $('#inspectPanel');
    p.className = 'panel' + (e.inspect ? '' : ' hidden');
    if (!e.inspect) return;
    const L = ['case', 'panels', 'boards', 'battery', 'wiring'];
    p.innerHTML = `<h3>${esc(t('ui.inspect'))}</h3>
      <div class="sub">${esc(t('ui.explode'))}</div><input type="range" min="0" max="100" value="${Math.round(e.world.explode * 100)}" id="exp" aria-label="${esc(t('ui.explode'))}">
      <div class="sub">${esc(t('ui.layers'))}</div>${L.map((l) => `<label><input type="checkbox" data-layer="${l}" ${e.world.layerHidden.has(l) ? '' : 'checked'}>${esc(t('ui.layer.' + l))}</label>`).join('')}
      <div class="sub">${esc(t('ui.nets'))}</div><div class="netbtns"><button data-net="" aria-pressed="${!e.world.netFocus}">${esc(t('ui.netAll'))}</button>${NET_FILTERS.map((n) => `<button data-net="${n.id}" style="color:${n.color};border-color:${n.color}" aria-pressed="${e.world.netFocus?.id === n.id}">${n.id === '12V' ? '12 V' : n.id === '5V' ? '5 V' : n.id === '3V3' ? (getLang() === 'en' ? '3.3 V' : '3,3 V') : n.id}</button>`).join('')}</div>`;
    p.querySelector('#exp').oninput = (ev) => e.setExplode(ev.target.value / 100);
    p.querySelectorAll('[data-layer]').forEach((c) => (c.onchange = () => e.setLayer(c.dataset.layer, c.checked)));
    p.querySelectorAll('[data-net]').forEach((b) => (b.onclick = () => e.setNet(b.dataset.net)));
  }
}
