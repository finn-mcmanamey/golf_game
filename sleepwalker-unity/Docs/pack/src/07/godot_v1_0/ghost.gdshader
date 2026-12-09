// SLEEPWALKER ch07 v1.0 Godot 4.7 listing (superseded by Unity URP in v1.1). Kept for the record.
// res://shaders/ghost.gdshader
shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, depth_test_disabled, cull_disabled, world_vertex_coords;
#include "res://shaders/inc/noise.gdshaderinc"

uniform sampler2D depth_tex : hint_depth_texture, filter_nearest;
global uniform float dream_time;
global uniform float peek;                 // 0..1
uniform vec3  col : source_color = vec3(0.722, 0.784, 0.878);   // chalk #B8C8E0
uniform float hazard = 0.0;                // 0..1, also from brink distance
uniform float fill_lines = 1.0;            // contour + rim fill (hazards, Sleeper); 0 for walls
uniform float walls_only_in_peek = 1.0;    // wall pieces: visible only while peeking
uniform float line_px = 1.5;

varying vec3 w_pos;
varying vec3 bary;                          // xyz barycentric; a component > 1.5 marks a hidden edge

void vertex() { w_pos = VERTEX; bary = CUSTOM0.xyz; }

void fragment() {
    // Hidden test against the dream's depth (reversed Z: larger = nearer).
    float scene_z = texture(depth_tex, SCREEN_UV).r;
    float hidden  = step(FRAGCOORD.z + 1.5e-4, scene_z);

    // Crease edges, width in pixels.
    vec3 d = fwidth(bary);
    vec3 e = smoothstep(vec3(0.0), d * line_px, bary);
    float edge = 1.0 - min(min(e.x, e.y), e.z);

    vec3 n = normalize(cross(dFdx(w_pos), dFdy(w_pos)));
    vec3 v = normalize(CAMERA_POSITION_WORLD - w_pos);
    float rim = pow(1.0 - abs(dot(n, v)), 3.0);
    float contour = smoothstep(0.93, 1.0, abs(sin(w_pos.y * 31.4159)));       // every 10 cm
    float scan = exp(-pow(fract(w_pos.y * 0.25 - dream_time * 0.35) - 0.5, 2.0) * 220.0);
    float hatch = step(0.5, fract((w_pos.x + w_pos.y + w_pos.z) * 8.0)) * hazard;  // pattern, not colour alone

    float a = edge * 0.9 + fill_lines * (rim * 1.1 + contour * 0.3 + scan * 0.3 + hatch * 0.25);
    vec3 c = mix(col, vec3(1.0, 0.31, 0.27) * 3.0, hazard);                    // hazard red, HDR
    a *= mix(1.0, 1.0 + 0.6 * sin(dream_time * mix(6.0, 12.0, hazard)), hazard);

    float dither = mod(floor(FRAGCOORD.x) + floor(FRAGCOORD.y), 2.0);
    a *= mix(1.0, 0.22 + 0.18 * dither, hidden);
    a *= mix(1.0, peek, walls_only_in_peek);
    ALBEDO = c * a;
}
