// SLEEPWALKER ch07 v1.0 Godot 4.7 listing (superseded by Unity URP in v1.1). Kept for the record.
// res://shaders/tether.gdshader
shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, world_vertex_coords;

global uniform vec3  tether_a;          // hand anchor in world space (see 5.4)
global uniform vec3  tether_b;          // Sleeper chest
global uniform float tether_tension;    // 0 slack .. 1 taut (from sim)
global uniform vec3  tether_col;        // state colour, HDR, set by DreamFX
global uniform float dream_time;
uniform float base_radius = 0.006;      // 6 mm core
uniform float min_px = 1.5;             // never thinner than 1.5 px on screen
uniform float halo = 0.0;               // 0 core, 1 halo
uniform float px_to_m_at_1m;            // 2*tan(fov_y/2)/viewport_h, set from the camera script

varying float t;
varying float dist;

vec3 curve(float s) {
    float sag = mix(0.45, 0.03, tether_tension) * length(tether_b - tether_a) * 0.12;
    vec3 p = mix(tether_a, tether_b, s);
    p.y -= sag * 4.0 * s * (1.0 - s);
    // slow standing wave so it never reads as a laser
    float w = 0.04 * (1.0 - tether_tension) * sin(3.14159 * s);
    p.x += w * sin(s * 9.0 + dream_time * 0.7);
    p.y += w * 0.6 * sin(s * 13.0 + dream_time * 0.9);
    return p;
}

void vertex() {
    t = UV.x;
    vec3 p  = curve(t);
    vec3 tg = curve(min(t + 0.01, 1.0)) - curve(max(t - 0.01, 0.0));
    tg *= inversesqrt(max(dot(tg, tg), 1e-10));
    vec3 up = abs(tg.y) > 0.95 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 nx = normalize(cross(up, tg));
    vec3 ny = cross(tg, nx);
    float ang = UV.y * 6.28318;
    vec3 rad = nx * cos(ang) + ny * sin(ang);
    dist = length(CAMERA_POSITION_WORLD - p);
    float r = max(base_radius, min_px * 0.5 * px_to_m_at_1m * dist) * mix(1.0, 3.0, halo);
    VERTEX = p + rad * r;
    NORMAL = rad;
}

void fragment() {
    float facing = abs(dot(normalize(NORMAL), normalize(-VERTEX)));   // view space in fragment()
    float far = clamp(dist / 3.0, 0.0, 1.0);
    float core = halo > 0.5 ? pow(facing, 1.2) : pow(facing, mix(6.0, 0.8, far)) * (1.0 + far);
    float sp = mix(0.35, 1.1, tether_tension), fq = mix(5.0, 11.0, tether_tension);
    float pulse = exp(-pow(fract(t * fq - dream_time * sp) - 0.5, 2.0) * 160.0);  // runs hand -> Sleeper
    float fib = 0.75 + 0.25 * sin(t * 900.0 + dream_time * 9.0 + facing * 4.0);
    float origin = exp(-t * 40.0) * 0.8;                                         // hot where it leaves the hand
    float e = core * fib * (1.0 + 2.5 * pulse) + origin;
    e *= halo > 0.5 ? 0.3 * smoothstep(0.25, 1.5, dist) : 1.0;                  // halo fades near the eye
    e *= smoothstep(1.0, 0.97, t);
    ALBEDO = tether_col * e;
}
