# v3b — audio round (client, 21 Dec 00:36)

Client: «а почему в целом звук ушёл? и нужна такая тихая мелодия приятная космическая чуть-чуть».

Context: at the client's request the lead switched OFF the browser text-to-speech (`CONFIG.voice.tts = false`,
`Voice.usable()`, voice rows hidden in settings, smoke voice test forces TTS with `window.__WSO_FORCE_TTS__`).
Keep all of that. The lead traced the audio engine in headless Chrome: the AudioContext is created and running after
the first click and every `tone()/noise()` call passes `ok()`. So nothing is broken in logic — the effects are simply
far too quiet and too sparse to notice once the voice is gone (per-sound gains 0.02–0.05 × master 0.7), and on iPhone
Web Audio is silenced by the ring/silent switch while speech was not.

## 1. Make the sound effects clearly audible

- Restructure `js/audio.js` into buses: `sfx` gain and `music` gain → a gentle `DynamicsCompressor` (limiter-ish:
  threshold ≈ −14 dB, ratio ≈ 6, attack 3 ms, release 250 ms) → `master` gain → destination.
- Raise the effect level so an ordinary UI click, a part snapping in, a solder "tss", the screwdriver ratchet, the
  step-complete chime and the Next-unlock sound are plainly audible at a normal laptop/phone volume, without harsh
  peaks: aim for typical effect peaks around −12…−9 dBFS and the loudest (spark/short circuit, power-on) no more than
  about −6 dBFS at default volume. Keep them soft-edged (no square-wave harshness; short fades in/out, no clicks).
- Make sure the context is unlocked from EVERY first gesture, not only the canvas: one capture-phase
  `pointerdown`/`keydown`/`touchend` listener on `document` calls `audio.unlock()`.
- iOS silent-switch workaround: on unlock also start a looping, silent, tiny inline WAV in an `<audio>` element
  (data: URI, `playsinline`, volume 0 is NOT enough — it must be a real silent buffer playing) so Web Audio routes to
  the media channel; stop it on pause/when sound is off. Feature-detect, never throw, no network.
- When `ctx.state` is `suspended`/`interrupted` on a later gesture or on `visibilitychange` back to visible, resume it.
- A tiny audible confirmation when the sound toggle is switched on (already there — keep) and a visible state on the
  top-bar sound button (on / muted).

## 2. Quiet, pleasant, slightly "cosmic" background music

Generative, synthesised with Web Audio only (no files, no network), original (do not imitate any existing tune),
unobtrusive — it must sit well under the effects and never fatigue. Suggested design (adjust by measurement, §3):

- Key: D major, slow and consonant. Chord cycle, ~16 s per chord with ~5 s cross-fades:
  Dmaj9 (D3 A3 F#4 C#5 E5) → Bm9 (B2 F#3 D4 A4 C#5) → Gmaj9 (G2 D3 B3 F#4 A4) → A6/9 (A2 E3 C#4 F#4 B4).
- Pad: per note two sines detuned ±4 cents plus a very quiet triangle; all through a low-pass (cutoff ≈ 900 Hz with a
  slow 0.05 Hz LFO sweeping ±250 Hz); attack ≈ 4 s, release ≈ 6 s.
- Sub: one soft sine an octave below the chord root, very low gain, slow tremolo.
- "Stars": sparse single bell-like notes from D major pentatonic (D E F# A B) in octaves 5–6: sine + faint octave
  partial, 10 ms attack, ≈ 2.5 s exponential decay, one every 3–8 s at random, each sent to a feedback delay
  (≈ 0.42 s, feedback ≈ 0.4, low-passed ≈ 2.5 kHz) for a spacious echo. Never two stars closer than 1.5 s.
- Space: a generated impulse response (decaying filtered noise, ≈ 3.5 s) in a `ConvolverNode`, wet ≈ 35 %.
- Level: clearly quieter than effects — at default settings the music's integrated level should be roughly 14–18 dB
  below a typical effect peak; it ducks by ≈ 4 dB for ~0.8 s when the coach starts a new bubble or an important
  sound plays, and fades in over ≈ 3 s after the first gesture, fades out over ≈ 1.5 s on pause/menu-to-game
  transitions are seamless (music keeps playing across menu, game, inspect, free build).
- Scheduling with `ctx.currentTime` look-ahead (timer every ~250 ms scheduling ~1 s ahead); stops scheduling while
  paused/suspended and resumes cleanly (no pile-up of notes after a long pause, no stuck oscillators — every node
  has a scheduled stop).
- Settings: separate «Музыка» on/off (default ON) and its own volume slider (default low, e.g. 35 %) in settings and
  the pause menu; the top-bar sound button mutes everything. Persist in the save; old saves get the defaults.
  Respect "reduced motion" by nothing special, but if the master sound is off the music is off.
- CPU: keep the node count modest (≤ ~40 live nodes); it must not hurt frame rate on a phone.

## 3. Verify without ears — measure it

You cannot listen, so prove the levels objectively and put the numbers in NOTES.md:
- Render 60 s of the music with an `OfflineAudioContext` in headless Chrome (same graph-building code) and compute:
  peak dBFS (must be < −6), integrated RMS dBFS, spectral centroid (should be low/soft, roughly 300–1200 Hz),
  no NaN/DC offset, no sample-to-sample jumps > 0.2 (clicks), and that RMS in every 5 s window stays within ±6 dB of
  the mean (no dropouts, no build-up across chord changes).
- Render each named effect offline and log its peak and RMS; check the targets in §1 and that the music RMS sits
  14–18 dB under a typical effect peak.
- Smoke test additions: context unlocks from a click on a plain HTML button (not the canvas); music starts after the
  first gesture and its gain goes to 0 on pause and back on resume; music toggle and slider work and persist; with
  `AudioContext` undefined the game runs with zero errors; live node count stays bounded after 3 simulated minutes
  (advance the scheduler in a loop) — no leak.

## 4. Done means

Smoke test green (all levels, all previous checks), offline measurements in NOTES.md, standalone rebuilt and verified
from file:// (the silent WAV and everything else inline, no external requests). Three languages for the new settings
labels. Do not publish, do not message the user. Report: what changed, the measured numbers, anything not done.
