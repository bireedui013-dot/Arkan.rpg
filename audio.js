/**
 * Procedural Web Audio Synthesizer — Zero external assets required
 */
window.SoundFX = (function () {
  let ctx = null;
  let muted = false;
  let bgmEnabled = false;
  let bgmTimer = null;

  function ensureCtx() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, endFreq, duration, type = "sine", gainVal = 0.14, delay = 0) {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac) return;
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gainVal, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function playNoise(duration, filterFreq = 1200, gainVal = 0.12) {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac) return;
    const bufferSize = Math.floor(ac.sampleRate * duration);
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ac.createBufferSource();
    noise.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.4;

    const gain = ac.createGain();
    const t = ac.currentTime;
    gain.gain.setValueAtTime(gainVal, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    noise.start(t);
    noise.stop(t + duration);
  }

  function startAmbientBgm() {
    if (bgmTimer || muted || !bgmEnabled) return;
    const scale = [146.83, 174.61, 220.0, 261.63, 293.66, 329.63]; // D minor pentatonic
    let step = 0;
    bgmTimer = setInterval(() => {
      if (muted || !bgmEnabled) return;
      const f = scale[step % scale.length];
      playTone(f, f * 0.995, 1.3, "triangle", 0.032, 0);
      if (step % 3 === 0) {
        playTone(f * 0.5, f * 0.5, 1.8, "sine", 0.045, 0);
      }
      step++;
    }, 950);
  }

  function stopAmbientBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  return {
    init: ensureCtx,
    setMuted(v) {
      muted = v;
      if (muted) stopAmbientBgm();
      else if (bgmEnabled) startAmbientBgm();
    },
    isMuted: () => muted,
    toggleBgm() {
      bgmEnabled = !bgmEnabled;
      if (bgmEnabled && !muted) startAmbientBgm();
      else stopAmbientBgm();
      return bgmEnabled;
    },
    isBgmEnabled: () => bgmEnabled,
    click() {
      playTone(720, 960, 0.07, "sine", 0.07);
    },
    slash(combo = 0) {
      const base = 360 + combo * 90;
      playNoise(0.11, 1800 + combo * 350, 0.14);
      playTone(base, base * 0.45, 0.11, "sawtooth", 0.08);
    },
    crit() {
      playTone(980, 1480, 0.12, "triangle", 0.12);
      playTone(620, 240, 0.18, "sawtooth", 0.11, 0.02);
    },
    skill() {
      playNoise(0.22, 1100, 0.16);
      playTone(440, 880, 0.24, "triangle", 0.14);
      playTone(220, 140, 0.28, "sawtooth", 0.1, 0.03);
    },
    ultimate() {
      playNoise(0.45, 600, 0.2);
      playTone(180, 720, 0.4, "sawtooth", 0.14);
      playTone(523.25, 1046.5, 0.45, "sine", 0.13, 0.1);
      playTone(659.25, 1318.5, 0.5, "triangle", 0.12, 0.18);
    },
    dodge() {
      playNoise(0.14, 2400, 0.1);
      playTone(520, 260, 0.14, "sine", 0.09);
    },
    perfectDodge() {
      playTone(880, 1760, 0.22, "sine", 0.15);
      playTone(1318.5, 1975.5, 0.26, "triangle", 0.11, 0.04);
    },
    parry() {
      playTone(1240, 1860, 0.18, "square", 0.12);
      playTone(920, 440, 0.24, "triangle", 0.14, 0.02);
      playNoise(0.16, 2900, 0.18);
    },
    swap() {
      playTone(480, 820, 0.15, "triangle", 0.11);
      playTone(720, 1080, 0.15, "sine", 0.09, 0.04);
    },
    hitPlayer() {
      playTone(170, 58, 0.22, "sawtooth", 0.18);
      playNoise(0.16, 420, 0.15);
    },
    stagger() {
      playTone(260, 90, 0.35, "sawtooth", 0.16);
      playTone(640, 320, 0.3, "triangle", 0.13, 0.05);
    },
    gachaGold() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        playTone(f, f * 1.02, 0.45, "triangle", 0.12, i * 0.09);
      });
    },
    gachaPurple() {
      [440, 554.37, 659.25, 880].forEach((f, i) => {
        playTone(f, f, 0.32, "sine", 0.1, i * 0.08);
      });
    },
    victory() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(f, f, 0.35, "triangle", 0.13, i * 0.11);
      });
    }
  };
})();
