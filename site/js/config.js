// Single configuration object. Every value marked ASSUMPTION is not confirmed by the client
// and is listed in docs/NOTES.md — change it here, nothing else needs to change.
// Units: millimetres, Y up, satellite centred on X/Z, underside of the bottom plate at Y = 0 (same frame as pack.json).

const P = 2.54; // header pitch
const row = (x0, z0, n, dx, dz) => Array.from({ length: n }, (_, i) => [x0 + dx * i, z0 + dz * i]);

export const CONFIG = {
  storageKey: 'wso-cubesat-sim-v1',
  defaultLang: 'ru',

  // ---- electrical facts (from the spec — do not change without the client)
  iron: { min: 300, max: 350, start: 220, lo: 150, hi: 450 },
  volt: { start: 12.19, min: 4.9, max: 4.99, ideal: 4.95, burn: 5.0, perTurn: 0.8, nudge: 0.01, floor: 4.2 },
  solder: { heat: 1.0, heatFlux: 0.75, fill: 1.0, over: 3.0, handFirst: 3 },
  screw: { fill: 1.1, okFrom: 0.72, over: 0.55 },
  melt: { heat: 2.4, cool: 7.0 },
  cells: { count: 3, model: 'LiitoKala 18650' },

  // ---- ASSUMPTION (a): stack order in floor 2 (from the CAD): Board 1 on the mid plate, Board 2 middle, Board 3 top.
  boards: {
    board1: { pcb: 'board1_pcb', top: 101.51, bottom: 100.0, label: 'Board 1' },
    board2: { pcb: 'board2_pcb', top: 144.49, bottom: 142.98, label: 'Board 2' },
    board3: { pcb: 'board3_pcb', top: 167.0, bottom: 165.49, label: 'Board 3' },
  },

  // ---- Board 1 (hole positions measured from the CAD PCB)
  board1: {
    esp32: { c: [-9.09, 6.84], pins: [...row(-24.29, -5.85, 15, P, 0), ...row(-24.29, 19.55, 15, P, 0)] },
    // LM1117T-3.3, TO-220. Pin 1 GND, pin 2 OUT 3.3 V (= tab), pin 3 IN 5 V.
    // ASSUMPTION: pin 1 is the hole at the lowest X (viewed from the ESP32 side, marking facing you, pin 1 is on the left).
    reg: {
      pins: [
        [-21.32, -12.64],
        [-18.78, -12.64],
        [-16.24, -12.64],
      ],
      names: ['GND', 'OUT', 'IN'],
    },
    // electrolytic caps C1 / C2 (CAD positions). ASSUMPTION: the ROUND (+) pad is the one nearer the regulator.
    caps: {
      cap1: { c: [-19.01, -22.16], round: [-19.02, -20.91], square: [-19.02, -23.41], label: 'C1' },
      cap2: { c: [-24.01, -17.91], round: [-24.02, -16.66], square: [-24.02, -19.16], label: 'C2' },
    },
    // ASSUMPTION: the two small holes at the board edge are the +5V / GND pads (version with pads).
    pads: { '+5V': [-31.96, -14.48], GND: [-31.96, -11.94] },
    // ASSUMPTION: VIN and GND are the last two pins of the z = 19.55 row at the USB end (ESP32 DevKit V1, 30-pin).
    espPower: { VIN: [-24.29, 19.55], GND: [-21.75, 19.55] },
    hdr10: { x: 31.27, z0: -8.72, labels: ['+5V', '3V3', 'GND', 'SD CS', 'SCK', 'MOSI', 'MISO', 'DIO', 'NSS', 'RST'] },
    hdr7: { z: -32.15, x0: -7.98, labels: ['RX', 'TX', '+5V', 'SDA', 'SCL', 'GND', '3V3'] },
    screws: [
      [-27.92, -27.94],
      [27.79, -27.94],
      [27.79, 27.78],
      [-27.92, 27.78],
    ],
  },

  board2: {
    // layout after the real board (ref/frames3/b2_crop.jpg): microSD upper-left, LoRa lower-centre, antenna lower-left
    sd: { c: [-14, -10], size: [22, 34], pins: ['GND', 'VCC', 'MISO', 'MOSI', 'SCK', 'CS'], color: 0x1f3c9e },
    lora: { c: [3, 19], size: [17, 16], color: 0xb9bec6 },
    ant: { at: [-14, 24] },
  },
  // Board 3 layout after the real finished board (ref/frames3/b3_crop.jpg), seen from the 7-pin-header edge (−Z side).
  // rot 180 = the module's pin row faces +Z ("upper edge" in the photo); gps flip = mounted upside down.
  // Rule (smoke-tested): pads on the module == pins of its header == holes of its footprint.
  board3: {
    modules: {
      gy: {
        c: [-6.6, 21.6],
        size: [21, 16],
        rot: 0,
        pins: ['VCC', 'GND', 'SCL', 'SDA', 'XDA', 'XCL', 'AD0', 'INT'],
        color: 0x1f47a8,
        name: 'GY-521',
        chip: 'MPU-6050',
      },
      bmp: {
        c: [18.5, -4.5],
        size: [15.5, 11.5],
        rot: 180,
        pins: ['VCC', 'GND', 'SCL', 'SDA', 'CSB', 'SDO'],
        color: 0x6a3fa3,
        name: 'BMP280',
        chip: 'BMP280',
      },
      hmc: {
        c: [0.5, -1.5],
        size: [14, 18],
        rot: 180,
        pins: ['VCC', 'GND', 'SCL', 'SDA', 'DRDY'],
        color: 0x1f47a8,
        name: 'HMC5883L',
        chip: 'GY-271',
      },
      bh: {
        c: [18.5, -22],
        size: [14, 18.5],
        rot: 180,
        pins: ['VCC', 'GND', 'SCL', 'SDA', 'ADDR'],
        color: 0x1f47a8,
        name: 'BH1750',
        chip: 'GY-302',
      },
      sht: {
        c: [-1, -22.5],
        size: [11.5, 13],
        rot: 0,
        pins: ['VIN', 'GND', 'SCL', 'SDA'],
        color: 0x5b3c9c,
        name: 'SHT3x',
        chip: 'SHT31',
      },
      gps: {
        c: [-22, -8],
        size: [25, 34],
        rot: 0,
        flip: true,
        pins: ['VCC', 'RX', 'TX', 'GND'],
        color: 0x17191e,
        name: 'GPS',
        chip: 'NEO-6M',
      },
    },
  },

  // ---- battery pack. ASSUMPTION (c): BMS on the long face of the block that looks toward X−/Z+, P+/P− at the end near the DC jack.
  pack: {
    face: { c: [-11.9, 11.6], dir: [0.7071, 0.7071], n: [-0.7071, 0.7071] },
    bms: { y: 63, len: 46, h: 19 },
    // BMS pads along the face (s = distance along dir from the BMS centre, y = height)
    bmsPads: {
      '0V': [6, 71],
      '4.2V': [10.5, 71],
      '8.4V': [15, 71],
      '12.6V': [19.5, 71],
      'P+': [-19.5, 67.5],
      'P-': [-19.5, 58.5],
    },
    // cell-tap terminals on the block, directly above the BMS pads
    taps: { '0V': [6, 82], '4.2V': [10.5, 82], '8.4V': [15, 82], '12.6V': [19.5, 82] },
    // ASSUMPTION (e): LM2596 on top of the battery block as in the CAD (in the video it is on the side of the block)
    lm: {
      c: [-1.5, 1.5],
      y: 84.2,
      len: 43,
      wid: 21,
      pot: [5.57, 94.2, -0.27],
      pads: { 'IN+': [-18.9, -10.2], 'IN-': [-13.2, -15.8], 'OUT+': [10.2, 18.9], 'OUT-': [15.8, 13.2] },
    },
    // cell slots (CAD), which end has the spring: ASSUMPTION — alternating for a 3S series chain
    cells: {
      cell1: { c: [-13.34, -12.81], spring: 'bottom' },
      cell2: { c: [-0.18, 0.32], spring: 'top' },
      cell3: { c: [12.97, 13.47], spring: 'bottom' },
    },
    cellY: [6, 71],
  },
  bottom: {
    jack: { c: [-33.0, 0.5] }, // round hole in the bottom plate (measured)
    sw: { c: [34.9, 0.0] }, // rectangular slot (measured)
    // ASSUMPTION (d): the switch is in the plus line between BMS and DC-DC; the DC jack is wired straight to the BMS output.
  },
  // positions of the 4 self-tapping screws of the top plate (small holes measured in the CAD), clockwise
  topScrews: [
    [-40.4, -29.0],
    [39.9, -29.0],
    [39.9, 28.7],
    [-40.4, 28.7],
  ],
  // where the pack and bottom plate stand while they are wired to Board 1 (outside the frame)
  besideOffset: [125, 0, -10],
  // newest video cut: the DC-DC input is pressed onto the battery contacts; the meter first shows 12,19 V
  voltCoarse: 0.25,
  levels: {
    easy: { handJoints: 0, quizIdeas: 'easy', gateQs: 1, faultRounds: 0, reveal: true, ghost: true },
    medium: { handJoints: 1, quizIdeas: 'all', gateQs: 2, faultRounds: 1, reveal: true, ghost: true },
    hard: { handJoints: 3, quizIdeas: 'all', gateQs: 3, faultRounds: 3, reveal: false, ghost: false },
  },
  antiSpam: { clicks: 3, windowSec: 10 },
  // tts:false — the browser's built-in synthetic voice is switched OFF at the client's request (quality too low).
  // The coach stays text-only until real recorded clips are listed in audio/manifest.json; then they play automatically.
  voice: {
    tts: false,
    rate: 0.92,
    slowRate: 0.8,
    pitch: 1.0,
    sentencePause: 0.25,
    langs: { ru: ['ru-RU', 'ru'], en: ['en-US', 'en-GB', 'en'], kk: ['kk-KZ', 'kk'] },
  },
  // ASSUMPTION / QUESTION FOR THE CLIENT: what the satellite is launched on. Kept generic.
  mission: {
    vehicle: { kk: 'шар', ru: 'шар', en: 'The balloon' }, // client: the satellite flies on a balloon
    maxAlt: 1200,
    ascentSec: 40,
    descentSec: 30,
    packetEverySec: 3,
    groundPressure: 1013.2,
    groundTemp: 22,
    start: [51.128, 71.43],
  },
  // which Board 1 header pins each part needs to answer the functional test (ASSUMPTION: power via any +5V/3V3 + GND)
  functional: {
    sd: ['SD CS', 'SCK', 'MOSI', 'MISO', 'GND'],
    lora: ['NSS', 'SCK', 'MOSI', 'MISO', 'RST', 'DIO', 'GND'],
    bmp: ['SDA', 'SCL', 'GND'],
    sht: ['SDA', 'SCL', 'GND'],
    bh: ['SDA', 'SCL', 'GND'],
    hmc: ['SDA', 'SCL', 'GND'],
    gy: ['SDA', 'SCL', 'GND'],
    gps: ['RX', 'TX', 'GND'],
  },
  coach: { name: { kk: 'Ұстаз', ru: 'Наставник', en: 'Coach' }, idleSec: 10 },
  timeSkip: { realSecPerPin: 3, stepSec: 0.11 },
  telemetry: {
    pressure: '1012.6 hPa',
    temp: '23.4 °C',
    hum: '41 %',
    light: '512 lx',
    gps: '7 sat · 3D fix',
    alt: '312 m',
    rssi: '−57 dBm',
  },
};

export const NETS = {
  BAT: { color: '#FF4B4B', kind: 'power' },
  'PACK+': { color: '#FF4B4B', kind: 'power' },
  'PACK-': { color: '#9AA3B8', kind: 'gnd' },
  '5V': { color: '#FF9A2E', kind: 'power' },
  '3V3': { color: '#3EDC81', kind: 'power' },
  GND: { color: '#9AA3B8', kind: 'gnd' },
  SPI: { color: '#5BCBFF', kind: 'sig' },
  I2C: { color: '#C08BFF', kind: 'sig' },
  UART: { color: '#FF9A2E', kind: 'sig' },
};
// groups shown as net buttons in Inspect (12 V = battery side)
export const NET_FILTERS = [
  { id: '12V', nets: ['BAT', 'PACK+'], color: '#FF4B4B' },
  { id: '5V', nets: ['5V'], color: '#FF9A2E' },
  { id: '3V3', nets: ['3V3'], color: '#3EDC81' },
  { id: 'GND', nets: ['GND', 'PACK-'], color: '#9AA3B8' },
  { id: 'SPI', nets: ['SPI'], color: '#5BCBFF' },
  { id: 'I2C', nets: ['I2C'], color: '#C08BFF' },
  { id: 'UART', nets: ['UART'], color: '#FFB35C' },
];
// Board 1 header → net
export const PIN_NET = {
  '+5V': '5V',
  '3V3': '3V3',
  GND: 'GND',
  'SD CS': 'SPI',
  SCK: 'SPI',
  MOSI: 'SPI',
  MISO: 'SPI',
  DIO: 'SPI',
  NSS: 'SPI',
  RST: 'SPI',
  RX: 'UART',
  TX: 'UART',
  SDA: 'I2C',
  SCL: 'I2C',
};
// jumper colours (rainbow; +5V red, GND black, 3V3 orange so the power lines read at a glance)
export const JUMPER_COLORS = {
  '+5V': 0xe8322f,
  '3V3': 0xff8a1e,
  GND: 0x1b1c20,
  'SD CS': 0xf5d020,
  SCK: 0x2fb35a,
  MOSI: 0x2a7de1,
  MISO: 0x8a4fd8,
  DIO: 0x9a9fa8,
  NSS: 0xeeeeee,
  RST: 0x8b5a2b,
  RX: 0xf5d020,
  TX: 0x2fb35a,
  SDA: 0x2a7de1,
  SCL: 0x8a4fd8,
};

// What a colour means, for highlights on the 3D model; the same four in CSS: css/base.css (--act, --ok, --no, --info).
// Colours of wires and nets are something else: they are the colours of the real wires.
export const MEANS = { act: 0xffd21a, ok: 0x3edc81, no: 0xff4b4b, info: 0x7fd0ff };
