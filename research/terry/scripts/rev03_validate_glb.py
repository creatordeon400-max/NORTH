import bpy
import os
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.glb"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\_rev03_glb_check.blend"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
scene = bpy.context.scene


def log(*a):
    print("[GLBCHECK]", *a)


def action_fcurves(act):
    out = []
    if not act:
        return out
    for layer in act.layers:
        for strip in layer.strips:
            for slot in act.slots:
                try:
                    cb = strip.channelbag(slot)
                except Exception:
                    continue
                for fc in cb.fcurves:
                    out.append(fc)
    return out


log("objects", len(bpy.data.objects), "meshes", len(bpy.data.meshes), "materials", len(bpy.data.materials), "actions", len(bpy.data.actions))
log("object names", sorted(o.name for o in bpy.data.objects))
log("actions", sorted(a.name for a in bpy.data.actions))
for a in bpy.data.actions:
    fcs = action_fcurves(a)
    log("ACTION", a.name, "fcurves", len(fcs), "slots", len(a.slots))
    for fc in fcs[:12]:
        pts = [(round(k.co[0], 1), round(k.co[1], 3)) for k in fc.keyframe_points]
        log("  ", fc.data_path, fc.array_index, len(pts), pts[0] if pts else None, pts[-1] if pts else None)

# mesh morph targets / weights
for o in bpy.data.objects:
    if o.type != "MESH" or not o.name.startswith("Terry"):
        continue
    if o.data.shape_keys:
        log("MESH", o.name, "keys", [k.name for k in o.data.shape_keys.key_blocks])
    if o.vertex_groups:
        counts = {}
        for v in o.data.vertices:
            for g in v.groups:
                n = o.vertex_groups[g.group].name
                counts[n] = counts.get(n, 0) + 1
        top = sorted(counts.items(), key=lambda kv: -kv[1])[:4]
        log("WEIGHTS", o.name, top)

# materials base color
for m in bpy.data.materials:
    if not m.use_nodes:
        continue
    bsdf = next((x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED"), None)
    if bsdf:
        log("MAT", m.name, tuple(round(v, 3) for v in bsdf.inputs["Base Color"].default_value[:3]), round(bsdf.inputs["Roughness"].default_value, 3))

# check the imported expression action by assigning it to the relevant objects
# The importer may create one action per animation; find the expression action
expr = None
for a in bpy.data.actions:
    if "Expression" in a.name or "expression" in a.name:
        expr = a
        break
log("EXPR ACTION", expr.name if expr else None)
if expr:
    # assign to head and evaluate shape key values at frames
    head = bpy.data.objects.get("Terry_Head")
    if head and head.data.shape_keys:
        head.data.shape_keys.animation_data.action = expr
        for f in (15, 26, 42, 58, 74, 90):
            scene.frame_set(f)
            log("HEAD FRAME", f, {k.name: round(k.value, 3) for k in head.data.shape_keys.key_blocks if k.name != "Basis"})
    for n in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Brow_L_Rev"):
        o = bpy.data.objects.get(n)
        if o and o.data.shape_keys:
            o.data.shape_keys.animation_data.action = expr
            scene.frame_set(74)
            log("OBJ FRAME 74", n, {k.name: round(k.value, 3) for k in o.data.shape_keys.key_blocks if k.name != "Basis"})

# check eye/brow weights in the GLB
for n in ("Terry_Eye_Sclera.L", "Terry_Brow_L_Rev"):
    o = bpy.data.objects.get(n)
    if o:
        log("OBJ", n, "groups", [g.name for g in o.vertex_groups])
        if o.data.vertices:
            v = o.data.vertices[0]
            log("  v0", [(o.vertex_groups[g.group].name, round(g.weight, 3)) for g in v.groups])
