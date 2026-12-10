// SLEEPWALKER ch07 v1.0 Godot 4.7 listing (superseded by Unity URP in v1.1). Kept for the record.
// inside room_surface.gdshader vertex(), after the dream offset
float st;
vec3 off = flesh_field(w0, st);
if (flesh_on > 0.5) {
    vec3 t1 = normalize(cross(NORMAL, abs(NORMAL.y) > 0.9 ? vec3(1,0,0) : vec3(0,1,0)));
    vec3 t2 = cross(NORMAL, t1);
    float e = 0.02, s1, s2;
    vec3 p1 = w0 + t1 * e + flesh_field(w0 + t1 * e, s1);
    vec3 p2 = w0 + t2 * e + flesh_field(w0 + t2 * e, s2);
    vec3 p0 = w0 + off;
    vec3 nn = cross(p1 - p0, p2 - p0);
    float l2 = dot(nn, nn);
    if (l2 > 1e-12) NORMAL = nn * inversesqrt(l2) * sign(dot(nn, NORMAL));
    VERTEX += off;
    flesh_stretch = st;                      // declared as `varying float flesh_stretch;` -> glow in fragment()
}
