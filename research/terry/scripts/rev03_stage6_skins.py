import bpy
import os

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"

bpy.ops.wm.open_mainfile(filepath=SRC)
rig = bpy.data.objects.get("Terry_Rig")


def log(*a):
    print("[REV03S]", *a)


def ensure_armature(obj):
    if not obj or obj.type != "MESH":
        return
    if not any(m.type == "ARMATURE" and m.object == rig for m in obj.modifiers):
        m = obj.modifiers.new("Armature", "ARMATURE")
        m.object = rig
    # parent with transform kept so the exporter sees a skinned object
    try:
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        rig.select_set(True)
        bpy.context.view_layer.objects.active = rig
        bpy.ops.object.parent_set(type="OBJECT", keep_transform=True)
        rig.select_set(False)
        obj.select_set(False)
    except Exception as e:
        log("parent failed", obj.name, e)


for n in ("Terry_Hair_Rev", "Terry_Beard_Rev",
          "Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower",
          "Terry_Brow_L_Rev", "Terry_Brow_R_Rev",
          "Terry_Pin", "Terry_Pin_Back"):
    o = bpy.data.objects.get(n)
    ensure_armature(o)
    log("armature ensured", n, [m.type for m in o.modifiers] if o else None)

# catchlight: explicit base color so the GLB never falls back to default white
mat = bpy.data.materials.get("Terry_Catchlight")
if mat and mat.use_nodes:
    bsdf = next((x for x in mat.node_tree.nodes if x.type == "BSDF_PRINCIPLED"), None)
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (1.0, 1.0, 1.0, 1.0)
        log("catchlight base color set")

bpy.ops.wm.save_as_mainfile(filepath=OUT)
log("saved", OUT, os.path.getsize(OUT))
