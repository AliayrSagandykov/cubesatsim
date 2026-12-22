// Chapters in order (names: strings/, key ch.<id>) with the tools a chapter offers, and the order of the tools bar.
// The steps of a chapter: steps/<id>.js.
// Pure data: no functions, no texts.
export const CHAPTERS = [
  { id: 'intro', video: '00:00', tools: ['hand'] },
  { id: 'solder', video: '01:34', tools: ['hand', 'flux', 'iron', 'solder', 'stripper', 'cutters'] },
  { id: 'frame', video: '10:45', tools: ['hand', 'driver'] },
  { id: 'bottom', video: '14:27', tools: ['hand', 'flux', 'iron', 'solder'] },
  { id: 'battery', video: '17:10', tools: ['hand', 'flux', 'iron', 'solder', 'stripper', 'driver', 'mm'] },
  { id: 'case', video: '26:29', tools: ['hand', 'driver', 'mm'] },
  { id: 'wrap', video: '34:02', tools: ['hand', 'mm'] },
];
export const TOOLS = ['hand', 'flux', 'iron', 'solder', 'stripper', 'cutters', 'driver', 'mm'];
