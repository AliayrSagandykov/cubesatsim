// diagram — the learner taps every block of a diagram; the coach says a line about each.
// Reads from the step data: blocks (ids), say (key prefix of the lines)
// Writes: nothing in the world
import { Action } from './base.js';

export class Diagram extends Action {
  start() {
    this.seen = new Set();
    this.e.diagramHandler = (id) => this.tap(id);
  }
  tap(id) {
    if (this.d.say) this.e.sayK(this.d.say + id, 'calm');
    if (this.doneFlag) {
      this.e.highlightBlock(id);
      return;
    }
    this.seen.add(id);
    this.e.highlightBlock(id);
    this.refresh();
    if (this.d.blocks.every((b) => this.seen.has(b))) this.done();
  }
  checklist() {
    return [
      {
        text: this.prompt(),
        state: this.doneFlag ? 'done' : 'cur',
        count: `${this.doneFlag ? this.d.blocks.length : this.seen.size} / ${this.d.blocks.length}`,
      },
    ];
  }
  dispose() {
    super.dispose();
  }
}
