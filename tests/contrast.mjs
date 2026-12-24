// Text contrast as a person sees it: every visible text of the page against the pixels that are really behind it (panel,
// gradient, mat, 3D model). Two passes: colours and line boxes from the DOM, then a picture with all letters transparent.
// Used by matrix.mjs. Left out: switched-off controls (locked Next, disabled answers — they are meant to recede) and
// anything that a window covers.
export async function lowContrast(page, min = 4.5) {
  const items = await page.evaluate(() => {
    const rgba = (s) => (s.match(/[\d.]+/g) || []).map(Number);
    const out = [];
    const skip =
      '[inert], [aria-hidden="true"], :disabled, [aria-disabled="true"], .locked, .used, .off, .hidden, #loading, .right, .bad, .dim';
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const text = n.nodeValue.trim();
      const el = n.parentElement;
      if (!text || !el || el.closest('script, style, noscript') || el.closest(skip)) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden') continue;
      const c = rgba(el instanceof SVGElement ? cs.fill : cs.color);
      if (c.length < 3) continue;
      let a = c[3] ?? 1;
      for (let x = el; x; x = x.parentElement) a *= Number(getComputedStyle(x).opacity);
      if (a < 0.05) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      for (const q of r.getClientRects()) {
        if (q.width < 3 || q.height < 5) continue;
        const cx = q.left + q.width / 2,
          cy = q.top + q.height / 2;
        const top = document.elementsFromPoint(cx, cy);
        // the letters must be on top; labels of the 3D view do not take the pointer, so they are not in that list
        const hit = top.indexOf(el);
        if (cx < 0 || cy < 0 || cx >= innerWidth || cy >= innerHeight) continue;
        if (
          hit < 0
            ? !el.closest('.mk, #overlay, #titleCard') || top[0]?.closest('.panel, #askPop, #modal, #hbPop')
            : false
        )
          continue;
        const over = hit > 0 ? top.slice(0, hit).find((x) => !x.contains(el) && !el.contains(x)) : null;
        if (over) continue;
        out.push({
          text: text.slice(0, 32),
          c: c.slice(0, 3),
          a,
          x: q.left,
          y: q.top,
          w: q.width,
          h: q.height,
          cls: (el.className?.baseVal ?? el.className) || el.tagName,
        });
      }
    }
    return out;
  });
  const css = await page.addStyleTag({
    content:
      '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;transition:none!important;animation-play-state:paused!important}svg text,svg tspan{fill:transparent!important}',
  });
  const png = (await page.screenshot({ type: 'png' })).toString('base64');
  await css.evaluate((e) => e.remove());
  return page.evaluate(
    async ({ items, png, min }) => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + png;
      await img.decode();
      const cv = document.createElement('canvas');
      cv.width = img.width;
      cv.height = img.height;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      const k = img.width / innerWidth;
      const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
      const low = [];
      let lowest = 99,
        at = '';
      for (const t of items) {
        // in pieces about as wide as a word: a label may start on the panel and end over the model
        const n = Math.max(1, Math.round(t.w / 48));
        for (let i = 0; i < n; i++) {
          const x0 = Math.max(0, Math.floor((t.x + (t.w / n) * i) * k)),
            x1 = Math.min(cv.width, Math.ceil((t.x + (t.w / n) * (i + 1)) * k)),
            y0 = Math.max(0, Math.floor(t.y * k)),
            y1 = Math.min(cv.height, Math.ceil((t.y + t.h) * k));
          if (x1 - x0 < 2 || y1 - y0 < 2) continue;
          const d = g.getImageData(x0, y0, x1 - x0, y1 - y0).data;
          const b = [0, 0, 0];
          for (let j = 0; j < d.length; j += 4) for (let m = 0; m < 3; m++) b[m] += d[j + m];
          for (let m = 0; m < 3; m++) b[m] /= d.length / 4;
          const f = t.c.map((v, m) => v * t.a + b[m] * (1 - t.a));
          const [p, q] = [lum(f), lum(b)];
          const r = (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05);
          if (r < lowest) {
            lowest = r;
            at = t.text;
          }
          if (r < min) low.push(`${r.toFixed(2)} «${t.text}» .${t.cls}`);
        }
      }
      return { n: items.length, lowest, at, low: [...new Set(low)] };
    },
    { items, png, min },
  );
}
