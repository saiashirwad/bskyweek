// Settings for the final frames of the avenue. Bloom and blur read past the edge of the frame; without overscan a column
// of bright dots shows at the right edge.
C.scene.eevee.use_overscan = true; C.scene.eevee.overscan_size = 4;
return { overscan: C.scene.eevee.use_overscan };
