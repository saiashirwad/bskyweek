// Score and sound design for the film. Usage: node score.mjs out.wav
// Every event hangs off CUT, so a re-timed edit only changes these numbers.
import { studio } from './synth.mjs';

const LEN = 48, { SR, TAU, rnd, noise, mix, pan, curve, Filter, add, strings, choir, bell, boom, call, rush, crack, creak, water, finish } = studio(LEN);
// The Sleeper joins the film at its frame 33, so its own clock starts 1.333 s before the cut at 32.
// Setting carrier to null takes that shot's music out.
const CUT = { avenue: 0, well: 12, carrier: 22, sleeper: 30.667, black: 44.667 };

water(curve([0, 0], [1.2, 1], [CUT.well + 8, 1], [CUT.well + 9.9, 0.5], [CUT.carrier + 1, 0.7], [CUT.carrier + 9.6, 1.2], [CUT.carrier + 10.1, 0.45], [CUT.sleeper + 7, 0.55], [CUT.black - 0.1, 0.9], [CUT.black + 0.05, 0.25], [LEN, 0]));

// ---------------------------------------------------------------- 1. The Long Welcome
{
  const s = CUT.avenue, e = CUT.well;
  bell(s + 1.0, 1174.66, { gain: 0.11, dur: 3.2, send: 0.95, soft: 0.12 }); // the sub calls out
  strings(s, e + 0.5, [36.71, 73.42, 110], { voices: 3, cutoff: curve([s, 130], [s + 7.5, 260], [e, 260]), level: curve([s, 0], [s + 3, 0.2], [s + 7.8, 0.42], [e, 0.4], [e + 0.5, 0]) });
  const lamps = [[2.6, 293.66, 0.1, 0.30], [3.5, 440, 0.86, 0.23], [4.6, 349.23, 0.24, 0.17], [5.2, 523.25, 0.74, 0.13], [5.6, 392, 0.36, 0.10], [5.9, 659.26, 0.62, 0.08], [6.2, 880, 0.47, 0.06]];
  for (const [t, f, at, g] of lamps) { bell(s + t, f, { gain: g, at }); bell(s + t + 0.05, f / 2, { gain: g * 0.5, at, soft: 0.3 }); rush(s + t, s + t + 0.7, curve([s + t, 0], [s + t + 0.03, g * 0.5], [s + t + 0.7, 0]), () => 2300, { at: () => at, chatter: 1, send: 0.5 }); }
  for (let k = 0; k < 21; k++) { // writing: the harmonic series climbs both sides of the gate
    const t = s + 6.2 + 2.3 * Math.pow(k / 20, 0.92), f = 73.42 * (k + 3), g = 0.05 / Math.sqrt(1 + k * 0.16), p = pan(k % 2 ? 0.14 : 0.86);
    add(t, 4.2, (x) => { const y = g * Math.sin(TAU * f * x) * Math.min(1, x / 0.35) * Math.exp(-x * 1.05); return [y * p[0], y * p[1]]; }, 0.8);
  }
  strings(s + 7.6, e + 1.8, [36.71, 73.42, 110, 146.83, 174.61, 220, 293.66], { voices: 5, spread: 0.007, cutoff: curve([s + 7.6, 90], [s + 10.6, 1500], [e, 1050], [e + 1.8, 180]), level: curve([s + 7.6, 0], [s + 10.6, 1.5], [e, 1.35], [e + 1.8, 0]), send: 0.5 });
  boom(s + 10.6, { gain: 0.75 });
}
// ---------------------------------------------------------------- 2. The Well
{
  const s = CUT.well, e = s + 10;
  choir(s - 0.8, e, [146.83, 174.61, 220, 261.63, 329.63], { level: curve([s - 0.8, 0], [s + 2.4, 0.5], [s + 6.5, 0.62], [s + 8, 0.5], [s + 9.4, 0]) });
  strings(s, e, [58.27, 87.31, 116.54], { voices: 4, cutoff: curve([s, 200], [s + 5, 420], [s + 8, 380], [s + 9.6, 90]), level: curve([s, 0], [s + 2, 0.62], [s + 7.8, 0.7], [e, 0]) });
  const scale = [587.33, 698.46, 880, 1046.5, 1174.66, 1318.51, 1760]; // lanterns drifting past
  for (let i = 0; i < 46; i++) { const u = (i + rnd()) / 46, t = s + 0.8 + u * 7.4; bell(t, scale[Math.floor(rnd() * scale.length)], { gain: (0.012 + 0.026 * rnd()) * Math.sin(Math.PI * mix(0.12, 0.95, u)), at: rnd(), dur: 3.4, send: 0.92, soft: 0.2 }); }
  boom(s + 8.1, { gain: 0.95, from: 60, to: 29, dur: 3.6 }); // the light above goes out
  rush(s + 7.6, e, curve([s + 7.6, 0], [s + 9.2, 0.42], [e, 0.1]), curve([s + 7.6, 70], [s + 9, 170], [e, 80]), { at: curve([s + 7.6, 0.85], [e, 0.15]) });
}
// ---------------------------------------------------------------- 3. The Carrier
if (CUT.carrier !== null) {
  const s = CUT.carrier, e = s + 10;
  strings(s + 0.3, e + 0.15, [49, 73.42, 98, 116.54], { voices: 4, cutoff: curve([s, 100], [s + 6, 330], [e - 0.2, 760], [e, 300]), level: curve([s + 0.3, 0], [s + 3.5, 0.4], [s + 7, 0.7], [e - 0.1, 1.15], [e + 0.12, 0]) });
  call(s + 2.5, 4.3, curve([0, 82], [0.3, 138], [0.62, 118], [1, 66]), { gain: 0.62, at: 0.44 });
  call(s + 6.5, 3.4, curve([0, 74], [0.4, 116], [1, 58]), { gain: 0.24, at: 0.8, send: 0.95, dark: 700 }); // one of the others answers
  rush(s, e, curve([s, 0], [s + 1.9, 0.16], [s + 4.4, 0.03], [s + 6.6, 0.08], [s + 9.6, 0.62], [e, 0.5]), curve([s, 90], [s + 1.9, 190], [s + 5, 90], [s + 9.6, 260], [e, 130]), { at: curve([s, 0.5], [e, 0.3]) });
}
// ---------------------------------------------------------------- 4. The Sleeper
{
  const s = CUT.sleeper, e = CUT.black;
  bell(s + 1.4, 1174.66, { gain: 0.1, dur: 3.2, send: 0.95, soft: 0.12 });
  creak(s + 2.7, 1.3, 170, 0.09, 0.3); creak(s + 5.1, 1.7, 128, 0.08, 0.66);
  strings(s + 4.5, s + 9, [440, 659.26], { voices: 3, cutoff: () => 1500, level: curve([s + 4.5, 0], [s + 7, 0.17], [s + 9, 0]), send: 0.8 }); // it is a face
  strings(s + 7, e + 0.05, [55, 110, 164.81, 220, 246.94, 329.63], { voices: 4, trem: 0.35, cutoff: curve([s + 7, 130], [s + 12, 1100], [e, 1900]), level: curve([s + 7, 0], [s + 12, 0.75], [s + 12.9, 0.35], [e, 0.2], [e + 0.05, 0]) });
  for (const [t, g] of [[8, 0.42], [9.6, 0.55], [11, 0.68], [12.1, 0.8]]) { boom(s + t, { gain: g, from: 58, to: 36, dur: 1.5, send: 0.5 }); boom(s + t + 0.27, { gain: g * 0.55, from: 50, to: 34, dur: 1.2, send: 0.5 }); }
  for (let i = 0; i < 20; i++) crack(s + 7.2 + 5.2 * Math.pow((i + rnd() * 0.7) / 20, 0.72), 0.1 + 0.16 * i / 20, 0.2 + rnd() * 0.6);
  rush(s + 12.3, e + 0.04, curve([s + 12.3, 0], [s + 12.7, 0.55], [e - 0.05, 0.85], [e + 0.04, 0]), curve([s + 12.3, 85], [e, 210]), { q: 1.4, chatter: 0.75, send: 0.4 }); // the lid
  const D = [36.71, 73.42, 110, 146.83, 185, 220, 293.66, 329.63, 440];
  strings(s + 12.3, e + 0.05, D, { voices: 5, spread: 0.007, cutoff: curve([s + 12.3, 180], [e - 0.1, 3000]), level: curve([s + 12.3, 0], [s + 13.1, 0.9], [e - 0.03, 2.1], [e + 0.05, 0]), send: 0.6 });
  choir(s + 12.4, e + 0.05, [146.83, 220, 293.66, 369.99, 440], { level: curve([s + 12.4, 0], [e - 0.03, 1.15], [e + 0.05, 0]), send: 0.8 });
  bell(e + 1.4, 293.66, { gain: 0.2, dur: 4, send: 0.85 }); // the first lamp again, in the dark
}

finish(process.argv[2], { open: [0, 2.5], lamps: [2.5, 7.5], portal: [10, 12], well: [13, 19], shadow: [20, 22], call: [24.5, 28.5], flyby: [30, 32], hush: [32.2, 37], seams: [38.7, 43], eye: [43.2, 44.6], black: [44.9, 47.5] });
