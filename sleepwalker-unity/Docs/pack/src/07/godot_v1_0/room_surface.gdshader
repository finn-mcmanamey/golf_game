// SLEEPWALKER ch07 v1.0 Godot 4.7 listing (superseded by Unity URP in v1.1). Kept for the record.
// res://shaders/room_surface.gdshader  (walls, floors, ceilings, furniture)
shader_type spatial;
render_mode world_vertex_coords;
#include "res://shaders/inc/noise.gdshaderinc"
#include "res://shaders/inc/dream.gdshaderinc"

uniform sampler2D albedo_tex : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D rough_tex  : hint_roughness_g, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D caustic_tex : hint_default_black, repeat_enable;   // Low/Medium: baked tiling caustic
uniform bool  ink_from_albedo = false;   // wallpaper: dark ink glows in the dream
uniform float wall_caustic = 0.55;       // walls get less caustic light than floors
uniform bool  procedural_caustic = false; // High/Ultra: true

varying vec3 w_pos;
varying vec3 w_nrm;

void vertex() {
    vec3 w0 = VERTEX;                                       // world space (render mode)
    float a = 1.0 - smoothstep(-0.6, 0.6, dream_sd(w0));
    VERTEX += dream_offset(w0, a);
    w_pos = w0;                                             // undeformed: keeps patterns stuck to the wall
    w_nrm = NORMAL;
}

void fragment() {
    vec3 alb = texture(albedo_tex, UV).rgb;
    float sd = dream_sd(w_pos);
    float a  = 1.0 - smoothstep(-0.12, 0.12, sd);
    float lum = dot(alb, vec3(0.2126, 0.7152, 0.0722));

    ALBEDO    = mix(alb, lum * dream_tint * 1.25, a * 0.85);       // drowned palette: keep value, shift hue
    ROUGHNESS = mix(texture(rough_tex, UV).g, 0.22, a * 0.8);      // everything is wet in the dream

    vec3 n = normalize(w_nrm);
    vec2 cp = abs(n.y) > 0.6 ? w_pos.xz : vec2(w_pos.x + w_pos.z, w_pos.y);
    float face = n.y > 0.6 ? 1.0 : (n.y < -0.6 ? 0.15 : wall_caustic);
    float cst = procedural_caustic ? caustic(cp * 3.1, dream_time * 0.9)
                                   : texture(caustic_tex, cp * 0.45 + dream_time * 0.02).r;
    cst *= smoothstep(0.32, 0.72, fbm2(cp * 0.6 + dream_time * 0.05)) * 1.8 * face;

    float ink = ink_from_albedo ? smoothstep(0.17, 0.09, lum) : 0.0;
    vec3 e = a * (dream_caustic * cst * 0.07
                + dream_ink * ink * (0.55 + 0.45 * sin(dream_time * 1.7 + w_pos.y * 3.0)));

    // Meniscus: a thin bright broken line exactly on the front, plus a soft glow band.
    float line = exp(-abs(sd) * 26.0) * smoothstep(0.25, 0.65, fbm3(w_pos * 6.0 + dream_time * 0.3));
    float band = exp(-abs(sd) * 9.0) * 0.035;
    e += dream_line * (line + band) * step(-50.0, dream_front.w);
    EMISSION = e;
}
