// SLEEPWALKER ch07 v1.0 Godot 4.7 listing (superseded by Unity URP in v1.1). Kept for the record.
// res://shaders/inc/dissolve.gdshaderinc  (added to enemy materials)
uniform float dissolve = 0.0;
uniform vec3  hit_local;                         // object space, set on the killing blow
uniform vec3  burn_col : source_color = vec3(0.35, 0.95, 1.0);
varying vec3  obj_pos;
// in vertex():   obj_pos = VERTEX;
float dissolve_field(vec3 p) {
    return length(p - hit_local) * 0.42 + (fbm3(p * 5.0) - 0.5) * 0.55 + (fbm3(p * 19.0) - 0.5) * 0.12;
}
// in fragment():
//   float dv = dissolve_field(obj_pos) - dissolve;
//   ALPHA = step(0.0, dv);  ALPHA_SCISSOR_THRESHOLD = 0.5;      // opaque pass + correct shadows
//   float band  = 1.0 - smoothstep(0.0, 0.018, dv);
//   float ember = 1.0 - smoothstep(0.0, 0.07, dv);
//   EMISSION += burn_col * (band * 6.0 + ember * ember * 0.36);
