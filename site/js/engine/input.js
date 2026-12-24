// Engine, part 8: pointer, touch and keyboard. Passes them on to the current action, Inspect or the camera.
// Pointer events only (they work in Chrome and Safari). Must not contain rules of an action.
// A new keyboard key: onKey, and a line in the help table. The gestures of the camera itself: camera/view.js.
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
        this.byTab = false;
        if (this.ui.top === 'pause') return;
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
      if (this.ui.top) return; // a window is open (browsers without `inert`)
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
      if (this.paused && this.consumed === ev.pointerId) {
        this._held = [x, y, ev]; // let go during a pause: the action hears of it when the game goes on
        return;
      }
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
    // a Space that has already done its work must not press the focused button as well when it is let go
    window.addEventListener('keyup', (ev) => {
      if (ev.code !== 'Space' || !this._spaceUsed) return;
      this._spaceUsed = false;
      ev.preventDefault();
    });
  }
  releaseHeld() {
    const h = this._held;
    this._held = null;
    if (!h) return;
    this.consumed = null;
    if (!this.pointers.size) this.stage.controls.enabled = true;
    const a = this.actions[this.actionIdx];
    if (a && !a.doneFlag) a.up(...h);
  }
  // The whole keyboard. The same table stands in the help pop-up (ui/popups.js, texts ui.keys.*):
  //   Esc        closes the top window, else leaves Inspect, else opens / closes the pause menu; P the same
  //   Enter ␣    dialogue: finish the line, then go on; otherwise the one yellow button
  //   1 2 3      question: the answer; otherwise the tools
  //   H ? I      hint · help · handbook card of the tool in hand
  //   ← →        step back / next, unless the action uses them (dials); F flips
  // One key press does one thing. While paused only Esc, P, Enter and Tab work.
  onKey(ev) {
    const k = ev.key;
    const code = ev.code;
    const top = this.ui.top;
    const tgt = ev.target;
    const inField = /^(INPUT|TEXTAREA|SELECT)$/.test(tgt?.tagName || '');
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.defaultPrevented) return; // a dial or a tile has used it already
    if (top !== 'pause') this.lastActivity = gnow();
    const used = () => {
      ev.preventDefault();
      if (code === 'Space') this._spaceUsed = true;
    };
    // a button clicked with the mouse keeps the focus, but Enter then means the yellow button, not that one again
    if (k === 'Tab') {
      this.byTab = true;
      return this.ui.trapTab(ev);
    }
    const typing = inField && !/^(checkbox|range|radio|button)$/.test(tgt.type || '');
    const isP = code === 'KeyP' || /^[pPзЗ]$/.test(k);
    if (k === 'Escape' || (isP && !typing)) {
      used();
      if (ev.repeat) return;
      if (this.ui.closeTop()) return;
      if (this.paused) this.resume();
      else if (this.inspect) this.toggleInspect(false);
      else this.pause(); // does nothing in the main menu
      return;
    }
    const go = k === 'Enter' || code === 'Space';
    // inside a window the focused button is pressed by the browser; nothing below it hears the key
    if (top && top !== 'ask') {
      if (go && ev.repeat) used();
      // (Enter on a choice that is already made means the yellow button, too)
      else if (k === 'Enter' && (!this.ui.focusIn(top) || inField || tgt?.matches?.('.seg [aria-pressed="true"]'))) {
        used();
        this.ui.primary()?.click();
      } else if (top === 'pause' && !this.ui.focusIn(top)) used();
      return;
    }
    if (typing) return;
    // the opening dialogue
    if (this.coach.blocking && this.beat === 'say') {
      if (!go) {
        if (this.commonKey(ev, k, code)) used();
        else this.stepKey(ev, k);
        return;
      }
      if (tgt.closest?.('.c-reply, #topbar') && !ev.repeat) return; // his reply buttons, the top bar: the button itself
      used();
      if (!ev.repeat) this.coach.enter();
      return;
    }
    if (top === 'ask') {
      if (go) {
        const b = this.ui.primary();
        if (b && !tgt.closest?.('#topbar')) {
          used();
          if (!ev.repeat) b.click();
        } else if (ev.repeat) used();
        return; // on a focused answer: the browser presses it
      }
      const n = /^[1-9]$/.test(k) ? +k : 0;
      if (n) {
        used();
        if (!ev.repeat) document.querySelectorAll('#askQ .qz-btn:not(:disabled)')[n - 1]?.click();
        return;
      }
      if (this.commonKey(ev, k, code)) used();
      else this.stepKey(ev, k);
      return;
    }
    if (inField && /^Arrow/.test(k)) return; // a slider in the panel
    const a = this.actions[this.actionIdx];
    if (a && !a.doneFlag && !this.inspect && !(ev.repeat && !/^Arrow/.test(k)) && a.key(ev)) return used();
    if (go) {
      if (tgt !== this.canvas && this.byTab && tgt.closest?.('button, summary, input, .blk, [tabindex]')) {
        if (ev.repeat) used();
        return; // the focused control
      }
      used();
      if (!ev.repeat) this.ui.primary()?.click();
      return;
    }
    if (/^[1-8]$/.test(k)) {
      if (!ev.repeat) this.selectTool(TOOLS[+k - 1]);
      return;
    }
    if (this.commonKey(ev, k, code)) return used();
    this.stepKey(ev, k);
  }
  stepKey(ev, k) {
    if (this.mode !== 'guided' || this.inspect || ev.repeat) return;
    if (k === 'ArrowRight' && !this.nextLocked) this.next();
    if (k === 'ArrowLeft') this.back();
  }
  // H, ?, I — the same in the dialogue, in a question and at work
  commonKey(ev, k, code) {
    const is = (c, re) => code === c || re.test(k);
    const hint = is('KeyH', /^[hHрР]$/),
      card = is('KeyI', /^[iIшШ]$/),
      help = k === '?';
    if (!hint && !card && !help) return false;
    if (ev.repeat) return true;
    if (card) this.ui.openHandbook(this.tool === 'hand' ? {} : { tab: 'tools', id: this.tool });
    else if ((this.mode === 'guided' || this.sbxTask) && !this.inspect) {
      if (help) this.ui.helpPop(true);
      else if (!this.coach.blocking) this.hint(); // while he speaks or explains there is nothing to do yet
    }
    return true;
  }
}
