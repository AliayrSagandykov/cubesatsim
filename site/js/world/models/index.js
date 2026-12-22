// All shapes in one namespace: import * as MD from '…/world/models/index.js'. Functions that return a THREE object or
// geometry in millimetres; no state, no poses (those are in world/). Must not import from world/ or engine/.
// A new shape: a function in the file of its group; it is exported from here by itself.
export * from './materials.js';
export * from './geometry.js';
export * from './boards.js';
export * from './power.js';
export * from './hardware.js';
export * from './tools.js';
