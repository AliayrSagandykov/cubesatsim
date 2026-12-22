// Registry: action type in the step data → class. The engine only knows this table.
// To add a type: a file here, a line in this table, its end state in effects.js, texts p.<step>.<action>.
// Must not contain logic.
import { Adjust } from './adjust.js';
import { BusMatch } from './bus-match.js';
import { Check, Predict, FlightQuiz } from './check.js';
import { Connect } from './connect.js';
import { Diagram } from './diagram.js';
import { Dial } from './dial.js';
import { FaultFind } from './fault-find.js';
import { Flight } from './flight.js';
import { Flip } from './flip.js';
import { Hotspots } from './hotspots.js';
import { Info } from './info.js';
import { InsertCell } from './insert-cell.js';
import { Melt } from './melt.js';
import { Packet } from './packet.js';
import { Pick } from './pick.js';
import { Place } from './place.js';
import { PowerTest } from './power-test.js';
import { Route } from './route.js';
import { Safety } from './safety.js';
import { Screw } from './screw.js';
import { Sensors } from './sensors.js';
import { Serial } from './serial.js';
import { Solder } from './solder.js';
import { Strip } from './strip.js';
import { Ticks } from './ticks.js';
import { Tin } from './tin.js';
import { Toggle } from './toggle.js';
import { Trace } from './trace.js';

export const ACTIONS = {
  check: Check,
  predict: Predict,
  flightquiz: FlightQuiz,
  sensors: Sensors,
  packet: Packet,
  busmatch: BusMatch,
  powertest: PowerTest,
  serial: Serial,
  flight: Flight,
  faultfind: FaultFind,
  info: Info,
  diagram: Diagram,
  hotspots: Hotspots,
  safety: Safety,
  ticks: Ticks,
  pick: Pick,
  dial: Dial,
  place: Place,
  flip: Flip,
  solder: Solder,
  strip: Strip,
  tin: Tin,
  route: Route,
  adjust: Adjust,
  connect: Connect,
  screw: Screw,
  melt: Melt,
  insertCell: InsertCell,
  toggle: Toggle,
  trace: Trace,
};
