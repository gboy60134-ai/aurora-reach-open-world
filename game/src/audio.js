// All sound is synthesised with WebAudio: soft chimes for pickups, a warm two-note
// greeting for dialogue, a little fanfare for deliveries, and a scooter putter.
// Nothing is loaded from the network; the context starts on the first key or click.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let engineOsc = null;
  let engineGain = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, length, type, volume) {
    if (muted || !ensure()) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t0 = ctx.currentTime + start;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume || 0.12, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + length + 0.05);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; if (muted) this.engine(false); return muted; },
    isMuted() { return muted; },
    coin() { tone(1318, 0, 0.14, 'sine', 0.09); tone(1760, 0.06, 0.18, 'sine', 0.08); },
    star() { tone(1046, 0, 0.2, 'triangle', 0.11); tone(1568, 0.08, 0.26, 'triangle', 0.1); tone(2093, 0.16, 0.32, 'sine', 0.08); },
    talk() { tone(523, 0, 0.14, 'triangle', 0.09); tone(659, 0.1, 0.18, 'triangle', 0.09); },
    pickup() { tone(587, 0, 0.14, 'triangle', 0.1); tone(880, 0.09, 0.2, 'triangle', 0.1); },
    deliver() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.11)); },
    levelUp() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.1, 0.36, 'sine', 0.11)); },
    splash() { tone(220, 0, 0.25, 'sine', 0.06); tone(174, 0.08, 0.3, 'sine', 0.05); },
    bell() { tone(880, 0, 0.7, 'sine', 0.07); tone(1318, 0, 0.5, 'sine', 0.04); },
    engine(on) {
      if (!ensure()) return;
      if (on && !engineOsc && !muted) {
        engineOsc = ctx.createOscillator();
        engineGain = ctx.createGain();
        engineOsc.type = 'sawtooth';
        engineOsc.frequency.value = 72;
        engineGain.gain.value = 0.018;
        engineOsc.connect(engineGain).connect(ctx.destination);
        engineOsc.start();
      } else if (!on && engineOsc) {
        try { engineOsc.stop(); } catch (err) { /* already stopped */ }
        engineOsc = null;
        engineGain = null;
      }
    },
    engineSpeed(fraction) {
      if (engineOsc) engineOsc.frequency.value = 66 + fraction * 70;
    },
  };
}
