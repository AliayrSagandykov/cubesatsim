// All camera numbers of the game: authored directions per step and action, fixed places, framing constants. Data only.
// {p, t} = camera position and aim in millimetres (Y up, satellite centred on X/Z). For steps and actions only the
// DIRECTION p − t matters: the distance and the aim are computed so that the subject fits the screen (pose.js).
// An action without its own entry keeps the direction of the step (or of the last action that had one).

export const CAM_FILL = 0.86; // step pose: share of the free rect the subject fills on its tighter axis
export const CAM_ACT = 0.8; // action pose
export const CAM_DETAIL = 0.46; // detail focus
export const DENSE_PX = 16; // targets closer than this (px) make the action pose zoom in …
export const STACK_PX = 7.4; // targets closer than this in the unzoomed pose count as one (8 px in the picture of the step)
export const ZOOM_MAX = 2.2; // … at most this much

export const STEP_CAMS = {
  'intro-welcome': { step: { p: [250, 230, 320], t: [0, 92, 0] } },
  'intro-safety': { step: { p: [0, 330, 240], t: [0, 0, 6] } },
  'intro-tools': { step: { p: [0, 400, 255], t: [0, 0, 6] } },
  'solder-kit': { step: { p: [0, 270, 200], t: [-5, 0, 2] } },
  'solder-header': {
    step: { p: [55, 60, 95], t: [0, 5, 0] },
    actions: { others: { p: [0, 270, 200], t: [-5, 0, 0] } },
  },
  'solder-joints': { step: { p: [0, 80, 72], t: [0, 2, 0] } },
  'solder-board3': {
    step: { p: [0, 140, -118], t: [0, 2, -4] },
    actions: { flip: { p: [0, 150, 118], t: [0, 22, 2] } },
  },
  'test-sensors': { step: { p: [0, 150, -125], t: [0, 2, -6] } },
  'solder-esp32': { step: { p: [0, 140, 118], t: [0, 2, 4] }, actions: { flip: { p: [0, 150, 118], t: [0, 22, 2] } } },
  'solder-reg': {
    step: { p: [-10, 95, 75], t: [-18, 4, -12] },
    actions: { flip: { p: [-10, 110, 80], t: [-18, 22, 14] } },
  },
  'solder-headers': {
    step: { p: [0, 140, 118], t: [0, 2, 4] },
    actions: { flip: { p: [0, 150, 118], t: [0, 22, 2] } },
  },
  'test-brain': { step: { p: [0, 140, 118], t: [0, 2, 4] } },
  'solder-power': {
    step: { p: [-40, 165, 150], t: [-45, 10, 8] },
    actions: { route: { p: [-20, 95, 70], t: [-28, 22, 12] } },
  },
  'solder-board2': { step: { p: [0, 135, 115], t: [0, 6, 0] } },
  'test-radio': { step: { p: [0, 150, 125], t: [0, 6, 0] } },
  'frame-board1': {
    step: { p: [-190, 270, 230], t: [-5, 112, 0] },
    actions: { screw: { p: [0, 280, 160], t: [0, 100, 0] } },
  },
  'frame-holders': {
    step: { p: [170, 250, 190], t: [0, 155, 0] },
    actions: { screw: { p: [120, 290, 150], t: [0, 160, 0] } },
  },
  'frame-gps': { step: { p: [-80, 300, 150], t: [-8, 170, 4] } },
  'frame-rods': { step: { p: [320, 260, 380], t: [0, 97, 0] } },
  'frame-stack': { step: { p: [400, 320, 500], t: [0, 125, 0] } },
  'bottom-melt': { step: { p: [-130, 120, 120], t: [-25, 6, 2] } },
  'bottom-switch': { step: { p: [120, 105, 95], t: [30, 8, 0] } },
  'battery-chain': { step: { p: [330, 250, 360], t: [70, 85, -5] } },
  'battery-cells': { step: { p: [95, 200, 150], t: [0, 50, 0] } },
  'battery-volt': {
    step: { p: [250, 330, 260], t: [30, 40, -55] },
    actions: { press: { p: [-90, 150, 120], t: [-5, 75, 10] }, adjust: { p: [250, 330, 260], t: [30, 40, -55] } },
  },
  'battery-bms': { step: { p: [-120, 115, 125], t: [-8, 70, 14] } },
  'battery-jack': { step: { p: [-185, 125, 120], t: [-25, 25, 0] } },
  'battery-switch': { step: { p: [170, 190, -170], t: [8, 50, -10] } },
  'battery-trace': { step: { p: [210, 240, 230], t: [0, 45, 0] } },
  'battery-out': {
    step: { p: [300, 280, 420], t: [65, 90, 0] },
    actions: { solder: { p: [190, 175, 110], t: [135, 86, 5] } },
  },
  'battery-rules': { step: { p: [300, 280, 420], t: [65, 90, 0] } },
  'battery-pack': { step: { p: [360, 260, 440], t: [60, 70, 0] } },
  'test-power': { step: { p: [250, 170, 210], t: [0, 70, 0] } },
  'case-lower': { step: { p: [330, 200, 390], t: [0, 60, 0] } },
  'case-usb': { step: { p: [-250, 150, 12], t: [-36, 110, 6] } },
  'case-jumpers': { step: { p: [190, 142, 10], t: [31, 131, 3] } },
  'test-functional': {
    step: { p: [6, 150, -175], t: [0, 142, -32] },
    actions: { unplug: { p: [-250, 150, 12], t: [-36, 110, 6] } },
  },
  'case-plexi': {
    step: { p: [330, 300, 400], t: [0, 130, 0] },
    actions: { peel: { p: [60, 260, 420], t: [0, 150, 20] } },
  },
  'case-top': { step: { p: [230, 400, 310], t: [0, 170, 0] } },
  'wrap-check': { step: { p: [250, 230, 320], t: [0, 95, 0] } },
  'wrap-power': {
    step: { p: [330, 190, 390], t: [0, 85, 0] },
    actions: { on: { p: [240, -60, 200], t: [30, 15, 0] } },
  },
  'wrap-flight': { step: { p: [330, 220, 420], t: [0, 95, 0] } },
  'wrap-faults': { step: { p: [300, 200, 380], t: [0, 90, 0] } },
  'wrap-inspect': { step: { p: [250, 230, 320], t: [0, 95, 0] } },
};

// places that are not steps: used exactly as written
export const FIXED = {
  menu: { p: [340, 190, 420], t: [0, 95, 0] }, // main menu: only the direction counts, the size comes from the free part
  fault: { p: [230, 190, 280], t: [0, 80, 0] }, // a satellite of the fault round
  powerOn: { p: [240, 200, 290], t: [0, 95, 0] },
  bench: { p: [60, 330, 470], t: [10, 60, 0] }, // free build: everything on the bench
  inspect: { p: [260, 230, 330], t: [0, 95, 0] },
};
