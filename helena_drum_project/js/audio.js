// Web Audio API drum synthesizer for crisp low-latency pad feedback
window.HelenaAudio = (function () {
  let ctx = null;
  let noiseBuffer = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      const len = ctx.sampleRate * 1.2;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (ctx.state === "suspended") {
      ctx.resume();
    }
  }

  function play(pad) {
    ensure();
    const t = ctx.currentTime;

    if (pad === "kick") {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(148, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.13);
      g.gain.setValueAtTime(0.85, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    } else if (pad === "snare") {
      const n = ctx.createBufferSource();
      n.buffer = noiseBuffer;
      const f = ctx.createBiquadFilter();
      f.type = "highpass";
      f.frequency.value = 1200;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.55, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      n.connect(f);
      f.connect(ng);
      ng.connect(ctx.destination);
      n.start(t);
      n.stop(t + 0.17);

      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(195, t);
      o.frequency.exponentialRampToValueAtTime(110, t + 0.08);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.45, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      o.connect(og);
      og.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.12);
    } else if (pad === "hh") {
      const n = ctx.createBufferSource();
      n.buffer = noiseBuffer;
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 9800;
      f.Q.value = 1.1;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      n.connect(f);
      f.connect(g);
      g.connect(ctx.destination);
      n.start(t);
      n.stop(t + 0.08);
    } else if (pad === "crash" || pad === "ride") {
      const n = ctx.createBufferSource();
      n.buffer = noiseBuffer;
      const f = ctx.createBiquadFilter();
      f.type = "highpass";
      f.frequency.value = pad === "ride" ? 6400 : 4600;
      const dur = pad === "ride" ? 0.5 : 0.85;
      const g = ctx.createGain();
      g.gain.setValueAtTime(pad === "ride" ? 0.25 : 0.34, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      n.connect(f);
      f.connect(g);
      g.connect(ctx.destination);
      n.start(t);
      n.stop(t + dur + 0.04);
    } else if (pad === "tom" || pad === "floor") {
      const o = ctx.createOscillator();
      o.type = "sine";
      const freq = pad === "floor" ? 82 : 145;
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 0.52, t + 0.22);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.7, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.28);
    }
  }

  return { ensure, play };
})();
