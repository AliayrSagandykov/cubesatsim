// HTML/SVG mini-diagrams in the WSO style (translucent navy blocks, white borders, coloured lines).
// Exports DIAGRAMS (id → function returning markup) and the titles of the «more» texts; used by ui/panels.js and ui/popups.js.
// Only draws: no state, no clicks (the diagram action handles taps).
import { t } from './i18n.js';
import { CONFIG, PIN_NET, NETS } from './config.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const box = (x, y, w, h, title, sub, { id, stroke = '#fff', titleCol = '#fff', cls = '' } = {}) => `
  <g class="${id ? 'blk ' : ''}${cls}" ${id ? `data-block="${id}" tabindex="0" role="button" aria-label="${esc(title)}"` : ''}>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" style="stroke:${stroke}"/>
    <text x="${x + w / 2}" y="${y + (sub ? h / 2 - 2 : h / 2 + 5)}" text-anchor="middle" fill="${titleCol}" font-weight="700" font-size="15">${esc(title)}</text>
    ${sub ? `<text x="${x + w / 2}" y="${y + h / 2 + 15}" text-anchor="middle" fill="#CFE5FF" font-size="11">${esc(sub)}</text>` : ''}
  </g>`;
const line = (pts, col, w = 4) =>
  `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;

export function powerChain() {
  const R = '#FF4B4B',
    C = '#7FD0FF',
    G = '#3EDC81';
  return `<svg viewBox="0 0 340 300" role="img" aria-label="${esc(t('s.battery-chain.t'))}">
    ${line(
      [
        [85, 58],
        [85, 86],
      ],
      R,
    )}${line(
      [
        [85, 134],
        [85, 156],
      ],
      R,
    )}${line(
      [
        [85, 204],
        [85, 226],
      ],
      R,
    )}
    ${line(
      [
        [156, 110],
        [190, 110],
      ],
      C,
    )}${line(
      [
        [156, 250],
        [190, 250],
      ],
      R,
    )}${line(
      [
        [255, 204],
        [255, 226],
      ],
      G,
    )}
    ${box(14, 10, 142, 48, t('blk.cells'), t('blk.cells.s'), { id: 'cells' })}
    ${box(14, 86, 142, 48, t('blk.bms'), t('blk.bms.s'), { id: 'bms' })}
    ${box(190, 86, 136, 48, t('blk.jack'), t('blk.jack.s'), { id: 'jack', stroke: C, titleCol: C })}
    ${box(14, 156, 142, 48, t('blk.switch'), t('blk.switch.s'), { id: 'switch' })}
    ${box(190, 156, 136, 48, t('blk.v33'), t('blk.v33.s'), { id: 'v33' })}
    ${box(14, 226, 142, 48, t('blk.dcdc'), t('blk.dcdc.s'), { id: 'dcdc', stroke: '#FFD21A', titleCol: '#FFD21A' })}
    ${box(190, 226, 136, 48, t('blk.board1'), t('blk.board1.s'), { id: 'board1' })}
  </svg><p class="text" style="font-size:13px;color:var(--muted);margin:8px 2px 0">${esc(t('dg.power.cap'))}</p>`;
}

export function spi() {
  const L = [
    ['SCK', '#FFD21A'],
    ['MOSI', '#7FD0FF'],
    ['MISO', '#3EDC81'],
    ['SD CS', '#FF4B4B'],
    ['LoRa NSS', '#FF9A2E'],
    ['LoRa RST', '#C08BFF'],
    ['DIO0', '#FF7AD9'],
  ];
  let s = `<svg viewBox="0 0 340 230" role="img" aria-label="${esc(t('dg.spi.t'))}">`;
  L.forEach(([n, c], i) => {
    const y = 34 + i * 25;
    const toSd = i <= 3,
      toLo = i <= 2 || i >= 4;
    if (toSd)
      s += line(
        [
          [96, y],
          [200 + i * 4, y],
          [200 + i * 4, 40 + i * 9],
          [236, 40 + i * 9],
        ],
        c,
        3,
      );
    if (toLo)
      s += line(
        [
          [96, y],
          [212 + i * 4, y],
          [212 + i * 4, 140 + i * 9],
          [236, 140 + i * 9],
        ],
        c,
        3,
      );
    s += `<text x="102" y="${y - 5}" fill="${c}" font-size="11" font-weight="700">${n}</text>`;
  });
  s +=
    box(8, 20, 88, 180, 'ESP32', 'Board 1', { stroke: '#FFD21A', titleCol: '#FFD21A' }) +
    box(236, 22, 96, 62, 'microSD', 'Board 2') +
    box(236, 124, 96, 86, 'LoRa', 'Ra-01 · Board 2');
  return s + `</svg><p>${esc(t('dg.spi.cap'))}</p>`;
}

export function i2c() {
  const S = ['BMP280', 'SHT3x', 'BH1750', 'HMC5883L', 'GY-521'];
  let s = `<svg viewBox="0 0 340 250" role="img" aria-label="${esc(t('dg.i2c.t'))}">`;
  S.forEach((n, i) => {
    const y = 16 + i * 38;
    s +=
      line(
        [
          [150, y + 12],
          [206, y + 12],
        ],
        '#7FD0FF',
        3,
      ) +
      line(
        [
          [160, y + 22],
          [206, y + 22],
        ],
        '#3EDC81',
        3,
      );
  });
  s +=
    line(
      [
        [96, 40],
        [150, 40],
        [150, 180],
      ],
      '#7FD0FF',
      3,
    ) +
    line(
      [
        [96, 56],
        [160, 56],
        [160, 190],
      ],
      '#3EDC81',
      3,
    );
  s += `<text x="104" y="35" fill="#7FD0FF" font-size="11" font-weight="700">SDA</text><text x="104" y="70" fill="#3EDC81" font-size="11" font-weight="700">SCL</text>`;
  S.forEach((n, i) => {
    s += box(206, 10 + i * 38, 126, 32, n, '', {});
  });
  s +=
    line(
      [
        [40, 84],
        [40, 222],
        [206, 222],
      ],
      '#FF9A2E',
      3,
    ) +
    line(
      [
        [60, 84],
        [60, 232],
        [206, 232],
      ],
      '#FFB35C',
      3,
    );
  s += `<text x="66" y="215" fill="#FF9A2E" font-size="11" font-weight="700">RX ← TX</text><text x="66" y="246" fill="#FFB35C" font-size="11" font-weight="700">TX → RX</text>`;
  s +=
    box(8, 20, 88, 64, 'ESP32', 'Board 1', { stroke: '#FFD21A', titleCol: '#FFD21A' }) +
    box(206, 204, 126, 40, 'GPS', 'UART', { stroke: '#FF9A2E', titleCol: '#FF9A2E' });
  return s + `</svg><p>${esc(t('dg.i2c.cap'))}</p>`;
}

const pinCol = (l) =>
  ({ '+5V': '#FF4B4B', '3V3': '#FF9A2E', GND: '#CFE5FF' })[l] || (PIN_NET[l] === 'SPI' ? '#7FD0FF' : '#3EDC81');
export function inter() {
  const A = CONFIG.board1.hdr10.labels,
    B = CONFIG.board1.hdr7.labels;
  let s = `<svg viewBox="0 0 340 300" role="img" aria-label="${esc(t('s.case-jumpers.t'))}">`;
  s += `<text x="8" y="16" fill="#FFD21A" font-size="13" font-weight="700">${esc(t('dg.board1to2'))}</text><text x="186" y="16" fill="#FFD21A" font-size="13" font-weight="700">${esc(t('dg.board1to3'))}</text>`;
  const row = (x, y, l) => {
    const c = pinCol(l);
    return `<rect x="${x}" y="${y}" width="58" height="20" rx="5" fill="rgba(255,255,255,.1)" stroke="${c}" stroke-width="1.6"/><text x="${x + 29}" y="${y + 14}" text-anchor="middle" fill="${c}" font-size="11" font-weight="700">${l}</text>`;
  };
  A.forEach((l, i) => {
    const y = 28 + i * 26;
    s +=
      line(
        [
          [66, y + 10],
          [96, y + 10],
        ],
        pinCol(l),
        2.4,
      ) +
      row(8, y, l) +
      row(96, y, l);
  });
  B.forEach((l, i) => {
    const y = 28 + i * 26;
    s +=
      line(
        [
          [244, y + 10],
          [274, y + 10],
        ],
        pinCol(l),
        2.4,
      ) +
      row(186, y, l) +
      row(274, y, l);
  });
  return (
    s + `</svg><p class="text" style="font-size:13px;color:var(--muted);margin:8px 2px 0">${esc(t('dg.inter.cap'))}</p>`
  );
}

export function pins() {
  let s = `<svg viewBox="0 0 340 190" role="img" aria-label="${esc(t('s.solder-header.t'))}">`;
  s += `<rect x="70" y="40" width="200" height="16" rx="4" fill="#8a5fd6" stroke="#fff" stroke-width="1.5"/><text x="170" y="52" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">MODULE</text>`;
  s += `<rect x="80" y="62" width="180" height="12" rx="2" fill="#1b1c22" stroke="#CFE5FF"/>`;
  s += `<rect x="40" y="128" width="260" height="16" rx="4" fill="#2450E8" stroke="#fff" stroke-width="1.5"/><text x="170" y="140" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">BOARD 1 / 2 / 3</text>`;
  for (let i = 0; i < 6; i++) {
    const x = 95 + i * 30;
    s += `<rect x="${x - 2}" y="30" width="4" height="124" fill="#dfe3ea"/><path d="M${x - 8} 40 L${x} 31 L${x + 8} 40 Z" fill="#cfd4dc"/><path d="M${x - 8} 144 L${x} 153 L${x + 8} 144 Z" fill="#cfd4dc"/>`;
  }
  s += `<text x="300" y="24" text-anchor="end" fill="#FFD21A" font-size="11" font-weight="700">${esc(t('dg.pins.short'))}</text>`;
  s += `<text x="300" y="176" text-anchor="end" fill="#FFD21A" font-size="11" font-weight="700">${esc(t('dg.pins.long'))}</text>`;
  return (
    s + `</svg><p class="text" style="font-size:13px;color:var(--muted);margin:8px 2px 0">${esc(t('dg.pins.cap'))}</p>`
  );
}

export function pwrver(version) {
  const one = (
    x,
    pads,
    act,
  ) => `<g opacity="${act ? 1 : 0.45}"><rect x="${x}" y="10" width="150" height="150" rx="12" fill="#1f55d6" stroke="${act ? '#FFD21A' : '#fff'}" stroke-width="2"/>
    <rect x="${x + 25}" y="22" width="100" height="74" rx="6" fill="#16171c" stroke="#9aa"/><text x="${x + 75}" y="44" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">ESP32</text>
    <text x="${x + 46}" y="88" text-anchor="middle" fill="#FFD21A" font-size="10" font-weight="700">VIN</text><text x="${x + 76}" y="88" text-anchor="middle" fill="#FFD21A" font-size="10" font-weight="700">GND</text>
    ${
      pads
        ? `<rect x="${x + 30}" y="112" width="22" height="14" rx="2" fill="#FFD21A"/><rect x="${x + 70}" y="112" width="22" height="14" rx="2" fill="#FFD21A"/><text x="${x + 41}" y="138" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">+5V</text><text x="${x + 81}" y="138" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">GND</text>
      ${line(
        [
          [x + 41, 126],
          [x + 41, 172],
        ],
        '#FF4B4B',
        3,
      )}${line(
        [
          [x + 81, 126],
          [x + 81, 172],
        ],
        '#2b2c33',
        3,
      )}`
        : `${line(
            [
              [x + 46, 92],
              [x + 46, 172],
            ],
            '#FF4B4B',
            3,
          )}${line(
            [
              [x + 76, 92],
              [x + 76, 172],
            ],
            '#2b2c33',
            3,
          )}<circle cx="${x + 61}" cy="90" r="20" fill="none" stroke="#FFD21A" stroke-width="2"/>`
    }</g>`;
  return `<svg viewBox="0 0 340 180" role="img" aria-label="${esc(t('s.solder-power.t'))}">${one(8, true, version === 'pads')}${one(182, false, version === 'pins')}</svg>
    <p class="text" style="font-size:13px;color:var(--muted);margin:8px 2px 0">${esc(t('dg.pwrver.cap'))}</p>`;
}

export function outpol() {
  return `<svg viewBox="0 0 340 140" role="img" aria-label="${esc(t('s.battery-out.t'))}">
    ${box(8, 14, 120, 112, 'DC-DC', 'LM2596', { stroke: '#FFD21A', titleCol: '#FFD21A' })}${box(212, 14, 120, 112, 'ESP32', 'Board 1')}
    ${line(
      [
        [128, 50],
        [212, 50],
      ],
      '#FF4B4B',
      5,
    )}${line(
      [
        [128, 96],
        [212, 96],
      ],
      '#2b2c33',
      5,
    )}${line(
      [
        [128, 96],
        [212, 96],
      ],
      '#9AA3B8',
      1.2,
    )}
    <text x="122" y="42" text-anchor="end" fill="#FF4B4B" font-size="12" font-weight="700">OUT+</text><text x="218" y="42" fill="#FF4B4B" font-size="12" font-weight="700">VIN</text>
    <text x="122" y="88" text-anchor="end" fill="#CFE5FF" font-size="12" font-weight="700">OUT−</text><text x="218" y="88" fill="#CFE5FF" font-size="12" font-weight="700">GND</text>
  </svg><p class="text" style="font-size:13px;color:var(--muted);margin:8px 2px 0">${esc(t('dg.outpol.cap'))}</p>`;
}

// mission briefing: the subsystems of the 2U satellite, stacked like the real one (top to bottom)
export function mission() {
  const Y = '#FFD21A',
    C = '#7FD0FF',
    R = '#FF4B4B',
    G = '#3EDC81',
    P = '#C08BFF';
  return `<svg viewBox="0 0 340 300" role="img" aria-label="${esc(t('dg.mission.t'))}">
    <rect x="8" y="6" width="324" height="288" rx="14" fill="none" stroke="rgba(196,226,255,.35)" stroke-dasharray="6 6"/>
    ${box(20, 18, 300, 44, t('blk.structure'), t('blk.structure.s'), { id: 'structure', stroke: Y, titleCol: Y })}
    ${box(20, 72, 145, 52, t('blk.sensors'), t('blk.sensors.s'), { id: 'sensors', stroke: G, titleCol: G })}
    ${box(175, 72, 145, 52, t('blk.radio'), t('blk.radio.s'), { id: 'radio', stroke: C, titleCol: C })}
    ${line(
      [
        [92, 124],
        [92, 150],
      ],
      G,
      3,
    )}${line(
      [
        [248, 124],
        [248, 150],
      ],
      C,
      3,
    )}
    ${box(20, 150, 300, 52, t('blk.brain'), t('blk.brain.s'), { id: 'brain', stroke: P, titleCol: P })}
    ${line(
      [
        [170, 202],
        [170, 228],
      ],
      R,
      3,
    )}
    ${box(20, 228, 300, 52, t('blk.power'), t('blk.power.s'), { id: 'power', stroke: R, titleCol: R })}
  </svg><p class="text" style="font-size:13px;color:var(--muted);margin:8px 2px 0">${esc(t('dg.mission.cap'))}</p>`;
}

export const DIAGRAMS = { mission, power: powerChain, spi, i2c, inter, pins, pwrver, outpol };
export const TALK_TITLES = { spi: 'dg.spi.t', i2c: 'dg.i2c.t' };
export { NETS };
