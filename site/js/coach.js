// The coach: an original drawn engineer-mentor (inline SVG) with a speech bubble.
// say() shows short bubbles that type in quickly; tap completes / advances. gate:true adds a «Понял» button that must
// be pressed before play continues (the anti-random-click gate). Moods: calm, pleased, concerned, thinking.
import { t } from './i18n.js';
import { gnow, isPaused } from './clock.js';
import { CONFIG } from './config.js';
import { getLang } from './i18n.js';
import { coachSVG, setFace, AVATAR_VIEW } from './coach_art.js';

const POSE_OF = {
  calm: 'explain',
  pleased: 'pleased',
  concerned: 'concerned',
  thinking: 'thinking',
  point: 'point',
  lean: 'thinking',
  neutral: 'neutral',
  explain: 'explain',
};

export class Coach {
  constructor(eng) {
    this.e = eng;
    this.queue = [];
    this.cur = null;
    this.mood = 'calm';
    this.history = [];
    this.spokenLog = [];
    const root = document.createElement('div');
    root.id = 'coach';
    root.className = 'hidden empty';
    root.innerHTML = `<div class="c-body"></div><div class="c-face" role="img"></div><div class="c-bubble" role="status" aria-live="polite"><div class="c-obj" hidden><span class="c-obj-t"></span><button class="c-obj-i" hidden></button><span class="c-obj-n"></span></div><button class="c-objact btn primary" hidden></button><div class="c-name"></div><button class="c-replay" hidden><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/></svg></button><p class="c-text"></p><div class="c-prog"><span></span></div><div class="c-foot"><span class="c-replies"></span><button class="c-ok btn primary small hidden"></button><button class="c-more hidden"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div></div>`;
    root.querySelector('.c-face').innerHTML = coachSVG(AVATAR_VIEW, 'face').replace('xMidYMax', 'xMidYMid');
    root.querySelector('.c-body').innerHTML = coachSVG();
    root
      .querySelector('.c-bubble')
      .insertAdjacentHTML(
        'beforeend',
        '<div class="c-btns"><button class="c-back"></button><button class="c-hint"></button><button class="c-help">?</button></div>',
      );
    document.getElementById('app').appendChild(root);
    this.el = root;
    this.face = root.querySelector('.c-face svg');
    this.faces = [...root.querySelectorAll('.c-body svg, .c-face svg')];
    this.fs = { mood: 'calm', pose: 'explain', mouth: 'c', blink: false };
    this.textEl = root.querySelector('.c-text');
    this.okBtn = root.querySelector('.c-ok');
    this.moreBtn = root.querySelector('.c-more');
    this.replayBtn = root.querySelector('.c-replay');
    this.progEl = root.querySelector('.c-prog span');
    root.querySelector('.c-bubble').addEventListener('click', (ev) => {
      if (ev.target.closest('.c-ok') || ev.target.closest('.c-replay')) return;
      this.tap();
    });
    this.okBtn.addEventListener('click', () => this.ack());
    this.moreBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.tap();
    });
    this.replayBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.replay();
    });
    this.setMood('calm');
    this.blinkT = gnow() + 3;
    this.place();
  }
  place() {
    if (this.el.parentElement !== document.getElementById('app')) document.getElementById('app').appendChild(this.el);
    this.el.classList.remove('in-sheet');
  }
  show(on) {
    this.el.classList.toggle('hidden', !on);
  }
  setMood(m, pose) {
    this.mood = m;
    const p = POSE_OF[pose] || pose || POSE_OF[m] || 'explain';
    this.el.dataset.mood = m;
    this.el.dataset.pose = p;
    this.fs.mood = { calm: 'calm', pleased: 'pleased', concerned: 'concerned', thinking: 'thinking' }[m] || 'calm';
    this.fs.pose = p;
    this.drawFace();
  }
  drawFace() {
    for (const f of this.faces) setFace(f, this.fs);
  }
  // objective pill (compact `do` form): the one current task + counter
  // v5: one big action next to the objective pill (the labelled time-skip of the remaining pins)
  setObjAction(spec) {
    const b = this.el.querySelector('.c-objact');
    const key = spec ? spec.label : '';
    if (!spec) {
      if (!b.hidden) {
        b.hidden = true;
        b.onclick = null;
        this.e.ui?.layout();
      }
      return;
    }
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 6l8 6-8 6zM12 6l8 6-8 6z"/></svg><span></span>`;
    b.lastChild.textContent = spec.label;
    b.onclick = (ev) => {
      ev.stopPropagation();
      this.e.audio.click();
      spec.fn();
    };
    if (b.hidden) {
      b.hidden = false;
      this.e.ui?.layout();
    }
  }
  // v5: a small "что это?" link in the objective pill → the tool's handbook card
  setObjInfo(tool) {
    const b = this.el.querySelector('.c-obj-i');
    if (!tool) {
      b.hidden = true;
      b.onclick = null;
      return;
    }
    b.hidden = false;
    b.textContent = t('hb.whatis');
    b.setAttribute('aria-label', t('hb.toolinfo', { x: t('tool.' + tool) }));
    b.onclick = (ev) => {
      ev.stopPropagation();
      this.e.audio.click();
      this.e.ui.openHandbook({ tab: 'tools', id: tool });
    };
  }
  setObjective(text, count) {
    const o = this.el.querySelector('.c-obj');
    o.hidden = !text;
    o.querySelector('.c-obj-t').textContent = text || '';
    o.querySelector('.c-obj-n').textContent = count || '';
  }
  // listen-first: an unheard step intro / question / mistake explanation blocks play until it has been spoken
  get listening() {
    const m = this.cur;
    return !!(m && m.must && !m.listened);
  }
  get blocking() {
    const m = this.cur;
    return !!(m && ((m.gate && !m.acked) || (m.must && !m.listened)));
  }
  get busy() {
    return !!this.cur;
  }
  // items: strings or {k, text}. opts: {mood, gate, listen, force, minTime, queue}
  say(items, opts = {}) {
    if (!Array.isArray(items)) items = [items];
    items = items
      .filter(Boolean)
      .map((x) => (typeof x === 'string' ? { k: null, text: x } : x))
      .filter((x) => x.text);
    if (!items.length) return Promise.resolve();
    return new Promise((resolve) => {
      const heard = this.e.state.heard || (this.e.state.heard = {});
      const hk = (it) => it.k && `${it.k}|${getLang()}|${this.e.level}`;
      const must = !!opts.listen && (opts.force || items.some((it) => !it.k || !heard[hk(it)]));
      const msg = {
        items,
        i: 0,
        mood: opts.mood || 'calm',
        gate: opts.gate || false,
        replies: opts.replies || null,
        pose: opts.pose,
        must,
        listened: !must,
        resolve,
        minTime: opts.minTime ?? 0,
        start: gnow(),
        typed: 0,
        acked: false,
        hk,
      };
      this.history.push(items.map((x) => x.text).join(' '));
      if (this.cur && this.blocking) {
        this.queue.push(msg);
        return;
      }
      if (opts.queue && this.cur && !this.cur.resolved) {
        this.queue.push(msg);
        return;
      }
      if (this.cur) this.finishMsg(this.cur, true);
      this.begin(msg);
    });
  }
  begin(msg) {
    this.cur = msg;
    this.show(true);
    this.setMood(msg.mood, msg.pose);
    this.el.querySelector('.c-replies').innerHTML = '';
    this.el.querySelector('.c-name').textContent = CONFIG.coach.name[getLang()] || t('coach.name');
    this.okBtn.textContent = t('coach.ok');
    msg.need = msg.items.map((it) => this.e.listenTime(it.text));
    msg.got = msg.items.map(() => 0);
    this.el.classList.toggle('must', msg.must);
    this.startBubble();
    this.e.audio.pop();
    this.e.audio.duck();
  }
  startBubble() {
    const m = this.cur;
    m.typed = 0;
    m.bubbleStart = gnow();
    const it = m.items[m.i];
    m.full = it.text;
    m.spoken = false;
    this.textEl.textContent = '';
    this.okBtn.classList.add('hidden');
    this.moreBtn.classList.add('hidden');
    this.el.classList.add('typing');
    this.spokenLog.push({ k: it.k, text: it.text });
    m.voice = this.e.voice ? this.e.voice.speak(it.text, { key: it.k, lang: getLang(), level: this.e.level }) : null;
    if (m.voice) {
      this.el.classList.add('talking');
      m.voice.done.then(() => {
        if (this.cur === m && m.items[m.i] === it) {
          m.spoken = true;
          m.typed = m.full.length;
          this.el.classList.remove('talking');
          this.render();
        }
      });
    } else if (this.e.reduced || this.e.fastText) {
      m.typed = m.full.length;
      m.spoken = true;
      this.render();
    }
    this.replayBtn.hidden = !(this.e.voice?.enabled && this.e.voice.usable());
  }
  bubbleListened(m) {
    // has the current bubble been heard long enough?
    if (!m.must) return true;
    if (m.voice) return m.spoken;
    return m.typed >= m.full.length && gnow() - m.bubbleStart >= m.need[m.i];
  }
  render() {
    const m = this.cur;
    if (!m) return;
    this.el.classList.remove('empty');
    this.el.classList.toggle('vn-wait', !!(m.gate === 'tap'));
    this.textEl.textContent = m.full.slice(0, Math.floor(m.typed));
    const last = m.i >= m.items.length - 1;
    if (m.must && !m.listened) {
      const total = m.need.reduce((a, b) => a + b, 0) || 1;
      const done = m.need.slice(0, m.i).reduce((a, b) => a + b, 0) + Math.min(m.need[m.i], gnow() - m.bubbleStart);
      this.progEl.style.width =
        Math.min(
          100,
          (m.voice ? (m.i + m.voice.progress() / Math.max(1, m.full.length)) / m.items.length : done / total) * 100,
        ).toFixed(1) + '%';
    } else this.progEl.style.width = '0';
    if (m.typed >= m.full.length) {
      this.el.classList.remove('typing');
      if (!this.e.voice?.speaking) this.el.classList.remove('talking');
      const ok = this.bubbleListened(m);
      if (last && ok && m.must && !m.listened) {
        m.listened = true;
        for (const it of m.items) if (it.k) this.e.state.heard[m.hk(it)] = 1;
        this.el.classList.remove('must');
        this.e.onListened?.();
      }
      this.moreBtn.classList.toggle('hidden', last || !ok);
      const tapGate = m.gate === 'tap';
      this.okBtn.classList.toggle('hidden', !(last && m.gate && !tapGate && m.listened));
      if (last && tapGate && m.listened && !m.acked) {
        this.moreBtn.classList.toggle('hidden', !!m.replies);
        this.renderReplies(m);
      }
      this.el.classList.toggle('waittap', !!(last && tapGate && m.listened && !m.acked));
      if (last && m.gate && !tapGate && m.listened && !m.okFocused) {
        m.okFocused = true;
        this.okBtn.focus({ preventScroll: true });
      }
    }
  }
  update() {
    // called every animation frame by the engine
    const n = gnow();
    if (n > this.blinkT) {
      this.fs.blink = true;
      this.drawFace();
      setTimeout(() => {
        this.fs.blink = false;
        this.drawFace();
      }, 130);
      this.blinkT = n + 2.5 + Math.random() * 3.5;
    }
    {
      const ft = this.el.querySelector('.c-foot');
      if (ft) {
        const e =
          !ft.querySelector('.c-replies')?.children.length &&
          ft.querySelector('.c-ok')?.classList.contains('hidden') &&
          ft.querySelector('.c-more')?.classList.contains('hidden');
        if (ft.classList.contains('empty') !== !!e) ft.classList.toggle('empty', !!e);
      }
    }
    {
      const talking = this.el.classList.contains('typing') || this.el.classList.contains('talking');
      const mo = talking ? ['h', 'o', 'h', 'c'][Math.floor(n / 0.11) % 4] : 'c';
      if (mo !== this.fs.mouth) {
        this.fs.mouth = mo;
        this.drawFace();
      }
    }
    const m = this.cur;
    if (!m || isPaused()) return;
    if (m.typed < m.full.length) {
      m.typed = m.voice ? Math.max(m.typed, m.voice.progress()) : Math.min(m.full.length, (n - m.bubbleStart) * 95);
      this.render();
      return;
    }
    if (m.must && !m.listened) this.render();
    const last = m.i >= m.items.length - 1;
    if (!this.bubbleListened(m)) return;
    const readT = m.voice ? 0.4 : Math.max(1.6 + m.full.length * 0.045, m.must ? m.need[m.i] : 0);
    if (!last && n - m.bubbleStart > readT && (!m.voice || m.spoken)) {
      m.i++;
      this.startBubble();
      return;
    }
    if (last && !m.gate && !m.resolved && n - m.start >= m.minTime && (!m.voice || m.spoken)) {
      m.resolved = true;
      m.resolvedAt = n;
      m.resolve();
    }
    if (m.resolved && this.queue.length && n - (m.resolvedAt ?? 0) > 0.5 && !this.blocking)
      this.begin(this.queue.shift());
  }
  tap() {
    const m = this.cur;
    if (!m) return;
    if (m.must && !this.bubbleListened(m)) return; // the first listen cannot be skipped
    if (m.typed < m.full.length) {
      m.typed = m.full.length;
      this.render();
      return;
    }
    if (m.i < m.items.length - 1) {
      m.i++;
      this.startBubble();
      return;
    }
    this.e.voice?.stop();
    if (m.gate === 'tap' && m.listened) {
      this.ack();
      return;
    } // tapping on = «Понятно»
    if (!m.gate && !m.resolved && gnow() - m.start >= m.minTime) {
      m.resolved = true;
      m.resolvedAt = gnow() - 1;
      m.resolve();
    }
  }
  // visual-novel replies («Понятно» / «Ещё раз» / «А зачем?»); one prompt at most per step (engine decides)
  renderReplies(m) {
    const box = this.el.querySelector('.c-replies');
    if (!m.replies || box.childElementCount) return;
    for (const r of m.replies) {
      const b = document.createElement('button');
      b.className = 'btn small c-reply';
      b.textContent = r.label;
      b.onclick = (ev) => {
        ev.stopPropagation();
        this.e.audio.click();
        box.innerHTML = '';
        m.replies = null;
        this.ack();
        r.fn?.();
      };
      box.appendChild(b);
    }
  }
  replay() {
    const m = this.cur;
    if (!m) return;
    this.e.audio.click();
    m.i = 0;
    this.startBubble();
  }
  ack() {
    const m = this.cur;
    if (!m || !m.gate || !m.listened) return;
    m.acked = true;
    this.e.audio.click();
    this.e.voice?.stop();
    this.finishMsg(m);
    this.next();
  }
  finishMsg(m) {
    this.el.querySelector('.c-replies').innerHTML = '';
    this.el.classList.remove('waittap');
    m.typed = m.full?.length || 0;
    if (!m.resolved) {
      m.resolved = true;
      m.resolvedAt = gnow();
      m.resolve();
    }
  }
  next() {
    const q = this.queue.shift();
    if (q) this.begin(q);
    else {
      this.okBtn.classList.add('hidden');
      this.cur = Object.assign(this.cur || {}, { gate: false, acked: true });
    }
  }
  pause() {
    this.e.voice?.pause();
  }
  resume() {
    this.e.voice?.resume();
  }
  // finish everything immediately (tests, completeAction, step change)
  flush() {
    this.e.voice?.stop();
    const fin = (m) => {
      m.listened = true;
      m.spoken = true;
      if (m.gate) m.acked = true;
      for (const it of m.items) if (it.k && m.hk) this.e.state.heard[m.hk(it)] = 1;
      this.finishMsg(m);
    };
    if (this.cur) {
      fin(this.cur);
      this.cur.i = this.cur.items.length - 1;
      this.cur.full = this.cur.items[this.cur.i].text;
      this.cur.typed = this.cur.full.length;
      this.cur.gate = false;
      this.render();
      this.okBtn.classList.add('hidden');
      this.el.classList.remove('must', 'talking');
    }
    for (const q of this.queue) fin(q);
    this.queue = [];
  }
  clear() {
    this.flush();
    this.cur = null;
    this.textEl.textContent = '';
    this.moreBtn.classList.add('hidden');
    this.el.classList.add('empty');
  }
  get text() {
    return this.textEl.textContent;
  }
}
