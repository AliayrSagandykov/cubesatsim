// flip — the learner turns the board over (button, tap on the board, or F).
// Reads from the step data: obj, to (pose), cam (camera/cameras.js)
// Writes: the pose of `obj`
import { t } from '../i18n.js';
import { Action } from './base.js';

export class Flip extends Action {
  start() {
    this.ov.add(this.prefix + 'f', { pos: () => this.w.objCenter(this.d.obj), cls: 'target', r: 60 });
  }
  widget() {
    const b = document.createElement('button');
    b.className = 'btn primary';
    b.style.marginBottom = '12px';
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4"/></svg>${t('ui.flip')}`;
    b.onclick = () => this.go();
    return b;
  }
  down(x, y) {
    if (this.ov.pickAt(x, y, (i) => i.id.startsWith(this.prefix)) || this.pickObj(x, y, [this.d.obj])) {
      this.go();
      return true;
    }
    return false;
  }
  key(e) {
    if (e.key === 'f' || e.key === 'F') {
      this.go();
      return true;
    }
    return false;
  }
  async go() {
    if (this.busy) return;
    this.busy = true;
    this.ov.clear(this.prefix);
    const r = this.w.get(this.d.obj);
    await this.fx.moveTo(r.o, this.w.poseMatrix(this.d.obj, this.d.to), 0.9, 35);
    this.w.apply(['pose', this.d.obj, this.d.to]);
    this.w.sync();
    this.e.audio.snap();
    if (this.d.cam) this.e.cam.redirect(this.d.cam);
    this.done();
  }
  hintPlan() {
    const at = { id: 'f' };
    const steps = [
      { k: 'flip.a', at },
      { k: 'flip.b', at: { sel: '#cardBody .btn.primary' }, g: 'tap' },
    ];
    return { key: 'flip', v: { b: t('ui.flip') }, at, g: 'tap', steps, end: 'one' };
  }
}
