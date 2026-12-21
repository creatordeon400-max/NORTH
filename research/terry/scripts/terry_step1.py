import bpy
import bmesh
import math

src = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Base.blend"
out = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Base2.blend"
bpy.ops.wm.open_mainfile(filepath=src)

body = bpy.data.objects["GEO-body_male_realistic"]
head = bpy.data.objects["GEO-head_animation_realistic"]

# Place the body at the origin and the detailed head on top.
body.location = (0.0, 0.0, 0.0)
head.location = (0.0, -0.018, 1.295)

# Remove the body's simple head and eyes.
bpy.ops.object.select_all(action="DESELECT")
body.select_set(True)
bpy.context.view_layer.objects.active = body
bpy.ops.object.mode_set(mode="EDIT")
bm = bmesh.from_edit_mesh(body.data)
for v in bm.verts:
    v.select = v.co.z > 1.45
bmesh.update_edit_mesh(body.data)
bpy.ops.mesh.separate(type="SELECTED")
bpy.ops.object.mode_set(mode="OBJECT")

for obj in list(bpy.data.objects):
    if obj != body and obj.type == "MESH" and obj.name.startswith("GEO-body_male_realistic"):
        bpy.data.objects.remove(obj, do_unlink=True)
for eye in [o for o in bpy.data.objects if o.name.startswith("GEO-body_male_realistic.eye")]:
    bpy.data.objects.remove(eye, do_unlink=True)

# Hide the reference skeleton helpers.
skeleton_coll = bpy.data.collections.get("Skeleton - Realistic")
if skeleton_coll:
    skeleton_coll.hide_render = True
    skeleton_coll.hide_viewport = True

# Hair cap: UV sphere, cut below the hairline and in front of the face.
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1.0, location=(0.0, 0.01, 1.62))
hair = bpy.context.object
hair.name = "Terry_Hair"
hair.scale = (0.165, 0.135, 0.175)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.ops.object.mode_set(mode="EDIT")
bm = bmesh.from_edit_mesh(hair.data)
remove = [v for v in bm.verts if v.co.z < 1.585 or v.co.y < -0.085]
bmesh.ops.delete(bm, geom=remove, context="VERTS")
bmesh.update_edit_mesh(hair.data)
bpy.ops.object.mode_set(mode="OBJECT")
bpy.ops.object.shade_smooth()
bpy.ops.object.modifier_add(type="SOLIDIFY")
hair.modifiers["Solidify"].thickness = 0.006
bpy.ops.object.modifier_add(type="SUBSURF")
hair.modifiers["Subdivision"].levels = 1
hair.modifiers["Subdivision"].render_levels = 1

# Eyebrows.
def make_brow(name, x, side):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, -0.145, 1.635))
    obj = bpy.context.object
    obj.name = name
    obj.scale = (0.055, 0.012, 0.008)
    obj.rotation_euler = (math.radians(-8), math.radians(8 * side), math.radians(-4 * side))
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return obj

brow_l = make_brow("Terry_Brow_L", -0.055, -1)
brow_r = make_brow("Terry_Brow_R", 0.055, 1)

# Materials.
def mat(name, color, rough=0.5, metallic=0.0, spec=0.5):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metallic
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = spec
    return m

skin = mat("Terry_Skin", (0.24, 0.11, 0.06), rough=0.55, spec=0.35)
hair_mat = mat("Terry_Hair_Mat", (0.018, 0.012, 0.009), rough=0.35, spec=0.4)
navy = mat("Terry_Navy", (0.012, 0.035, 0.09), rough=0.75, spec=0.25)
red = mat("Terry_RED", (0.35, 0.005, 0.012), rough=0.55, spec=0.3)
brow_mat = mat("Terry_Brow_Mat", (0.012, 0.008, 0.006), rough=0.45, spec=0.3)
eye_white = mat("Terry_Eye_White", (0.65, 0.58, 0.52), rough=0.25, spec=0.5)
iris_mat = mat("Terry_Iris", (0.10, 0.045, 0.018), rough=0.22, spec=0.6)
pupil_mat = mat("Terry_Pupil", (0.001, 0.001, 0.001), rough=0.15, spec=0.7)

def assign(obj, material):
    if obj is None or obj.type != "MESH":
        return
    obj.data.materials.clear()
    obj.data.materials.append(material)

assign(body, skin)
assign(head, skin)
assign(hair, hair_mat)
assign(brow_l, brow_mat)
assign(brow_r, brow_mat)

for side in ("L", "R"):
    sclera = bpy.data.objects.get(f"GEO-head_animation_realistic.sclera.{side}")
    iris = bpy.data.objects.get(f"GEO-head_animation_realistic.iris.{side}")
    assign(sclera, eye_white)
    assign(iris, iris_mat)
    if sclera and iris:
        world = head.matrix_world @ sclera.location
        bpy.ops.mesh.primitive_uv_sphere_add(
            segments=16, ring_count=8, radius=0.0045,
            location=(world.x, world.y - 0.002, world.z),
        )
        pupil = bpy.context.object
        pupil.name = f"Terry_Pupil.{side}"
        pupil.scale = (1.0, 0.45, 1.0)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        assign(pupil, pupil_mat)

bpy.ops.wm.save_as_mainfile(filepath=out)
print("SAVED", out)
print("BODY_DIMS", tuple(round(v, 3) for v in body.dimensions))
print("HEAD_DIMS", tuple(round(v, 3) for v in head.dimensions))
print("OBJECTS", len(bpy.data.objects))