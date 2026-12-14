let ctx, bus, noise;
const limits = new Map();
function ready() {
  if (!window.AudioContext) return false;
  if (!ctx) {
    ctx = new AudioContext();
    bus = ctx.createDynamicsCompressor();
    bus.threshold.value = -19;
    bus.ratio.value = 5;
    bus.connect(ctx.destination);
    noise = ctx.createBuffer(
      1,
      Math.ceil(ctx.sampleRate * 0.55),
      ctx.sampleRate,
    );
    const data = noise.getChannelData(0);
    for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume();
  return true;
}
function play(source, output, volume, d, delay) {
  const t = ctx.currentTime + delay,
    gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
  output.connect(gain);
  gain.connect(bus);
  source.start(t);
  source.stop(t + d + 0.01);
}
function tone(f, end, d, volume, wave = "sine", delay = 0) {
  const osc = ctx.createOscillator(),
    t = ctx.currentTime + delay;
  osc.type = wave;
  osc.frequency.setValueAtTime(f, t);
  osc.frequency.exponentialRampToValueAtTime(end, t + d * 0.72);
  play(osc, osc, volume, d, delay);
}
function rustle(f, d, volume) {
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  src.buffer = noise;
  filter.type = "bandpass";
  filter.frequency.value = f;
  filter.Q.value = 1.6;
  src.connect(filter);
  play(src, filter, volume, d, 0);
}
export function chime(f, d) {
  if (!ready()) return;
  tone(f, f * 1.013, d * 1.6, 0.052);
  tone(f * 1.5, f * 1.5, d * 1.2, 0.024, "sine", d * 0.28);
}
export function combat(i, impact, kill) {
  if (!ready()) return;
  const key = kill ? "pop" : impact ? "hit" + i : "cast" + i;
  if (ctx.currentTime < (limits.get(key) || 0)) return;
  limits.set(key, ctx.currentTime + (impact ? 0.095 : 0.115));
  const p = 0.94 + Math.random() * 0.12;
  if (impact) {
    if (i === 1 || i === 6 || i === 17) {
      tone(156 * p, 32, 0.38, 0.17);
      rustle(420, 0.36, 0.19);
    } else if (i === 2 || i === 11) {
      tone(1460 * p, 1100, 0.22, 0.036);
      tone(2190 * p, 2070, 0.16, 0.017);
    } else {
      tone(248 * p, 83, 0.109, 0.074, "triangle");
      rustle(1510, 0.069, 0.056);
    }
    if (kill) {
      tone(410 * p, 740, 0.15, 0.058, "sine", 0.027);
      tone(800 * p, 950, 0.14, 0.031, "sine", 0.094);
    }
    return;
  }
  switch (i) {
    case 0:
      // A short puff of air and the rounded pop of a pea leaving its pod.
      rustle(930, 0.103, 0.119);
      tone(585 * p, 139, 0.106, 0.114);
      tone(1020 * p, 350, 0.057, 0.024);
      break;
    case 1:
    case 17:
    case 6:
      tone(100 * p, 243, 0.22, 0.1, "triangle");
      rustle(340, 0.17, 0.12);
      break;
    case 2:
    case 11:
    case 19:
    case 12:
      tone(i === 11 ? 440 : 760, 1190 * p, 0.25, 0.053);
      tone(1320 * p, 1760, 0.23, 0.023, "sine", 0.047);
      break;
    case 4:
      tone(222 * p, 363, 0.21, 0.03, "sawtooth");
      break;
    case 5:
    case 8:
      tone(308 * p, 710, 0.18, 0.062);
      tone(242, 509 * p, 0.15, 0.051, "sine", 0.065);
      break;
    case 7:
      rustle(3500, 0.21, 0.093);
      tone(860 * p, 119, 0.15, 0.041, "sawtooth");
      break;
    default:
      rustle(2600, 0.13, 0.18);
      tone(640 * p, 175, 0.091, 0.053, "triangle");
  }
}
