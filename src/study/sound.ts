/* Cozy sounds, synthesised on the spot so there is nothing to download. */
export type Ambience = "rain" | "cafe" | "musicbox" | "waves" | "fire" | "garden";

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let timers: number[] = [];
let sources: AudioScheduledSourceNode[] = [];
export let playing: Ambience | null = null;
export let volume = 0.5;

function audio(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = volume;
    out.connect(ctx.destination);
  }
  void ctx.resume();
  return ctx;
}

export function setVolume(v: number): void {
  volume = v;
  if (out) out.gain.value = v;
}

/** A looping bed of noise; `smooth` near 1 gives a deeper rumble. */
function noise(c: AudioContext, smooth: number, level: number, cutoff: number): GainNode {
  const buffer = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = last * smooth + (Math.random() * 2 - 1) * (1 - smooth);
    data[i] = last * (smooth > 0.9 ? 6 : 1);
  }
  const src = c.createBufferSource();
  const filter = c.createBiquadFilter();
  const gain = c.createGain();
  src.buffer = buffer;
  src.loop = true;
  filter.type = "lowpass";
  filter.frequency.value = cutoff;
  gain.gain.value = level;
  src.connect(filter).connect(gain).connect(out!);
  src.start();
  sources.push(src);
  return gain;
}

/** Slowly raises and lowers a gain, `rate` times a second. */
function swell(c: AudioContext, gain: GainNode, rate: number, depth: number): void {
  const osc = c.createOscillator();
  const amount = c.createGain();
  osc.frequency.value = rate;
  amount.gain.value = depth;
  osc.connect(amount).connect(gain.gain);
  osc.start();
  sources.push(osc);
}

export function tone(freq: number, seconds: number, level: number): void {
  const c = audio();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(level, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + seconds);
  osc.connect(gain).connect(out!);
  osc.start();
  osc.stop(c.currentTime + seconds);
}

/** Three soft notes when a timer ends. */
export function chime(): void {
  [784, 988, 1319].forEach((f, i) => window.setTimeout(() => tone(f, 1.2, 0.25), i * 180));
}

export function stop(): void {
  timers.forEach((t) => window.clearInterval(t));
  sources.forEach((s) => s.stop());
  timers = [];
  sources = [];
  playing = null;
}

export function play(kind: Ambience): void {
  stop();
  const c = audio();
  playing = kind;
  const every = (ms: number, run: () => void) => timers.push(window.setInterval(run, ms));
  if (kind === "rain") {
    noise(c, 0.2, 0.18, 2600);
    noise(c, 0.97, 0.35, 500);
    every(110, () => Math.random() < 0.6 && tone(1800 + Math.random() * 2600, 0.04, 0.025));
  } else if (kind === "cafe") {
    noise(c, 0.96, 0.5, 700);
    every(900, () => Math.random() < 0.4 && tone(2200 + Math.random() * 900, 0.35, 0.04));
  } else if (kind === "waves") {
    swell(c, noise(c, 0.97, 0.4, 600), 0.11, 0.3);
    swell(c, noise(c, 0.3, 0.07, 1800), 0.11, 0.065);
  } else if (kind === "fire") {
    swell(c, noise(c, 0.98, 0.45, 320), 0.7, 0.08);
    every(90, () => Math.random() < 0.22 && tone(700 + Math.random() * 2400, 0.015 + Math.random() * 0.02, 0.09));
  } else if (kind === "garden") {
    noise(c, 0.95, 0.12, 900);
    every(1100, () => [0, 90, 180].forEach((ms) => window.setTimeout(() => playing === "garden" && tone(4300, 0.07, 0.03), ms)));
  } else {
    const scale = [523, 587, 659, 784, 880, 1047, 1175];
    let at = 3;
    every(420, () => {
      at = Math.max(0, Math.min(scale.length - 1, at + Math.floor(Math.random() * 5) - 2));
      tone(scale[at]!, 1.6, 0.14);
      tone(scale[at]! * 3, 0.5, 0.02);
    });
  }
}
