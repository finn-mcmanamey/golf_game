# SLEEPWALKER ch07 v1.0 Godot listing (superseded in v1.1). Kept for the record.
# DreamFX.gd, every frame after the hand animation updates
var cam := get_viewport().get_camera_3d()
var h_view := cam.global_transform.affine_inverse() * hand_socket.global_position
var clip := vm_projection * Vector4(h_view.x, h_view.y, h_view.z, 1.0)
var ndc := Vector2(clip.x, clip.y) / clip.w
# un-project with the WORLD projection at the same view depth
var world_proj := cam.get_camera_projection()
var ray_view := world_proj.inverse() * Vector4(ndc.x, ndc.y, 0.5, 1.0)
var dir_view := Vector3(ray_view.x, ray_view.y, ray_view.z) / ray_view.w
var anchor_view := dir_view * (h_view.z / dir_view.z)
RenderingServer.global_shader_parameter_set("tether_a", cam.global_transform * anchor_view)
