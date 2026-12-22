// Steps of the chapter «case» in order. Fields: see data/index.js. Texts: strings/, cameras: camera/cameras.js.
// Panels, USB, jumper wires, test, top. The order of the list is the order in the game.
// Pure data: no functions with side effects, no texts in any language, no camera numbers.
import { CONFIG } from '../../config.js';
import { FRAME_ALL } from '../ids.js';

export default [
  {
    id: 'case-lower',
    ch: 'case',
    video: '26:32',
    env: 'studio',
    focus: FRAME_ALL,
    warn: true,
    ideas: ['louvre'],
    actions: [
      {
        id: 'panels',
        type: 'place',
        items: ['Xp', 'Xm', 'Yp', 'Ym'].map((k) => ({
          part: 'panel_f1_' + k,
          q: 'louvre',
          pose: 'sat',
          options: [
            { pose: 'sat', ok: true, label: 'opt.louvreOut', drop: 'out' },
            { pose: 'wrong', ok: false, label: 'opt.louvreIn', msg: 'm.louvreIn', fx: 'drop', fault: 'louvre' },
          ],
        })),
      },
    ],
  },
  {
    id: 'case-usb',
    ch: 'case',
    video: '28:41',
    env: 'studio',
    focus: FRAME_ALL,
    warn: true,
    actions: [
      {
        id: 'usb',
        type: 'toggle',
        startOps: [['pose', 'usb', 'off']],
        items: [{ obj: 'usb', flag: 'usb', value: true, pose: 'plugged' }],
        extras: [{ obj: 'switch', flag: 'switchOn' }],
        guard: { flag: 'switchOn', is: true, msg: 'm.usbOn' },
      },
    ],
  },
  {
    id: 'case-jumpers',
    ch: 'case',
    video: '28:58',
    env: 'studio',
    focus: FRAME_ALL,
    diagram: 'inter',
    actions: [{ id: 'b2', type: 'connect', board: 'b2', labels: CONFIG.board1.hdr10.labels }],
  },
  {
    id: 'test-functional',
    ch: 'case',
    test: true,
    video: '28:41',
    env: 'studio',
    focus: FRAME_ALL,
    actions: [
      { id: 'run1', type: 'serial', expect: 'fail' },
      { id: 'b3', type: 'connect', board: 'b3', labels: CONFIG.board1.hdr7.labels },
      { id: 'run2', type: 'serial', expect: 'ok' },
      { id: 'unplug', type: 'toggle', items: [{ obj: 'usb', flag: 'usb', value: false, pose: 'off' }] },
    ],
    exit: [['hide', 'usb']],
  },
  {
    id: 'case-plexi',
    ch: 'case',
    video: '31:09',
    env: 'studio',
    focus: FRAME_ALL,
    actions: [
      {
        id: 'peel',
        type: 'toggle',
        startOps: [
          ['pose', 'plexi_f2_Yp', 'out'],
          ['pose', 'plexi_f2_Ym', 'out'],
        ],
        items: [
          { obj: 'plexi_f2_Yp', flag: 'filmYp', value: false },
          { obj: 'plexi_f2_Ym', flag: 'filmYm', value: false },
        ],
      },
      {
        id: 'place',
        type: 'place',
        items: [
          { part: 'plexi_f2_Yp', pose: 'sat' },
          { part: 'plexi_f2_Ym', pose: 'sat' },
          { part: 'panel_f2_Xp', pose: 'sat' },
          { part: 'panel_f2_Xm', pose: 'sat' },
        ],
      },
    ],
  },
  {
    id: 'case-top',
    ch: 'case',
    video: '31:56',
    env: 'studio',
    focus: FRAME_ALL,
    warn: true,
    ideas: ['screws'],
    actions: [
      { id: 'place', type: 'place', items: [{ part: 'plate_top', pose: 'sat' }] },
      { id: 'tap', type: 'pick', tool: 'driver', taps: 3, targets: [{ obj: 'plate_top' }] },
      { id: 'screw', type: 'screw', screws: ['st_0', 'st_1', 'st_2', 'st_3'], crisscross: true, over: true },
    ],
  },
];
