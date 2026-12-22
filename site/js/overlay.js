// HTML overlay: target rings, labels and pin tags projected from 3D every rendered frame.
// Hit-testing uses screen distance, which is far more forgiving on touch than ray-casting tiny meshes.
// The size of the rings is set by engine/markers.js. Must not know what a target means.
export class Overlay {
  constructor(stage, el) {
    this.stage = stage;
    this.el = el;
    this.items = new Map();
    this.blink = null;
  }
  add(id, o) {
    this.remove(id);
    const d = document.createElement('div');
    d.className = 'mk ' + (o.cls || 'target');
    if (o.text) {
      const s = document.createElement('span');
      s.textContent = o.text;
      d.appendChild(s);
    }
    if (o.color) d.style.setProperty('--mk', o.color);
    this.el.appendChild(d);
    const it = Object.assign({ id, el: d, pick: true, r: 26 }, o);
    this.items.set(id, it);
    this.stage.dirty = true;
    return it;
  }
  label(id, o) {
    return this.add(id, Object.assign({ pick: false, cls: 'lbl ' + (o.cls || '') }, o));
  }
  set(id, props) {
    const it = this.items.get(id);
    if (!it) return;
    if (props.cls !== undefined) it.el.className = (it.isLabel ? 'lbl ' : 'mk ') + props.cls;
    if (props.text !== undefined) {
      let s = it.el.querySelector('span');
      if (!s) {
        s = document.createElement('span');
        it.el.appendChild(s);
      }
      s.textContent = props.text;
    }
    if (props.color) it.el.style.setProperty('--mk', props.color);
    Object.assign(it, props);
    this.stage.dirty = true;
  }
  remove(id) {
    const it = this.items.get(id);
    if (it) {
      it.el.remove();
      this.items.delete(id);
    }
  }
  clear(prefix = '') {
    for (const id of [...this.items.keys()]) if (id.startsWith(prefix)) this.remove(id);
  }
  update() {
    for (const it of this.items.values()) {
      const v = typeof it.pos === 'function' ? it.pos() : it.pos;
      if (!v || it.hidden) {
        it.el.style.display = 'none';
        it.sx = null;
        continue;
      }
      const p = this.stage.project(v);
      if (p.behind || p.x < -40 || p.y < -40 || p.x > this.stage.w + 40 || p.y > this.stage.h + 40) {
        it.el.style.display = 'none';
        it.sx = null;
        continue;
      }
      const F = this.stage.free;
      if (
        F &&
        F.w > 10 &&
        (p.x < F.x - 4 || p.x > F.x + F.w + 4 || p.y < F.y - 4 || p.y > F.y + F.h + 4) &&
        !document.getElementById('app')?.dataset.mode?.match(/menu|viewer/) &&
        !this.stage.inspectAll
      ) {
        it.el.style.display = 'none';
        it.sx = null;
        continue;
      } // v4: nothing under the UI
      it.el.style.display = '';
      it.el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;
      it.sx = p.x;
      it.sy = p.y;
      if (it.fit) it.fit(it);
    }
  }
  // nearest pickable item within radius (CSS px)
  pickAt(x, y, filter, radius) {
    let best = null,
      bd = 1e9;
    for (const it of this.items.values()) {
      if (!it.pick || it.sx == null || it.done) continue;
      if (filter && !filter(it)) continue;
      const d = Math.hypot(it.sx - x, it.sy - y);
      const R = radius || it.r;
      if (d < R && d < bd) {
        bd = d;
        best = it;
      }
    }
    return best;
  }
  flash(id) {
    const it = this.items.get(id);
    if (!it) return;
    it.el.classList.remove('blink');
    void it.el.offsetWidth;
    it.el.classList.add('blink');
  }
}
