import bpy
import bmesh
import math
from mathutils import Vector

src = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Base3.blend"
out = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Outfit.blend"
bpy.ops.wm.open_mainfile(filepath=src)

body = bpy.data.objects["GEO-body_male_realistic"]
head = bpy.data.objects["GEO-head_animation_realistic"]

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

navy = mat("Terry_Navy", (0.012, 0.035, 0.09), rough=0.75, spec=0.25)
red = mat("Terry_RED", (0.35, 0.005, 0.012), rough=0.55, spec=0.3)
dark = mat("Terry_Dark", (0.006, 0.008, 0.012), rough=0.8, spec=0.15)

# Clothing shell: duplicate body, keep torso/legs/upper arms.
clothing = body.copy()
clothing.data = body.data.copy()
clothing.name = "Terry_Clothing"
bpy.context.scene.collection.objects.link(clothing)

bpy.ops.object.select_all(action="DESELECT")
clothing.select_set(True)
bpy.context.view_layer.objects.active = clothing
clothing.data.materials.clear()
clothing.data.materials.append(navy)
clothing.active_material_index = 0

bpy.ops.object.mode_set(mode="EDIT")
bm = bmesh.from_edit_mesh(clothing.data)
bm.faces.ensure_lookup_table()
for f in bm.faces:
    c = f.calc_center_median()
    x, y, z = c.x, c.y, c.z
    torso = abs(x) < 0.25 and 0.82 < z < 1.45 and abs(y) < 0.24
    legs = z < 0.95 and abs(x) < 0.26
    upper_arm = abs(x) > 0.25 and 1.0 < z < 1.45
    region = torso or legs or upper_arm
    f.material_index = 0
    f.select = region
bmesh.ops.delete(bm, geom=[f for f in bm.faces if not f.select], context="FACES")
bm.normal_update()
bmesh.update_edit_mesh(clothing.data)
bpy.ops.object.mode_set(mode="OBJECT")

# Slight offset and shell.
clothing.scale = (1.015, 1.015, 1.015)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
bpy.ops.object.shade_smooth()
bpy.ops.object.modifier_add(type="SOLIDIFY")
clothing.modifiers["Solidify"].thickness = 0.006
bpy.ops.object.modifier_add(type="SUBSURF")
clothing.modifiers["Subdivision"].levels = 1
clothing.modifiers["Subdivision"].render_levels = 1

# Collar.
bpy.ops.mesh.primitive_torus_add(major_radius=0.10, minor_radius=0.012, major_segments=32, minor_segments=8, location=(0.0, 0.0, 1.40))
collar = bpy.context.object
collar.name = "Terry_Collar"
collar.data.materials.clear()
collar.data.materials.append(navy)

# Red pin and dark backing.
bpy.ops.mesh.primitive_cylinder_add(radius=0.022, depth=0.004, location=(0.0, -0.187, 1.30), rotation=(math.radians(90), 0, 0))
pin_back = bpy.context.object
pin_back.name = "Terry_Pin_Back"
pin_back.data.materials.clear()
pin_back.data.materials.append(dark)

bpy.ops.mesh.primitive_cylinder_add(radius=0.017, depth=0.006, location=(0.0, -0.192, 1.30), rotation=(math.radians(90), 0, 0))
pin = bpy.context.object
pin.name = "Terry_Pin"
pin.data.materials.clear()
pin.data.materials.append(red)

# Shoes.
for side, x in (("L", -0.14), ("R", 0.14)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, -0.02, 0.05))
    shoe = bpy.context.object
    shoe.name = f"Terry_Shoe.{side}"
    shoe.scale = (0.09, 0.18, 0.10)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    shoe.data.materials.clear()
    shoe.data.materials.append(dark)

bpy.ops.wm.save_as_mainfile(filepath=out)
print("SAVED", out)
print("OBJECTS", len(bpy.data.objects))
for name in ["Terry_Clothing", "Terry_Collar", "Terry_Pin", "Terry_Shoe.L", "Terry_Shoe.R"]:
    obj = bpy.data.objects.get(name)
    if obj:
        print(name, "verts", len(obj.data.vertices), "dims", tuple(round(v, 3) for v in obj.dimensions))