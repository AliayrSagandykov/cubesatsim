// Steps of the chapter «solder» in order. Fields: see data/index.js. Texts: strings/, cameras: camera/cameras.js.
// The three boards and their tests. The order of the list is the order in the game.
// Pure data: no functions with side effects, no texts in any language, no camera numbers.
import { MODS, HDRS, B1_PARTS } from '../ids.js';

export default [
  {
    id: 'solder-kit',
    ch: 'solder',
    video: '01:38',
    env: 'bench',
    enter: [...MODS.map((m) => ['pose', m, 'mat']), ['pose', 'patch', 'mat'], ...HDRS.map((h) => ['pose', h, 'mat'])],
    actions: [{ id: 'check', type: 'pick', targets: [...MODS, 'patch', 'h_gy'].map((o) => ({ obj: o })) }],
  },

  {
    id: 'solder-header',
    ch: 'solder',
    video: '01:53',
    env: 'bench',
    diagram: 'pins',
    ideas: ['legs'],
    enter: [
      ['pose', 'bmp', 'work'],
      ['hide', 'h_bmp'],
    ],
    actions: [
      { id: 'place', type: 'place', items: [{ part: 'h_bmp', pose: 'tilt', ghost: 'mounted' }] },
      { id: 'tack', type: 'solder', sets: ['mj_bmp'], idx: { mj_bmp: [0] }, hand: true },
      { id: 'align', type: 'pick', tool: 'iron', targets: [{ obj: 'h_bmp', effect: [['pose', 'h_bmp', 'mounted']] }] },
      { id: 'rest', type: 'solder', sets: ['mj_bmp'], idx: { mj_bmp: [1, 2, 3, 4, 5] }, hand: true },
      {
        id: 'others',
        type: 'pick',
        targets: ['sht', 'bh', 'hmc', 'gy', 'gps'].map((m) => ({
          obj: m,
          effect: [
            ['pose', 'h_' + m, 'mounted'],
            ['joints', 'mj_' + m, 'good'],
          ],
        })),
      },
    ],
  },

  {
    id: 'solder-joints',
    ch: 'solder',
    video: '03:54',
    env: 'bench',
    focus: ['coupon'],
    warn: true,
    ideas: ['joint'],
    enter: [['show', 'coupon', 'js_good', 'js_cold', 'js_bridge']],
    exit: [['hide', 'coupon']],
    actions: [{ id: 'samples', type: 'pick', targets: ['js_good', 'js_cold', 'js_bridge'].map((o) => ({ obj: o })) }],
  },

  {
    id: 'solder-board3',
    ch: 'solder',
    video: '03:17',
    env: 'bench',
    focus: ['board3', ...MODS, 'hdr7b'],
    talk: ['i2c'],
    enter: [['pose', 'board3', 'bench'], ...MODS.map((m) => ['hide', m])],
    actions: [
      {
        id: 'place',
        type: 'place',
        byLabel: true,
        items: [
          ...['bmp', 'sht', 'bh', 'hmc', 'gy'].map((m) => ({ part: m, pose: 'mounted' })),
          {
            part: 'gps',
            q: 'gps',
            pose: 'mounted',
            options: [
              { pose: 'mounted', ok: true, label: 'opt.gpsDown' },
              { pose: 'wrong', ok: false, label: 'opt.gpsUp', msg: 'm.gpsUp', fx: 'no', fault: 'gpsUp' },
            ],
          },
          { part: 'hdr7b', pose: 'mounted' },
        ],
      },
      { id: 'flip', type: 'flip', obj: 'board3', to: 'benchFlip' },
      { id: 'solder', type: 'solder', sets: [...MODS.map((m) => 'b3_' + m), 'b3_h7'], skip: true },
    ],
    exit: [['pose', 'board3', 'sat']],
  },
  {
    id: 'test-sensors',
    ch: 'solder',
    test: true,
    env: 'bench',
    focus: ['board3', ...MODS, 'hdr7b'],
    ideas: ['i2c'],
    enter: [['pose', 'board3', 'bench']],
    exit: [['pose', 'board3', 'sat']],
    actions: [{ id: 'match', type: 'sensors' }],
  },

  {
    id: 'solder-esp32',
    ch: 'solder',
    video: '04:25',
    env: 'bench',
    focus: ['board1', ...B1_PARTS],
    ideas: ['usb'],
    enter: [
      ['pose', 'board1', 'bench'],
      ['hide', ...B1_PARTS],
    ],
    actions: [
      {
        id: 'place',
        type: 'place',
        items: [
          {
            part: 'esp32',
            q: 'esp32',
            pose: 'mounted',
            options: [
              { pose: 'mounted', ok: true, label: 'opt.usbEdge' },
              { pose: 'mountedRev', ok: false, label: 'opt.usbIn', msg: 'm.usbIn', fx: 'no', fault: 'usbIn' },
            ],
          },
        ],
      },
      { id: 'flip', type: 'flip', obj: 'board1', to: 'benchFlip' },
      { id: 'solder', type: 'solder', sets: ['b1_esp'], skip: true },
    ],
  },

  {
    id: 'solder-reg',
    ch: 'solder',
    video: '04:46',
    env: 'bench',
    focus: ['board1', ...B1_PARTS],
    warn: true,
    ideas: ['reg', 'cap'],
    enter: [['pose', 'board1', 'bench']],
    actions: [
      {
        id: 'reg',
        type: 'place',
        items: [
          {
            part: 'reg',
            q: 'reg',
            pose: 'mounted',
            options: [
              { pose: 'mounted', ok: true, label: 'opt.regOk' },
              { pose: 'wrong', ok: false, label: 'opt.regBad', msg: 'm.regBad', fx: 'short', fault: 'regRev' },
            ],
          },
        ],
      },
      {
        id: 'caps',
        type: 'place',
        items: ['cap1', 'cap2'].map((c) => ({
          part: c,
          q: 'cap',
          pose: 'mounted',
          options: [
            { pose: 'mounted', ok: true, label: 'opt.capOk' },
            { pose: 'wrong', ok: false, label: 'opt.capBad', msg: 'm.capBad', fx: 'pop', fault: 'capRev' },
          ],
        })),
      },
      { id: 'flip', type: 'flip', obj: 'board1', to: 'benchFlip' },
      { id: 'solder', type: 'solder', sets: ['b1_reg', 'b1_cap'] },
    ],
  },

  {
    id: 'solder-headers',
    ch: 'solder',
    video: '05:38',
    env: 'bench',
    focus: ['board1', ...B1_PARTS],
    talk: ['spi'],
    enter: [['pose', 'board1', 'bench']],
    actions: [
      {
        id: 'place',
        type: 'place',
        items: [
          { part: 'hdr10', pose: 'tilt', ghost: 'mounted' },
          { part: 'hdr7', pose: 'tilt', ghost: 'mounted' },
        ],
      },
      { id: 'flip', type: 'flip', obj: 'board1', to: 'benchFlip' },
      {
        id: 'tack',
        type: 'solder',
        sets: ['b1_h10', 'b1_h7'],
        idx: { b1_h10: [0], b1_h7: [0] },
        hand: true,
        levels: ['medium', 'hard'],
      },
      {
        id: 'align',
        type: 'pick',
        tool: 'iron',
        levels: ['medium', 'hard'],
        targets: [
          { obj: 'hdr10', effect: [['pose', 'hdr10', 'mounted']] },
          { obj: 'hdr7', effect: [['pose', 'hdr7', 'mounted']] },
        ],
      },
      {
        id: 'rest',
        type: 'solder',
        sets: ['b1_h10', 'b1_h7'],
        idx: { b1_h10: [1, 2, 3, 4, 5, 6, 7, 8, 9], b1_h7: [1, 2, 3, 4, 5, 6] },
        skip: true,
      },
    ],
  },
  {
    id: 'test-brain',
    ch: 'solder',
    test: true,
    env: 'bench',
    focus: ['board1', ...B1_PARTS],
    levels: ['medium', 'hard'],
    enter: [['pose', 'board1', 'bench']],
    actions: [{ id: 'buses', type: 'busmatch' }],
  },

  {
    id: 'solder-power',
    ch: 'solder',
    video: '06:38',
    env: 'bench',
    focus: ['board1', ...B1_PARTS],
    version: true,
    warn: true,
    diagram: 'pwrver',
    enter: [
      ['pose', 'board1', 'benchFlip'],
      ['wires', ['w5v', 'wgnd'], 'mat'],
    ],
    actions: [
      { id: 'strip', type: 'strip', wires: ['w5v', 'wgnd'], levels: ['medium', 'hard'] },
      { id: 'tin', type: 'tin', wires: ['w5v', 'wgnd'], levels: ['medium', 'hard'] },
      {
        id: 'route',
        type: 'route',
        routes: [
          { wire: 'w5v', to: { pads: 'b1_+5V', pins: 'esp_VIN' }, state: 'bench' },
          { wire: 'wgnd', to: { pads: 'b1_GND', pins: 'esp_GND' }, state: 'bench' },
        ],
        wrongMsg: 'm.polarity',
      },
      { id: 'solder', type: 'solder', sets: { pads: ['b1_pads'], pins: ['b1_pins'] } },
    ],
  },

  {
    id: 'solder-board2',
    ch: 'solder',
    video: '08:25',
    env: 'bench',
    focus: ['board2', 'sd', 'lora', 'ant', 'hdr10b'],
    talk: ['spi'],
    ideas: ['sd'],
    enter: [
      ['pose', 'board2', 'bench'],
      ['hide', 'sd', 'lora', 'ant', 'hdr10b'],
    ],
    actions: [
      {
        id: 'sd',
        type: 'place',
        items: [
          {
            part: 'sd',
            q: 'sd',
            pose: 'mounted',
            options: [
              { pose: 'mounted', ok: true, label: 'opt.sdUnder' },
              { pose: 'wrong', ok: false, label: 'opt.sdTop', msg: 'm.sdTop', fx: 'no', fault: 'sdTop' },
            ],
          },
        ],
      },
      { id: 'sdsolder', type: 'solder', sets: ['b2_sd'], skip: true },
      {
        id: 'lora',
        type: 'place',
        items: [
          {
            part: 'lora',
            q: 'lora',
            pose: 'mounted',
            options: [
              { pose: 'mounted', ok: true, label: 'opt.loraOk' },
              { pose: 'wrong', ok: false, label: 'opt.loraBad', msg: 'm.loraBad', fx: 'no', fault: 'loraRev' },
            ],
          },
        ],
      },
      { id: 'lorasolder', type: 'solder', sets: ['b2_lora'], skip: true },
      { id: 'ant', type: 'place', items: [{ part: 'ant', pose: 'mounted' }] },
      { id: 'antsolder', type: 'solder', sets: ['b2_ant'] },
      {
        id: 'hdr',
        type: 'pick',
        targets: [
          {
            obj: 'board2',
            effect: [
              ['pose', 'hdr10b', 'mounted'],
              ['joints', 'b2_h10', 'good'],
            ],
          },
        ],
      },
    ],
    exit: [['pose', 'board2', 'sat']],
  },
  {
    id: 'test-radio',
    ch: 'solder',
    test: true,
    env: 'bench',
    focus: ['board2', 'sd', 'lora', 'ant', 'hdr10b'],
    ideas: ['spi', 'uart'],
    enter: [['pose', 'board2', 'bench']],
    exit: [['pose', 'board2', 'sat']],
    actions: [{ id: 'packet', type: 'packet' }],
  },
];
