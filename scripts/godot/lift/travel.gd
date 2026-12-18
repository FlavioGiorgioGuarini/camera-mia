# Run from the repository root with Godot 4.8:
# godot --headless --path scripts/godot/lift --fixed-fps 240 --script travel.gd
# Append -- --write to regenerate the checked-in JSON. No door timing is baked.
extends SceneTree

const HZ := 240
const FPS := 30
const HEIGHT := 15.0
const RUN := 3.4
const OMEGA := 14.0 # rad/s
const DAMPING := 0.35 # fraction of critical damping
const OUTPUT := "../../../src/lib/crossing/rome-lift-travel.json"
const BACKEND := "physics/3d/physics_engine"

var load_body := RigidBody3D.new()
var tick := 0
var y: Array[int] = []

func _initialize() -> void:
	if ProjectSettings.get_setting_with_override(BACKEND) != "Jolt Physics" or Engine.physics_ticks_per_second != HZ:
		push_error("Run travel.gd in scripts/godot/lift with Jolt Physics at 240 Hz.")
		quit(1)
		return
	# Measure the suspension travel in the accelerating cabin frame, relative
	# to the static equilibrium of the loaded floor. Jolt integrates the load
	# and its linear damping. The spring below acts along the vertical axis.
	load_body.mass = 80.0
	load_body.gravity_scale = 0.0
	load_body.can_sleep = false
	load_body.linear_damp_mode = RigidBody3D.DAMP_MODE_REPLACE
	load_body.linear_damp = 2.0 * OMEGA * DAMPING
	var collider := CollisionShape3D.new()
	collider.shape = BoxShape3D.new()
	load_body.add_child(collider)
	root.add_child(load_body)

func _physics_process(_dt: float) -> bool:
	var u := minf(tick / (HZ * RUN), 1.0)
	# Quintic shaft motion with zero velocity and acceleration at both ends.
	var shaft := HEIGHT * (1.0 - u * u * u * (10.0 - 15.0 * u + 6.0 * u * u))
	var acceleration := -60.0 * HEIGHT * u * (1.0 - u) * (1.0 - 2.0 * u) / (RUN * RUN)
	var offset := load_body.position.y
	if tick == HZ:
		var velocity: Vector3 = PhysicsServer3D.body_get_state(load_body.get_rid(), PhysicsServer3D.BODY_STATE_LINEAR_VELOCITY)
		if absf(velocity.y) < 0.001:
			push_error("No motion from the physics server.")
			quit(1)
			return false
		print("Suspended load at 1 s: ", velocity.y, " m/s relative to cabin")
	if (tick * FPS) % HZ == 0:
		y.append(roundi(1000.0 * (shaft + offset)))
	if tick == 4 * HZ:
		quit(finish())
		return false
	var force := -load_body.mass * (acceleration + OMEGA * OMEGA * offset)
	load_body.apply_central_force(Vector3.UP * force)
	tick += 1
	return false

func finish() -> int:
	# An inactive physics server gives a flat landing. Require a small
	# compression and rebound, then a stationary final pair of frames.
	var bottom := y.min() as int
	var rebound := y.slice(y.find(bottom)).max() as int
	if y.size() != 121 or y[0] != 15000 or y[-1] != 0 or y[-2] != 0 or bottom <= -18 or bottom >= 0 or rebound <= 0 or rebound >= -bottom:
		push_error("Invalid motion or missing physics response: " + str(y))
		return 1
	var path := ProjectSettings.globalize_path("res://").path_join(OUTPUT).simplify_path()
	var text := JSON.stringify({"y": y}) + "\n"
	if OS.get_cmdline_user_args().has("--write"):
		var file := FileAccess.open(path, FileAccess.WRITE)
		if not file:
			push_error("Could not write " + path)
			return 1
		file.store_string(text)
		file.close()
	if not FileAccess.file_exists(path) or FileAccess.get_file_as_string(path) != text:
		push_error("Travel samples differ. Re-run with -- --write to refresh.")
		return 1
	print(PhysicsServer3D.get_class(), " / ", ProjectSettings.get_setting_with_override(BACKEND),
		" at ", HZ, " Hz, ", y.size(), " samples, settling ", bottom, " / +", rebound, " mm")
	return 0
