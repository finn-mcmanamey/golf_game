// SLEEPWALKER ch07 v1.0 Godot 4.7 listing (superseded by Unity URP in v1.1). Kept for the record.
// res://shaders/inc/undertow.gdshaderinc   (needs noise.gdshaderinc)
instance uniform float undertow_level = 0.0;   // metres up the wall, set per room by the room script
global uniform float dream_time;

float uw_front(float s) {
    return undertow_level + (fbm2(vec2(s * 0.9, 3.1)) - 0.5) * 0.55
         + 0.36 * pow(fbm2(vec2(s * 5.0, 7.7)), 3.0);
}
float uw_wet(vec2 p) {                                   // p = (along-wall, height)
    float fingers = pow(max(0.0, fbm2(vec2(p.x * 7.0, p.y * 1.3)) - 0.45), 1.5) * 1.6;
    return smoothstep(0.0, 0.18, uw_front(p.x) + fingers * 0.35 - p.y);
}
float uw_tide(vec2 p) {
    float m = 0.0;
    for (int i = 1; i <= 3; i++) {
        float lvl = undertow_level + 0.22 * float(i) + (fbm2(vec2(p.x * 0.8 + float(i) * 13.0, 1.0)) - 0.5) * 0.5;
        float d = abs(p.y - lvl);
        m += exp(-d * d * 20000.0) * (0.35 - 0.08 * float(i));
    }
    return m * smoothstep(0.35, 0.65, fbm2(p * vec2(4.0, 0.6)));
}

// Apply to a surface. alb/rough/nrm in, out modified. n = world normal.
void undertow_apply(vec3 wp, vec3 n, inout vec3 alb, inout float rough, inout vec3 emis, out float bump) {
    vec2 p = vec2(wp.x + wp.z, wp.y);
    float wet = uw_wet(p);
    float tide = uw_tide(p) * (1.0 - wet);
    float fy = uw_front(p.x);
    float rim = exp(-pow((p.y - fy) * 14.0, 2.0)) * 0.6;
    float mould = smoothstep(0.62, 0.8, fbm2(p * 14.0)) * smoothstep(0.45, 0.0, abs(p.y - fy + 0.05)) * 0.9
                + smoothstep(0.7, 0.85, fbm2(p * 30.0 + 4.0)) * wet * 0.5;
    alb = mix(alb, pow(alb, vec3(2.2)) * 0.8 * vec3(0.9, 1.0, 0.95), wet * 0.85);
    alb = mix(alb, vec3(0.30, 0.27, 0.20), clamp(tide, 0.0, 1.0));
    alb = mix(alb, vec3(0.09, 0.07, 0.04), rim);
    alb = mix(alb, vec3(0.025, 0.035, 0.02), clamp(mould, 0.0, 1.0));
    rough = mix(rough, 0.18, wet);
    bump = (smoothstep(0.55, 0.75, fbm2(p * vec2(9.0, 7.0))) * 0.6) * smoothstep(0.0, 0.3, wet);
    float seam = smoothstep(0.82, 0.95, fbm2(p * vec2(22.0, 3.0))) * wet;
    emis += vec3(0.15, 0.55, 0.55) * seam * 0.08 * (0.7 + 0.3 * sin(dream_time * 2.0 + p.x * 5.0));
}
