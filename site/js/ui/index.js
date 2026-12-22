// The page around the 3D view. One class, split over files that extend each other (each opens with what it owns):
//   base → zones → layers → menu → progress → dock → toolbar → tray → panels → ask → popups (= UI); dom.js = shared helpers
// Styles of the same areas: css/. Every method name exists once in this folder.
export { UI } from './popups.js';
