// Free build: the tasks, what they need, and the faults a wrong choice leaves behind.
// Tasks are the guided steps that build something. `requires` are PHYSICAL prerequisites; `why` names the i18n key the
// coach uses when a task is not possible yet. `cat` groups the "what is left" list. The world is always rebuilt from the
// SET of finished tasks, replayed in the canonical (guided) order, plus any accepted wrong choices (faults).
export const SANDBOX_CATS = ['boards', 'frame', 'power', 'fasteners'];
export const SANDBOX = [
  { id: 'solder-header', cat: 'boards', requires: [] },
  { id: 'solder-board3', cat: 'boards', requires: ['solder-header'], why: 'sbx.why.headersFirst' },
  { id: 'test-sensors', cat: 'boards', requires: ['solder-board3'], why: 'sbx.why.testBoard3', optional: true },
  { id: 'solder-esp32', cat: 'boards', requires: [] },
  { id: 'solder-reg', cat: 'boards', requires: [] },
  { id: 'solder-headers', cat: 'boards', requires: [] },
  { id: 'test-brain', cat: 'boards', requires: ['solder-headers'], why: 'sbx.why.testBoard1', optional: true },
  { id: 'solder-power', cat: 'power', requires: [] },
  { id: 'solder-board2', cat: 'boards', requires: [] },
  { id: 'test-radio', cat: 'boards', requires: ['solder-board2'], why: 'sbx.why.testBoard2', optional: true },
  {
    id: 'frame-board1',
    cat: 'frame',
    requires: ['solder-esp32', 'solder-reg', 'solder-headers', 'solder-power'],
    why: 'sbx.why.board1Solder',
  },
  { id: 'frame-holders', cat: 'fasteners', requires: ['solder-board3', 'solder-board2'], why: 'sbx.why.boardsSolder' },
  { id: 'frame-gps', cat: 'boards', requires: ['solder-board3'], why: 'sbx.why.gpsFirst' },
  { id: 'frame-rods', cat: 'frame', requires: ['frame-board1'], why: 'sbx.why.plateFirst' },
  { id: 'frame-stack', cat: 'frame', requires: ['frame-rods', 'frame-holders'], why: 'sbx.why.rodsHolders' },
  { id: 'bottom-melt', cat: 'power', requires: [] },
  { id: 'bottom-switch', cat: 'power', requires: [] },
  { id: 'battery-cells', cat: 'power', requires: [] },
  { id: 'battery-volt', cat: 'power', requires: ['battery-cells'], why: 'sbx.why.voltCells', optional: true },
  { id: 'battery-bms', cat: 'power', requires: [] },
  { id: 'battery-jack', cat: 'power', requires: ['bottom-melt', 'battery-bms'], why: 'sbx.why.jackFirst' },
  { id: 'battery-switch', cat: 'power', requires: ['bottom-switch', 'battery-bms'], why: 'sbx.why.switchFirst' },
  { id: 'battery-out', cat: 'power', requires: ['battery-switch', 'frame-board1'], why: 'sbx.why.outFirst' },
  {
    id: 'battery-pack',
    cat: 'power',
    requires: ['battery-out', 'battery-jack', 'frame-stack'],
    why: 'sbx.why.packLast',
  },
  {
    id: 'test-power',
    cat: 'power',
    requires: ['battery-pack', 'battery-cells'],
    why: 'sbx.why.testPower',
    optional: true,
  },
  { id: 'case-lower', cat: 'frame', requires: ['battery-pack'], why: 'sbx.why.packFirst' },
  { id: 'case-jumpers', cat: 'fasteners', requires: ['frame-stack'], why: 'sbx.why.stackFirst' },
  { id: 'case-plexi', cat: 'frame', requires: ['case-jumpers'], why: 'sbx.why.jumpersFirst' },
  { id: 'case-top', cat: 'fasteners', requires: ['case-plexi', 'frame-gps'], why: 'sbx.why.topLast' },
];
// what each accepted wrong choice does on real hardware (diagnosis) and which part to highlight
export const FAULTS = {
  regRev: { part: 'reg', severity: 'burn', ops: [['pose', 'reg', 'wrong']] },
  capRev: { part: 'cap1', severity: 'burn', ops: [['pose', 'cap1', 'wrong']] },
  usbIn: { part: 'esp32', severity: 'nowork', ops: [['pose', 'esp32', 'mountedRev']] },
  sdTop: { part: 'sd', severity: 'nowork', ops: [['pose', 'sd', 'wrong']] },
  loraRev: { part: 'lora', severity: 'burn', ops: [['pose', 'lora', 'wrong']] },
  gpsUp: { part: 'gps', severity: 'nowork', ops: [['pose', 'gps', 'wrong']] },
  patchDown: { part: 'patch', severity: 'nowork', ops: [['pose', 'patch', 'wrong']] },
  cellRev: { part: 'cell2', severity: 'burn', ops: [['pose', 'cell2', 'rev']] },
  outSwap: {
    part: 'esp32',
    severity: 'burn',
    ops: [
      ['wire', 'w5v', 'connx'],
      ['wire', 'wgnd', 'connx'],
    ],
  },
  voltHigh: { part: 'lm', severity: 'burn', ops: [['set', 'volt', 12.19]] },
  voltLow: { part: 'lm', severity: 'nowork', ops: [['set', 'volt', 4.6]] },
  louvre: { part: 'panel_f1_Xp', severity: 'weather', ops: [['pose', 'panel_f1_Xp', 'wrong']] },
};
// faults used by the "find the fault" round (each has a symptom line ff.sym.* and a name ff.n.*)
export const FAULT_ROUND = ['regRev', 'sdTop', 'outSwap', 'voltHigh', 'cellRev', 'patchDown', 'loraRev', 'capRev'];
// tasks without which the satellite cannot get power at all (reported as "not finished", not as a fault)
export const POWER_PATH = [
  'solder-esp32',
  'solder-power',
  'frame-board1',
  'bottom-switch',
  'battery-cells',
  'battery-bms',
  'battery-switch',
  'battery-out',
];
