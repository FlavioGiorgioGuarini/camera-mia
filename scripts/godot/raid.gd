# Mars VI. Author in metres on the temple floor (X, Z).
# Run with Godot --headless --script scripts/godot/raid.gd from the repository root.
extends SceneTree

const ARENA := 4.5
const CORE := 0.27
const STEPS := 24
const HZ := 120
const BPM := 170

# Endpoints of the illuminated segment at normalized sweep time u.
# A coincident pair is a focused strike. Zero offset for the aimed salvo is
# replaced with the pilot's position when the warning starts.
func axes(wave:int, u:float) -> Array:
	var a := smoothstep(0.0,1.0,u)
	var x := lerpf(-4.4,4.4,a)
	match wave:
		0: return [[0,-4.4,0,4.4,0.94]]
		1: return [[-4.4,x*0.68,1.55,x*0.68,0.58]]
		2: return [[x,-3.9,x,-1.15,0.54],[x,1.15,x,3.9,0.54],[0,0,0,0,0.92]]
		3: return [[0,0,0,0,1.52],[-2.8,-1.2,-2.8,-1.2,0.98],[2.8,1.2,2.8,1.2,0.98]]
		4:
			var v := Vector2.RIGHT.rotated(PI*(a*0.70-0.18))*4.4
			return [[-v.x,-v.y,v.x,v.y,0.58]]
		5: return [[-x,0.68*x,-x,0.68*x,1.03],[x,0.68*x,x,0.68*x,1.03],[0,0,0,0,0.78]]
		6:
			var v := Vector2.RIGHT.rotated(a*PI*0.54)
			var n := v.orthogonal()*1.8
			var l := v*3.86
			return [[n.x-l.x,n.y-l.y,n.x+l.x,n.y+l.y,0.64],[-n.x-l.x,-n.y-l.y,-n.x+l.x,-n.y+l.y,0.64],[0,0,0,0,1.1]]
		_:
			var result := []
			for i in 3:
				var p := Vector2.RIGHT.rotated(i*TAU/3+a*PI*0.5)*4.48
				result.append([0,0,p.x,p.y,0.51])
			return result

func _init() -> void:
	var waves := []
	var checks := []
	for i in 8:
		var frames := []
		for step in STEPS+1:
			var segments := axes(i,float(step)/STEPS)
			var encoded := []
			for row in segments:
				for v in row: encoded.append(roundi(v*1000.0))
			frames.append(encoded)
			# Golden samples from Godot geometry. Include safe and hazardous points.
			for j in 9:
				var q := Vector2((j%3-1)*2.65,(floori(j/3.0)-1)*2.65)
				var clearance := INF
				for row in segments:
					var v := Vector2(row[0],row[1])
					var end := Vector2(row[2],row[3])
					var near := v if v == end else Geometry2D.get_closest_point_to_segment(q,v,end)
					clearance=minf(clearance,q.distance_to(near)-row[4]-CORE)
				checks.append(roundi(clearance*1000.0))
		waves.append({"aim":i==3,"frames":frames})
	var beat := HZ*60.0/BPM
	var payload := {"radius":ARENA,"core":CORE,"bpm":BPM,"waves":waves,"hz":HZ,
		"warn":roundi(5*beat),"fire":roundi(4*beat),"settle":roundi(beat),
		"guard":roundi(1.35*beat),"recharge":roundi(5.5*beat)}
	var args := OS.get_cmdline_user_args()
	var text := JSON.stringify(payload)+"\n"
	if args.has("--write"):
		var file := FileAccess.open("src/lib/crossing/raid-patterns.json",FileAccess.WRITE)
		if not file:
			printerr("Run from the camera-mia root")
			quit(1)
			return
		file.store_string(text)
		file.close()
	elif text != FileAccess.get_file_as_string("src/lib/crossing/raid-patterns.json"):
		printerr("Trajectory data out of date")
		quit(1)
		return
	if args.has("--samples"):
		print("CLEARANCE ",JSON.stringify(checks))
	print("Mars VI • 8 waves, ", checks.size(), " checks")
	quit()
