import bpy, json, math
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend")
scene = bpy.context.scene
out = {"engine": scene.render.engine, "res": [scene.render.resolution_x, scene.render.resolution_y], "objects": [], "materials": [], "shape_keys": {}, "armature": None}
for o in bpy.data.objects:
    entry = {"name": o.name, "type": o.type, "parent": o.parent.name if o.parent else None}
    if o.type == "MESH":
        me = o.data
        entry.update(verts=len(me.vertices), polys=len(me.polygons), mods=[m.type for m in o.modifiers], mats=[m.name if m else None for m in me.materials])
        if me.shape_keys:
            entry["shape_keys"] = [kb.name for kb in me.shape_keys.key_blocks]
        if o.data.uv_layers:
            entry["uvs"] = [u.name for u in o.data.uv_layers]
    if o.type == "ARMATURE":
        out["armature"] = {"name": o.name, "bones": [b.name for b in o.data.bones], "pose_bones": [b.name for b in o.pose.bones]}
    out["objects"].append(entry)
for m in bpy.data.materials:
    nodes = []
    if m.use_nodes and m.node_tree:
        for n in m.node_tree.nodes:
            if n.type == "BSDF_PRINCIPLED":
                nodes.append({"base": tuple(round(x,3) for x in n.inputs["Base Color"].default_value) if "Base Color" in n.inputs else None,
                              "rough": n.inputs["Roughness"].default_value if "Roughness" in n.inputs else None,
                              "tex": [i.name for i in n.inputs if i.type == "TEX_IMAGE"]})
    out["materials"].append({"name": m.name, "nodes": nodes})
print(json.dumps(out, indent=1, default=str))