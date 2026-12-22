// Lists of object ids that several steps use (the ids are registered in world/).
// Only what is used by more than one step belongs here.
// Pure data: no functions with side effects, no texts.
export const MODS = ['bmp', 'sht', 'bh', 'hmc', 'gy', 'gps'];
export const HDRS = MODS.map((m) => 'h_' + m);
export const RAILS = (f) => ['XpYp', 'XpYm', 'XmYp', 'XmYm'].map((k) => `rail_${f}_${k}`);
export const RODS = ['XpYp', 'XpYm', 'XmYp', 'XmYm'].map((k) => 'rod_' + k);
export const HOLDERS = ['XpYp', 'XpYm', 'XmYp', 'XmYm'].map((k) => 'holder_' + k);
export const TAPS = ['0V', '4.2V', '8.4V', '12.6V'];
export const POWER_WIRES = ['wt_0V', 'wt_4.2V', 'wt_8.4V', 'wt_12.6V', 'wjp', 'wjn', 'wsw1', 'wsw2', 'win'];
export const B1_PARTS = ['esp32', 'reg', 'cap1', 'cap2', 'hdr10', 'hdr7'];
export const FRAME_ALL = ['sat'];
