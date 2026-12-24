// Responsive matrix: zones never overlap, tray reachable, texts not clipped, subject framed, text contrast ≥ 4.5 : 1 —
// 22 window sizes in the light theme, 6 in the dark one.   --vps=390x844,…   --theme=dark
import { area, stillPages, args, BASE, OUT, log, fail, browser, pictures } from './lib.mjs';
import { lowContrast } from './contrast.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const MATRIX = args.vps
  ? args.vps.split(',')
  : [
      '1024x600',
      '1180x640',
      '1280x680',
      '1280x720',
      '1366x768',
      '1440x780',
      '1440x900',
      '1470x800',
      '1512x860',
      '1512x982',
      '1728x1000',
      '1728x1117',
      '1920x960',
      '1920x1080',
      '2560x1300',
      '2560x1440',
      '3440x1300',
      '1024x768',
      '768x1024',
      '844x390',
      '390x844',
      '360x640',
    ];
const DARK = args.vps ? MATRIX : ['1470x800', '1920x1080', '1024x600', '768x1024', '844x390', '390x844'];
const RUNS = [
  ...(args.theme === 'dark' ? [] : MATRIX.map((vp) => [vp, 'light'])),
  ...(args.theme === 'light' ? [] : DARK.map((vp) => [vp, 'dark'])),
];
const MIN = 4.5;
const MSCENES = {
  say: (S) => {
    S.goto('solder-reg');
    S.eng.coach.flush();
    S.eng.introLines(S.eng.constructor && window.__sim.config && { id: 'solder-reg', ch: 'solder' }, null, 0, 0);
  },
  board3: (S) => {
    S.goto('solder-board3');
    S.flushCoach();
  },
  bms: (S) => {
    S.goto('battery-bms');
    S.flushCoach();
  },
  jumpers: (S) => {
    S.goto('case-jumpers');
    S.flushCoach();
  },
  ask: (S) => {
    S.goto('solder-reg');
    S.flushCoach();
    while (S.action().d.type !== 'check') S.completeAction();
    S.flushCoach();
    const a = S.action();
    a.locked = false;
    a.refresh();
  },
  wrong: (S) => {
    S.goto('solder-reg');
    S.flushCoach();
    while (S.action().d.type !== 'check') S.completeAction();
    S.flushCoach();
    const a = S.action();
    a.locked = false;
    a.pick(a.order.findIndex((x) => !x.ok));
  },
  help: (S) => {
    S.goto('battery-volt');
    S.flushCoach();
    S.eng.ui.helpPop(true);
  },
  sensors: (S) => {
    S.goto('test-sensors');
    S.flushCoach();
  },
  flight: (S) => {
    S.goto('wrap-flight');
    S.flushCoach();
  },
  pause: (S) => {
    S.goto('frame-rods');
    S.flushCoach();
    S.pause();
  },
  menu: (S) => {
    S.resume();
    S.openMenu();
  },
  picker: (S) => {
    S.openMenu();
    S.eng.ui.levelPicker('x', 'medium', () => {});
  },
  sandbox: (S) => {
    document.getElementById('modal').classList.add('hidden');
    S.startSandbox();
    S.flushCoach();
  },
  inspect: (S) => {
    S.goto('wrap-inspect');
    S.flushCoach();
    S.inspect(true);
  },
  hotspots: (S) => {
    S.inspect(false);
    S.goto('intro-welcome');
    S.flushCoach();
    S.advance();
  },
  safety: (S) => {
    S.goto('intro-safety');
    S.flushCoach();
    S.advance();
  },
  handbook: (S) => {
    S.goto('solder-reg');
    S.flushCoach();
    S.eng.ui.openHandbook({ tab: 'tools', id: 'iron' });
  },
  hbparts: (S) => {
    S.eng.ui.hb.show({ tab: 'parts' });
  },
  hbsafety: (S) => {
    S.eng.ui.hb.show({ tab: 'safety' });
  },
};
async function matrixTest() {
  fs.mkdirSync(`${OUT}/v8_matrix`, { recursive: true });
  const report = [];
  const least = { light: [99, ''], dark: [99, ''] };
  for (const [vp, theme] of RUNS) {
    const [w, h] = vp.split('x').map(Number);
    const touch = (w < 900 && h > w) || h < 480;
    for (const lang of [
      'ru',
      ...(theme === 'light' && ['1024x600', '390x844', '844x390'].includes(vp) ? ['kk'] : []),
    ]) {
      const ctx = await browser.newContext({
        viewport: { width: w, height: h },
        hasTouch: touch,
        isMobile: touch,
        deviceScaleFactor: 1,
      });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      await p.goto(`${BASE}${BASE.includes('?') ? '&' : '?'}test=1&lang=${lang}&level=medium`);
      await p.waitForFunction('window.__sim && window.__sim.steps', null, { timeout: 90000 });
      await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 5000 }).catch(() => {});
      if (theme === 'dark') await p.evaluate(() => window.__sim.eng.setSetting('theme', 'dark'));
      const id = theme === 'dark' ? lang + ' dark' : lang;
      const shots = [];
      const row = { vp, lang, theme, scenes: {} };
      let lowest = [99, ''];
      for (const [name, fn] of Object.entries(MSCENES)) {
        if (name === 'say')
          await p.evaluate(() => {
            const S = window.__sim;
            S.goto('solder-reg');
            S.eng.state.heard = {};
            S.goto('solder-reg');
          });
        else await p.evaluate(`(${fn.toString()})(window.__sim)`);
        await p.evaluate(() => window.__sim.relayout());
        await p.waitForTimeout(60);
        await p.evaluate(() => window.__sim.relayout());
        const r = await p.evaluate(() => window.__sim.layoutReport());
        const probs = [...r.problems];
        const overlay = ['pause', 'menu', 'picker', 'handbook', 'hbparts', 'hbsafety'].includes(name);
        if (!overlay && Math.abs(r.canvasAspect - r.viewAspect) > 0.01) probs.push('canvas aspect');
        const zoomed =
          !overlay &&
          (await p.evaluate(() => (window.__sim.eng.cam.workZoom || 1) > 1.001 && !!window.__sim.eng.cam.workActive()));
        if (!overlay && !zoomed && !['inspect', 'sandbox'].includes(name) && r.focus && r.free) {
          const f = r.focus,
            F = r.free;
          const cx = f.x + f.w / 2,
            cy = f.y + f.h / 2;
          if (cx < F.x || cx > F.x + F.w || cy < F.y || cy > F.y + F.h)
            probs.push('focus centre outside the free rect');
          if (r.focusShare < 0.15 || r.focusShare > 1.12) probs.push(`focus share ${r.focusShare.toFixed(2)}`);
        }
        // v5: the step subject sits centred in the camera rect with ≥ 6 % margin (guided scenes)
        if (['say', 'board3', 'bms', 'jumpers', 'sensors', 'flight'].includes(name)) {
          const c = await p.evaluate(() => window.__sim.camCheck());
          if (!c) probs.push('no camera subject');
          else if (c.zoom > 1.001) {
            /* v5c: zoomed toward dense targets — checked in v5-actions (targets inside the rect) */
          } else {
            if (Math.min(c.mx, c.my) < 0.06 - 1e-3)
              probs.push(`subject margin ${(Math.min(c.mx, c.my) * 100).toFixed(1)} %`);
            if (Math.abs(c.cx) > 0.08 || Math.abs(c.cy) > 0.08)
              probs.push(`subject off-centre ${(c.cx * 100).toFixed(1)} / ${(c.cy * 100).toFixed(1)} %`);
          }
        }
        if (overlay) {
          // full-screen screens: every visible button inside the viewport (or in a scrollable panel), no clipped labels
          const o = await p.evaluate(() => {
            const out = [];
            for (const b of document.querySelectorAll('#menu button, #pauseOv button, #modal button, #hbPop button')) {
              if (!b.offsetParent) continue;
              const q = b.getBoundingClientRect();
              const sc = [
                b.closest('.hb-body'),
                b.closest('.panel'),
                document.getElementById('menu'),
                document.getElementById('pauseOv'),
                document.getElementById('modal'),
              ].find((x) => x && x.contains(b) && x.scrollHeight > x.clientHeight + 1);
              const scroll = !!sc;
              if ((q.right > innerWidth + 1 || q.left < -1 || q.bottom > innerHeight + 1) && !scroll)
                out.push('button outside: ' + b.textContent.trim().slice(0, 20));
              if (b.scrollWidth > b.clientWidth + 2) out.push('clipped: ' + b.textContent.trim().slice(0, 20));
              const min = matchMedia('(pointer: coarse)').matches ? 43.5 : 39.5;
              if (q.height < min && q.width > 0) out.push('small: ' + b.textContent.trim().slice(0, 20));
            }
            return out;
          });
          probs.push(...o);
        }
        if (name === 'board3') {
          // every tray item reachable through the tray's own controls
          const t = await p.evaluate(async () => {
            const tr = document.getElementById('tray');
            const all = [...tr.querySelectorAll('.part')];
            const seen = new Set();
            let guard = 0;
            const prev = tr.querySelector('.tr-prev');
            while (!prev.disabled && guard++ < 20) prev.click();
            for (;;) {
              all.forEach((b, i) => {
                if (!b.hidden) {
                  const r = b.getBoundingClientRect();
                  if (r.width > 0 && r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1)
                    seen.add(i);
                }
              });
              const nx = tr.querySelector('.tr-next');
              if (nx.disabled || guard++ > 30) break;
              nx.click();
            }
            // activate the last one through the tray (select)
            const last = all[all.length - 1];
            last.dispatchEvent(
              new PointerEvent('pointerdown', { bubbles: true, pointerId: 9, clientX: 1, clientY: 1 }),
            );
            window.dispatchEvent(
              new PointerEvent('pointerup', { bubbles: true, pointerId: 9, clientX: 1, clientY: 1 }),
            );
            const sel = window.__sim.action().sel;
            return { n: all.length, seen: seen.size, pages: window.__sim.eng.ui.L.tray.pages, sel };
          });
          if (t.seen !== t.n) probs.push(`tray: reached ${t.seen}/${t.n}`);
          if (t.sel == null) probs.push('tray: last part could not be activated');
          row.tray = t;
          await p.evaluate(() => window.__sim.relayout());
        }
        const ct = await lowContrast(p, MIN);
        for (const x of ct.low) probs.push('contrast ' + x);
        if (ct.lowest < lowest[0]) lowest = [ct.lowest, `${name}: ${ct.at}`];
        row.scenes[name] = { problems: probs, free: r.free, share: r.focusShare, cls: r.cls, u: r.u };
        for (const x of probs) fail(`[matrix ${vp} ${id} ${name}] ${x}`);
        const file = `${OUT}/v8_matrix/${vp}_${id.replace(' ', '_')}_${name}.jpg`;
        if (pictures) await p.screenshot({ path: file, type: 'jpeg', quality: 60 });
        if (pictures) shots.push(file);
        if (name === 'pause') await p.evaluate(() => window.__sim.resume());
        if (['handbook', 'hbparts', 'hbsafety'].includes(name)) {
          // the pop-up itself fits the viewport and scrolls inside
          const hb = await p.evaluate(() => {
            const el = document.getElementById('hbPop');
            const r = el.getBoundingClientRect();
            const bd = el.querySelector('.hb-body');
            return {
              ok: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1,
              scroll: bd.scrollHeight > bd.clientHeight ? 'scrolls' : 'fits',
              clipX: bd.scrollWidth > bd.clientWidth + 2,
            };
          });
          if (!hb.ok) fail(`[matrix ${vp} ${id} ${name}] handbook outside the viewport`);
          if (hb.clipX) fail(`[matrix ${vp} ${id} ${name}] handbook content wider than the pop-up`);
          if (name === 'hbsafety') await p.evaluate(() => window.__sim.eng.ui.hb.close());
        }
      }
      // resize mid-beat keeps the guarantees
      if (vp === '1440x900' && lang === 'ru' && theme === 'light') {
        await p.evaluate(() => {
          const S = window.__sim;
          S.goto('solder-board3');
          S.flushCoach();
        });
        for (const [rw, rh] of [
          [1024, 600],
          [844, 390],
          [1440, 900],
        ]) {
          await p.setViewportSize({ width: rw, height: rh });
          await p.waitForTimeout(150);
          await p.evaluate(() => window.__sim.relayout());
          const r = await p.evaluate(() => window.__sim.layoutReport());
          for (const x of r.problems) fail(`[resize → ${rw}×${rh}] ${x}`);
          if (Math.abs(r.canvasAspect - rw / rh) > 0.01) fail(`[resize → ${rw}×${rh}] canvas aspect`);
          log(`  ok resize mid-beat → ${rw}×${rh}: ${r.problems.length} problems, free ${JSON.stringify(r.free)}`);
        }
      }
      if (errors.length) fail(`[matrix ${vp} ${id}] errors: ${[...new Set(errors)].slice(0, 3).join(' | ')}`);
      // contact sheet per viewport
      if (shots.length)
        try {
          execFileSync('python3', [
            '-c',
            `import sys\nfrom PIL import Image\nfs=sys.argv[2:]\nims=[Image.open(f) for f in fs]\nH=300\nW=[int(i.width*H/i.height) for i in ims]\ncols=5\nrows=(len(ims)+cols-1)//cols\nmw=max(W)\nsh=Image.new('RGB',(cols*(mw+6),rows*(H+6)),'white')\nfor k,i in enumerate(ims): sh.paste(i.resize((W[k],H)),((k%cols)*(mw+6),(k//cols)*(H+6)))\nsh.save(sys.argv[1],quality=70)`,
            `${OUT}/v8_matrix/sheet_${vp}_${id.replace(' ', '_')}.jpg`,
            ...shots,
          ]);
        } catch (e) {
          log('  (contact sheet skipped: ' + e.message.split('\n')[0] + ')');
        }
      const bad = Object.values(row.scenes).reduce((n, x) => n + x.problems.length, 0);
      log(
        `  matrix ${vp} ${id} [${row.scenes.board3?.cls}, ui ${row.scenes.board3?.u?.toFixed(1)} px]: ${bad} problems; free (do) ${row.scenes.board3?.free?.w}×${row.scenes.board3?.free?.h}; focus share say ${row.scenes.say?.share?.toFixed(2)} / do ${row.scenes.board3?.share?.toFixed(2)}; tray ${row.tray?.seen}/${row.tray?.n} on ${row.tray?.pages} page(s); contrast ≥ ${lowest[0].toFixed(2)} (${lowest[1]})`,
      );
      if (lowest[0] < least[theme][0]) least[theme] = [...lowest, vp];
      row.contrast = lowest;
      report.push(row);
      await ctx.close();
    }
  }
  for (const [th, l] of Object.entries(least))
    if (l[0] < 99) log(`  contrast, ${th} theme: lowest ${l[0].toFixed(2)} : 1 — ${l[1]} at ${l[2]}`);
  fs.writeFileSync(`${OUT}/v8_matrix/report.json`, JSON.stringify(report, null, 1));
}

await area('matrix', async () => {
  stillPages();
  await matrixTest();
});
