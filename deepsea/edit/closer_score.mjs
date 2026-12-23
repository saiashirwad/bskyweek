// Music for the push-in on the Carrier: the animal in G minor, then E flat as the city rises into view,
// then B flat major when the lit Warden is in front of us. Usage: node closer_score.mjs out.wav
import { studio } from './synth.mjs';

const END = 10, LEN = 13, { curve, strings, choir, bell, boom, call, rush, water, finish } = studio(LEN);

water(curve([0, 0], [0.9, 0.9], [END - 0.3, 0.75], [END + 0.05, 0.3], [LEN, 0]));
rush(0, END + 0.4, curve([0, 0.02], [3, 0.09], [7.5, 0.16], [END, 0.05], [END + 0.4, 0]), curve([0, 90], [5, 170], [END, 110]), { at: curve([0, 0.35], [END, 0.6]) });

// the animal
strings(0, 5.8, [49, 73.42, 98, 116.54], { voices: 4, cutoff: curve([0, 110], [3, 340], [5.8, 220]), level: curve([0, 0], [1.8, 0.6], [4, 0.72], [5.8, 0]) });
call(0.7, 4.5, curve([0, 82], [0.3, 138], [0.62, 118], [1, 66]), { gain: 0.6, at: 0.42 });

// the city comes up
strings(3.9, 8.5, [38.89, 77.78, 116.54, 155.56, 196, 233.08], { voices: 4, cutoff: curve([3.9, 180], [7, 760], [8.5, 420]), level: curve([3.9, 0], [5.6, 0.75], [7.4, 0.95], [8.5, 0]) });
choir(3.8, 8.3, [155.56, 196, 233.08, 311.13], { level: curve([3.8, 0], [6, 0.42], [7.3, 0.55], [8.3, 0]) });
call(5.9, 3.2, curve([0, 74], [0.4, 116], [1, 58]), { gain: 0.2, at: 0.82, send: 0.95, dark: 700 }); // one of the others answers
bell(5.0, 349.23, { gain: 0.12, at: 0.2 }); bell(6.2, 466.16, { gain: 0.12, at: 0.8 }); // the two outer lamps

// the lit Warden
boom(7.6, { gain: 0.75, from: 64, to: 38 });
bell(7.6, 587.33, { gain: 0.2, at: 0.5 }); bell(7.65, 293.66, { gain: 0.12, at: 0.5, soft: 0.3 });
strings(7.2, END + 0.05, [58.27, 116.54, 174.61, 233.08, 293.66, 349.23, 466.16], { voices: 5, spread: 0.007, cutoff: curve([7.2, 200], [END - 0.2, 2600]), level: curve([7.2, 0], [8.5, 1.15], [END - 0.05, 1.8], [END + 0.05, 0]), send: 0.6 });
choir(7.1, END + 0.05, [233.08, 293.66, 349.23, 466.16, 587.33], { level: curve([7.1, 0], [8.8, 0.8], [END - 0.05, 1.1], [END + 0.05, 0]), send: 0.8 });
bell(END + 0.9, 293.66, { gain: 0.16, dur: 4, send: 0.85 }); // one lamp, in the dark

finish(process.argv[2], { open: [0, 1], call: [1, 4], city: [4.5, 7], warden: [8, 10], dark: [10.2, 12.6] });
