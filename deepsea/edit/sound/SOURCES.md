# Where the sound comes from

`film.py` writes the sound of the whole film, or of one shot. Every sound in it is a real recording, except the soft filtered noise used for falling silt and the echo of the hall.

- `film.wav`: the whole film, version with cuts.
- `take.wav`: the one-shot version, written by `take.py`.
- `carrier.wav`: shot 3 on its own, the version the client approved.
- `second.wav`: the second film, "Leave One On", written by `second.py`.
- `../../third/sound.wav`: the third film, "Dark Water", written by `third/sound.py`. The heart of the animal is a bass drum, and the steel of the sub is a rubbed drum, a brick and a gong, all slowed down. The narration is spoken by a Gemini voice (`gemini-3.8-flash-tts`, voice Rasalgethi, British English).

## Orchestra: `sources/orchestra/`

VS Chamber Orchestra: Community Edition (VSCO 2 CE), recorded by Sam Gossner and Simon Dalzell. Licence: CC0 1.0, public domain.
<https://github.com/sgossner/VSCO-2-CE>

The library names most notes one octave lower than usual: its `A1` is 110 Hz. `studio.py` lists the true MIDI notes.

## The sea: `sources/noaa/`

Hydrophone recordings published by the NOAA PMEL Acoustics Program, a US government agency.
<https://www.pmel.noaa.gov/acoustics/sounds.html>, <https://www.pmel.noaa.gov/acoustics/multimedia.html>

NOAA speeds most of them up so that people can hear them. `10x` in a file name means ten times faster than the original.

| File | What it is | Used for |
|---|---|---|
| `iceberg_tremor.wav` | An iceberg singing as it grinds over the seabed | The animal's voice, and the stone eyelid |
| `blue_s_pacific_10x.wav` | A blue whale in the South Pacific | The call in the dark after shot 3, at about half speed |
| `iceberg_calving_3x.wav` | Ice breaking off an iceberg | The hill starting to move, the shadow over the well, and the low rumble throughout |
| `challenger_deep_x10.wav` | The bottom of the Mariana Trench, June 2020 | The quiet water throughout |
| `bloop_16x.wav` | The "Bloop": a very loud, very low sound from the South Pacific, 1997. NOAA later explained it as an icequake | Third film: the thing below the seabed, slowed down |
| `volcanic_tremor_16x.wav` | An undersea volcano trembling | Third film: the ground lifting at the end |

The other files in the folder were downloaded for listening tests and are not used.
