import bpy, json
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend")
scene = bpy.context.scene
out = {"materials": [], "objects": {}, "scene": {}, "world": None}
for m in bpy.data.materials:
    d = {"name": m.name, "use_nodes": m.use_nodes, "diffuse_color": list(m.diffuse_color), "rough": m.roughness, "metallic": m.metallic, "nodes": []}
    if m.use_nodes and m.node_tree:
        for n in m.node_tree.nodes:
            if n.type == "BSDF_PRINCIPLED":
                def g(name, default=None):
                    return n.inputs[name].default_value if name in n.inputs else default
                d["nodes"].append({
                    "base": tuple(round(x,4) for x in g("Base Color")),
                    "rough": g("Roughness"), "metallic": g("Metallic"),
                    "ior": g("IOR"), "sss": g("Subsurface Weight"),
                    "spec": g("Specular IOR Level"),
                    "tex": [i.name for i in n.inputs if i.type == "TEX_IMAGE"],
                    "links": [(l.from_node.name, l.from_socket.name, l.to_node.name, l.to_socket.name) for l in m.node_tree.links if l.to_node == n and l.to_socket.name in ("Base Color","Roughness","Subsurface Weight")],
                })
    out["materials"].append(d)
for o in bpy.data.objects:
    if o.type != "MESH" or not o.name.startswith("Terry"):
        continue
    me = o.data
    d = {"name": o.name, "verts": len(me.vertices), "polys": len(me.polygons), "mats": [m.name if m else None for m in me.materials], "mods": [m.type for m in o.modifiers], "shape_keys": []}
    if me.shape_keys:
        d["shape_keys"] = [(kb.name, round(kb.value,3)) for kb in me.shape_keys.key_blocks]
    if o.data.uv_layers:
        d["uvs"] = [u.name for u in o.data.uv_layers]
    if o.vertex_groups:
        d["vgroups"] = len(o.vertex_groups)
    out["objects"][o.name] = d
out["scene"] = {"engine": scene.render.engine, "res": [scene.render.resolution_x, scene.render.resolution_y], "fps": scene.render.fps, "frame_start": scene.frame_start, "frame_end": scene.frame_end}
out["world"] = {"name": scene.world.name if scene.world else None}
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))