// v4 responsive layout: one fluid UI scale (--ui) and zones that never intersect.
// computeLayout() works on numbers only (testable); applyLayout() writes the rects to the DOM and returns the
// free rect — the part of the stage not covered by any UI — which the camera frames into (camera/).
//
// Zones: top (white header) · coach (mentor's bust and dialogue in `say`, task card in `do`) · hint over next (right
//        column, the same place in both) · tools · tray · panel (action controls).

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const R = (x, y, w, h) => ({
  x: Math.round(x),
  y: Math.round(y),
  w: Math.round(Math.max(0, w)),
  h: Math.round(Math.max(0, h)),
});
export const inter = (a, b) =>
  a &&
  b &&
  a.w > 0 &&
  a.h > 0 &&
  b.w > 0 &&
  b.h > 0 &&
  a.x < b.x + b.w - 0.5 &&
  b.x < a.x + a.w - 0.5 &&
  a.y < b.y + b.h - 0.5 &&
  b.y < a.y + a.h - 0.5;

export function uiScale(vw, vh) {
  return clamp(Math.min(vw * 0.0105, vh * 0.018), 11, 24);
}
export function viewClass(vw, vh, touch) {
  if (vh < 480 && vw > vh) return 'phone-land';
  if (vw < 600) return 'phone';
  if (vw < vh) return 'tablet-port';
  if (vh < 720) return 'laptop-short';
  return 'wide';
}

// Sizes of the shared design (the CanSat simulator) at 1470 × 800; `px` scales them up on larger windows, never below 1.
export const topH = (vw, vh, u = uiScale(vw, vh)) =>
  vh < 520 && vw > vh ? 50 : vw < 600 ? 54 : vh < 700 ? 56 : Math.round(64 * Math.max(1, u / 14.4));

// the largest of some rectangles, a long thin one counts for less (the subjects are about as wide as high)
const useful = (r) => Math.min(r.w, r.h * 1.6) * Math.min(r.h, r.w * 1.6);
const best = (...rs) => rs.reduce((a, b) => (useful(b) > useful(a) ? b : a));

// st: { mode: 'menu'|'guided'|'sandbox'|'viewer', beat: 'say'|'do'|'ask'|'reward', level, tools: n, trayN, panel: bool,
//       panelWide: bool, sbx: bool (free-build list), inspect: bool, touch: bool, coachH (measured), dialogH (measured),
//       hint: bool }
// v5: the view cube gets its own zone in the top-right corner of the stage (do beats, Inspect, free build)
export function computeLayout(vw, vh, st) {
  const L = computeLayout0(vw, vh, st);
  if (!st.cube || st.mode === 'menu' || !L.free) return L;
  const u = L.u,
    F = L.free,
    hit = L.hit,
    gap = Math.round(Math.max(4, u * 0.4));
  const s = Math.round(clamp(u * 7.4, 84, 170));
  if (F.w >= F.h) {
    // landscape free area: a column on its right edge (cube, Home below); on a phone it is the column of Hint and Next
    const zh = s + gap + hit;
    if (F.w < s * 3 || F.h < zh + 40) return L;
    if (L.col && L.col.h >= zh) {
      L.zones.cube = R(L.col.x + L.col.w - s, L.col.y, s, zh);
      L.cube = { s, homeBelow: true };
      const x1 = Math.min(F.x + F.w, L.zones.cube.x - gap);
      L.free = R(F.x, F.y, x1 - F.x, F.h);
      return L;
    }
    L.zones.cube = R(F.x + F.w - s, F.y, s, zh);
    L.cube = { s, homeBelow: true };
    L.free = R(F.x, F.y, F.w - s - gap, F.h);
  } else {
    // portrait: a row on its top edge (Home left of the cube)
    const zw = s + gap + hit;
    if (F.h < s * 3) return L;
    L.zones.cube = R(F.x + F.w - zw, F.y, zw, s);
    L.cube = { s, homeBelow: false };
    L.free = R(F.x, F.y + s + gap, F.w, F.h - s - gap);
  }
  return L;
}
function computeLayout0(vw, vh, st) {
  const u = uiScale(vw, vh);
  const px = Math.max(1, u / 14.4);
  const cls = viewClass(vw, vh, st.touch);
  const pad = Math.round(clamp(u * 0.7, 6, 16));
  const hit = st.touch ? 44 : 40;
  const phoneLand = cls === 'phone-land',
    narrow = vw < 700 && !phoneLand,
    phone = narrow || phoneLand;
  const E = phone ? 8 : Math.round(16 * px); // distance of the dialogue, Hint and Next from the edge of the window
  const Z = {};
  const L = { u, cls, pad, hit, edge: E, zones: Z };
  // ---- the white header
  const T = topH(vw, vh, u);
  Z.top = R(0, 0, vw, T);
  if (st.mode === 'menu') {
    L.free = R(vw * (vw > vh ? 0.45 : 0), T, vw * (vw > vh ? 0.55 : 1), vh - T); // ui/menu.js measures the real one
    L.tray = { perPage: 0, pages: 0 };
    return L;
  }
  const say = st.beat === 'say';
  const tabPort = cls === 'tablet-port';
  const nextW = phone ? 56 : tabPort ? 178 : Math.round(Math.min(210 * px, vw * 0.2)),
    nextH = phone ? 56 : Math.round((vh < 700 ? 56 : 64) * px),
    hintH = phone ? 48 : Math.round(44 * px),
    colGap = 8;
  const toolS = Math.round(Math.max(hit, u * 3.2)); // tool button
  const gap = Math.round(Math.max(4, u * 0.4));
  const tileW = narrow ? 70 : Math.round(Math.max(66, u * 6.6)),
    tileH = Math.round(Math.max(hit + 8, u * 4));
  const arrow = Math.round(Math.max(hit, u * 2.6));
  L.tray = { perPage: 0, pages: 1, tileW, tileH, perRow: 0, rows: 0 };
  const showDock = !say && st.mode !== 'viewer' && !st.inspect;
  const trayN = showDock ? st.trayN || 0 : 0;
  const tools = showDock ? st.tools || 0 : 0;
  const nextShown = st.mode === 'guided' && !st.inspect;
  const hintShown = nextShown || (!!st.hint && !st.inspect);
  // the right column: Next in the corner, Hint above it — in every beat at the same place
  const colW = hintShown || nextShown ? nextW : 0;
  const colH = (nextShown ? nextH : 0) + (hintShown ? hintH + (nextShown ? colGap : 0) : 0);
  const column = (x = vw - E - nextW, y1 = vh - E) => {
    if (nextShown) Z.next = R(x, y1 - nextH, nextW, nextH);
    if (hintShown) Z.hint = R(x, y1 - colH, nextW, hintH);
  };
  // tiles in a row of width w: the ◀ ▶ only take room when they are needed
  const trayFit = (w, rowsMax) => {
    const all = Math.max(1, Math.floor((w - 2 * gap) / (tileW + gap)));
    const paged = Math.ceil(trayN / all) > rowsMax;
    const perRow = paged ? Math.max(1, Math.floor((w - 2 * arrow - 3 * gap) / (tileW + gap))) : Math.min(all, trayN);
    const rows = Math.min(rowsMax, Math.ceil(trayN / perRow));
    const pages = Math.ceil(trayN / (perRow * rows));
    L.tray = { ...L.tray, perRow, rows, perPage: perRow * rows, pages };
    return {
      w: Math.min(w, perRow * (tileW + gap) + 2 * gap + (pages > 1 ? 2 * arrow + 2 * gap : 0)),
      h: rows * tileH + (rows - 1) * gap + 2 * gap,
    };
  };

  // ---- the dialogue: the mentor's bust at the lower left, his box to the right of it, Hint and Next in their column
  if (say) {
    const tab = cls === 'tablet-port';
    const x = phone ? 6 : 12;
    if (narrow) {
      const dh = Math.round(clamp(st.dialogH || 0, vh * 0.21, vh * 0.5));
      const room = vh - T - dh - E - 6;
      const ph = Math.round(clamp(room - vh * 0.36, 96, vh * 0.27));
      const w = vw - E - (colW ? colW + E : 0) - E;
      column();
      Z.coach = R(E, vh - E - dh - 6 - ph, w, dh + 6 + ph);
      L.portrait = { w: Math.round(ph * 0.9127), h: ph };
      L.dialogH = dh;
      L.free = R(pad, T + pad, vw - 2 * pad, Z.coach.y - T - 2 * pad);
      return L;
    }
    const mh = Math.round(vh * (phoneLand ? 0.29 : tab ? 0.38 : 0.42));
    const mw = Math.round(mh * 0.9127);
    let dy = E, // the lower edge of the box above the lower edge of the window
      right = E + (colW ? colW + E : 0);
    if (tab && (nextShown || hintShown)) {
      // Next and Hint side by side in the corner, the box above them
      if (nextShown) Z.next = R(vw - E - nextW, vh - E - nextH, nextW, nextH);
      if (hintShown) Z.hint = R(vw - E - nextW - (nextShown ? nextW + 10 : 0), vh - E - nextH, nextW, nextH);
      dy = E + nextH + 12;
      right = E;
    } else column();
    const dh = Math.round(clamp(st.dialogH || 0, phoneLand ? vh * 0.29 : 116 * px, vh * 0.52));
    const H = Math.max(mh, dh + dy);
    Z.coach = R(x, vh - H, vw - x - right, H);
    L.portrait = { w: mw, h: mh };
    L.dialogH = dh;
    L.dialogB = dy;
    const dTop = vh - dy - Math.max(dh, tab ? 0 : colH);
    const mx = x + mw + (phone ? 8 : 12);
    L.free = best(
      R(pad, T + pad, vw - 2 * pad, vh - H - T - 2 * pad),
      R(mx, T + pad, vw - mx - pad, dTop - T - 2 * pad),
    );
    return L;
  }

  if (phoneLand) {
    // work: task card, tray and tools on the left; stage in the middle; the view cube above Hint and Next on the right
    const Lw = Math.round(clamp(vw * 0.42, 260, 420));
    let y = T + pad;
    const x = pad,
      w = Lw - 2 * pad;
    const toolsH = tools ? toolS + 2 * gap : 0;
    const tr = trayN ? trayFit(w, 1) : null;
    const trayH = tr ? tr.h : 0;
    const coachH = Math.min(st.coachH || u * 6, vh - y - pad - trayH - toolsH - (trayH ? gap : 0) - (toolsH ? gap : 0));
    Z.coach = R(x, y, w, coachH);
    y += coachH + gap;
    if (tr) {
      Z.tray = R(x, y, tr.w, trayH);
      y += trayH + gap;
    }
    if (tools) Z.tools = R(x, y, Math.min(w, tools * (toolS + gap) + gap), toolsH);
    column();
    let fx = Lw,
      fw = vw - Lw - (colW ? colW + E : 0),
      fy = T;
    const fh = vh - T - pad;
    if (colW) L.col = R(vw - E - nextW - 40, T + pad, nextW + 40, vh - T - pad - E - colH - gap);
    if (st.panel || st.sbx) {
      const pw = Math.round(clamp(vw * 0.3, 200, 300));
      const px1 = vw - E - (colW ? colW + E : 0);
      const full = vh - T - 2 * pad;
      const ph = st.sbx || !st.panelH ? full : Math.min(full, Math.round(st.panelH + 2));
      Z.panel = R(px1 - pw, T + pad, pw, ph);
      const belowH = fh - (ph + pad);
      if (!st.sbx && ph < full && belowH > fh * 0.5 && belowH * fw > fh * (fw - pw - pad)) {
        L.free = R(fx + pad, fy + ph + 2 * pad, fw - 2 * pad, belowH - pad);
        return L;
      }
      fw -= pw + pad;
    }
    if (st.inspect) {
      const iw = Math.round(clamp(vw * 0.3, 200, 280));
      Z.panel = R(pad, T + pad, iw, vh - T - 2 * pad);
      delete Z.coach;
      fx = iw + 2 * pad;
      fw = vw - fx;
    }
    L.free = R(fx + pad, fy + pad, fw - 2 * pad, fh - pad);
    return L;
  }

  if (narrow || tabPort) {
    // phone and upright tablet, work: from below — tools beside Next; tray or task card beside Hint; the task card above the tray
    const w = vw - 2 * E;
    const wc = w - (colW ? colW + E : 0);
    let y = vh - E;
    column();
    if (tools || nextShown) {
      const rowH = Math.max(tools ? toolS + 2 * gap : 0, nextShown ? nextH : 0);
      y -= rowH;
      if (tools) {
        const th = toolS + 2 * gap;
        Z.tools = R(E, y + (rowH - th) / 2, Math.min(tools * (toolS + gap) + gap, wc), th);
      }
      y -= colGap;
    }
    let bottom; // y of the top edge of the bottom band (the stage ends here)
    if (st.inspect) bottom = vh - pad;
    else {
      const cy = hintShown ? Z.hint.y : y;
      if (trayN) {
        const tr = trayFit(wc, 2);
        y -= tr.h;
        Z.tray = R(E, y, tabPort ? tr.w : wc, tr.h);
        y = Math.min(y, cy) - colGap;
      }
      const cw = trayN ? w : wc;
      const coachH = Math.round(Math.min(st.coachH || u * 6, vh * 0.3));
      y -= coachH;
      Z.coach = R(E, y, cw, coachH);
      bottom = Math.min(y, trayN ? y : cy) - gap;
    }
    let fh = bottom - T;
    if (st.panel || st.sbx || st.inspect) {
      const ph = Math.round(
        Math.min(
          fh * 0.55,
          st.panel && !st.sbx && !st.inspect && st.panelH ? st.panelH + 2 : Math.max(st.panelH || 0, vh * 0.3),
        ),
      );
      Z.panel = R(E, bottom - ph, w, ph);
      fh -= ph + gap;
    }
    L.free = R(pad, T + pad, vw - 2 * pad, fh - pad);
    return L;
  }

  // ---- landscape / tablet / desktop, work: bottom band  [task card | tray over tools | Hint over Next]
  const cw = Math.round(clamp(vw * 0.3, u * 19, u * 30));
  const midX = E + cw + E,
    midW = vw - midX - E - (colW ? colW + E : 0);
  const toolsH = tools ? toolS + 2 * gap : 0;
  const tr = trayN ? trayFit(midW, vh < 720 ? 1 : 2) : null;
  const trayH = tr ? tr.h : 0;
  const dockH = toolsH + trayH + (toolsH && trayH ? gap : 0);
  const coachH = Math.round(Math.max(st.coachH || u * 5.5, u * 4.5));
  const bandH = Math.max(dockH + pad - E, coachH, colH); // tray and tools stand a little lower: more room for the model
  Z.coach = R(E, vh - E - coachH, cw, coachH);
  let y = vh - pad;
  if (tools) {
    const tw = Math.min(tools * (toolS + gap) + gap, midW);
    y -= toolsH;
    Z.tools = R(midX + (midW - tw) / 2, y, tw, toolsH);
    y -= gap;
  }
  if (tr) {
    y -= trayH;
    Z.tray = R(midX + (midW - tr.w) / 2, y, tr.w, trayH);
  }
  column();
  const bottom = vh - E - bandH - gap; // y of the top edge of the bottom band (the stage ends here)
  let fx = 0,
    fw = vw;
  if (st.panel || st.sbx) {
    const pw = Math.round(clamp(vw * (st.panelWide ? 0.34 : 0.28), u * 17, u * 30));
    const full = (st.sbx ? vh - pad - (colH ? E + colH : 0) : bottom) - T - pad;
    // v5c: an action panel is drawn at its content height; the stage keeps whichever is larger — the area left of
    // the panel, or the full-width area below it
    const ph = st.sbx || !st.panelH ? full : Math.min(full, Math.round(st.panelH + 2));
    Z.panel = R(vw - pad - pw, T + pad, pw, ph);
    fw = vw - pw - pad;
    if (!st.sbx && ph < full) {
      const leftA = (vw - pw - 3 * pad) * (bottom - T - pad),
        belowH = bottom - (T + pad + ph + gap),
        belowA = (vw - 2 * pad) * belowH;
      if (belowH > (bottom - T) * 0.45 && belowA > leftA) {
        L.free = R(pad, T + pad + ph + gap, vw - 2 * pad, belowH - pad);
        return L;
      }
    }
  }
  if (st.inspect) {
    const iw = Math.round(clamp(vw * 0.22, 200, 300));
    Z.panel = R(pad, T + pad, iw, vh - T - 2 * pad);
    fx = iw + 2 * pad;
    fw = vw - fx;
    delete Z.coach;
    L.free = R(fx + pad, T + pad, fw - 2 * pad, vh - T - 2 * pad);
    return L;
  }
  L.free = R(fx + pad, T + pad, fw - 2 * pad, bottom - T - pad);
  return L;
}

// write rects to DOM elements (inline styles beat every older rule)
export function place(el, r) {
  if (!el) return;
  if (!r) {
    el.style.display = 'none';
    return;
  }
  el.style.display = '';
  Object.assign(el.style, {
    position: 'absolute',
    left: r.x + 'px',
    top: r.y + 'px',
    width: r.w + 'px',
    height: r.h + 'px',
    right: 'auto',
    bottom: 'auto',
    transform: 'none',
    translate: 'none',
    maxWidth: 'none',
    maxHeight: 'none',
  });
}
