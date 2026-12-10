// SLEEPWALKER ch07 v1.0 Godot 4.7 listing (superseded by Unity URP in v1.1). Kept for the record.
// res://shaders/inc/flesh.gdshaderinc   (used inside room_surface.gdshader when the instance flag is set)
instance uniform float flesh_on = 0.0;
instance uniform vec3  flesh_center;
instance uniform vec3  flesh_out = vec3(0.0, 0.0, 1.0);  // wall normal, world
instance uniform float flesh_r = 1.1;
instance uniform float flesh_melt = 0.0;
instance uniform float flesh_melt_top = 2.2;
instance uniform vec2  flesh_melt_x = vec2(-0.6, 0.2);
global uniform float flesh_breath;                       // 0..1, from DreamFX

vec3 flesh_field(vec3 w, out float stretch) {
    vec3 d = w - flesh_center;
    vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), flesh_out));
    vec2 q = vec2(dot(d, side) / flesh_r, d.y / (flesh_r * 0.8));
    float bulge = exp(-dot(q, q) * 2.2) * 0.22 * flesh_breath;
    float ribs = 0.0;
    for (int k = -2; k <= 2; k++) {
        float yy = q.y - float(k) * 0.32 - q.x * q.x * 0.25;        // arcs
        ribs += exp(-yy * yy * 120.0);
    }
    ribs *= exp(-dot(q, q) * 1.6) * 0.04 * flesh_breath;
    vec3 off = flesh_out * (bulge + ribs);
    // melt: sag inside the x band above melt_top, pooling at the floor
    float sx = dot(w, side);
    float band = smoothstep(flesh_melt_x.x, flesh_melt_x.x + 0.1, sx) * smoothstep(flesh_melt_x.y, flesh_melt_x.y - 0.1, sx);
    float drip = 0.5 + 0.5 * vnoise(vec3(sx * 9.0, 0.0, 0.0));
    float sag = flesh_melt * band * drip * smoothstep(0.0, flesh_melt_top, w.y) * 0.9;
    off.y -= sag;
    off += flesh_out * smoothstep(0.25, 0.0, w.y) * sag * 0.6;          // pool spreads at the floor
    stretch = bulge * 4.0 + sag;
    return off * flesh_on;
}
