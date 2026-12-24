// packet — bring-up of Board 2: the learner leads one data packet from the sensors to the ground and names the bus of each hop.
// Reads from the step data: nothing
// Writes: nothing in the world
import { t } from '../i18n.js';
import { shuffle } from '../quiz.js';
import { Action } from './base.js';

// follow one data packet: which bus carries it at each hop (easy: just tap the next block)
const HOPS = [
  { from: 'sensors', to: 'esp', bus: 'I2C' },
  { from: 'gps', to: 'esp', bus: 'UART' },
  { from: 'esp', to: 'lora', bus: 'SPI' },
  { from: 'esp', to: 'sd', bus: 'SPI' },
];
const EASY_PATH = ['sensors', 'esp', 'lora', 'ground'];
const NODES = {
  sensors: [40, 40],
  gps: [40, 130],
  esp: [170, 85],
  lora: [300, 40],
  sd: [300, 130],
  ground: [300, 215],
};
export class Packet extends Action {
  start() {
    this.easy = this.e.level === 'easy';
    this.k = this.easy ? 1 : 0;
    this.opts = this.makeOpts();
  }
  // three answers, the right one always among them
  makeOpts() {
    const o = this.anyOpts();
    return o.includes(this.right()) ? o : shuffle([this.right(), ...o.slice(1)]);
  }
  anyOpts() {
    return this.easy
      ? shuffle(['esp', 'lora', 'ground', 'sd'].filter((n, i, a) => a.indexOf(n) === i))
          .slice(0, 3)
          .concat([])
          .filter(Boolean)
      : shuffle(['I2C', 'UART', 'SPI']);
  }
  total() {
    return this.easy ? EASY_PATH.length - 1 : HOPS.length;
  }
  right() {
    return this.easy ? EASY_PATH[this.k] : HOPS[this.k].bus;
  }
  pick(v) {
    if (this.doneFlag) return false;
    if (this.easy && !this.opts.includes(this.right()))
      this.opts = shuffle([this.right(), ...this.opts.filter((x) => x !== this.right()).slice(0, 2)]);
    if (v === this.right()) {
      this.e.audio.lora();
      this.k++;
      if (this.k >= (this.easy ? EASY_PATH.length : HOPS.length)) {
        this.finished = true;
        this.refresh();
        this.e.sayK('tr.done', 'pleased');
        this.later(() => this.done(), 600);
        return true;
      }
      this.opts = this.makeOpts();
      if (this.easy && !this.opts.includes(this.right())) this.opts[0] = this.right();
      this.opts = shuffle(this.opts);
      this.refresh();
      return true;
    }
    this.e.wrongClick();
    this.e.audio.thud();
    this.e.sayK(this.easy ? 'tr.easy.why' : 'tr.why.' + this.right(), 'thinking');
    return false;
  }
  answer() {
    if (this.finished) {
      this.done();
      return true;
    }
    if (this.easy && !this.opts.includes(this.right())) this.opts[0] = this.right();
    return this.pick(this.right());
  }
  widget() {
    if (this.doneFlag) return null;
    const d = document.createElement('div');
    d.className = 'tr';
    const done = this.easy ? EASY_PATH.slice(0, this.k) : HOPS.slice(0, this.k);
    const line = (a, b, on, lab) => {
      const [x1, y1] = NODES[a],
        [x2, y2] = NODES[b];
      return `<line x1="${x1 + 40}" y1="${y1 + 14}" x2="${x2 + 40}" y2="${y2 + 14}" stroke="${on ? 'var(--act)' : 'rgba(196,226,255,.35)'}" stroke-width="${on ? 4 : 2}" stroke-dasharray="${on ? '0' : '5 5'}"/>${lab && !this.easy ? `<text x="${(x1 + x2) / 2 + 40}" y="${(y1 + y2) / 2 + 10}" fill="var(--act)" font-size="11" font-weight="700" text-anchor="middle">${lab}</text>` : ''}`;
    };
    let svg = '<svg viewBox="0 0 380 250" role="img">';
    if (this.easy) {
      for (let i = 1; i < EASY_PATH.length; i++) svg += line(EASY_PATH[i - 1], EASY_PATH[i], i < this.k, '');
    } else {
      HOPS.forEach((h, i) => {
        svg += line(h.from, h.to, i < this.k, i < this.k ? h.bus : '');
      });
      svg += line('lora', 'ground', this.finished, '');
    }
    const cur = this.easy ? EASY_PATH[this.k - 1] : HOPS[Math.min(this.k, HOPS.length - 1)]?.from;
    for (const [n, [x, y]] of Object.entries(NODES)) {
      if (this.easy && n === 'gps') continue;
      const act =
        !this.finished && (this.easy ? n === cur : HOPS[this.k] && (n === HOPS[this.k].from || n === HOPS[this.k].to));
      svg += `<g><rect x="${x}" y="${y}" width="80" height="28" rx="7" fill="rgba(255,255,255,.1)" stroke="${act ? 'var(--act)' : '#fff'}" stroke-width="${act ? 3 : 1.5}"/><text x="${x + 40}" y="${y + 18}" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">${t('tr.n.' + n)}</text></g>`;
    }
    svg += '</svg>';
    d.innerHTML = `<div class="diagram">${svg}</div><p class="qz-q"></p><div class="qz-a"></div>${this.finished ? `<div class="csv">${t('tr.csv')}</div>` : ''}`;
    const q = this.easy
      ? t('tr.easy.q', { x: t('tr.n.' + EASY_PATH[this.k - 1]) })
      : t('tr.q', { a: t('tr.n.' + HOPS[this.k]?.from), b: t('tr.n.' + HOPS[this.k]?.to) });
    d.querySelector('.qz-q').textContent = this.finished ? '' : q;
    if (!this.finished)
      for (const o of this.opts) {
        const b = document.createElement('button');
        b.className = 'btn qz-btn';
        b.textContent = this.easy ? t('tr.n.' + o) : o;
        b.onclick = () => {
          this.e.audio.click();
          this.pick(o);
        };
        d.querySelector('.qz-a').appendChild(b);
      }
    return d;
  }
  hintPlan() {
    if (this.finished) return null;
    const x = this.right();
    const at = { el: () => document.querySelectorAll('#cardBody .qz-btn')[this.opts.indexOf(x)] };
    const H = HOPS[this.k];
    const [f, g] = this.easy ? [EASY_PATH[this.k - 1], x] : [H.from, H.to];
    const r = t(this.easy ? 'tr.easy.why' : 'tr.why.' + x);
    const v = { f: t('tr.n.' + f), g: t('tr.n.' + g), x: this.easy ? t('tr.n.' + x) : x, r, ...this.left() };
    const steps = [
      { k: 'packet.a', at: { sel: '#cardBody .diagram' } },
      { k: 'packet.b', at, g: 'tap' },
    ];
    return { key: 'packet', v, at, g: 'tap', steps, end: 'count' };
  }
  checklist() {
    const N = this.total();
    const k = this.easy ? this.k - 1 : this.k;
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: `${this.doneFlag ? N : Math.min(k, N)} / ${N}`,
      },
    ];
  }
}
