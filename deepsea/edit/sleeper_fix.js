// The cold light above the shrine left a faint smudge in the haze near the start of the shot.
D.lights.get('Cold current').volume_factor = 0;
// Bloom and blur read past the edge of the frame; without this a column of bright dots shows at the right edge.
C.scene.eevee.use_overscan = true; C.scene.eevee.overscan_size = 4;
return { volume_factor: D.lights.get('Cold current').volume_factor, overscan: C.scene.eevee.use_overscan };
