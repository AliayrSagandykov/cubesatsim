// v5 safety briefing: the rule list (by level) and one simple flat picture per rule (WSO palette, viewBox 0 0 160 100).
// Pictures are static SVG; nothing is transformed with CSS.
// Rule texts: strings/safety.js. Used by actions/safety.js and the handbook. Must not contain texts.
const Y = '#FFD21A',
  C = '#7FD0FF',
  W = '#FFFFFF',
  N = '#04285E',
  N2 = '#0B49A6',
  R = '#FF4B4B',
  G = '#3EDC81',
  S = '#E9B68C',
  GR = '#9AA3B8';

// easy: very short, the adult rule first; medium: the standard list; hard: the same list, lines with the reasons
export function safetyRules(level) {
  const base = ['iron', 'fumes', 'lead', 'eyes', 'bench', 'off', 'batt', 'smoke'];
  return level === 'easy' ? ['adult', ...base] : base;
}
export const SAFETY_ALL = ['adult', 'iron', 'fumes', 'lead', 'eyes', 'bench', 'off', 'batt', 'smoke'];

const no = (x, y, r = 14) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${R}" stroke-width="4"/><path d="M${x - r * 0.7} ${y - r * 0.7}L${x + r * 0.7} ${y + r * 0.7}" stroke="${R}" stroke-width="4"/>`;
const yes = (x, y, r = 12) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${G}"/><path d="M${x - r * 0.5} ${y}l${r * 0.35} ${r * 0.4} ${r * 0.65}-${r * 0.75}" fill="none" stroke="${N}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const iron = (x, y) =>
  `<rect x="${x}" y="${y - 5}" width="46" height="10" rx="5" fill="${N2}" stroke="${C}" stroke-width="2"/><rect x="${x + 46}" y="${y - 3}" width="16" height="6" fill="${GR}"/><path d="M${x + 62} ${y - 3}l14 3-14 3z" fill="${GR}"/>`;
const heat = (x, y) =>
  `<path d="M${x} ${y}q4-6 0-12q-4-6 0-12M${x + 8} ${y}q4-6 0-12q-4-6 0-12" fill="none" stroke="${R}" stroke-width="2.6" stroke-linecap="round"/>`;
const hand = (x, y) =>
  `<path d="M${x} ${y}c0-10 4-14 10-14h10c4 0 6 3 6 6s-2 6-6 6h-6" fill="${S}"/><rect x="${x - 10}" y="${y - 2}" width="14" height="16" rx="3" fill="${N2}"/>`;

const ART = {
  adult: `<circle cx="58" cy="30" r="13" fill="${S}"/><rect x="44" y="45" width="28" height="42" rx="10" fill="${N2}"/><circle cx="102" cy="44" r="10" fill="${S}"/><rect x="91" y="56" width="22" height="31" rx="8" fill="${C}"/><path d="M72 62q14 6 20 2" stroke="${S}" stroke-width="6" fill="none" stroke-linecap="round"/>${yes(132, 24)}`,
  iron: `${iron(30, 50)}<rect x="40" y="41" width="22" height="20" rx="8" fill="${S}"/><path d="M44 41v20M50 41v20M56 41v20" stroke="#C98D68" stroke-width="1.6"/>${heat(104, 42)}<text x="18" y="88" font-family="Inter, sans-serif" font-weight="700" font-size="14" fill="${Y}">300–350 °C</text><path d="M106 82c5-8 12-8 17 0s12 8 17 0" fill="none" stroke="${GR}" stroke-width="4" stroke-linecap="round"/>${yes(140, 22)}`,
  fumes: `<rect x="14" y="14" width="40" height="44" rx="4" fill="${C}" opacity=".35" stroke="${C}" stroke-width="3"/><path d="M34 14v44M14 36h40" stroke="${C}" stroke-width="3"/><path d="M96 84q-10-12 0-24t0-24q-8-10 0-18" fill="none" stroke="${GR}" stroke-width="5" stroke-linecap="round" opacity=".8"/><circle cx="132" cy="40" r="11" fill="${S}"/>${no(132, 40, 18)}<rect x="70" y="84" width="60" height="6" rx="3" fill="${N2}"/>`,
  lead: `<path d="M18 70c14-4 22-18 40-18" fill="none" stroke="${GR}" stroke-width="5" stroke-linecap="round"/><circle cx="22" cy="30" r="10" fill="${S}"/>${no(22, 30, 16)}<path d="M84 60h40v18a6 6 0 0 1-6 6h-28a6 6 0 0 1-6-6z" fill="${C}"/><path d="M96 52l4-14M108 52l-2-16" stroke="${C}" stroke-width="3" stroke-linecap="round"/><circle cx="98" cy="68" r="4" fill="${W}"/><circle cx="110" cy="72" r="3" fill="${W}"/>${yes(142, 24)}<text x="54" y="96" font-family="Inter, sans-serif" font-weight="700" font-size="12" fill="${Y}">Pb</text>`,
  eyes: `<rect x="26" y="28" width="30" height="18" rx="8" fill="${C}" opacity=".45" stroke="${C}" stroke-width="3"/><rect x="62" y="28" width="30" height="18" rx="8" fill="${C}" opacity=".45" stroke="${C}" stroke-width="3"/><path d="M56 36h6" stroke="${C}" stroke-width="3"/>${yes(108, 22)}<path d="M40 82l22-14M40 68l22 14" stroke="${GR}" stroke-width="5" stroke-linecap="round"/><path d="M76 74l40 10" stroke="${Y}" stroke-width="3" stroke-dasharray="5 4"/><path d="M118 84l-8-6v10z" fill="${Y}"/>`,
  bench: `<rect x="12" y="66" width="136" height="18" rx="4" fill="${C}" opacity=".5" stroke="${C}" stroke-width="2"/><path d="M12 72h136M12 78h136" stroke="${N}" stroke-width="1" opacity=".5"/>${iron(30, 58)}<circle cx="122" cy="26" r="14" fill="${S}"/><path d="M108 22c2-12 26-12 28 0l-2 22h-4l-1-14z" fill="#2A1F1B"/><circle cx="133" cy="44" r="4" fill="${Y}"/>${yes(28, 22)}`,
  off: `<rect x="18" y="30" width="44" height="50" rx="8" fill="${N2}" stroke="${C}" stroke-width="2"/><circle cx="32" cy="50" r="4" fill="${N}"/><circle cx="48" cy="50" r="4" fill="${N}"/><path d="M84 56h22M106 48v16" stroke="${GR}" stroke-width="6" stroke-linecap="round"/><path d="M106 52h12M106 60h12" stroke="${GR}" stroke-width="4"/><path d="M66 56h14" stroke="${R}" stroke-width="3" stroke-dasharray="4 3"/><path d="M128 40a14 14 0 1 0 6 12" fill="none" stroke="${C}" stroke-width="3"/><text x="122" y="94" font-family="Inter, sans-serif" font-weight="700" font-size="12" fill="${C}">20 °C</text>`,
  batt: `<rect x="16" y="34" width="58" height="26" rx="5" fill="${N2}" stroke="${C}" stroke-width="2"/><rect x="74" y="41" width="6" height="12" rx="2" fill="${GR}"/><text x="24" y="53" font-family="Inter, sans-serif" font-weight="700" font-size="16" fill="${W}">−</text><text x="58" y="53" font-family="Inter, sans-serif" font-weight="700" font-size="16" fill="${R}">+</text><path d="M100 30h40v36h-40z" fill="${N2}" stroke="${GR}" stroke-width="2"/><path d="M104 40q16-14 32 0q-16 14-32 0" fill="${R}" opacity=".7"/>${no(120, 48, 22)}${yes(44, 82)}`,
  smoke: `<rect x="18" y="58" width="60" height="26" rx="4" fill="${N2}" stroke="${C}" stroke-width="2"/><path d="M40 54q-8-10 0-18t0-18M54 54q-8-10 0-18t0-18" fill="none" stroke="${GR}" stroke-width="5" stroke-linecap="round"/><rect x="102" y="34" width="30" height="46" rx="6" fill="${N2}" stroke="${Y}" stroke-width="3"/><rect x="108" y="58" width="18" height="16" rx="3" fill="${Y}"/><text x="106" y="52" font-family="Inter, sans-serif" font-weight="700" font-size="12" fill="${Y}">OFF</text><path d="M84 66h12" stroke="${Y}" stroke-width="3"/><path d="M96 60l8 6-8 6z" fill="${Y}"/>`,
};
export function safetySVG(id) {
  return `<svg viewBox="0 0 160 100" class="sf-art" role="img" aria-hidden="true"><rect x="0" y="0" width="160" height="100" rx="12" fill="${N}"/>${ART[id] || ''}</svg>`;
}
