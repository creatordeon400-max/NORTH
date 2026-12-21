import bpy, json
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend")

def bsdf(name):
    m = bpy.data.materials.get(name)
    if not m or not m.use_nodes:
        return None
    return next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)

out = {}
for name, base, rough, sheen in (
    ("Terry_Navy", (0.006, 0.018, 0.060), 0.78, 0.28),
    ("Terry_Navy_Placket", (0.008, 0.024, 0.075), 0.76, 0.28),
    ("Terry_Navy_Pocket", (0.009, 0.028, 0.085), 0.77, 0.28),
    ("Terry_Navy_Seam", (0.005, 0.015, 0.050), 0.82, 0.22),
):
    b = bsdf(name)
    if b is None:
        out[name] = "missing"
        continue
    b.inputs["Base Color"].default_value = (*base, 1.0)
    b.inputs["Roughness"].default_value = rough
    if "Sheen Weight" in b.inputs:
        b.inputs["Sheen Weight"].default_value = sheen
    out[name] = {"base": base, "rough": rough, "sheen": sheen}
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))
bpy.ops.wm.save_as_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend")