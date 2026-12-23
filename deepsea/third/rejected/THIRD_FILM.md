# III — THE ROLL CALL

**The last city-carrier has spent centuries calling its people home. When a human sub answers one of their notes, it finally hears a voice it did not make.**

90 seconds · 24 fps · 1920×804 · 2.39:1. This is a new film, not a repackaging of the earlier edits. The completed first and second films are protected; this film borrows only their light/material vocabulary and a few underlying objects where they help.

## First principles: how a city can live underwater

The planet is almost entirely ocean. Its young crust is under constant strain: the seabed breaks, folds and sheds immense landslides. Aquatic intelligent life therefore did not try to anchor permanent cities to the bottom. It bred enormous migratory filter-feeders with reinforced dorsal ribs and supple, translucent fins. The animals grazed along nutrient-rich currents; the people cultivated the animals' backs into mobile living habitats.

A habitat is not an Earth building copied underwater. It is a cluster of porous, pressure-balanced chambers suspended between a few strong carrier ribs. Water flows through feeding membranes and communal eddies. Nursery loops hang in protected currents. Braided tension cords run between chambers. Each household plucks its cord to send a pitch through the carrier's skeleton: a roll call that says *we are here*. The carrier learned to listen, repeat, and guide. It is an animal, a migration partner, and a distributed acoustic city network.

The disaster was not that earthquakes existed. The civilisation bred its way around that. It was the final landslide that buried or displaced the old migration route. The city separated; the population vanished from the carrier. One ancient animal survived and never stopped calling the households by their distinctive notes. Whether the people died, escaped, or are still alive somewhere remains unknown.

## Dramatic chain

1. The survey sub encounters a road-like seam in a freshly fractured abyssal cliff.
2. A disturbance travels through the cliff; something vast moves *against* the landslide rather than being carried by it.
3. The sub's propeller noise awakens a sensory filament. It mirrors the sub's movements and opens a way inside.
4. The explorers find a lived-in acoustic society: chamber clusters, feeding currents, nursery loops and repaired vibration cords.
5. A low call travels through the city. Individual cords answer in different pitches, but one sealed nursery remains silent.
6. The carrier patiently repeats the missing household note. The sub nudges a loose broken cord.
7. The missing note rings across the carrier. Its ribs fold around the sub—not to trap it, but to shelter the small voice that answered.
8. The animal's old roll call has a reply. We do not know who, or what, will answer next.

## Narration — British field recorder, 92 words

Measured, educated British delivery; personal field log, not trailer voice. Keep pauses. The picture must tell the story without it.

> Field record. Ninth descent.
>
> The last slide took half a kilometre of seabed.
>
> Then the wall answered.
>
> These are not buildings. They are chambers, held in the current by a living frame.
>
> Each one is tuned differently.
>
> A household could tell the carrier it was still there.
>
> Listen. It is calling the names back.
>
> One has no answer.
>
> We have no record of this note.
>
> I think it heard us.
>
> No—wait.

Final line ends before the physical response. Gemini TTS is the requested voice source; current project environment has no available Gemini key, so the voice file stays pending secure credential access. Do not substitute local TTS. Keep a timing scratch only, clearly marked temp, or leave voice out of the visual render until the user supplies access.

## Shot plan — 90 seconds / 7 images

| Shot | Time | What the camera witnesses | Sound / narration | Production |
|---|---:|---|---|---|
| 1. The wrong stratum | 0–11 | A tiny survey sub descends past a newly sheared abyssal wall. In the strata: repeating smooth cavities, cords and ceramic rings, crushed flat by later deposits. A new tremor loosens a curtain of silt. | Hydrophone hush; quiet two-part survey ping. VO: “Field record… The last slide took half a kilometre of seabed.” | New fault wall, one camera glide, sub asset. Start from `shots/take/animal_alien.blend` geometry as a source library only; separate copy in `third/`. Layer existing strata/relics, deform and bury them. No prior edit footage. |
| 2. The answer in the wall | 11–25 | The fresh slide parts. A long translucent membrane pushes *up* against falling sediment. Camera pulls laterally: the huge animal is not a whale silhouette, but a broad, folded carrier with six arching load-ribs. Chamber clusters hang between the ribs, water streaming through them. | Deep low pressure resonance; debris fall. VO: “Then the wall answered.” | New hero carrier shell and six ribs, procedural swept forms; reuse hide/membrane shaders and snow. Strong, alien silhouette must read at phone scale. |
| 3. Invitation | 25–37 | A sensitive filament stretches toward the sub's thruster wash. The sub backs away; the filament slackens. The sub holds; it listens. A huge fold opens slowly, revealing a dark, sheltered passage between inhabited chambers. | Thruster hum stops, then a soft carrier tone repeats the sub's two-note sonar pattern—but stretched and imperfect. No VO for the opening. | New animated sensory filament + opening membrane, keyed. This is the carrier's clear, legible recognition; no eye/mouth. |
| 4. The inhabited organism | 37–54 | One slow track through porous neighbourhoods suspended in the carrier's ribs: communal feed-current, hanging nursery loops, chamber pods, living conduits. Most spaces are abandoned and mineral-encrusted; one cord is freshly repaired. Small aquatic figures are distant, nonhuman and never individually readable. | Layered, distinct cord pitches shimmer in spatial sound; quiet water current. VO: “These are not buildings. They are chambers, held in the current by a living frame. Each one is tuned differently.” | Main civilisation hero build: 30–50 procedural pressure chambers, three-prong / braided supports, soft membranes, nursery loops. Reuse the previous settlement proof only if it helps as placeholder, but replace its Earthly dome/window language with porous clusters. |
| 5. The roll call | 54–68 | A single muscular contraction travels along the carrier. Ribs flex in sequence; the attached chambers sway as one living system. Cord after cord rings back, each with a distinct pitch, each answering from a different cluster. One sealed nursery gives no reply. | Low carrier call and sparse notes spatially answering. VO: “A household could tell the carrier it was still there. Listen. It is calling the names back. One has no answer.” | One rig/control along carrier and attached clusters. No complex walk cycle required; the city motion itself carries scale. |
| 6. The missing note | 68–80 | The carrier repeats the absent household's rhythm. The sub's manipulator gently touches a loose, repaired-but-broken cord. A tiny vibration runs down it. The cord answers the carrier in the right pitch. Every other vibration stops. | Two short sonar notes, a long pause, the matching cord note. VO: “We have no record of this note. I think it heard us. No—wait.” Then voice cuts. | One cable mesh with shape-key vibration; visible contact by sub manipulator. Make this causal and readable without explanatory dialogue. |
| 7. Shelter | 80–90 | The city folds its living ribs slowly around the sub, holding a dark pocket open. In the far distance, beyond the moving membrane, a second faint sequence of household pitches answers from somewhere unseen. Cut to black before we identify the source. | Carrier's long resonant answering note. Then a distant, faint three-tone response, not the same voice. Last 2 s silence. | New rigging uses six large curves with gentle rotations; no fluid simulation. The offscreen answer seeds the next question without adding another visible giant creature. |

## The three decisive frames to build first

1. **Shot 2 / 15 s:** wide 2.39 silhouette, carrier fills 65% of width; six asymmetric bone-like ribs arc from a heavy folded underside. Do not make it read as whale/manta: no head, tail, eye, mouth or flippers. The suspended settlement is porous, with water clearly passing through. Sub under 1.5% frame width. Cold shaft of light from above; carrier's undersides carry very dim cyan points. No gold here.
2. **Shot 4 / 45 s:** camera threads between chambers. At least three depths of suspended inhabited clusters; broad pressure membranes swell in the current, linked by 5–7 cable lines. Empty mineralised pods and one clearly repaired living cord. Shapes should read as home/communal space, not domes or human apartment blocks. Tiny aquatic silhouettes (under 0.5% frame height) show the spaces are inhabited. Haze hides the far end.
3. **Shot 6 / 75 s:** the sub's small manipulator touches one broken cable in the right third; cable vibrates into the carrier's rib; the whole carrier has just become still. Manipulator/sub under 4% image height; cord is a tactile line; a pinprick of cold light travels away from contact. Negative space dominates. The story must read at 480 px.

## Four-hour feasibility / triage

- First 15 minutes: make only these three compositions with no narration, verify the shape reads alien and inhabited at phone scale.
- Build one reusable procedural chamber, then instance it with varied size, rotation, membrane, cord and damage. Build ribs as 6 swept curves; animate only slow flex and the final envelope.
- Limit new hero geometry to: carrier rib/membrane system, pressure-chamber cluster, one sensory filament/cable interaction. Use existing sub, haze, particles, stone textures and the final films' look as lighting reference, not footage.
- Test a 20-second motion segment (shot 3 into shot 4) first; measure per-frame speed. Keep EEVEE as working assumption unless the actual scene proves a manageable GPU Cycles render. Do not promise final 1080p until benchmarks are real.
- If time slips: keep shots 1, 2, 3, 6, 7; reduce shot 4 to one hero corridor and shot 5 to one contraction. Protect the sub's acknowledgment and the unanswered last sound.
- Voice generation remains blocked until secure Gemini access exists. Never inspect the user's fish config or copy API keys into files, terminal output, or source. Existing movies and their finals remain untouched.
