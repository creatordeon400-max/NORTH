import bpy, json
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend")
rig = bpy.data.objects["Terry_Rig"]
out = {}
# find Idle action and frames
ad = rig.animation_data
tracks = []
for t in ad.nla_tracks:
    for s in t.strips:
        tracks.append((t.name, s.action.name if s.action else None, s.frame_start, s.frame_end))
out["tracks"] = tracks
# evaluate Idle at frames 1, 10, 20, 30, 40
for t in ad.nla_tracks:
    if t.name != "Idle":
        continue
    for s in t.strips:
        action = s.action
        for f in (1, 10, 20, 30, 40):
            if f < s.frame_start or f > s.frame_end:
                continue
            # temporary: set frame and evaluate
            bpy.context.scene.frame_set(f)
            row = {"frame": f}
            for bn in ("mixamorigLeftArm", "mixamorigRightArm", "mixamorigLeftShoulder", "mixamorigRightShoulder", "mixamorigHead", "mixamorigJaw"):
                pb = rig.pose.bones.get(bn)
                if pb:
                    row[bn] = [round(x, 4) for x in pb.rotation_euler] if pb.rotation_mode == "XYZ" else list(pb.rotation_quaternion)
            out.setdefault("idle_frames", []).append(row)
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))