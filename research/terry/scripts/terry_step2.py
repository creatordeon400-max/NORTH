import bpy
import bmesh

src = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Base2.blend"
out = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Base3.blend"
bpy.ops.wm.open_mainfile(filepath=src)

body = bpy.data.objects["GEO-body_male_realistic"]
head = bpy.data.objects["GEO-head_animation_realistic"]

# Separate the body's head (faces touching z > 1.45) and delete it.
before = set(bpy.data.objects)
bpy.ops.object.select_all(action="DESELECT")
body.select_set(True)
bpy.context.view_layer.objects.active = body
bpy.ops.object.mode_set(mode="EDIT")
bm = bmesh.from_edit_mesh(body.data)
bm.faces.ensure_lookup_table()
for f in bm.faces:
    f.select = any(v.co.z > 1.45 for v in f.verts)
bmesh.update_edit_mesh(body.data)
bpy.ops.mesh.separate(type="SELECTED")
bpy.ops.object.mode_set(mode="OBJECT")
for obj in [o for o in bpy.data.objects if o not in before]:
    if obj.type == "MESH":
        bpy.data.objects.remove(obj, do_unlink=True)

# Remove old misplaced pupils and rebuild at the eye sclera world positions.
for name in ("Terry_Pupil.L", "Terry_Pupil.R"):
    obj = bpy.data.objects.get(name)
    if obj:
        bpy.data.objects.remove(obj, do_unlink=True)

for side in ("L", "R"):
    sclera = bpy.data.objects.get(f"GEO-head_animation_realistic.sclera.{side}")
    if not sclera:
        continue
    world = sclera.matrix_world.translation
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=16, ring_count=8, radius=0.0045,
        location=(world.x, world.y - 0.002, world.z),
    )
    pupil = bpy.context.object
    pupil.name = f"Terry_Pupil.{side}"
    pupil.scale = (1.0, 0.45, 1.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mat = bpy.data.materials.get("Terry_Pupil")
    pupil.data.materials.clear()
    pupil.data.materials.append(mat)
    pupil.parent = head
    pupil.matrix_parent_inverse = head.matrix_world.inverted()

bpy.ops.wm.save_as_mainfile(filepath=out)
print("SAVED", out)
print("BODY_BOUNDS")
obj = body
pts = [obj.matrix_world @ __import__("mathutils").Vector(c) for c in obj.bound_box]
print([round(min(p[i] for p in pts), 3) for i in range(3)], [round(max(p[i] for p in pts), 3) for i in range(3)])
print("OBJECTS", len(bpy.data.objects))