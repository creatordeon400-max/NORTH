import bpy
import bmesh
import math
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
rig = bpy.data.objects.get("Terry_Rig")
head = bpy.data.objects.get("Terry_Head")
body = bpy.data.objects.get("Terry_Body")
cloth = bpy.data.objects.get("Terry_Clothing")

HEAD_LOC = head.location.copy()
HEAD_SCALE = head.scale.copy()


def gauss(v, c, w):
    return math.exp(-0.5 * ((v - c) / w) ** 2)


def head_delta(p):
    """p = world-space head point. Returns world-space delta."""
    x, y, z = p
    d = Vector((0.0, 0.0, 0.0))
    ax = abs(x)
    # jaw width
    if 1.415 < z < 1.495 and 0.065 < ax < 0.145:
        f = gauss(ax, 0.105, 0.035) * gauss(z, 1.455, 0.022)
        d.x += math.copysign(0.0018 * f, x)
    # chin projection
    if z > 1.445 and z < 1.500 and ax < 0.055 and y < -0.095:
        f = gauss(z, 1.472, 0.020) * (1.0 - ax / 0.055)
        d.y -= 0.0018 * f
    # cheekbone volume
    if 1.485 < z < 1.555 and 0.045 < ax < 0.115 and y < -0.075:
        f = gauss(z, 1.520, 0.026) * gauss(ax, 0.075, 0.028)
        d.y -= 0.0012 * f
    # nose bridge/tip
    if ax < 0.026 and 1.515 < z < 1.585 and y < -0.135:
        f = gauss(z, 1.552, 0.024) * (1.0 - ax / 0.026)
        d.y -= 0.0012 * f
    # nostril wings
    if 0.024 < ax < 0.052 and 1.492 < z < 1.528 and y < -0.135:
        f = gauss(z, 1.508, 0.012) * gauss(ax, 0.038, 0.010)
        d.x += math.copysign(0.0008 * f, x)
        d.y -= 0.0006 * f
    # lips: plump the front lip surface only
    if 1.492 < z < 1.532 and ax < 0.056 and y < -0.145:
        f = gauss(z, 1.512, 0.018) * (1.0 - ax / 0.056)
        d.y -= 0.0014 * f
    # brow ridge: subtle
    if ax < 0.105 and 1.595 < z < 1.648 and y < -0.075:
        f = gauss(z, 1.625, 0.022)
        d.y -= 0.0006 * f
    return d


def apply_head_deltas():
    kb = head.data.shape_keys.key_blocks if head.data.shape_keys else None
    for i, v in enumerate(head.data.vertices):
        p_world = HEAD_SCALE * v.co + HEAD_LOC
        d = head_delta(p_world)
        if d.length < 1e-9:
            continue
        d_local = d / HEAD_SCALE.x
        v.co += d_local
        if kb:
            for k in kb:
                k.data[i].co += d_local


apply_head_deltas()


def smooth(obj, angle=40):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.normal_update()
    thresh = math.radians(angle)
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        if len(e.link_faces) == 2:
            e.smooth = e.calc_face_angle(0.0) <= thresh
        else:
            e.smooth = False
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


smooth(head, 38)
smooth(body, 40)
smooth(cloth, 40)

print("HEAD smooth polys", sum(1 for p in head.data.polygons if p.use_smooth), "of", len(head.data.polygons))


# ---------- skin material ----------
mat = bpy.data.materials.get("Terry_Skin")
if mat is None:
    mat = bpy.data.materials.new("Terry_Skin")
mat.use_nodes = True
nt = mat.node_tree
for n in list(nt.nodes):
    nt.nodes.remove(n)
out = nt.nodes.new("ShaderNodeOutputMaterial")
bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

tc = nt.nodes.new("ShaderNodeTexCoord")
noise_col = nt.nodes.new("ShaderNodeTexNoise")
noise_col.inputs["Scale"].default_value = 7.0
noise_col.inputs["Detail"].default_value = 5.0
noise_col.inputs["Roughness"].default_value = 0.55
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.34
ramp.color_ramp.elements[0].color = (0.185, 0.082, 0.040, 1.0)
ramp.color_ramp.elements[1].position = 0.68
ramp.color_ramp.elements[1].color = (0.305, 0.150, 0.082, 1.0)
nt.links.new(tc.outputs["Generated"], noise_col.inputs["Vector"])
nt.links.new(noise_col.outputs["Fac"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])

noise_bump = nt.nodes.new("ShaderNodeTexNoise")
noise_bump.inputs["Scale"].default_value = 130.0
noise_bump.inputs["Detail"].default_value = 2.0
noise_bump.inputs["Roughness"].default_value = 0.6
bump = nt.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = 0.09
bump.inputs["Distance"].default_value = 0.0009
nt.links.new(tc.outputs["Generated"], noise_bump.inputs["Vector"])
nt.links.new(noise_bump.outputs["Fac"], bump.inputs["Height"])
nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

bsdf.inputs["Roughness"].default_value = 0.49
bsdf.inputs["Metallic"].default_value = 0.0
if "Subsurface Weight" in bsdf.inputs:
    bsdf.inputs["Subsurface Weight"].default_value = 0.13
if "Subsurface Radius" in bsdf.inputs:
    bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.42, 0.26)
if "Subsurface Scale" in bsdf.inputs:
    bsdf.inputs["Subsurface Scale"].default_value = 0.022
if "Specular IOR Level" in bsdf.inputs:
    bsdf.inputs["Specular IOR Level"].default_value = 0.5
if "Sheen Weight" in bsdf.inputs:
    bsdf.inputs["Sheen Weight"].default_value = 0.10
if "Sheen Roughness" in bsdf.inputs:
    bsdf.inputs["Sheen Roughness"].default_value = 0.5
mat.diffuse_color = (0.26, 0.12, 0.065, 1.0)

print("SKIN material updated")


# ---------- pin: move onto the left chest ----------
pin = bpy.data.objects.get("Terry_Pin")
pin_back = bpy.data.objects.get("Terry_Pin_Back")
if pin:
    pin.location = (-0.055, -0.1280, 1.300)
if pin_back:
    pin_back.location = (-0.055, -0.1232, 1.300)


# ---------- collar ----------
old_collar = bpy.data.objects.get("Terry_Collar")
if old_collar:
    bpy.data.objects.remove(old_collar, do_unlink=True)


def make_collar():
    nu, nv = 72, 16
    verts = []
    faces_out = []
    faces_in = []
    # outer surface
    for j in range(nv + 1):
        v = j / nv
        for i in range(nu):
            a = 2 * math.pi * i / nu
            front = math.exp(-0.5 * ((a + math.pi / 2) / 0.75) ** 2)
            r_out = 0.099 + 0.012 * front + 0.004 * v
            z = 1.388 + 0.068 * v - 0.020 * front * (1 - v)
            verts.append((r_out * math.cos(a), r_out * math.sin(a), z))
    # inner surface
    base = len(verts)
    for j in range(nv + 1):
        v = j / nv
        for i in range(nu):
            a = 2 * math.pi * i / nu
            front = math.exp(-0.5 * ((a + math.pi / 2) / 0.75) ** 2)
            r_in = 0.089 + 0.003 * v + 0.006 * front
            z = 1.388 + 0.068 * v - 0.020 * front * (1 - v)
            verts.append((r_in * math.cos(a), r_in * math.sin(a), z))
    for j in range(nv):
        for i in range(nu):
            i2 = (i + 1) % nu
            a0 = j * nu + i
            a1 = j * nu + i2
            b0 = base + j * nu + i
            b1 = base + j * nu + i2
            faces_out.append((a0, a1, b1, b0))
            faces_in.append((b0, b1, a1, a0))
    # rims
    for i in range(nu):
        i2 = (i + 1) % nu
        faces_out.append((i, base + i, base + i2, i2))
        top0 = nv * nu + i
        top1 = nv * nu + i2
        faces_out.append((top0, top1, base + nv * nu + i2, base + nv * nu + i))
    me = bpy.data.meshes.new("Terry_Collar_Rev_Mesh")
    me.from_pydata(verts, [], faces_out + faces_in)
    me.validate()
    me.update()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new("Terry_Collar_Rev", me)
    scene.collection.objects.link(o)
    return o


collar = make_collar()
collar.data.materials.append(bpy.data.materials.get("Terry_Navy"))
# smooth + weighted to neck
bpy.ops.object.select_all(action="DESELECT")
collar.select_set(True)
bpy.context.view_layer.objects.active = collar
bpy.ops.object.shade_auto_smooth(angle=math.radians(70))
for m in list(collar.modifiers):
    if m.type == "NODES" or "Smooth" in m.name:
        bpy.ops.object.modifier_apply(modifier=m.name)
collar.select_set(False)
vg = collar.vertex_groups.get("mixamorigNeck") or collar.vertex_groups.new(name="mixamorigNeck")
vg.add(list(range(len(collar.data.vertices))), 1.0, "REPLACE")
mod = collar.modifiers.new("Armature", "ARMATURE")
mod.object = rig

# red piping along the collar top edge
cu = 72
pts = []
for i in range(cu):
    a = 2 * math.pi * i / cu
    front = math.exp(-0.5 * ((a + math.pi / 2) / 0.75) ** 2)
    r = 0.099 + 0.012 * front + 0.004
    z = 1.388 + 0.068 - 0.020 * front * 0
    pts.append((r * math.cos(a), r * math.sin(a), z))
cu_obj = bpy.data.curves.new("Terry_CollarPiping_Curve", "CURVE")
cu_obj.dimensions = "3D"
cu_obj.bevel_depth = 0.0016
cu_obj.bevel_resolution = 2
sp = cu_obj.splines.new("POLY")
sp.points.add(cu - 1)
for i, p in enumerate(pts):
    sp.points[i].co = (p[0], p[1], p[2], 1.0)
pipe = bpy.data.objects.new("Terry_CollarPiping_Rev", cu_obj)
scene.collection.objects.link(pipe)
bpy.ops.object.select_all(action="DESELECT")
pipe.select_set(True)
bpy.context.view_layer.objects.active = pipe
bpy.ops.object.convert(target="MESH")
pipe = bpy.context.object
if pipe.type != "MESH":
    raise RuntimeError("Collar piping conversion failed")
pipe.data.materials.append(bpy.data.materials.get("Terry_RED"))
vg = pipe.vertex_groups.get("mixamorigNeck") or pipe.vertex_groups.new(name="mixamorigNeck")
vg.add(list(range(len(pipe.data.vertices))), 1.0, "REPLACE")
mod = pipe.modifiers.new("Armature", "ARMATURE")
mod.object = rig

# ---------- placket ----------
def front_y(z):
    pts = [(1.24, -0.1448), (1.28, -0.1336), (1.30, -0.1242), (1.32, -0.1134), (1.36, -0.0899), (1.40, -0.0675)]
    if z <= pts[0][0]:
        return pts[0][1]
    if z >= pts[-1][0]:
        return pts[-1][1]
    for (z0, y0), (z1, y1) in zip(pts, pts[1:]):
        if z0 <= z <= z1:
            t = (z - z0) / (z1 - z0)
            return y0 + (y1 - y0) * t
    return pts[-1][1]


nu, nv = 10, 20
verts = []
faces = []
for j in range(nv + 1):
    v = j / nv
    z = 1.235 + 0.150 * v
    for i in range(nu + 1):
        u = -1.0 + 2.0 * i / nu
        x = u * 0.011
        y = front_y(z) - 0.0025 - 0.0015 * abs(u)
        verts.append((x, y, z))
for j in range(nv):
    for i in range(nu):
        a0 = j * (nu + 1) + i
        a1 = j * (nu + 1) + i + 1
        b0 = (j + 1) * (nu + 1) + i
        b1 = (j + 1) * (nu + 1) + i + 1
        faces.append((a0, a1, b1, b0))
me = bpy.data.meshes.new("Terry_Placket_Mesh")
me.from_pydata(verts, [], faces)
me.validate()
me.update()
placket = bpy.data.objects.new("Terry_Placket_Rev", me)
scene.collection.objects.link(placket)
placket.data.materials.append(bpy.data.materials.get("Terry_Navy_Placket") or bpy.data.materials.new("Terry_Navy_Placket"))
placket.data.materials[0].use_nodes = True
bsdf = placket.data.materials[0].node_tree.nodes.get("Principled BSDF")
if bsdf:
    bsdf.inputs["Base Color"].default_value = (0.018, 0.048, 0.115, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.72

bpy.ops.object.select_all(action="DESELECT")
placket.select_set(True)
bpy.context.view_layer.objects.active = placket
bpy.ops.object.shade_auto_smooth(angle=math.radians(60))
for m in list(placket.modifiers):
    if m.type == "NODES" or "Smooth" in m.name:
        bpy.ops.object.modifier_apply(modifier=m.name)
# solidify + subsurf
sol = placket.modifiers.new("Solidify", "SOLIDIFY")
sol.thickness = 0.002
sol.offset = 0.0
sub = placket.modifiers.new("Subdivision", "SUBSURF")
sub.levels = 1
sub.render_levels = 1
bpy.ops.object.modifier_apply(modifier=sol.name)
bpy.ops.object.modifier_apply(modifier=sub.name)
for bone, w in (("mixamorigSpine1", 0.5), ("mixamorigSpine2", 0.5)):
    vg = placket.vertex_groups.get(bone) or placket.vertex_groups.new(name=bone)
    vg.add(list(range(len(placket.data.vertices))), w, "REPLACE")
mod = placket.modifiers.new("Armature", "ARMATURE")
mod.object = rig

# ---------- buttons ----------
def add_button(z, name):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.0045, location=(0.0, front_y(z) - 0.0068, z))
    o = bpy.context.object
    o.name = name
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(bpy.data.materials.get("Terry_Button") or bpy.data.materials.new("Terry_Button"))
    o.data.materials[0].use_nodes = True
    bsdf = o.data.materials[0].node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.012, 0.012, 0.015, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.38
    bpy.ops.object.shade_smooth()
    for bone, w in (("mixamorigSpine1", 0.5), ("mixamorigSpine2", 0.5)):
        vg = o.vertex_groups.get(bone) or o.vertex_groups.new(name=bone)
        vg.add(list(range(len(o.data.vertices))), w, "REPLACE")
    mod = o.modifiers.new("Armature", "ARMATURE")
    mod.object = rig
    return o


add_button(1.270, "Terry_Button_1")
add_button(1.310, "Terry_Button_2")
add_button(1.350, "Terry_Button_3")

bpy.ops.wm.save_as_mainfile(filepath=SRC)
print("SAVED", SRC)
