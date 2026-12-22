// Steps of the chapter «wrap» in order. Fields: see data/index.js. Texts: strings/, cameras: camera/cameras.js.
// Last check, power-on, flight, faults, Inspect. The order of the list is the order in the game.
// Pure data: no functions with side effects, no texts in any language, no camera numbers.
import { FRAME_ALL } from '../ids.js';

export default [
  {
    id: 'wrap-check',
    ch: 'wrap',
    video: '34:05',
    env: 'studio',
    focus: FRAME_ALL,
    hideLayers: ['panels'],
    actions: [
      {
        id: 'check',
        type: 'ticks',
        items: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
        focus: [
          ['pack', 'lm'],
          ['pack', 'lm'],
          ['board1', 'reg'],
          ['pack', 'cell2'],
          ['board1', 'board1'],
          ['sat', 'rail_f1_XmYm'],
        ],
      },
    ],
  },
  {
    id: 'wrap-power',
    ch: 'wrap',
    video: '34:27',
    env: 'studio',
    focus: FRAME_ALL,
    hideLayers: ['panels'],
    actions: [
      {
        id: 'predict',
        type: 'predict',
        q: 'pred.vin',
        answers: ['pred.vin.a', 'pred.vin.b', 'pred.vin.c'],
        levels: ['hard'],
      },
      { id: 'on', type: 'toggle', items: [{ obj: 'switch', flag: 'switchOn', value: true }], power: true },
    ],
  },
  {
    id: 'wrap-flight',
    ch: 'wrap',
    test: true,
    env: 'studio',
    focus: FRAME_ALL,
    actions: [
      { id: 'fly', type: 'flight' },
      { id: 'data', type: 'flightquiz' },
    ],
  },
  {
    id: 'wrap-faults',
    ch: 'wrap',
    test: true,
    env: 'studio',
    focus: FRAME_ALL,
    hideLayers: ['panels'],
    levels: ['medium', 'hard'],
    actions: [{ id: 'find', type: 'faultfind' }],
  },
  {
    id: 'wrap-inspect',
    ch: 'wrap',
    video: '34:50',
    env: 'studio',
    focus: FRAME_ALL,
    final: true,
    actions: [{ id: 'inspect', type: 'info' }],
  },
];
