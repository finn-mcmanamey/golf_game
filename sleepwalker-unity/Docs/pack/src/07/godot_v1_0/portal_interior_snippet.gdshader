// SLEEPWALKER ch07 v1.0 Godot 4.7 listing (superseded by Unity URP in v1.1). Kept for the record.
// interior materials of the "bigger" room: only draw through the mask
shader_type spatial;
render_mode depth_draw_always;      // drawn in the transparent pass with ALPHA = 1 so stencil can be read
stencil_mode read, compare_equal, 1;
#include "res://shaders/inc/noise.gdshaderinc"
#include "res://shaders/inc/dream.gdshaderinc"
// ... same body as room_surface.gdshader, then:
// ALPHA = 1.0;
