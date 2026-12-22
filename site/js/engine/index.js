// The game engine. One class, split over files that extend each other (each opens with what it owns):
//   base → levels → save → talk → flow → markers → tools → input → sandbox → inspect → hints → modes (= Engine)
// `this` is the same object everywhere, so any part may call a method of any other. Looking for something: search the
// method name in this folder; every name exists once (npm run check reports a second one).
export { Engine } from './modes.js';
