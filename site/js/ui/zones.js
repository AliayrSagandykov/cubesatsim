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
        hint: !!e.sbxTask,
        touch: matchMedia('(pointer: coarse)').matches,
      };
      let L = computeLayout(vw, vh, st);
      document.documentElement.style.setProperty('--ui', L.u + 'px');
      app.dataset.vc = L.cls;
      app.dataset.beat = beat;
      app.dataset.level = e.level;
      const sv = (k, v) => app.style.setProperty(k, Math.round(v) + 'px');
      const hitMin = st.touch ? 44 : 40;
      sv('--ts', Math.max(hitMin, L.u * 3.2));
      sv('--tw', L.tray.tileW || 70);
      sv('--th', Math.max(hitMin + 8, L.u * 4));
      sv('--hit', hitMin);
      sv('--gp', Math.max(4, L.u * 0.4));
      const coach = e.coach.el;
      coach.classList.toggle('vn', st.beat === 'say');
      coach.classList.toggle('cmp', st.beat !== 'say');
      coach.classList.toggle('free', sbx); // the list of free build: no step, so no Back / Hint / ?
      coach.dataset.level = e.level;
      const bust = () => {
        if (!L.portrait) return;
        coach.style.setProperty('--pw', L.portrait.w + 'px');
        coach.style.setProperty('--ph', L.portrait.h + 'px');
      };
      bust();
      place(coach, L.zones.coach || null);
      if (e.mode === 'menu') coach.style.display = 'none';
      // measure the coach / panel content at the given widths, then lay out again with the real heights
      const bub = coach.querySelector('.c-bubble');
      if (st.beat !== 'say') coach.style.height = 'auto'; // the natural height, not the one of the last line
      // The camera gets what the coach leaves free, so he is measured without the things that come and go: the buttons under
      // his text («Понятно», «А зачем?», ▸ — when a step begins, those of the dialogue still stand in the task card) and the
      // part of a hint that is longer than the texts of the work. The air above the box is part of the framing (as in v6).
      const foot = coach.querySelector('.c-foot');
      foot.style.display = 'none';
      if (st.beat === 'say') {
        coach.style.setProperty('--dh', '0px');
        const btns = this.footReserve(bub); // the reply buttons come when the line is typed: their room is there from the start
        st.dialogH = Math.max(bub.scrollHeight, this.dialogReserve(bub)) + btns + 4;
      } else st.dialogH = 0;
      st.coachH = coach.scrollHeight;
      {
        const h0 = panelEl.style.height;
        panelEl.style.height = 'auto';
        st.panelH = panelEl.scrollHeight;
        panelEl.style.height = h0;
      }
      if (st.beat !== 'say') {
        const hint = coach.classList.contains('hinting');
        coach.classList.remove('hinting'); // its larger letters are not a reason to move the camera either
        const reserve = this.compactReserve(bub, L);
        const longer =
          (hint || L.cls === 'phone') && reserve
            ? Math.max(0, bub.querySelector('.c-text').offsetHeight - this._crT)
            : 0;
        const air = 6 + L.u * 0.3;
        st.coachH =
          4 +
          Math.max(
            coach.querySelector('.c-face')?.offsetHeight || 0,
            Math.max(bub.scrollHeight - longer, reserve) + air,
          );
        coach.classList.toggle('hinting', hint);
      }
      foot.style.display = '';
      // phone: a panel stands directly above the coach, so his line needs its room there (elsewhere it grows over the model)
      const stacked = st.beat !== 'say' && (st.panel || sbx) && vw < 700 && vh > vw;
      const beside = st.beat !== 'say' && L.cls === 'phone-land'; // in the column left of the model: costs no picture
      if (stacked || beside) st.coachH = Math.max(st.coachH, this.lineReserve(bub));
      // heights only grow within a step and beat kind, so the camera does not jump from line to line
      const hk = `${e.stepIdx}|${e.mode}|${st.beat}|${vw}x${vh}`;
      if (this._hk !== hk) {
        this._hk = hk;
        this._hm = {};
      }
      if (beat === 'ask' && this._hm.coachH) st.coachH = 0; // under a question window he keeps the room he had
      for (const k of ['dialogH', 'coachH']) st[k] = this._hm[k] = Math.max(this._hm[k] || 0, st[k] || 0); // the panel follows its content (it changes per action)
      L = computeLayout(vw, vh, st);
      this.L = L;
      const Z = L.zones;
      bust(); // on a phone the bust gets smaller when the box needs more lines
      if (L.dialogH) coach.style.setProperty('--dh', L.dialogH + 'px');
      if (L.dialogH) coach.style.setProperty('--db', (L.dialogB || 0) + 'px');
      place(coach, Z.coach || null);
      if (e.mode === 'menu' || !Z.coach) coach.style.display = 'none';
      // the zone keeps its reserved height (camera rect); the task card itself is as tall as its text and stands on the
      // lower edge of the zone, so a long line grows upwards over the model and never pushes its buttons off the screen
      if (Z.coach && st.beat !== 'say') {
        const land = L.cls === 'phone-land'; // here the coach hangs above the tray: no room to grow, the text scrolls
        const low = Z.coach.y + Z.coach.h;
        coach.style.height = 'auto';
        if (!land) {
          coach.style.top = 'auto';
          coach.style.bottom = vh - low + 'px';
        }
        const top = stacked && Z.panel ? Z.panel.y + Z.panel.h : Z.top.h;
        coach.style.maxHeight = Math.round(land ? Z.coach.h : Math.min(low - top - L.pad / 2, vh * 0.6)) + 'px';
      }
      place($('#toolbar'), e.mode === 'menu' ? null : Z.tools || null);
      place($('#tray'), this.trayN && Z.tray ? Z.tray : null);
      place($('#btnNext'), e.mode === 'guided' && Z.next ? Z.next : null);
      place($('#btnHint'), Z.hint || null);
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
      for (const id of ['#sbxPanel', '#inspectPanel'])
        if (Z.panel) Object.assign($(id).style, { height: 'auto', maxHeight: Z.panel.h + 'px' }); // as tall as the content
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
      if (e.mode === 'menu') L.free = this.menuFree();
      const F = L.free;
      const askOn = beat === 'ask' && !!$('#askQ').firstChild;
      // pop-ups may use the whole window below the top bar: the shared scrim covers the rest of the game meanwhile
      const A = rect(L.pad, Z.top.h + L.pad, vw - 2 * L.pad, vh - Z.top.h - 2 * L.pad);
      const ask = $('#askPop'),
        help = $('#helpPop');
      ask.classList.toggle('hidden', !askOn);
      if (askOn) {
        Z.ask = this.fitPop(ask, A, L.u);
        // the coach speaks inside the pop-up; his own bubble (still measured for the camera) is away
        coach.style.display = 'none';
        delete Z.coach;
      }
      if (e.mode === 'menu') help.classList.add('hidden');
      if (!help.classList.contains('hidden')) Z.help = this.fitPop(help, A, L.u);
      $('#shield').style.top = '0px';
      app.style.setProperty('--topH', Z.top.h + 'px');
      app.style.setProperty('--infoT', (Z.cube ? Z.cube.y + Z.cube.h : Z.top.h) + L.pad + 'px'); // the part card of Inspect
      this.syncLayers();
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
      // under a question the picture stays as it is (it is dimmed); only a new window size is taken over
      const changed = (!same(f0, FF) || !same(k0, CF)) && (!askOn || force || !f0 || this._lastVP !== `${vw}x${vh}`);
      if (changed) e.stage.setFree(FF, CF, !!f0 && !force && !e._inGoto && this._lastVP === `${vw}x${vh}`);
      this._lastVP = `${vw}x${vh}`;
      if ((force || changed) && !e._inGoto) e.cam.onFreeChange(force);
      if (e.mode === 'menu' && $('#menu .m-in')) {
        e.cam.menuPose();
        this.menuTags();
      }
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
  // the coach asks about the part in hand: another text, the heights start anew
  newHeights() {
    this._hk = null;
  }
  // height of the row of buttons this line will end with: the replies of a dialogue or «Понял»; they wrap on a phone
  footReserve(bub) {
    const m = this.e.coach.cur;
    const te = bub.querySelector('.c-text');
    if (!m || !te?.clientWidth || !(m.gate === true || m.replies || bub.querySelector('.c-reply'))) return 0;
    if (!m.replies && m.gate !== true) return this._ftV || 0; // the buttons stand there already
    const row = document.createElement('div');
    row.className = 'c-foot';
    row.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;width:${te.clientWidth}px;margin:0`;
    row.innerHTML = m.replies
      ? `<span class="c-replies">${m.replies.map((r) => `<button class="btn small c-reply">${r.label}</button>`).join('')}</span>`
      : '<button class="btn small">·</button>';
    bub.appendChild(row);
    const h = row.offsetHeight;
    row.remove();
    return (this._ftV = h);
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
    const texts = e.stepDoTexts(L.cls === 'phone');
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
    this._crT = mh;
    return v;
  }
  // height of the compact coach with the line he is saying now
  lineReserve(bub) {
    const te = bub.querySelector('.c-text');
    const cur = this.e.coach.cur;
    const full = cur?.full;
    if (!te || !te.clientWidth || !full || cur.gate === 'tap') return 0; // his dialogue is not said in the task card
    const was = te.textContent;
    te.textContent = full;
    const h = bub.scrollHeight;
    te.textContent = was;
    return h + 4;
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
      coach: e.beat === 'say' ? $('#coach .c-bubble') : e.coach.el,
      mentor: e.beat === 'say' ? $('#coach .c-body') : null, // beside Hint and Next on an upright tablet
      tools: $('#toolbar'),
      tray: $('#tray'),
      next: $('#btnNext'),
      hint: $('#btnHint'),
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
        if (['ask', 'help'].includes(b)) continue; // windows lie above the game, see layers.js
        if (inter(out.zones[a], out.zones[b])) out.problems.push(`overlap ${a} × ${b}`);
      }
    for (const [k, r] of Object.entries(out.zones))
      if (r.x < -1 || r.y < -1 || r.x + r.w > vw + 1 || r.y + r.h > vh + 1) out.problems.push(`${k} outside viewport`);
    const F = out.free;
    for (const k of ['ask', 'help'])
      if (out.zones[k] && out.zones[k].y < out.zones.top.y + this.L.zones.top.h - 1)
        out.problems.push(`${k} pop-up over the top bar`);
    // text clipping in buttons / dialogue
    for (const el of document.querySelectorAll(
      '#coach .c-text, #coach .c-obj-t, #coach button, #btnNext, #btnHint, #tray .part:not([hidden]), #askPop button, .topright button, #actPanel button',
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
