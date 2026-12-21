import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\source\Terry_Final.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

print("=== TERRY MESHES ===")
for o in sorted(bpy.data.objects, key=lambda x: x.name):
    if o.type != "MESH":
        continue
    if not (o.name.startswith("Terry") or o.name.startswith("GEO-body_male_realistic") or o.name.startswith("GEO-head_animation_realistic")):
        continue
    dims = tuple(round(v, 4) for v in o.dimensions)
    loc = tuple(round(v, 4) for v in o.location)
    mats = [m.name for m in o.data.materials if m]
    print(f"MESH {o.name!r} v={len(o.data.vertices)} p={len(o.data.polygons)} dims={dims} loc={loc} mats={mats}")
    if o.data.shape_keys:
        print("   shape_keys:", [(kb.name, round(kb.slider_min,3), round(kb.slider_max,3)) for kb in o.data.shape_keys.key_blocks])
    if o.modifiers:
        print("   modifiers:", [(m.type, getattr(m, "levels", None), getattr(m, "render_levels", None)) for m in o.modifiers])
    if o.parent:
        print("   parent:", o.parent.name)

print("\n=== TERRY ARMATURE ===")
rig = bpy.data.objects.get("Terry_Rig")
if rig:
    print("bones:", len(rig.data.bones))
    for b in rig.data.bones:
        if any(s in b.name for s in ("Head", "Neck", "Hips", "Hand", "Eye", "Brow", "Jaw")):
            print(f"  {b.name!r} head={tuple(round(v,3) for v in b.head_local)} tail={tuple(round(v,3) for v in b.tail_local)}")

print("\n=== HEAD GEOMETRY ===")
head = bpy.data.objects.get("Terry_Head")
if not head:
    head = bpy.data.objects.get("GEO-head_animation_realistic")
if head:
    xs = [v.co.x for v in head.data.vertices]
    ys = [v.co.y for v in head.data.vertices]
    zs = [v.co.z for v in head.data.vertices]
    print("head name:", head.name, "verts:", len(head.data.vertices))
    print("x", round(min(xs), 4), round(max(xs), 4))
    print("y", round(min(ys), 4), round(max(ys), 4))
    print("z", round(min(zs), 4), round(max(zs), 4))
    bands = [(1.45, 1.50), (1.50, 1.55), (1.55, 1.60), (1.60, 1.65), (1.65, 1.70)]
    for lo, hi in bands:
        sel = [v.co for v in head.data.vertices if lo <= v.co.z < hi]
        if sel:
            print(f"z[{lo},{hi}) n={len(sel)} x=({min(p.x for p in sel):.3f},{max(p.x for p in sel):.3f}) y=({min(p.y for p in sel):.3f},{max(p.y for p in sel):.3f})")

print("\n=== EYE OBJECTS ===")
for o in bpy.data.objects:
    if o.type == "MESH" and ("eye" in o.name.lower() or "iris" in o.name.lower() or "pupil" in o.name.lower()):
        print(o.name, tuple(round(v,4) for v in o.dimensions), tuple(round(v,4) for v in o.location))

print("\n=== MATERIALS ===")
for m in bpy.data.materials:
    print(m.name, "nodes:", m.use_nodes)
    if m.use_nodes and m.node_tree:
        for n in m.node_tree.nodes:
            if n.type == "BSDF_PRINCIPLED":
                vals = {}
                for k in n.inputs:
                    if k.name in ("Base Color","Roughness","Metallic","Subsurface Weight","Subsurface Radius","Sheen Weight","Specular IOR Level","Coat Weight"):
                        try:
                            vals[k.name] = tuple(round(v,3) for v in k.default_value) if hasattr(k.default_value, "__len__") else round(k.default_value,3)
                        except Exception:
                            pass
                print("  ", vals)
