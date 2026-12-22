// info — nothing to do: the step is only looked at (Inspect at the end).
// Reads from the step data: nothing
// Writes: nothing
import { Action } from './base.js';

export class Info extends Action {
  start() {
    this.e.ui.refreshCard();
  }
  checklist() {
    return [];
  }
}
