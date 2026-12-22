// UI, part 2: puts the areas on the screen — measures them, asks layout.js (pure arithmetic) for the rectangles, applies
// them, tells the 3D view its free area. layoutReport() is what the tests read. Must not set positions anywhere else.
// How big the areas are for which window: layout.js.
import { getLang } from '../i18n.js';
import { computeLayout, place, inter, R as rect } from '../layout.js';
import { UIBase } from './base.js';
import { $ } from './dom.js';

const coachCmp = (e) => e.coach.el.classList.contains('cmp');
export class UIZones extends UIBase {
  layout(force) {
    if (this._inLayout) return;
    this._inLayout = true;
    try {
      const e = this.e;
      const vw = innerWidth,
        vh = innerHeight;
      const app = $('#app');
      const beat = this._beatOv || e.beat;
      const panelEl = $('#actPanel');
      const sbx = e.mode === 'sandbox' && !e.sbxTask && !e.inspect;
      const panelHas = !!$('#cardBody').firstChild && !e.inspect && e.mode !== 'menu' && !sbx;
      const cubeOn =
        !this._noCube &&
        e.mode !== 'menu' &&
        (e.inspect ||
          (e.mode === 'sandbox' && !e.sbxTask) ||
          ((e.mode === 'guided' || e.sbxTask) && (beat === 'do' || beat === 'reward' || beat === 'ask')));
      const st = {
        cube: cubeOn,
        mode: e.mode,
        beat: beat === 'say' ? 'say' : 'do',
        level: e.level,
        tools: e.mode === 'menu' || e.inspect ? 0 : document.querySelectorAll('.tool:not([hidden])').length,
        trayN: this.trayN || 0,
        panel: panelHas && beat !== 'ask',
        panelWide: !!$('#cardBody .ts, #cardBody .fl, #cardBody .tr'),
        sbx,
        inspect: e.inspect,
        touch: matchMedia('(pointer: coarse)').matches,
      };
      let L = computeLayout(vw, vh, st);
      document.documentElement.style.setProperty('--ui', L.u + 'px');
      app.dataset.vc = L.cls;
      app.dataset.beat = beat;
      const sv = (k, v) => app.style.setProperty(k, Math.round(v) + 'px');
      const hitMin = st.touch ? 44 : 40;
      sv('--ts', Math.max(hitMin, L.u * 3.2));
      sv('--tw', Math.max(66, L.u * 6.6));
      sv('--th', Math.max(hitMin + 8, L.u * 4));
      sv('--hit', hitMin);
      sv('--gp', Math.max(4, L.u * 0.4));
      const coach = e.coach.el;
      coach.classList.toggle('vn', st.beat === 'say');
      coach.classList.toggle('cmp', st.beat !== 'say');
      coach.dataset.level = e.level;
      if (L.portrait) {
        coach.style.setProperty('--pw', L.portrait.w + 'px');
        coach.style.setProperty('--ph', L.portrait.h + 'px');
      }
      place(coach, L.zones.coach || null);
      if (e.mode === 'menu') coach.style.display = 'none';
      // measure the coach / panel content at the given widths, then lay out again with the real heights
      const bub = coach.querySelector('.c-bubble');
      st.dialogH = bub ? bub.scrollHeight + 4 : 0;
      if (bub && st.beat === 'say') st.dialogH = Math.max(st.dialogH, this.dialogReserve(bub));
      st.coachH = coach.scrollHeight;
      {
        const h0 = panelEl.style.height;
        panelEl.style.height = 'auto';
        st.panelH = panelEl.scrollHeight;
        panelEl.style.height = h0;
      }
      if (st.beat !== 'say') {
        st.coachH =
          Math.max(bub.scrollHeight, coach.querySelector('.c-face')?.offsetHeight || 0, this.compactReserve(bub, L)) +
          4;
      }
      // heights only grow within a step and beat kind, so the camera does not jump from line to line
      const hk = `${e.stepIdx}|${e.mode}|${st.beat}|${vw}x${vh}`;
      if (this._hk !== hk) {
        this._hk = hk;
        this._hm = {};
      }
      for (const k of ['dialogH', 'coachH']) st[k] = this._hm[k] = Math.max(this._hm[k] || 0, st[k] || 0); // the panel follows its content (it changes per action)
      L = computeLayout(vw, vh, st);
      this.L = L;
      const Z = L.zones;
      place(coach, Z.coach || null);
      if (e.mode === 'menu' || !Z.coach) coach.style.display = 'none';
      // v5b: the zone keeps its reserved height (camera rect), the task card is drawn at its content height, bottom-anchored
      if (Z.coach && st.beat !== 'say' && !coach.classList.contains('inpop')) {
        const bubEl = coach.querySelector('.c-bubble');
        coach.style.height = 'auto';
        const hh = Math.min(
          Z.coach.h,
          Math.max(coach.querySelector('.c-face')?.offsetHeight || 0, bubEl ? bubEl.scrollHeight : coach.offsetHeight),
        );
        coach.style.top = Math.round(Z.coach.y + Z.coach.h - hh) + 'px';
        coach.style.height = Math.round(hh) + 'px';
      }
      place($('#toolbar'), e.mode === 'menu' ? null : Z.tools || null);
      place($('#tray'), this.trayN && Z.tray ? Z.tray : null);
      place($('#btnNext'), e.mode === 'guided' && Z.next ? Z.next : null);
      place(panelEl, st.panel && Z.panel ? Z.panel : null);
      panelEl.classList.toggle('hidden', !(st.panel && Z.panel));
      // the panel was measured while hidden or at another width: measure it as drawn and lay out once more
      if (st.panel && Z.panel && !this._panelPass) {
        panelEl.style.height = 'auto';
        const nat = panelEl.scrollHeight;
        panelEl.style.height = Z.panel.h + 'px';
        if (Math.abs(nat + 2 - Z.panel.h) > 4 && (nat + 2 < Z.panel.h || Z.panel.h < (st.panelH || 0)))
          this._panelAgain = true;
      }
      place($('#sbxPanel'), sbx && Z.panel ? Z.panel : null);
      place($('#inspectPanel'), e.inspect && Z.panel ? Z.panel : null);
      place($('#topbar'), Z.top);
      // view cube: its zone; hidden under pop-ups (ask / help / handbook)
      const vc = this.vc;
      const popUp = beat === 'ask' || !$('#helpPop').classList.contains('hidden') || this.hb?.open;
      if (vc) {
        const z = Z.cube;
        place(vc.el, z || null);
        const vis = !!z && !popUp;
        vc.show(vis);
        if (z) {
          vc.el.style.setProperty('--vcs', L.cube.s + 'px');
          vc.el.classList.toggle('below', L.cube.homeBelow);
        }
        if (!vis) vc.el.classList.add('hidden');
      }
      // pop-ups live inside the free rect (they may only cover the stage)
      const F = L.free;
      const askOn = beat === 'ask' && !!$('#askBody').firstChild;
      const pop = (el, on, wFrac, coachTop) => {
        if (!on) {
          el.classList.add('hidden');
          el.style.display = 'none';
          return null;
        }
        el.classList.remove('hidden');
        el.style.display = '';
        const w = Math.min(F.w, Math.max(L.u * 22, F.w * wFrac), L.u * 42);
        el.style.width = w + 'px';
        el.style.height = 'auto';
        el.style.maxHeight = 'none';
        const ch = coachTop ? coachTop.h + L.pad : 0;
        const hh = Math.min(F.h - ch, el.scrollHeight);
        const x = F.x + (F.w - w) / 2;
        const y = F.y + Math.max(0, (F.h - hh - ch) / 2) + ch;
        Object.assign(el.style, {
          position: 'absolute',
          left: x + 'px',
          top: y + 'px',
          height: hh + 'px',
          overflow: 'auto',
          transform: 'none',
        });
        return rect(x, y, w, hh);
      };
      if (askOn) {
        // the coach moves into the pop-up header (bust + his line), the question below
        const w = Math.min(F.w, Math.max(L.u * 22, F.w * 0.6), L.u * 42);
        coach.style.width = w + 'px';
        coach.style.height = 'auto';
        const chh = Math.min(F.h * 0.4, coach.scrollHeight);
        const cz = rect(F.x + (F.w - w) / 2, F.y, w, chh);
        const r = pop($('#askPop'), true, 0.6, cz);
        const top = Math.max(F.y, r.y - chh - L.pad / 2);
        place(coach, rect(cz.x, top, w, chh));
        coach.classList.add('inpop');
        Z.coach = rect(cz.x, top, w, chh);
        Z.ask = r;
      } else {
        pop($('#askPop'), false);
        coach.classList.remove('inpop');
      }
      const helpOn = !$('#helpPop').classList.contains('hidden') && e.mode !== 'menu';
      if (helpOn) {
        Z.help = pop($('#helpPop'), true, 0.7);
        $('#helpPop').style.zIndex = 31;
      } else pop($('#helpPop'), false);
      place($('#shield'), helpOn || askOn ? rect(0, Z.top.h, vw, vh - Z.top.h) : null);
      $('#shield').classList.toggle('hidden', !(helpOn || askOn));
      // free rect → camera; the spotlight follows the focus
      // v5: the camera's rect is the part of the stage that stays free in BOTH the dialogue (say) and the work (do)
      // layout of this step, so advancing the dialogue never shifts or re-zooms the picture
      let CF = F;
      if ((e.mode === 'guided' || e.sbxTask) && !e.inspect) {
        const bk = `${e.stepIdx}|${e.mode}|${vw}x${vh}`;
        if (this._bk !== bk) {
          this._bk = bk;
          this._hmb = {};
        }
        this._hmb[st.beat] = { dialogH: st.dialogH, coachH: st.coachH, panelH: st.panelH };
        const ob = st.beat === 'say' ? 'do' : 'say';
        const m =
          this._hmb[ob] ||
          (ob === 'say'
            ? { dialogH: L.u * 8, coachH: L.u * 12, panelH: st.panelH }
            : { dialogH: 0, coachH: L.u * 7, panelH: st.panelH });
        const Lo = computeLayout(vw, vh, {
          ...st,
          beat: ob,
          ...m,
          ...(ob === 'do'
            ? { cube: !this._noCube, tools: e.toolsFor().length, trayN: this.trayN || 0, panel: panelHas }
            : { cube: false }),
        });
        const x0 = Math.max(F.x, Lo.free.x),
          y0 = Math.max(F.y, Lo.free.y),
          x1 = Math.min(F.x + F.w, Lo.free.x + Lo.free.w),
          y1 = Math.min(F.y + F.h, Lo.free.y + Lo.free.h);
        if (x1 - x0 > 60 && y1 - y0 > 60) CF = rect(x0, y0, x1 - x0, y1 - y0);
      }
      CF = rect(Math.round(CF.x), Math.round(CF.y), Math.round(CF.w), Math.round(CF.h));
      this.camFree = CF;
      if (this._priming) return;
      const FF = rect(Math.round(F.x), Math.round(F.y), Math.round(F.w), Math.round(F.h));
      const f0 = e.stage.free,
        k0 = e.stage.fit;
      const same = (a, b) => a && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
      const changed = !same(f0, FF) || !same(k0, CF);
      if (changed) e.stage.setFree(FF, CF, !!f0 && !force && !e._inGoto && this._lastVP === `${vw}x${vh}`);
      this._lastVP = `${vw}x${vh}`;
      if ((force || changed) && !e._inGoto) e.cam.onFreeChange(force);
      this.applyTrayPage();
      this.spot();
    } finally {
      this._inLayout = false;
    }
    if (this._panelAgain && !this._panelPass) {
      this._panelAgain = false;
      this._panelPass = true;
      try {
        this.layout(force);
      } finally {
        this._panelPass = false;
      }
    }
  }
  // v5: height of the dialogue box for the longest line of this step's opening, measured at the current width
  dialogReserve(bub) {
    const e = this.e;
    const te = bub.querySelector('.c-text');
    if (!te || !te.clientWidth) return 0;
    const key = `${e.stepIdx}|${getLang()}|${te.clientWidth}|${getComputedStyle(te).fontSize}`;
    if (this._drK === key) return this._drV;
    const texts = e.stepSayTexts();
    let mh = 0;
    const pr = te.cloneNode(false);
    pr.removeAttribute('id');
    pr.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;width:${te.clientWidth}px;height:auto;max-height:none`;
    bub.appendChild(pr);
    for (const x of texts) {
      pr.textContent = x;
      mh = Math.max(mh, pr.scrollHeight);
    }
    pr.remove();
    const v = Math.max(0, bub.scrollHeight - te.scrollHeight + mh + 4);
    this._drK = key;
    this._drV = v;
    return v;
  }
  // v5: height of the compact coach for the longest line it may show by itself in this step (+ the time-skip button),
  // so lines appearing during the work never shrink the camera's rect
  compactReserve(bub, L) {
    const e = this.e;
    const te = bub.querySelector('.c-text');
    if (!te || !te.clientWidth || !coachCmp(e)) return 0;
    const key = `${e.stepIdx}|${getLang()}|${e.level}|${te.clientWidth}|${getComputedStyle(te).fontSize}`;
    if (this._crK === key) return this._crV;
    const texts = e.stepDoTexts();
    let mh = 0;
    const pr = te.cloneNode(false);
    pr.removeAttribute('id');
    pr.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;width:${te.clientWidth}px;height:auto;max-height:none`;
    bub.appendChild(pr);
    for (const x of texts) {
      pr.textContent = x;
      mh = Math.max(mh, pr.scrollHeight);
    }
    pr.remove();
    const act = bub.querySelector('.c-objact');
    const skipH =
      (e.defs || []).some((a) => a.type === 'solder') && act && act.hidden ? Math.round((L?.u || 14) * 3.6) : 0;
    const v = Math.max(0, bub.scrollHeight - te.scrollHeight + mh + skipH);
    this._crK = key;
    this._crV = v;
    return v;
  }
  // measured layout (tests): zones, free rect, focus rect, overlaps, clipping
  layoutReport() {
    const e = this.e;
    const vw = innerWidth,
      vh = innerHeight;
    const out = { vw, vh, cls: this.L?.cls, u: this.L?.u, free: this.L?.free, zones: {}, problems: [] };
    const vis = (el) =>
      el &&
      el.offsetParent !== null &&
      getComputedStyle(el).display !== 'none' &&
      getComputedStyle(el).visibility !== 'hidden' &&
      el.getBoundingClientRect().width > 0;
    const zr = (el) => {
      const r = el.getBoundingClientRect();
      return rect(r.x, r.y, r.width, r.height);
    };
    const els = {
      top: $('#topbar'),
      coach: e.coach.el,
      tools: $('#toolbar'),
      tray: $('#tray'),
      next: $('#btnNext'),
      panel: $('#actPanel'),
      sbx: $('#sbxPanel'),
      inspect: $('#inspectPanel'),
      ask: $('#askPop'),
      help: $('#helpPop'),
    };
    for (const [k, el] of Object.entries(els)) if (vis(el) && !el.classList.contains('hidden')) out.zones[k] = zr(el);
    // the top bar's real content (brand/progress + controls), not the full-width transparent band
    const ks = Object.keys(out.zones);
    for (let i = 0; i < ks.length; i++)
      for (let j = i + 1; j < ks.length; j++) {
        const a = ks[i],
          b = ks[j];
        if (inter(out.zones[a], out.zones[b])) out.problems.push(`overlap ${a} × ${b}`);
      }
    for (const [k, r] of Object.entries(out.zones))
      if (r.x < -1 || r.y < -1 || r.x + r.w > vw + 1 || r.y + r.h > vh + 1) out.problems.push(`${k} outside viewport`);
    const F = out.free;
    for (const k of ['ask', 'help'])
      if (
        out.zones[k] &&
        F &&
        (out.zones[k].x < F.x - 1 ||
          out.zones[k].y < F.y - 1 ||
          out.zones[k].x + out.zones[k].w > F.x + F.w + 1 ||
          out.zones[k].y + out.zones[k].h > F.y + F.h + 1)
      )
        out.problems.push(`${k} pop-up leaves the stage`);
    // text clipping in buttons / dialogue
    for (const el of document.querySelectorAll(
      '#coach .c-text, #coach .c-obj-t, #coach button, #btnNext, #tray .part:not([hidden]), #askPop button, .topright button, #actPanel button',
    )) {
      if (!vis(el)) continue;
      if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2)
        out.problems.push(`clipped: ${el.className || el.id} «${(el.textContent || '').trim().slice(0, 24)}»`);
      const r = el.getBoundingClientRect();
      const min = matchMedia('(pointer: coarse)').matches ? 43.5 : 39.5;
      if (
        (el.matches('button') || el.matches('.tool')) &&
        (r.width < min - 0.5 || r.height < min - 0.5) &&
        !el.closest('#coach .c-text')
      )
        out.problems.push(`small hit ${el.className || el.id} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
    // targets, ghosts and labels in the free rect
    const c = $('#gl').getBoundingClientRect();
    out.markers = [...e.overlay.items.values()]
      .filter((i) => i.sx != null && i.el.style.display !== 'none')
      .map((i) => ({ id: i.id, x: c.left + i.sx, y: c.top + i.sy }));
    if (F && !e.inspect && e.mode !== 'menu')
      for (const m of out.markers)
        if (m.x < F.x - 2 || m.x > F.x + F.w + 2 || m.y < F.y - 2 || m.y > F.y + F.h + 2)
          out.problems.push(`marker ${m.id} outside the free rect`);
    out.focus = this.focusRect();
    if (out.focus && F) {
      const fr = out.focus;
      out.focusShare = Math.max(fr.w / F.w, fr.h / F.h);
    }
    out.canvasAspect = c.width / c.height;
    out.viewAspect = vw / vh;
    out.tray = this.L?.tray;
    out.beat = e.beat;
    return out;
  }
}
