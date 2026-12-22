// Understanding checks: key ideas, their "why" question pools, chapter recaps, predictions, flight questions.
// Texts: qz.<idea>.q<n> (question), qz.<idea>.q<n>.a0..a2 (a0 is right), qz.<idea>.why (explanation after a miss and the
// reinforcement after a right answer), qz.<idea>.know (line on the end screen). Easy level uses qz.<idea>.e (+ .a0/.a1).
// Facts strictly from docs/history/SPEC.md, CHANGES_v2.md, CHANGES_v3.md and the approved video captions.

export const IDEAS = {
  boards: { ch: 'intro', easy: true, qs: 2 },
  legs: { ch: 'solder', easy: false, qs: 2 },
  joint: { ch: 'solder', easy: true, qs: 2 },
  usb: { ch: 'solder', easy: false, qs: 2 },
  reg: { ch: 'solder', easy: true, qs: 2 },
  cap: { ch: 'solder', easy: false, qs: 2 },
  sd: { ch: 'solder', easy: true, qs: 2 },
  i2c: { ch: 'solder', easy: false, qs: 2 },
  spi: { ch: 'solder', easy: false, qs: 2 },
  uart: { ch: 'solder', easy: false, qs: 2 },
  screws: { ch: 'frame', easy: true, qs: 2 },
  melt: { ch: 'bottom', easy: true, qs: 2 },
  chain: { ch: 'battery', easy: true, qs: 2 },
  cells: { ch: 'battery', easy: true, qs: 2 },
  dcdc: { ch: 'battery', easy: true, qs: 2 },
  outpol: { ch: 'battery', easy: true, qs: 2 },
  rules: { ch: 'battery', easy: true, qs: 2 },
  louvre: { ch: 'case', easy: true, qs: 2 },
  safety: { ch: 'intro', easy: true, qs: 7, easyQs: 3, gate: true }, // v5: the safety gate (own step, not in chapter recaps)
};
// pictures shown next to the answers on the easy level (drawn inline, see actions/check.js)
export const EASY_ICONS = {
  'qz.boards.e': ['sensor', 'battery'],
  'qz.joint.e': ['cone', 'dull'],
  'qz.reg.e': ['spark', 'fast'],
  'qz.sd.e': ['down', 'up'],
  'qz.screws.e': ['gentle', 'force'],
  'qz.melt.e': ['hot', 'cold'],
  'qz.chain.e': ['shield', 'radio'],
  'qz.cells.e': ['spring', 'plate'],
  'qz.dcdc.e': ['green', 'red'],
  'qz.outpol.e': ['red', 'black'],
  'qz.rules.e': ['no', 'yes'],
  'qz.louvre.e': ['out', 'in'],
};

export function ideasFor(level, ids) {
  return (ids || []).filter((id) => IDEAS[id] && (level !== 'easy' || IDEAS[id].easy));
}
export function chapterIdeas(ch, level) {
  return Object.keys(IDEAS).filter(
    (id) => IDEAS[id].ch === ch && !IDEAS[id].gate && (level !== 'easy' || IDEAS[id].easy),
  );
}

// one question object: {idea, key, answers:[{key, ok}], whyKey}
export function makeQuestion(idea, level, avoid = new Set(), rnd = Math.random) {
  if (level === 'easy' && IDEAS[idea].easyQs) {
    // a pool of easy questions (two answers each)
    const all = Array.from({ length: IDEAS[idea].easyQs }, (_, i) => `qz.${idea}.e${i + 1}`);
    const pool = all.filter((k) => !avoid.has(k));
    const key = (pool.length ? pool : all)[Math.floor(rnd() * (pool.length || all.length))];
    return { idea, key, answers: [0, 1].map((i) => ({ key: `${key}.a${i}`, ok: i === 0 })), whyKey: `qz.${idea}.why` };
  }
  if (level === 'easy')
    return {
      idea,
      key: `qz.${idea}.e`,
      answers: [0, 1].map((i) => ({ key: `qz.${idea}.e.a${i}`, ok: i === 0, icon: EASY_ICONS[`qz.${idea}.e`]?.[i] })),
      whyKey: `qz.${idea}.why`,
    };
  const n = IDEAS[idea].qs;
  const all = Array.from({ length: n }, (_, i) => `qz.${idea}.q${i + 1}`);
  const pool = all.filter((k) => !avoid.has(k));
  const key = (pool.length ? pool : all)[Math.floor(rnd() * (pool.length || all.length))];
  const count = level === 'hard' ? 3 : 2;
  return {
    idea,
    key,
    answers: Array.from({ length: count }, (_, i) => ({ key: `${key}.a${i}`, ok: i === 0 })),
    whyKey: `qz.${idea}.why`,
  };
}
export function shuffle(a, rnd = Math.random) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// predictions (hard level): answers[0] is right
export const PREDICT = {
  'pred.dcdc': { answers: ['pred.dcdc.a', 'pred.dcdc.b', 'pred.dcdc.c'], why: 'pred.dcdc.why' },
  'pred.vin': { answers: ['pred.vin.a', 'pred.vin.b', 'pred.vin.c'], why: 'pred.vin.why' },
};
// questions read from the simulated flight data (count by level: easy 1, medium 2, hard 3)
export const FLIGHT_QS = ['fq.pressure', 'fq.temp', 'fq.alt'];
