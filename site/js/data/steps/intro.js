// Steps of the chapter «intro» in order. Fields: see data/index.js. Texts: strings/, cameras: camera/cameras.js.
// Briefing, safety, tools. The order of the list is the order in the game.
// Pure data: no functions with side effects, no texts in any language, no camera numbers.
import { CONFIG } from '../../config.js';

export default [
  {
    id: 'intro-welcome',
    ch: 'intro',
    video: '00:00',
    env: 'studio',
    preview: 'final',
    subject: ['sat'],
    ideas: ['boards'],
    actions: [
      { id: 'map', type: 'hotspots', say: 'coach.sub.', blocks: ['structure', 'power', 'brain', 'radio', 'sensors'] },
    ],
  },
  // v5: safety briefing before any tool is touched (one illustrated rule per beat, then a gate that must be passed)
  {
    id: 'intro-safety',
    ch: 'intro',
    env: 'bench',
    focus: ['tool_iron', 'tool_solder', 'tool_cutters'],
    enter: [['show', 'tool_iron', 'tool_solder', 'tool_cutters']],
    exit: [['hide', 'tool_iron', 'tool_solder', 'tool_cutters']],
    actions: [
      { id: 'rules', type: 'safety' },
      { id: 'gate', type: 'check', safety: true },
    ],
  },
  {
    id: 'intro-tools',
    ch: 'intro',
    video: '01:23',
    env: 'bench',
    focus: ['tool_iron', 'tool_flux', 'tool_solder', 'tool_cutters', 'tool_stripper', 'tool_mm', 'tool_driver'],
    enter: [
      ['show', 'tool_iron', 'tool_flux', 'tool_solder', 'tool_cutters', 'tool_stripper', 'tool_mm', 'tool_driver'],
    ],
    exit: [
      ['hide', 'tool_iron', 'tool_flux', 'tool_solder', 'tool_cutters', 'tool_stripper', 'tool_mm', 'tool_driver'],
    ],
    actions: [
      {
        id: 'find',
        type: 'pick',
        ordered: true,
        targets: [
          'tool_iron',
          'tool_flux',
          'tool_solder',
          'tool_cutters',
          'tool_stripper',
          'tool_mm',
          'tool_driver',
        ].map((o) => ({ obj: o })),
      },
      {
        id: 'dial',
        type: 'dial',
        flag: 'iron',
        min: CONFIG.iron.min,
        max: CONFIG.iron.max,
        lo: CONFIG.iron.lo,
        hi: CONFIG.iron.hi,
        step: 5,
        unit: '°C',
        set: 320,
      },
    ],
  },
];
