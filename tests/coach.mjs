// Proof of the mentor's drawing (v5 §1, v8 §4): renders every pose x mood x mouth x blink at three sizes into contact sheets and runs a geometric check.
import { proof, outDir, ensureServer, SERVER } from './lib.mjs';

await proof('coach', async (b) => {
  await ensureServer();
  const OUT = outDir('v8_coach'); // imports site/js/coach_art.js, so it always runs on the local server
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  await p.goto(SERVER);
  await p.waitForTimeout(500);
  const res = await p.evaluate(async () => {
    const A = await import('./js/coach_art.js');
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#0b4fae';
    document.body.appendChild(host);
    const svg0 = (v, c) => {
      const d = document.createElement('div');
      d.innerHTML = A.coachSVG(v, c);
      return d.firstElementChild;
    };
    const problems = [];
    let n = 0;
    const box = (s, sel) => {
      const els = [...s.querySelectorAll(sel)].filter((e) => {
        let x = e;
        while (x && x !== s) {
          if (x.getAttribute && x.getAttribute('display') === 'none') return false;
          x = x.parentNode;
        }
        return true;
      });
      if (!els.length) return null;
      let r = null;
      for (const e of els) {
        const q = e.getBBox();
        r = r
          ? {
              x0: Math.min(r.x0, q.x),
              y0: Math.min(r.y0, q.y),
              x1: Math.max(r.x1, q.x + q.width),
              y1: Math.max(r.y1, q.y + q.height),
            }
          : { x0: q.x, y0: q.y, x1: q.x + q.width, y1: q.y + q.height };
      }
      return r;
    };
    const test = document.createElement('div');
    document.body.appendChild(test);
    for (const pose of A.POSES)
      for (const mood of A.MOODS)
        for (const mouth of ['c', 'h', 'o'])
          for (const blink of [false, true]) {
            test.innerHTML = '';
            const s = svg0();
            s.style.width = '260px';
            test.appendChild(s);
            A.setFace(s, { mood, pose, mouth, blink });
            n++;
            const id = `${pose}/${mood}/${mouth}/${blink ? 'blink' : 'open'}`;
            const sk = box(s, '.skull'),
              mo = box(s, '.mouth'),
              no = box(s, '.nose'),
              ey = box(s, blink ? '.eyes-closed' : '.eyes-open'),
              ears = box(s, '.ear'),
              neck = box(s, '.neck');
            const inside = (a, o, m = 0) =>
              a.x0 >= o.x0 + m && a.x1 <= o.x1 - m && a.y0 >= o.y0 + m && a.y1 <= o.y1 - m;
            if (!inside(mo, sk, 4)) problems.push(id + ': mouth not inside head');
            if (!inside(no, sk, 4)) problems.push(id + ': nose not inside head');
            if (!(mo.y0 > no.y1)) problems.push(id + ': mouth not below nose');
            if (!(mo.y1 < sk.y1 - 3)) problems.push(id + ': mouth not above chin');
            if (!(ey.y1 < no.y0 + 1)) problems.push(id + ': eyes not above nose');
            const eyeMid = (ey.y0 + ey.y1) / 2,
              faceMid = (sk.y0 + sk.y1) / 2;
            if (Math.abs(eyeMid - faceMid) > 6) problems.push(id + ': eyes off mid-line ' + eyeMid.toFixed(1));
            if (!(ears.y0 <= eyeMid + 2 && ears.y1 >= no.y0)) problems.push(id + ': ears not level eyes–nose');
            if (!(mo.y0 >= sk.y0 + ((sk.y1 - sk.y0) * 2) / 3 - 3)) problems.push(id + ': mouth not in lower third');
            if (!(neck.y0 < sk.y1 - 8 && neck.y1 > sk.y1 + 20 && neck.x0 > sk.x0 + 15 && neck.x1 < sk.x1 - 15))
              problems.push(id + ': neck not joined below jaw');
            // hands must touch their sleeve end
            const g = s.querySelector('.pose-' + pose);
            const hand = g.querySelector('.hand');
            if (hand) {
              const hb = hand.getBBox();
              const paths = [...g.querySelectorAll(':scope > path')];
              const ends = paths.map((pp) => {
                const L = pp.getTotalLength();
                return pp.getPointAtLength(L);
              });
              const ok = ends.some(
                (e) =>
                  e.x >= hb.x - 12 && e.x <= hb.x + hb.width + 12 && e.y >= hb.y - 12 && e.y <= hb.y + hb.height + 12,
              );
              if (!ok) problems.push(id + ': hand detached');
            }
            // arms start at shoulders (inside torso)
            for (const pp of g.querySelectorAll(':scope > path')) {
              const st = pp.getPointAtLength(0);
              if (!(st.y > 190 && st.y < 215 && st.x > 70 && st.x < 170)) problems.push(id + ': arm not at shoulder');
            }
          }
    test.remove();
    return { n, problems };
  });
  console.log('states checked', res.n, 'problems', res.problems.length);
  for (const x of res.problems.slice(0, 40)) console.log('  ' + x);
  // contact sheets: rows pose, columns mood x mouth; one sheet with eyes open, one blink; three sizes
  for (const [size, view, label] of [
    [420, '0 0 260 300', 'L420'],
    [200, '0 0 260 300', 'M200'],
    [56, 'AV', 'A56'],
  ]) {
    for (const blink of [false, true]) {
      await p.evaluate(
        async ({ size, view, blink }) => {
          const A = await import('./js/coach_art.js');
          document.body.innerHTML = '';
          document.body.style.cssText = 'margin:0;background:#0b4fae;font:11px sans-serif;color:#cfd8ff';
          const w = document.createElement('div');
          w.id = 'sheet';
          w.style.cssText = `display:inline-grid;gap:6px;padding:8px;grid-template-columns:repeat(${1 + 3 * A.MOODS.length},auto)`;
          document.body.appendChild(w);
          const lab = (t) => {
            const d = document.createElement('div');
            d.textContent = t;
            d.style.cssText = 'align-self:center;writing-mode:horizontal-tb';
            return d;
          };
          w.appendChild(lab(''));
          for (const m of A.MOODS) for (const mo of ['c', 'h', 'o']) w.appendChild(lab(m + ' ' + mo));
          for (const pose of A.POSES) {
            w.appendChild(lab(pose));
            for (const m of A.MOODS)
              for (const mo of ['c', 'h', 'o']) {
                const d = document.createElement('div');
                const av = view === 'AV';
                d.innerHTML = A.coachSVG(av ? A.AVATAR_VIEW : view, 'x');
                const s = d.firstElementChild;
                if (av) {
                  s.setAttribute('preserveAspectRatio', 'xMidYMid meet');
                  d.style.cssText = `width:${size}px;height:${size}px;border-radius:50%;overflow:hidden;background:#06327d`;
                  s.style.cssText = 'width:100%;height:100%';
                } else {
                  d.style.cssText = `width:${(size * 260) / 300}px;height:${size}px;background:#0a5fd0`;
                  s.style.cssText = 'width:100%;height:100%';
                }
                A.setFace(s, { mood: m, pose, mouth: mo, blink });
                w.appendChild(d);
              }
          }
        },
        { size, view, blink },
      );
      const el = await p.$('#sheet');
      await p.setViewportSize({ width: 6000, height: 3200 });
      await el.screenshot({ path: `${OUT}sheet_${label}_${blink ? 'blink' : 'open'}.png` });
    }
  }
  return { checks: res.n, problems: res.problems };
});
