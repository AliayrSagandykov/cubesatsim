// diagram — the learner taps every block of a diagram; the coach says a line about each.
// Reads from the step data: blocks (ids), say (key prefix of the lines)
// Writes: nothing in the world
import { t } from '../i18n.js';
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
  hintPlan() {
    const id = this.d.blocks.find((b) => !this.seen.has(b));
    const at = { sel: `#cardBody [data-block="${id}"]` };
    const steps = [
      { k: 'diagram.a', at },
      { k: 'diagram.b', at, g: 'tap' },
    ];
    return { key: 'diagram', v: { x: t('blk.' + id), ...this.left() }, at, g: 'tap', steps, end: 'count' };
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
