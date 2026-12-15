const APPLAUSE_SRC = "/music/vvqne-applause-383901.mp3";

let audioCtx = null;
let noiseBank = null;
let clapAudio = null;
let clapHoldTimer = null;
let clapFadeTimer = null;
let duckThemeHandler = null;

/** Allows BackgroundMusicContext to dip the theme song while cake SFX play */
export function setThemeDuckHandler(handler) {
  duckThemeHandler = typeof handler === "function" ? handler : null;
}

function getAudioContext() {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  return audioCtx;
}

/** Runs an audio callback only once AudioContext is actively running (fixes first click on reload) */
function withRunningContext(fn) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === "running") {
      fn(ctx);
    } else {
      ctx
        .resume()
        .then(() => {
          if (ctx.state === "running") fn(ctx);
        })
        .catch(() => {});
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}

function getClapAudio() {
  if (typeof window === "undefined") return null;
  if (!clapAudio) {
    clapAudio = new Audio(APPLAUSE_SRC);
    clapAudio.preload = "auto";
  }
  return clapAudio;
}

if (typeof window !== "undefined") {
  getClapAudio();
}

/** Pre-builds warm pink-smoothed noise buffers for breath and cake slice sounds */
function getNoiseBank(ctx) {
  if (noiseBank) return noiseBank;

  noiseBank = Array.from({ length: 2 }, () => {
    const durationSec = 0.9;
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.45;
    }
    return buffer;
  });

  return noiseBank;
}

function stopClaps() {
  if (clapHoldTimer) {
    clearTimeout(clapHoldTimer);
    clapHoldTimer = null;
  }
  if (clapFadeTimer) {
    clearInterval(clapFadeTimer);
    clapFadeTimer = null;
  }
  if (clapAudio) {
    clapAudio.pause();
    clapAudio.currentTime = 0;
  }
}

/** Plays the first ~2.5s of vvqne-applause-383901.mp3 at a gentle, balanced volume */
export function playLittleClaps({ holdMs = 1750, fadeMs = 700, volume = 0.24 } = {}) {
  try {
    const audio = getClapAudio();
    if (!audio) return;

    stopClaps();
    duckThemeHandler?.(holdMs + fadeMs);

    audio.volume = volume;
    audio.currentTime = 0;

    audio
      .play()
      .then(() => {
        clapHoldTimer = setTimeout(() => {
          const stepMs = 25;
          const steps = Math.max(1, Math.floor(fadeMs / stepMs));
          let step = 0;
          const startVol = audio.volume;

          clapFadeTimer = setInterval(() => {
            step += 1;
            audio.volume = Math.max(0, startVol * (1 - step / steps));
            if (step >= steps) {
              stopClaps();
            }
          }, stepMs);
        }, holdMs);
      })
      .catch(() => {});
  } catch {
    // Ignore audio errors
  }
}

/** Clear, warm breath whoosh when blowing out the candles */
export function playBlowAir() {
  duckThemeHandler?.(1050);

  withRunningContext((ctx) => {
    const now = ctx.currentTime;
    const duration = 0.78;
    const buffers = getNoiseBank(ctx);

    // Main breath air stream
    const noise = ctx.createBufferSource();
    noise.buffer = buffers[0];

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.Q.setValueAtTime(1.1, now);
    bandpass.frequency.setValueAtTime(520, now);
    bandpass.frequency.exponentialRampToValueAtTime(240, now + duration);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(1450, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.62, now + 0.11);
    gain.gain.setValueAtTime(0.54, now + 0.36);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(bandpass);
    bandpass.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now, 0, duration + 0.02);

    // Subtle low air-rush warmth
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(145, now);
    subOsc.frequency.exponentialRampToValueAtTime(82, now + duration * 0.85);

    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.11, now + 0.1);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.9);

    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + duration);
  });
}

/** Crisp frosting & sponge slice sound when cutting the cake */
export function playCakeCut() {
  duckThemeHandler?.(850);

  withRunningContext((ctx) => {
    const now = ctx.currentTime;
    const buffers = getNoiseBank(ctx);

    // 1. Frosting & sponge slice texture
    const sliceDur = 0.32;
    const sliceNoise = ctx.createBufferSource();
    sliceNoise.buffer = buffers[1];

    const sliceFilter = ctx.createBiquadFilter();
    sliceFilter.type = "bandpass";
    sliceFilter.Q.setValueAtTime(1.25, now);
    sliceFilter.frequency.setValueAtTime(940, now);
    sliceFilter.frequency.exponentialRampToValueAtTime(320, now + sliceDur);

    const sliceGain = ctx.createGain();
    sliceGain.gain.setValueAtTime(0.0001, now);
    sliceGain.gain.linearRampToValueAtTime(0.62, now + 0.03);
    sliceGain.gain.exponentialRampToValueAtTime(0.0001, now + sliceDur);

    sliceNoise.connect(sliceFilter);
    sliceFilter.connect(sliceGain);
    sliceGain.connect(ctx.destination);

    sliceNoise.start(now, 0.08, sliceDur + 0.02);

    // 2. Smooth blade glide tone
    const glideOsc = ctx.createOscillator();
    const glideGain = ctx.createGain();
    glideOsc.type = "sine";
    glideOsc.frequency.setValueAtTime(480, now);
    glideOsc.frequency.exponentialRampToValueAtTime(190, now + 0.24);

    glideGain.gain.setValueAtTime(0.0001, now);
    glideGain.gain.linearRampToValueAtTime(0.12, now + 0.025);
    glideGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    glideOsc.connect(glideGain);
    glideGain.connect(ctx.destination);
    glideOsc.start(now);
    glideOsc.stop(now + 0.28);

    // 3. Soft porcelain stand tap when the knife reaches the base
    const tapTime = now + 0.23;
    const tapOsc = ctx.createOscillator();
    const tapGain = ctx.createGain();
    tapOsc.type = "sine";
    tapOsc.frequency.setValueAtTime(240, tapTime);
    tapOsc.frequency.exponentialRampToValueAtTime(105, tapTime + 0.055);

    tapGain.gain.setValueAtTime(0.0001, tapTime);
    tapGain.gain.linearRampToValueAtTime(0.18, tapTime + 0.005);
    tapGain.gain.exponentialRampToValueAtTime(0.0001, tapTime + 0.065);

    tapOsc.connect(tapGain);
    tapGain.connect(ctx.destination);
    tapOsc.start(tapTime);
    tapOsc.stop(tapTime + 0.07);
  });
}

/** Crisp, clearly audible tactile click for all UI buttons (works on very first click after reload) */
export function playButtonClick() {
  withRunningContext((ctx) => {
    const now = ctx.currentTime;

    // Warm tactile body pop (22ms)
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = "sine";
    bodyOsc.frequency.setValueAtTime(245, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(95, now + 0.022);

    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(0.24, now + 0.0025);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.028);

    // Crisp upper click transient (12ms)
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = "sine";
    clickOsc.frequency.setValueAtTime(1550, now);
    clickOsc.frequency.exponentialRampToValueAtTime(720, now + 0.012);

    clickGain.gain.setValueAtTime(0.0001, now);
    clickGain.gain.linearRampToValueAtTime(0.14, now + 0.0018);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.016);
  });
}
