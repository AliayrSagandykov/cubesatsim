// v4 responsive layout: one fluid UI scale (--ui) and zones that never intersect.
// computeLayout() works on numbers only (testable); applyLayout() writes the rects to the DOM and returns the
// free rect — the part of the stage not covered by any UI — which the camera frames into (camera/).
//
// Zones: top (brand + progress widget + controls) · coach (visual-novel dialogue in `say`, compact objective in `do`)
//        · tools · tray · next · panel (action controls) · popups live inside the free rect.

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

// st: { mode: 'menu'|'guided'|'sandbox'|'viewer', beat: 'say'|'do'|'ask'|'reward', level, tools: n, trayN, panel: bool,
//       panelWide: bool, sbx: bool (free-build list), inspect: bool, touch: bool, coachH (measured), dialogH (measured) }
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
    // landscape free area: a column on its right edge (cube, Home below)
    const zh = s + gap + hit;
    if (F.w < s * 3 || F.h < zh + 40) return L;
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
  const cls = viewClass(vw, vh, st.touch);
  const pad = Math.round(clamp(u * 0.7, 6, 16));
  const hit = st.touch ? 44 : 40;
  const Z = {};
  const L = { u, cls, pad, hit, zones: Z };
  // ---- top band
  const T = Math.round(Math.max(hit + 2 * Math.max(4, pad * 0.6), u * 3.6));
  Z.top = R(0, 0, vw, T);
  if (st.mode === 'menu') {
    L.free = R(vw * (vw > 760 ? 0.45 : 0), T, vw * (vw > 760 ? 0.55 : 1), vh - T);
    L.tray = { perPage: 0, pages: 0 };
    return L;
  }
  const say = st.beat === 'say';
  const level = st.level || 'medium';
  const nextW = Math.round(clamp(u * 10.5, 120, 230)),
    nextH = Math.round(Math.max(hit + 4, u * 3.5));
  const toolS = Math.round(Math.max(hit, u * 3.2)); // tool button
  const gap = Math.round(Math.max(4, u * 0.4));
  const tileW = Math.round(Math.max(66, u * 6.6)),
    tileH = Math.round(Math.max(hit + 8, u * 4));
  const arrow = Math.round(Math.max(hit, u * 2.6));
  const phoneLand = cls === 'phone-land',
    narrow = vw < 700 && !phoneLand;
  // the coach: visual-novel portrait in `say`, compact avatar + objective in `do`
  const portraitFrac = { easy: 0.34, medium: 0.28, hard: 0.2 }[level] || 0.28;
  let bottom; // y of the top edge of the bottom band (stage ends here)
  L.tray = { perPage: 0, pages: 1, tileW, tileH, perRow: 0, rows: 0 };
  const showDock = !say && st.mode !== 'viewer' && !st.inspect;
  const trayN = showDock ? st.trayN || 0 : 0;
  const tools = showDock ? st.tools || 0 : 0;
  const nextShown = st.mode === 'guided' && !st.inspect;

  if (phoneLand) {
    // dock on the left side: coach on top, tray, tools; stage on the right; Next in the bottom-right corner
    const Lw = Math.round(clamp(vw * 0.42, 260, 420));
    let y = T + pad;
    const x = pad,
      w = Lw - 2 * pad;
    const toolsH = tools ? toolS + 2 * gap : 0;
    let trayRowsMax = 1;
    const perRow = Math.max(1, Math.floor((w - 2 * arrow - 2 * gap) / (tileW + gap)));
    const trayH = trayN ? tileH + 2 * gap : 0;
    let coachH = Math.min(st.coachH || u * 6, vh - y - pad - trayH - toolsH - (trayH ? gap : 0) - (toolsH ? gap : 0));
    if (say) {
      const pw = Math.round(Math.min(w * 0.3, (vh - T) * 0.55 * 0.78));
      const ph = Math.round(pw / 0.78);
      L.portrait = { w: pw, h: ph };
      coachH = Math.min(vh - y - pad, Math.max(ph, st.dialogH || u * 7));
    }
    Z.coach = R(x, y, w, coachH);
    y += coachH + gap;
    if (trayN) {
      Z.tray = R(x, y, w, trayH);
      y += trayH + gap;
      L.tray = {
        ...L.tray,
        perRow,
        rows: trayRowsMax,
        perPage: perRow * trayRowsMax,
        pages: Math.ceil(trayN / (perRow * trayRowsMax)),
      };
    }
    if (tools) {
      Z.tools = R(x, y, Math.min(w, tools * (toolS + gap) + gap), toolsH);
    }
    if (nextShown) Z.next = R(vw - pad - nextW, vh - pad - nextH, nextW, nextH);
    let fx = Lw,
      fy = T,
      fw = vw - Lw,
      fh = vh - T - (nextShown ? nextH + 2 * pad : pad);
    if (st.panel || st.sbx) {
      const pw = Math.round(clamp(vw * 0.3, 200, 300));
      const full = vh - T - 2 * pad - (nextShown ? nextH + pad : 0);
      const ph = st.sbx || !st.panelH ? full : Math.min(full, Math.round(st.panelH + 2));
      Z.panel = R(vw - pad - pw, T + pad, pw, ph);
      const belowH = fh - (ph + pad);
      if (!st.sbx && ph < full && belowH > fh * 0.5 && belowH * fw > fh * (fw - pw - pad)) {
        fy = T + ph + pad;
        fh = belowH;
      } else fw -= pw + pad;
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

  if (narrow) {
    // phone / narrow portrait: stacked bottom band — coach line, tray, tools + Next
    const w = vw - 2 * pad;
    let y = vh - pad;
    const rowH = Math.max(toolS + 2 * gap, nextH);
    if (tools || nextShown) {
      y -= rowH;
      if (tools) Z.tools = R(pad, y, Math.min(tools * (toolS + gap) + gap, w - (nextShown ? nextW + gap : 0)), rowH);
      if (nextShown) Z.next = R(vw - pad - nextW, y + (rowH - nextH) / 2, nextW, nextH);
      y -= gap;
    }
    if (trayN) {
      const perRow = Math.max(1, Math.floor((w - 2 * arrow - 2 * gap) / (tileW + gap)));
      const rows = Math.min(2, Math.ceil(trayN / perRow));
      const trayH = rows * tileH + (rows - 1) * gap + 2 * gap;
      y -= trayH;
      Z.tray = R(pad, y, w, trayH);
      y -= gap;
      L.tray = { ...L.tray, perRow, rows, perPage: perRow * rows, pages: Math.ceil(trayN / (perRow * rows)) };
    }
    let coachH = Math.round(Math.min(st.coachH || u * 6, vh * (say ? 0.5 : 0.3)));
    if (say) {
      const pw = Math.round(Math.min(vw * 0.3, vh * portraitFrac * 0.62));
      const ph = Math.round(pw / 0.78);
      L.portrait = { w: pw, h: ph };
      coachH = Math.round(Math.min(vh * 0.5, Math.max(ph, st.dialogH || u * 8)));
    }
    y -= coachH;
    Z.coach = R(pad, y, w, coachH);
    bottom = y - gap;
    if (st.inspect) {
      delete Z.coach;
      bottom = vh - pad;
    }
    let fy = T,
      fh = bottom - T;
    if (st.panel || st.sbx || st.inspect) {
      const ph = Math.round(
        Math.min(
          fh * 0.55,
          st.panel && !st.sbx && !st.inspect && st.panelH ? st.panelH + 2 : Math.max(st.panelH || 0, vh * 0.3),
        ),
      );
      Z.panel = R(pad, bottom - ph, w, ph);
      fh -= ph + gap;
    }
    L.free = R(pad, fy + pad, vw - 2 * pad, fh - pad);
    return L;
  }

  // ---- landscape / tablet / desktop: bottom band  [coach | tray over tools | Next]
  const nextCol = nextShown ? nextW + pad : 0;
  if (say) {
    const ph = Math.round(clamp(vh * portraitFrac, u * 7, vh * 0.42));
    const pw = Math.round(ph * 0.78);
    const dh = Math.round(Math.max(st.dialogH || u * 7.5, u * 6));
    const bandH = Math.max(ph, dh);
    // v5: dialogue lines of at most ~70 characters: the band is limited in width and centred (portrait + box together)
    const em = u * ({ easy: 1.4, hard: 1.1 }[level] || 1.25);
    const cw = Math.min(vw - 2 * pad, Math.round(pw + gap + 70 * 0.54 * em + u * 3.2));
    Z.coach = R(Math.round((vw - cw) / 2), vh - pad - bandH, cw, bandH);
    L.portrait = { w: pw, h: ph };
    L.dialogH = dh;
    bottom = vh - pad - bandH - gap;
  } else {
    const cw = Math.round(clamp(vw * 0.27, u * 18, u * 30));
    const midX = pad + cw + pad,
      midW = vw - midX - pad - nextCol;
    const toolsH = tools ? toolS + 2 * gap : 0;
    let trayH = 0;
    if (trayN) {
      const perRow = Math.max(1, Math.floor((midW - 2 * arrow - 2 * gap) / (tileW + gap)));
      const rows = Math.min(vh < 720 ? 1 : 2, Math.ceil(trayN / perRow));
      trayH = rows * tileH + (rows - 1) * gap + 2 * gap;
      L.tray = { ...L.tray, perRow, rows, perPage: perRow * rows, pages: Math.ceil(trayN / (perRow * rows)) };
    }
    const dockH = toolsH + trayH + (toolsH && trayH ? gap : 0);
    const coachH = Math.round(Math.max(st.coachH || u * 5.5, u * 4.5));
    const bandH = Math.max(dockH, coachH, nextShown ? nextH : 0);
    const by = vh - pad - bandH;
    Z.coach = R(pad, vh - pad - coachH, cw, coachH);
    let y = vh - pad;
    if (tools) {
      const tw = tools * (toolS + gap) + gap;
      y -= toolsH;
      Z.tools = R(midX + (midW - Math.min(tw, midW)) / 2, y, Math.min(tw, midW), toolsH);
      y -= gap;
    }
    if (trayN) {
      const tw = Math.min(midW, L.tray.perRow * (tileW + gap) + 2 * arrow + 3 * gap);
      y -= trayH;
      Z.tray = R(midX + (midW - tw) / 2, y, tw, trayH);
    }
    bottom = by - gap;
  }
  if (nextShown && !say) Z.next = R(vw - pad - nextW, vh - pad - nextH, nextW, nextH);
  if (nextShown && say) Z.next = null;
  let fx = 0,
    fw = vw;
  const panelOn = (st.panel && !say) || st.sbx;
  if (panelOn) {
    const pw = Math.round(clamp(vw * (st.panelWide ? 0.34 : 0.28), u * 17, u * 30));
    const full = (st.sbx ? vh - pad : bottom) - T - pad;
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
        if (st.inspect) {
          /* */
        } else return L;
      }
    }
  }
  if (st.inspect) {
    const iw = Math.round(clamp(vw * 0.22, 200, 300));
    Z.panel = R(pad, T + pad, iw, bottom - T - pad);
    fx = iw + 2 * pad;
    fw = vw - fx;
    delete Z.coach;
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
