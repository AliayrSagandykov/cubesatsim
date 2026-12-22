// Engine, part 8: pointer, touch and keyboard. Passes them on to the current action, Inspect or the camera.
// Pointer events only (they work in Chrome and Safari). Must not contain rules of an action.
// A new keyboard key: onKey. The gestures of the camera itself: camera/view.js.
import { TOOLS } from '../data/index.js';
import { gnow } from '../clock.js';
import { EngineTools } from './tools.js';

export class EngineInput extends EngineTools {
  bindInput() {
    const c = this.canvas;
    const pos = (ev) => {
      const r = c.getBoundingClientRect();
      return [ev.clientX - r.left, ev.clientY - r.top];
    };
    document.addEventListener(
      'pointerdown',
      () => {
        this.lastActivity = gnow();
        this.idleStage = 0;
        this.ui.hidePointer?.();
      },
      { capture: true },
    );
    c.addEventListener('pointerdown', (ev) => {
      const [x, y] = pos(ev);
      this.lastX = x;
      this.lastY = y;
      this.pointers.set(ev.pointerId, { x, y });
      this.audio.unlock();
      if (this.paused || this.mode === 'menu') return;
      if (this.pointers.size > 1) {
        const a = this.actions[this.actionIdx];
        if (a?.secondPointer && (a.hold?.active || a.cur != null)) {
          a.secondPointer();
          this.stage.controls.enabled = false;
          return;
        }
      }
      this.downAt = { x, y, t: performance.now() };
      if (this.coach.blocking && this.coach.cur?.gate !== true) {
        this.coach.tap();
        return;
      } // visual novel: a tap on the stage continues the line
      if (this.inspect || this.coach.blocking) return;
      const a = this.actions[this.actionIdx];
      if (a && !a.doneFlag && a.down(x, y, ev)) {
        this.stage.controls.enabled = false;
        this.consumed = ev.pointerId;
        try {
          c.setPointerCapture(ev.pointerId);
        } catch (e) {
          /* */
        }
      }
    });
    c.addEventListener('pointermove', (ev) => {
      const [x, y] = pos(ev);
      this.lastX = x;
      this.lastY = y;
      this.overCanvas = true;
      this._ptr = { x, y };
      if (this.ui?.L) this.stage.dirty = true;
      if (this.pointers.has(ev.pointerId)) this.pointers.set(ev.pointerId, { x, y });
      if (this.paused) return;
      const a = this.actions[this.actionIdx];
      if (a && !a.doneFlag) a.move(x, y, ev);
      if (ev.pointerType === 'mouse' || this.pointers.size) this.updateToolModel(x, y, true);
    });
    const up = (ev) => {
      const [x, y] = pos(ev);
      this.pointers.delete(ev.pointerId);
      if (this.consumed === ev.pointerId) {
        this.consumed = null;
        const a = this.actions[this.actionIdx];
        if (a && !a.doneFlag) a.up(x, y, ev);
      }
      if (!this.pointers.size) this.stage.controls.enabled = true;
      if (this.inspect && this.downAt && Math.hypot(x - this.downAt.x, y - this.downAt.y) < 6) this.inspectPick(x, y);
      if (ev.pointerType !== 'mouse') {
        this.overCanvas = false;
        this.updateToolModel();
      }
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('pointerleave', () => {
      this.overCanvas = false;
      this.updateToolModel();
    });
    c.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', (ev) => this.onKey(ev));
  }
  onKey(ev) {
    this.lastActivity = gnow();
    const tag = ev.target?.tagName;
    const inField = tag === 'INPUT' || tag === 'TEXTAREA';
    const modalOpen = !document.getElementById('modal').classList.contains('hidden');
    if (this.ui.hb?.open) {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        this.ui.hb.close();
      }
      return;
    }
    if (ev.key === 'Escape') {
      if (modalOpen) this.ui.modalClose?.();
      else if (document.getElementById('rail').classList.contains('open')) this.ui.toggleDrawer(false);
      else if (this.paused) this.resume();
      else if (this.inspect) this.toggleInspect(false);
      else if (this.mode === 'guided' || this.mode === 'sandbox') this.pause();
      return;
    }
    if (inField || modalOpen || this.mode === 'menu') return;
    if (ev.key === 'p' || ev.key === 'P' || ev.key === 'з' || ev.key === 'З') {
      this.paused ? this.resume() : this.pause();
      return;
    }
    if (this.paused) return;
    if (this.coach.blocking && (ev.key === 'Enter' || (ev.code === 'Space' && this.coach.cur?.gate === 'tap'))) {
      this.coach.tap();
      if (this.coach.blocking) this.coach.ack();
      ev.preventDefault();
      return;
    }
    const a = this.actions[this.actionIdx];
    if (a && !a.doneFlag && a.key(ev)) {
      ev.preventDefault();
      return;
    }
    if (ev.code === 'Space') {
      ev.preventDefault();
      return;
    }
    if (ev.key === 'h' || ev.key === 'H') {
      this.hint();
      return;
    }
    if (/^[1-8]$/.test(ev.key)) {
      this.selectTool(TOOLS[+ev.key - 1]);
      return;
    }
    if (tag === 'BUTTON' || tag === 'SUMMARY') return;
    if (this.mode !== 'guided') return;
    if (ev.key === 'ArrowRight' && !this.nextLocked) this.next();
    if (ev.key === 'ArrowLeft') this.back();
  }
}
