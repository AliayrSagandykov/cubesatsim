// Coach voice. For every line (key + language + level):
//   1. a recorded clip listed in audio/manifest.json → HTMLAudio;
//   2. else the Web Speech API (speechSynthesis) with the best installed voice for the language;
//   3. else nothing (text only).
// Everything is feature-detected; no errors when the API is missing or blocked (sandboxed frames).
// Lines are spoken sentence by sentence, so pause/cancel can resume from the current sentence.
import { CONFIG } from './config.js';

const PREFER = /(natural|neural|enhanced|premium|online|google|microsoft|siri)/i;
const sentences = (text) =>
  (String(text).match(/[^.!?…]+[.!?…]+["»”)]*\s*|[^.!?…]+$/g) || [text]).map((s) => s.trim()).filter(Boolean);

export class Voice {
  constructor() {
    this.enabled = true;
    this.slow = false;
    this.unlocked = false;
    this.manifest = {};
    this.base = './audio/';
    this.cur = null;
    this.paused = false;
    this.synth = (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) || null;
    this.Utter = (typeof window !== 'undefined' && window.SpeechSynthesisUtterance) || null;
    this.voices = [];
    try {
      if (this.synth) {
        const load = () => {
          try {
            this.voices = this.synth.getVoices() || [];
          } catch (e) {
            this.voices = [];
          }
        };
        load();
        this.synth.addEventListener?.('voiceschanged', load);
      }
    } catch (e) {
      this.synth = null;
    }
  }
  async loadManifest() {
    try {
      if (window.__WSO_VOICE__) {
        this.manifest = window.__WSO_VOICE__;
        return;
      }
      const r = await fetch(this.base + 'manifest.json');
      if (r.ok) this.manifest = (await r.json()) || {};
    } catch (e) {
      this.manifest = {};
    }
  }
  // true only when there is something that can actually speak: recorded clips, or browser TTS if it is switched on
  usable() {
    return Object.keys(this.manifest || {}).length > 0 || !!CONFIG.voice.tts || !!window.__WSO_FORCE_TTS__;
  }
  available(lang) {
    return !!this.clipFor('', lang) || !!this.pickVoice(lang);
  }
  pickVoice(lang) {
    if (!CONFIG.voice.tts && !window.__WSO_FORCE_TTS__) return null; // browser TTS disabled (see config.js)
    if (!this.synth || !this.Utter) return null;
    try {
      if (!this.voices.length) this.voices = this.synth.getVoices() || [];
    } catch (e) {
      return null;
    }
    const codes = CONFIG.voice.langs[lang] || [lang];
    const match = this.voices.filter((v) =>
      codes.some((c) => (v.lang || '').toLowerCase().replace('_', '-').startsWith(c.toLowerCase())),
    );
    if (!match.length) return null; // never read Kazakh with a Russian voice
    return match.find((v) => PREFER.test(v.name)) || match.find((v) => v.localService === false) || match[0];
  }
  clipFor(key, lang, level) {
    const m = this.manifest || {};
    if (!key) return null;
    return m[`${key}|${lang}|${level}`] || m[`${key}|${lang}`] || null;
  }
  // returns a handle {done: Promise, progress(): number of characters reached, kind} or null (text only)
  speak(text, { key, lang, level } = {}) {
    this.stop();
    if (!this.enabled || !this.unlocked || !text) return null;
    const clip = this.clipFor(key, lang, level);
    const h = {
      text,
      lang,
      idx: 0,
      offs: [],
      parts: sentences(text),
      charInPart: 0,
      startedPart: 0,
      kind: clip ? 'clip' : 'tts',
      ended: false,
    };
    let acc = 0;
    for (const p of h.parts) {
      h.offs.push(acc);
      acc += p.length + 1;
    }
    h.done = new Promise((res) => {
      h.resolve = res;
    });
    h.progress = () => {
      if (h.ended) return text.length;
      if (h.kind === 'clip' && h.audio) {
        const d = h.audio.duration || 0;
        return d ? Math.min(text.length, Math.floor((text.length * h.audio.currentTime) / d)) : 0;
      }
      const part = h.parts[h.idx] || '';
      const est = ((performance.now() - h.startedPart) / 1000) * 13 * this.rate();
      return Math.min(text.length, h.offs[h.idx] + Math.max(h.charInPart, Math.min(part.length, est)));
    };
    this.cur = h;
    if (clip) {
      if (!this.playClip(h, clip)) {
        h.kind = 'tts';
        if (!this.speakPart(h)) {
          this.cur = null;
          return null;
        }
      }
    } else if (!this.speakPart(h)) {
      this.cur = null;
      return null;
    }
    return h;
  }
  rate() {
    return this.slow ? CONFIG.voice.slowRate : CONFIG.voice.rate;
  }
  playClip(h, url) {
    try {
      const a = new Audio(/^(data:|blob:|https?:|\.\/|\/)/.test(url) ? url : this.base + url);
      h.audio = a;
      a.onended = () => this.finish(h);
      a.onerror = () => {
        if (this.cur === h && !h.ended) {
          h.kind = 'tts';
          h.audio = null;
          if (!this.speakPart(h)) this.finish(h);
        }
      };
      const p = a.play();
      if (p && p.catch)
        p.catch(() => {
          if (this.cur === h && !h.ended) {
            h.kind = 'tts';
            h.audio = null;
            if (!this.speakPart(h)) this.finish(h);
          }
        });
      return true;
    } catch (e) {
      return false;
    }
  }
  speakPart(h) {
    const v = this.pickVoice(h.lang || this.lang);
    if (!v) return false;
    try {
      const u = new this.Utter(h.parts[h.idx]);
      u.voice = v;
      u.lang = v.lang;
      u.rate = this.rate();
      u.pitch = CONFIG.voice.pitch;
      h.charInPart = 0;
      h.startedPart = performance.now();
      h.utter = u;
      u.onboundary = (ev) => {
        if (this.cur === h && typeof ev.charIndex === 'number') h.charInPart = ev.charIndex;
      };
      u.onend = () => {
        if (this.cur !== h || h.utter !== u || this.paused) return;
        h.idx++;
        if (h.idx >= h.parts.length) {
          this.finish(h);
          return;
        }
        h.gap = setTimeout(() => {
          if (this.cur === h && !this.paused) this.speakPart(h);
        }, CONFIG.voice.sentencePause * 1000);
      };
      u.onerror = () => {
        if (this.cur === h && h.utter === u && !this.paused) this.finish(h);
      };
      this.synth.speak(u);
      return true;
    } catch (e) {
      return false;
    }
  }
  finish(h) {
    if (h.ended) return;
    h.ended = true;
    clearTimeout(h.gap);
    if (this.cur === h) this.cur = null;
    h.resolve();
  }
  setLang(l) {
    this.lang = l;
  }
  stop() {
    const h = this.cur;
    this.cur = null;
    try {
      this.synth?.cancel();
    } catch (e) {
      /* */
    }
    if (h) {
      try {
        h.audio?.pause();
      } catch (e) {
        /* */
      }
      clearTimeout(h.gap);
      h.ended = true;
      h.resolve();
    }
  }
  pause() {
    // cancel the current sentence; resume() starts it again
    this.paused = true;
    const h = this.cur;
    if (!h) return;
    clearTimeout(h.gap);
    if (h.kind === 'clip') {
      try {
        h.audio?.pause();
      } catch (e) {
        /* */
      }
    } else {
      h.utter = null;
      try {
        this.synth?.cancel();
      } catch (e) {
        /* */
      }
    }
  }
  resume() {
    this.paused = false;
    const h = this.cur;
    if (!h || h.ended) return;
    if (h.kind === 'clip') {
      try {
        h.audio?.play()?.catch?.(() => {});
      } catch (e) {
        /* */
      }
    } else if (!this.speakPart(h)) this.finish(h);
  }
  get speaking() {
    return !!(this.cur && !this.cur.ended);
  }
}
