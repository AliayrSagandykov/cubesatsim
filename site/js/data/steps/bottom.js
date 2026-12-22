// Steps of the chapter «bottom» in order. Fields: see data/index.js. Texts: strings/, cameras: camera/cameras.js.
// Bottom plate: socket and switch. The order of the list is the order in the game.
// Pure data: no functions with side effects, no texts in any language, no camera numbers.

export default [
  {
    id: 'bottom-melt',
    ch: 'bottom',
    video: '14:30',
    env: 'bench',
    focus: ['bottom'],
    warn: true,
    ideas: ['melt'],
    enter: [
      ['pose', 'bottom', 'sat'],
      ['hide', 'jack', 'switch'],
    ],
    actions: [
      { id: 'melt', type: 'melt', hole: 'jack_hole', part: 'jack', pose: 'mounted' },
      { id: 'check', type: 'pick', targets: [{ obj: 'jack' }] },
    ],
  },
  {
    id: 'bottom-switch',
    ch: 'bottom',
    video: '15:20',
    env: 'bench',
    focus: ['bottom'],
    actions: [
      { id: 'place', type: 'place', items: [{ part: 'switch', pose: 'mounted' }] },
      { id: 'tin', type: 'tin', joints: ['sw_legs'], levels: ['medium', 'hard'] },
    ],
  },
];
