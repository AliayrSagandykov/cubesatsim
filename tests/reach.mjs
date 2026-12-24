// Shared by layers, quiz and keys: is everything that can be pressed really within reach? Not a test area by itself.
// installReach(page) puts window.__reach into the page; toState(page, name) brings the game into one of the named states.
export async function installReach(page) {
  await page.evaluate(() => {
    const seen = (el) => {
      if (el.tagName !== 'SUMMARY' && el.closest('details:not([open])')) return false;
      for (let e = el; e; e = e.parentElement) {
        const c = getComputedStyle(e);
        if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false;
      }
      return el.getClientRects().length > 0;
    };
    const scroller = (el) => {
      for (let e = el.parentElement; e; e = e.parentElement)
        if (/(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1) return e;
      return null;
    };
    const name = (b) =>
      `${b.id ? '#' + b.id : b.tagName.toLowerCase() + '.' + (b.className?.baseVal ?? b.className)} «${b.textContent.trim().slice(0, 24)}»`;
    // buttons the learner sees and that are switched on. Under a window everything is inert and dimmed: not counted
    const buttons = () =>
      [...document.querySelectorAll('#app button, #app summary')].filter(
        (b) => !b.disabled && !b.closest('[inert]') && seen(b),
      );
    const problems = () => {
      const out = [];
      const S = window.__sim;
      for (const b of buttons()) {
        const sc = scroller(b);
        const keep = sc && sc.scrollTop;
        if (sc) b.scrollIntoView({ block: 'nearest' });
        const r = b.getBoundingClientRect();
        const x = r.left + r.width / 2,
          y = r.top + r.height / 2;
        if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)
          out.push(`${name(b)} outside the window ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
        else {
          const at = document.elementFromPoint(x, y);
          if (!(at && (b === at || b.contains(at)))) out.push(`${name(b)} covered by ${at ? name(at) : 'nothing'}`);
        }
        if (sc) sc.scrollTop = keep;
      }
      const paused = S.eng.paused;
      const pr = document.querySelector('#pauseOv .panel')?.getBoundingClientRect();
      if (paused) {
        const at =
          pr &&
          document.elementFromPoint(
            pr.left + pr.width / 2,
            Math.min(innerHeight - 5, Math.max(5, pr.top + Math.min(pr.height, innerHeight) / 2)),
          );
        const over = document.querySelector('#modal:not(.hidden), #hbPop:not(.hidden)');
        if (!at || !(at.closest('#pauseOv') || (over && over.contains(at))))
          out.push('paused, but the pause menu is not on top: ' + (at ? name(at) : 'nothing'));
      } else if (pr) out.push('pause menu shown, but not paused');
      return out;
    };
    // is there something to do? a button that leads on, a target on the model, a tool, a tile
    const wayForward = () => {
      const S = window.__sim;
      if (
        buttons().some(
          (b) => !b.closest('#topbar, #vcube') && !b.matches('.c-back, .c-help, #btnHint, .nextbtn.locked'),
        )
      )
        return true;
      if (S.state.stepDone) return false;
      const a = S.action();
      return (
        !!(S.eng.overlay && [...S.eng.overlay.items.values()].some((i) => i.pick && !i.done && i.sx != null)) ||
        !!a?.skipping ||
        !!a?.running ||
        !!a?._fin
      );
    };
    const texts = () =>
      [
        ...document.querySelectorAll(
          '#coach .c-text, #coach .c-obj-t, #askBody, #helpPop, #hbPop, #cardBody, #progress, #toolbar',
        ),
      ]
        .filter(seen)
        .map((e) => e.textContent)
        .join('¦');
    window.__reach = { buttons, problems, wayForward, texts, name, seen };
  });
}

// ---- states
export async function drive(page, step, beat, type) {
  const r = await page.evaluate(
    ([step, beat, type]) => {
      const S = window.__sim;
      if (S.eng.mode !== 'guided') S.startGuided(false);
      S.goto(step);
      for (let k = 0; k < 80; k++) {
        const a = S.action();
        const b = S.beat();
        if (b === beat && (!type || a?.d.type === type)) return true;
        if (b === 'say') S.advance();
        else if (b === 'ask') S.answer(true);
        else S.completeAction();
        S.flushCoach();
      }
      return `${S.state.stepId} ${S.beat()} ${S.action()?.d.type}`;
    },
    [step, beat, type],
  );
  if (r !== true) throw new Error(`state not reached: ${step} ${beat} ${type || ''} (${r})`);
  await page.waitForTimeout(80);
}
export async function answer(page, right) {
  await page.evaluate((right) => {
    const a = window.__sim.action();
    document.querySelectorAll('#askQ .qz-btn')[a.order.findIndex((x) => !!x.ok === right)].click();
  }, right);
  await page.waitForTimeout(60);
}
// a state that can be closed by itself: the first Escape closes it, the second pauses
export const STATES = {
  dialogue: { go: (p) => drive(p, 'solder-board3', 'say') },
  work: { go: (p) => drive(p, 'solder-board3', 'do') },
  question: { go: (p) => drive(p, 'solder-header', 'ask') },
  explanation: { go: async (p) => (await drive(p, 'solder-header', 'ask'), await answer(p, false)) },
  'chapter check': { go: (p) => drive(p, 'test-radio', 'ask') },
  'safety rules': { go: (p) => drive(p, 'intro-safety', 'ask', 'safety') },
  'time-skip': {
    go: async (p) => {
      await drive(p, 'solder-board3', 'do', 'solder');
      await p.evaluate(() => {
        const S = window.__sim;
        S.eng.fastText = false;
        S.tool('iron');
        S.action().runSkip();
      });
    },
  },
  hint: { go: async (p) => (await drive(p, 'solder-board3', 'do'), await p.evaluate(() => window.__sim.eng.hint())) },
  help: {
    closes: true,
    go: async (p) => (await drive(p, 'solder-board3', 'do'), await p.evaluate(() => window.__sim.eng.ui.helpPop(true))),
  },
  handbook: { closes: true, go: async (p) => (await drive(p, 'solder-board3', 'do'), await p.click('#btnBook')) },
  drawer: { closes: true, go: async (p) => (await drive(p, 'solder-board3', 'do'), await p.click('#progress')) },
  'title card': {
    go: async (p) => {
      await p.evaluate(() => window.__sim.goto('frame-board1'));
      await p.waitForTimeout(50);
    },
  },
  inspect: { closes: true, go: async (p) => (await drive(p, 'solder-board3', 'do'), await p.click('#btnInspect')) },
  'free build': { go: (p) => p.evaluate(() => window.__sim.startSandbox()) },
  'free build task': {
    go: (p) =>
      p.evaluate(() => {
        const S = window.__sim;
        S.startSandbox();
        S.sbxStart('solder-header');
        S.flushCoach();
      }),
  },
};
export const now = (page) =>
  page.evaluate(() => {
    const S = window.__sim;
    return {
      paused: S.eng.paused,
      top: S.eng.ui.top,
      beat: S.beat(),
      step: S.state.stepId,
      action: S.state.actionIdx,
      mode: S.eng.mode,
      inspect: S.eng.inspect,
      tool: S.eng.tool,
      level: S.eng.level,
      coach: S.coach.text,
      texts: window.__reach.texts(),
      progress: JSON.stringify(S.action()?.checklist?.() || null),
      done: S.state.stepDone,
      explode: S.eng.world.explode,
      hintN: S.eng.hintLevel ?? 0,
    };
  });
// the page as learners have it: running picture, typing text, real delays
export const live = (p) =>
  p.evaluate(() => {
    const S = window.__sim;
    S.eng.test = S.eng.fastText = false;
    S.stage.paused = false;
    S.stage.start();
  });
