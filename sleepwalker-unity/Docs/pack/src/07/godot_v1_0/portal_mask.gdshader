// SLEEPWALKER ch07 v1.0 Godot 4.7 listing (superseded by Unity URP in v1.1). Kept for the record.
// res://shaders/portal_mask.gdshader : the wardrobe's door opening (an invisible quad)
shader_type spatial;
render_mode unshaded, depth_draw_never, cull_back;
stencil_mode write, compare_always, 1;
void fragment() { ALBEDO = vec3(0.0); ALPHA = 0.0; }
