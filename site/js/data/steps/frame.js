// Steps of the chapter «frame» in order. Fields: see data/index.js. Texts: strings/, cameras: camera/cameras.js.
// Frame, holders, GPS, stack. The order of the list is the order in the game.
// Pure data: no functions with side effects, no texts in any language, no camera numbers.
import { RAILS, RODS, HOLDERS, FRAME_ALL } from '../ids.js';

export default [
  {
    id: 'frame-board1',
    ch: 'frame',
    video: '10:49',
    env: 'studio',
    focus: ['plate_mid', 'board1'],
    enter: [
      ['pose', 'board1', 'lift'],
      ['show', 'plate_mid'],
      ['wires', ['w5v', 'wgnd'], 'lift'],
    ],
    actions: [
      {
        id: 'route',
        type: 'route',
        routes: [
          { wire: 'w5v', to: 'slot', state: 'dangle' },
          { wire: 'wgnd', to: 'slot', state: 'dangle' },
        ],
        dests: ['slot'],
      },
      { id: 'place', type: 'place', items: [{ part: 'board1', pose: 'sat' }] },
      { id: 'screw', type: 'screw', screws: ['sb1_0', 'sb1_1', 'sb1_2', 'sb1_3'] },
    ],
  },
  {
    id: 'frame-holders',
    ch: 'frame',
    video: '11:27',
    env: 'studio',
    focus: ['upper'],
    warn: true,
    ideas: ['screws'],
    enter: [
      ['show', 'upper', 'board2', 'board3'],
      ['pose', 'board2', 'sat'],
      ['pose', 'board3', 'sat'],
      ...HOLDERS.map((h) => ['hide', h]),
    ],
    actions: [
      { id: 'place', type: 'place', items: HOLDERS.map((h) => ({ part: h, pose: 'sat' })) },
      {
        id: 'screw',
        type: 'screw',
        screws: ['su2_0', 'su2_1', 'su2_2', 'su2_3', 'su3_0', 'su3_1', 'su3_2', 'su3_3'],
        over: true,
      },
    ],
  },
  {
    id: 'frame-gps',
    ch: 'frame',
    video: '12:53',
    env: 'studio',
    focus: ['upper'],
    actions: [
      { id: 'ufl', type: 'pick', targets: [{ dest: 'ufl', effect: [['set', 'ufl', true]] }] },
      {
        id: 'place',
        type: 'place',
        items: [
          {
            part: 'patch',
            q: 'patch',
            pose: 'mounted',
            options: [
              { pose: 'mounted', ok: true, label: 'opt.ceramicUp' },
              {
                pose: 'wrong',
                ok: false,
                label: 'opt.ceramicDown',
                msg: 'm.ceramicDown',
                fx: 'no',
                fault: 'patchDown',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'frame-rods',
    ch: 'frame',
    video: '13:34',
    env: 'studio',
    focus: ['plate_mid', 'board1', ...RODS],
    actions: [{ id: 'place', type: 'place', items: RODS.map((r) => ({ part: r, pose: 'sat' })) }],
  },
  {
    id: 'frame-stack',
    ch: 'frame',
    video: '14:03',
    env: 'studio',
    focus: FRAME_ALL,
    enter: [['pose', 'upper', 'lift']],
    actions: [
      { id: 'rails2', type: 'place', items: RAILS('f2').map((r) => ({ part: r, pose: 'sat' })) },
      { id: 'upper', type: 'place', items: [{ part: 'upper', pose: 'sat' }] },
      { id: 'rails1', type: 'place', items: RAILS('f1').map((r) => ({ part: r, pose: 'sat' })) },
    ],
  },
];
