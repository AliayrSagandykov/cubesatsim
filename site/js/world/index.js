// The 3D satellite, the bench and their state. One class, split over files that extend each other:
//   base → boards → pack → frame → bench → joints → wires → state (= World)
// The shapes (geometry, materials) are in models/. Every method name exists once in this folder.
export { World } from './state.js';
