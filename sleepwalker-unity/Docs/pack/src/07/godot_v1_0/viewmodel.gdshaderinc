// SLEEPWALKER ch07 v1.0 Godot 4.7 listing (superseded by Unity URP in v1.1). Kept for the record.
// res://shaders/inc/viewmodel.gdshaderinc   (included by hand, sleeve, weapon materials)
global uniform mat4 vm_projection;   // 70° horizontal, same aspect, near 0.01, far 10 (set by the camera script)
void viewmodel_vertex(inout vec4 position, mat4 modelview, vec3 vertex) {
    vec4 clip = vm_projection * (modelview * vec4(vertex, 1.0));
    // Reversed Z (Godot 4.3+): 1 = near. Squash the hand's depth into [0.95, 1.0]:
    // nothing in the world can come between the eye and the hand except geometry closer than ~5 cm.
    clip.z = (0.95 + 0.05 * (clip.z / clip.w)) * clip.w;
    position = clip;
}
// In the hand shader:  void vertex() { viewmodel_vertex(POSITION, MODELVIEW_MATRIX, VERTEX); }
