// SLEEPWALKER ch07 v1.0 Godot 4.7 listing (superseded by Unity URP in v1.1). Kept for the record.
// res://shaders/inc/dream.gdshaderinc   (needs noise.gdshaderinc first)
global uniform vec4  dream_front;      // xyz = Sleeper head, w = radius (m)
global uniform float dream_time;
global uniform float dream_stretch;
global uniform vec3  dream_tint;       // drowned albedo tint (per home)
global uniform vec3  dream_ink;        // wallpaper-ink glow colour
global uniform vec3  dream_caustic;    // caustic light colour
global uniform vec3  dream_line;       // meniscus colour (HDR)

// < 0 inside the dream. Noise makes the edge ragged, like damp spreading through paper.
float dream_sd(vec3 w) {
    return length(w - dream_front.xyz)
         + (fbm3(w * 1.7 + vec3(0.0, dream_time * 0.1, 0.0)) - 0.5) * 0.9
         - dream_front.w;
}

// Vertex offset: the ceiling recedes upward, walls lean out at the top and sway like weed.
// Registration rule (02/06): the floor (y = 0) never moves, so fight floors stay mapped to the real house.
vec3 dream_offset(vec3 w, float a) {
    float h = max(w.y, 0.0) / 2.7;                     // 0 at floor, 1 at real ceiling height
    vec3 o = vec3(0.0);
    o.y  += a * dream_stretch * h * h * 1.6;
    o.xz += a * dream_stretch * h * vec2(sin(w.y * 1.3 + w.z * 0.8 + dream_time * 0.6),
                                          cos(w.y * 1.1 + w.x * 0.9 + dream_time * 0.5)) * 0.22;
    vec2 out_dir = w.xz - dream_front.xz;
    o.xz += a * dream_stretch * out_dir * inversesqrt(max(dot(out_dir, out_dir), 1e-6)) * h * h * 0.5;
    return o;
}

// Caustic web: thin lines where neighbouring Voronoi cells meet, two drifting layers.
vec2 vor(vec2 p, float t) {
    vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 g = vec2(float(x), float(y));
        vec2 o = vec2(h12(i + g), h12(i + g + 17.3));
        o = 0.5 + 0.42 * sin(t + 6.2831 * o);
        float d = length(g + o - f);
        if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
    }
    return vec2(d1, d2);
}
float caustic(vec2 p, float t) {
    vec2 a = vor(p, t), b = vor(p * 1.37 + 4.1, t * 1.3 + 2.0);
    float ca = 1.0 - smoothstep(0.0, 0.07, a.y - a.x);
    float cb = 1.0 - smoothstep(0.0, 0.09, b.y - b.x);
    return ca * ca * 0.6 + cb * cb * 0.4 + ca * cb * 2.0;
}
