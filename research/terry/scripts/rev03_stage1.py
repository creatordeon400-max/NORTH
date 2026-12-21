import bpy
import bmesh
import math
import os
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"

bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
deps = bpy.context.evaluated_depsgraph_get()

HEAD_SCALE = bpy.data.objects["Terry_Head"].scale.x
HEAD_LOC = bpy.data.objects["Terry_Head"].location.copy()


def log(*a):
    print("[REV03]", *a)


def world_bvh(name):
    o = bpy.data.objects.get(name)
    if not o:
        return None, None
    verts = [o.matrix_world @ v.co for v in o.data.vertices]
    polys = [p.vertices[:] for p in o.data.polygons]
    return BVHTree.FromPolygons(verts, polys, all_triangles=False), o


def cast(bvh, origin, direction=(0, 1, 0), distance=3.0):
    return bvh.ray_cast(Vector(origin), Vector(direction), distance)


def head_y(x, z, head_bvh, fallback=-0.12):
    hit = cast(head_bvh, (x, -0.95, z), (0, 1, 0), 3.0)
    return hit[0].y if hit[0] is not None else fallback


def eye_front_y(x, z, cx, cy, cz, rx, ry, rz, extra=0.0012):
    dx = (x - cx) / rx
    dz = (z - cz) / rz
    q = 1.0 - dx * dx - dz * dz
    if q <= 0:
        return None
    return cy + ry * math.sqrt(q) + extra


def make_material(name, color, rough=0.5, spec=0.35, sss=0.0, sheen=0.0, bump=0.0, bump_scale=120.0, emission=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = None
    for n in nt.nodes:
        if n.type == "BSDF_PRINCIPLED":
            bsdf = n
            break
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = spec
    if "Subsurface Weight" in bsdf.inputs:
        bsdf.inputs["Subsurface Weight"].default_value = sss
    if "Subsurface Radius" in bsdf.inputs:
        bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.45, 0.25)
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = sheen
    if "Emission Strength" in bsdf.inputs and emission > 0:
        bsdf.inputs["Emission Color"].default_value = (1, 1, 1, 1)
        bsdf.inputs["Emission Strength"].default_value = emission
    # procedural micro-detail for renders; GLB still exports base color/roughness
    if bump > 0:
        for n in list(nt.nodes):
            if n.type in {"TEX_NOISE", "BUMP"}:
                nt.nodes.remove(n)
        tex = nt.nodes.new("ShaderNodeTexNoise")
        tex.inputs["Scale"].default_value = bump_scale
        tex.inputs["Detail"].default_value = 2.0
        tex.inputs["Roughness"].default_value = 0.5
        bump_node = nt.nodes.new("ShaderNodeBump")
        bump_node.inputs["Strength"].default_value = bump
        bump_node.inputs["Distance"].default_value = 0.00035
        nt.links.new(tex.outputs["Fac"], bump_node.inputs["Height"])
        nt.links.new(bump_node.outputs["Normal"], bsdf.inputs["Normal"])
    return m


def apply_modifiers(obj):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for m in list(obj.modifiers):
        try:
            bpy.ops.object.modifier_apply(modifier=m.name)
        except Exception as e:
            log("modifier apply failed", obj.name, m.name, e)
    obj.select_set(False)


def cleanup_mesh(obj, min_component=200):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.dissolve_degenerate(bm, dist=1e-6, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # collect connected components
    seen = set()
    comps = []
    for v in bm.verts:
        if v.index in seen:
            continue
        stack = [v]
        seen.add(v.index)
        members = []
        while stack:
            vv = stack.pop()
            members.append(vv)
            for e in vv.link_edges:
                for w in e.verts:
                    if w.index not in seen:
                        seen.add(w.index)
                        stack.append(w)
        comps.append(members)
    comps.sort(key=len, reverse=True)
    keep = set()
    for members in comps[:1]:
        keep.update(v.index for v in members)
    remove = [v for v in bm.verts if v.index not in keep]
    if remove:
        bmesh.ops.delete(bm, geom=remove, context="VERTS")
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def mesh_stats(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    nm = sum(1 for e in bm.edges if not e.is_manifold)
    bd = sum(1 for e in bm.edges if e.is_boundary)
    loose = sum(1 for v in bm.verts if not v.link_edges)
    seen = set()
    comps = 0
    for v in bm.verts:
        if v.index in seen:
            continue
        comps += 1
        stack = [v]
        seen.add(v.index)
        while stack:
            vv = stack.pop()
            for e in vv.link_edges:
                for w in e.verts:
                    if w.index not in seen:
                        seen.add(w.index)
                        stack.append(w)
    bm.free()
    return len(obj.data.vertices), len(obj.data.polygons), comps, nm, bd, loose


def assign_group(obj, name, weights):
    g = obj.vertex_groups.get(name) or obj.vertex_groups.new(name=name)
    for i, w in enumerate(weights):
        if w > 0.0001:
            g.add([i], w, "REPLACE")


def smoothstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))) if b != a else 0.0
    return t * t * (3 - 2 * t)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


# ---------------------------------------------------------------------------
# world head geometry / BVH
# ---------------------------------------------------------------------------
head = bpy.data.objects.get("Terry_Head")
body = bpy.data.objects.get("Terry_Body")
cloth = bpy.data.objects.get("Terry_Clothing")
head_bvh, _ = world_bvh("Terry_Head")
body_bvh, _ = world_bvh("Terry_Body")

head_verts_world = [head.matrix_world @ v.co for v in head.data.vertices]
head_polys = [p.vertices[:] for p in head.data.polygons]
bm_head = bmesh.new()
bm_head.from_mesh(head.data)
bm_head.transform(head.matrix_world)
bm_head.verts.ensure_lookup_table()
bm_head.normal_update()

# ---------------------------------------------------------------------------
# materials
# ---------------------------------------------------------------------------
skin = make_material("Terry_Skin", (0.230, 0.115, 0.070), rough=0.52, spec=0.35, sss=0.12, sheen=0.08, bump=0.10, bump_scale=140.0)
hair_mat = make_material("Terry_Hair_Mat", (0.020, 0.010, 0.0055), rough=0.34, spec=0.50, sheen=0.25, bump=0.18, bump_scale=240.0)
beard_mat = make_material("Terry_Beard_Mat", (0.024, 0.012, 0.0065), rough=0.72, spec=0.30, bump=0.10, bump_scale=220.0)
brow_mat = make_material("Terry_Brow_Mat", (0.035, 0.018, 0.010), rough=0.50, spec=0.35)
navy = make_material("Terry_Navy", (0.010, 0.030, 0.085), rough=0.78, spec=0.25, sheen=0.35, bump=0.12, bump_scale=180.0)
navy_placket = make_material("Terry_Navy_Placket", (0.014, 0.040, 0.100), rough=0.72, spec=0.30, sheen=0.30)
red = make_material("Terry_RED", (0.350, 0.005, 0.012), rough=0.45, spec=0.50)
eye_white = make_material("Terry_Eye_White", (0.650, 0.580, 0.520), rough=0.25, spec=0.50)
iris = make_material("Terry_Iris", (0.100, 0.045, 0.018), rough=0.22, spec=0.50)
pupil = make_material("Terry_Pupil", (0.001, 0.001, 0.001), rough=0.15, spec=0.60)
catch = make_material("Terry_Catchlight", (1.0, 1.0, 1.0), rough=0.10, spec=0.60, emission=1.5)
button_mat = make_material("Terry_Button", (0.012, 0.012, 0.015), rough=0.38, spec=0.50)
dark = make_material("Terry_Dark", (0.006, 0.008, 0.012), rough=0.80, spec=0.20)

for obj, mat in (
    (head, skin), (body, skin), (cloth, navy), (bpy.data.objects.get("Terry_Collar_Rev"), navy),
    (bpy.data.objects.get("Terry_CollarPiping_Rev"), red),
    (bpy.data.objects.get("Terry_Placket_Rev"), navy_placket),
    (bpy.data.objects.get("Terry_Button_1"), button_mat),
    (bpy.data.objects.get("Terry_Button_2"), button_mat),
    (bpy.data.objects.get("Terry_Button_3"), button_mat),
    (bpy.data.objects.get("Terry_Pin"), red),
    (bpy.data.objects.get("Terry_Pin_Back"), dark),
    (bpy.data.objects.get("Terry_Eye_Sclera.L"), eye_white),
    (bpy.data.objects.get("Terry_Eye_Sclera.R"), eye_white),
    (bpy.data.objects.get("Terry_Iris.L"), iris),
    (bpy.data.objects.get("Terry_Iris.R"), iris),
    (bpy.data.objects.get("Terry_Pupil.L"), pupil),
    (bpy.data.objects.get("Terry_Pupil.R"), pupil),
    (bpy.data.objects.get("Terry_Catchlight.L"), catch),
    (bpy.data.objects.get("Terry_Catchlight.R"), catch),
    (bpy.data.objects.get("Terry_Shoe.L"), dark),
    (bpy.data.objects.get("Terry_Shoe.R"), dark),
    (bpy.data.objects.get("Terry_Lid_L_Upper"), skin),
    (bpy.data.objects.get("Terry_Lid_L_Lower"), skin),
    (bpy.data.objects.get("Terry_Lid_R_Upper"), skin),
    (bpy.data.objects.get("Terry_Lid_R_Lower"), skin),
):
    if obj and obj.type == "MESH":
        obj.data.materials.clear()
        obj.data.materials.append(mat)

# ---------------------------------------------------------------------------
# delete old brows/lids/hair/beard
# ---------------------------------------------------------------------------
for n in ("Terry_Brow_L_Rev", "Terry_Brow_R_Rev",
          "Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower",
          "Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects.get(n)
    if o:
        bpy.data.objects.remove(o, do_unlink=True)

# ---------------------------------------------------------------------------
# rebuild brows
# ---------------------------------------------------------------------------
def rebuild_brow(side):
    sgn = -1.0 if side == "L" else 1.0
    verts = []
    faces = []
    nu, nv = 30, 7
    inner = 0.022
    outer = 0.072
    for j in range(nv + 1):
        u = j / nv
        for i in range(nu + 1):
            t = i / nu
            x = sgn * (inner + (outer - inner) * t)
            z_base = 1.630 + 0.010 * math.sin(math.pi * t) - 0.004 * t
            width = 0.011 - 0.004 * t
            z = z_base + (0.5 - u) * width
            y = head_y(x, z, head_bvh, -0.125) - 0.0015
            verts.append((x, y, z))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            b = a + 1
            c = a + (nu + 1) + 1
            d = a + (nu + 1)
            faces.append((a, b, c, d))
    me = bpy.data.meshes.new(f"Terry_Brow_{side}_Rev_Mesh")
    me.from_pydata(verts, [], faces)
    me.validate()
    me.update()
    obj = bpy.data.objects.new(f"Terry_Brow_{side}_Rev", me)
    bpy.context.scene.collection.objects.link(obj)
    # solidify a little so the brow reads as a raised form
    m = obj.modifiers.new("Solidify", "SOLIDIFY")
    m.thickness = 0.0018
    m.offset = -1.0
    m.use_rim = True
    apply_modifiers(obj)
    # smooth shading + subdivision for a clean edge
    for p in obj.data.polygons:
        p.use_smooth = True
    m = obj.modifiers.new("Subdivision", "SUBSURF")
    m.levels = 1
    m.render_levels = 1
    apply_modifiers(obj)
    cleanup_mesh(obj, min_component=200)
    # shape keys
    if obj.data.shape_keys is None:
        obj.shape_key_add(name="Basis")
    kr = obj.shape_key_add(name="Brow_Raise")
    kn = obj.shape_key_add(name="Brow_Knit")
    basis = obj.data.shape_keys.key_blocks["Basis"]
    for i, v in enumerate(obj.data.vertices):
        x, y, z = v.co
        # inner-weighted expression falloff
        inner_f = clamp(1.0 - abs(x) / 0.055, 0.0, 1.0)
        mid_f = math.sin(math.pi * clamp((z - 1.625) / 0.025, 0.0, 1.0))
        kr.data[i].co = basis.data[i].co + Vector((0.0, 0.0008 * mid_f, 0.0030 * mid_f))
        kn.data[i].co = basis.data[i].co + Vector((math.copysign(0.0012 * inner_f, x), 0.0005 * inner_f, -0.0022 * inner_f))
    obj.data.materials.clear()
    obj.data.materials.append(brow_mat)
    # weights to the brow bone
    bg = "mixamorigLBrow" if side == "L" else "mixamorigRBrow"
    g = obj.vertex_groups.get(bg) or obj.vertex_groups.new(name=bg)
    for v in obj.data.vertices:
        g.add([v.index], 1.0, "REPLACE")
    log("brow", side, mesh_stats(obj))
    return obj


rebuild_brow("L")
rebuild_brow("R")

# ---------------------------------------------------------------------------
# rebuild eyelids (hug eye socket + eyeball)
# ---------------------------------------------------------------------------
EYE_CX = 0.058
EYE_CZ = 1.575
EYE_CY = -0.106  # after moving the eyeball assembly back 10 mm
RX = RY = RZ = 0.0125
EY_RX, EY_RY, EY_RZ = 0.0125, 0.01025, 0.0125


def rebuild_lid(side, upper):
    sgn = -1.0 if side == "L" else 1.0
    cx = sgn * EYE_CX
    verts = []
    faces = []
    nu, nv = 28, 5
    for j in range(nv + 1):
        v = j / nv
        for i in range(nu + 1):
            t = i / nu
            x = cx + sgn * (0.045 + 0.043 * t)
            if upper:
                z = 1.576 + 0.012 * t + 0.006 * math.sin(math.pi * t)
            else:
                z = 1.584 - 0.012 * t - 0.006 * math.sin(math.pi * t)
            z += (v - 0.5) * 0.004
            hy = head_y(x, z, head_bvh, -0.115)
            ey = eye_front_y(x, z, cx, EYE_CY, EYE_CZ, EY_RX, EY_RY, EY_RZ)
            y = max(hy, ey if ey is not None else -9.0) + 0.0012
            verts.append((x, y, z))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            b = a + 1
            c = a + (nu + 1) + 1
            d = a + (nu + 1)
            faces.append((a, b, c, d))
    me = bpy.data.meshes.new(f"Terry_Lid_{side}_{'Upper' if upper else 'Lower'}_Mesh")
    me.from_pydata(verts, [], faces)
    me.validate()
    me.update()
    obj = bpy.data.objects.new(f"Terry_Lid_{side}_{'Upper' if upper else 'Lower'}", me)
    bpy.context.scene.collection.objects.link(obj)
    m = obj.modifiers.new("Solidify", "SOLIDIFY")
    m.thickness = 0.0012
    m.offset = 0.0
    m.use_rim = True
    apply_modifiers(obj)
    for p in obj.data.polygons:
        p.use_smooth = True
    m = obj.modifiers.new("Subdivision", "SUBSURF")
    m.levels = 1
    m.render_levels = 1
    apply_modifiers(obj)
    cleanup_mesh(obj, min_component=200)
    if obj.data.shape_keys is None:
        obj.shape_key_add(name="Basis")
    bk = obj.shape_key_add(name="Blink")
    sk = obj.shape_key_add(name="Squint")
    basis = obj.data.shape_keys.key_blocks["Basis"]
    for i, v in enumerate(obj.data.vertices):
        x, y, z = v.co
        # close toward the eye centre; upper moves down, lower moves up
        if upper:
            bz = 1.575 + (1.575 - z) * 0.92
            bname = "Blink"
        else:
            bz = 1.575 + (z - 1.575) * 0.92
            bname = "Blink"
        # Blink
        bk.data[i].co = basis.data[i].co + Vector((0.0, 0.0020, bz - z))
        # Squint: partial closure, mostly a slight lid drop
        sq = 0.0040 if upper else -0.0040
        sk.data[i].co = basis.data[i].co + Vector((0.0, 0.0010, sq))
    obj.data.materials.clear()
    obj.data.materials.append(skin)
    g = obj.vertex_groups.get("mixamorigHead") or obj.vertex_groups.new(name="mixamorigHead")
    for v in obj.data.vertices:
        g.add([v.index], 1.0, "REPLACE")
    log("lid", side, "Upper" if upper else "Lower", mesh_stats(obj))
    return obj


for side in ("L", "R"):
    rebuild_lid(side, True)
    rebuild_lid(side, False)

# ---------------------------------------------------------------------------
# move eyeball assembly and eye bones back 10 mm
# ---------------------------------------------------------------------------
EYE_OBJECTS = [n for n in bpy.data.objects.keys() if n.startswith(("Terry_Eye_Sclera", "Terry_Iris", "Terry_Pupil", "Terry_Catchlight"))]
for n in EYE_OBJECTS:
    o = bpy.data.objects.get(n)
    if not o or o.type != "MESH":
        continue
    for v in o.data.vertices:
        v.co.y += 0.010
    o.data.update()

rig = bpy.data.objects.get("Terry_Rig")
bpy.context.view_layer.objects.active = rig
rig.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
for b in rig.data.edit_bones:
    if "Eye" in b.name:
        b.head.y += 0.010
        b.tail.y += 0.010
bpy.ops.object.mode_set(mode="OBJECT")
rig.select_set(False)
log("eyeballs moved back; objects", len(EYE_OBJECTS))

# ---------------------------------------------------------------------------
# rebuild hair
# ---------------------------------------------------------------------------
hair_bm = bmesh.new()
hair_bm.from_mesh(head.data)
hair_bm.transform(head.matrix_world)
hair_bm.verts.ensure_lookup_table()
hair_bm.normal_update()


def hair_keep(p):
    x, y, z = p
    ax = min(abs(x) / 0.115, 1.0)
    if y < -0.02:
        # mature receding hairline: higher at crown, lower at temples
        line = 1.662 - 0.018 * (ax ** 1.7)
        line += 0.0035 * math.sin(x * 42.0)
        return z >= line
    # back/sides: nape line, higher at temples, lower at the back centre
    back = clamp((y + 0.02) / 0.12, 0.0, 1.0)
    line = 1.500 + 0.030 * (1.0 - ax) * (1.0 - back) - 0.006 * back
    return z >= line


remove = [v for v in hair_bm.verts if not hair_keep(v.co)]
if remove:
    bmesh.ops.delete(hair_bm, geom=remove, context="VERTS")

for v in hair_bm.verts:
    p = v.co.copy()
    n = v.normal.copy()
    if p.z > 1.62:
        t = 0.0135
    elif p.y < -0.02:
        t = 0.0070
    else:
        t = 0.0105
    n1 = noise.noise(Vector((p.x * 17.0, p.y * 17.0, p.z * 17.0)))
    n2 = noise.noise(Vector((p.x * 6.0 + 5.0, p.y * 6.0, p.z * 6.0 + 3.0)))
    t += 0.0018 * n1 + 0.0026 * n2
    v.co = p + n * t

bmesh.ops.recalc_face_normals(hair_bm, faces=hair_bm.faces)
hair_me = bpy.data.meshes.new("Terry_Hair_Rev_Mesh")
hair_bm.to_mesh(hair_me)
hair_bm.free()
hair_me.validate()
hair_me.update()
hair = bpy.data.objects.new("Terry_Hair_Rev", hair_me)
bpy.context.scene.collection.objects.link(hair)

# solidify to a closed shell, then subdivide and clean
m = hair.modifiers.new("Solidify", "SOLIDIFY")
m.thickness = 0.0045
m.offset = 0.0
m.use_rim = True
apply_modifiers(hair)
m = hair.modifiers.new("Subdivision", "SUBSURF")
m.levels = 1
m.render_levels = 1
apply_modifiers(hair)
cleanup_mesh(hair, min_component=200)
for p in hair.data.polygons:
    p.use_smooth = True
hair.data.materials.clear()
hair.data.materials.append(hair_mat)
# weights: head, nape blended to neck
hg = hair.vertex_groups.get("mixamorigHead") or hair.vertex_groups.new(name="mixamorigHead")
ng = hair.vertex_groups.get("mixamorigNeck") or hair.vertex_groups.new(name="mixamorigNeck")
for v in hair.data.vertices:
    p = v.co
    if p.z < 1.55 and p.y > -0.02:
        w = 0.78
        ng.add([v.index], 0.22, "REPLACE")
        hg.add([v.index], w, "REPLACE")
    else:
        hg.add([v.index], 1.0, "REPLACE")
log("hair", mesh_stats(hair), "verts", len(hair.data.vertices))

# ---------------------------------------------------------------------------
# rebuild beard
# ---------------------------------------------------------------------------
beard_bm = bmesh.new()
beard_bm.from_mesh(head.data)
beard_bm.transform(head.matrix_world)
beard_bm.verts.ensure_lookup_table()
beard_bm.normal_update()


def beard_keep(p):
    x, y, z = p
    ax = abs(x)
    if z < 1.405:
        return False
    # keep the front of the chin/jaw/neck, not the back
    if y > -0.075:
        return False
    # central upper face / nose / mouth: no beard
    if z > 1.500 and ax < 0.075:
        return False
    # mouth opening on the lower lip/chin
    if ax < 0.035 and 1.485 < z < 1.525 and y < -0.140:
        return False
    # keep the chin front; do not run onto the chest
    if z < 1.430 and y > -0.130:
        return False
    # sideburns / jaw whiskers
    if ax > 0.075 and z > 1.495 and y < -0.100:
        return True
    return True


remove = [v for v in beard_bm.verts if not beard_keep(v.co)]
if remove:
    bmesh.ops.delete(beard_bm, geom=remove, context="VERTS")

for v in beard_bm.verts:
    p = v.co.copy()
    n = v.normal.copy()
    t = 0.0032
    if p.z > 1.520:
        t = 0.0024
    n1 = noise.noise(Vector((p.x * 23.0, p.y * 23.0, p.z * 23.0)))
    t += 0.0006 * n1
    v.co = p + n * t

bmesh.ops.recalc_face_normals(beard_bm, faces=beard_bm.faces)
beard_me = bpy.data.meshes.new("Terry_Beard_Rev_Mesh")
beard_bm.to_mesh(beard_me)
beard_bm.free()
beard_me.validate()
beard_me.update()
beard = bpy.data.objects.new("Terry_Beard_Rev", beard_me)
bpy.context.scene.collection.objects.link(beard)

m = beard.modifiers.new("Solidify", "SOLIDIFY")
m.thickness = 0.0016
m.offset = 0.0
m.use_rim = True
apply_modifiers(beard)
m = beard.modifiers.new("Subdivision", "SUBSURF")
m.levels = 1
m.render_levels = 1
apply_modifiers(beard)
cleanup_mesh(beard, min_component=200)
for p in beard.data.polygons:
    p.use_smooth = True
beard.data.materials.clear()
beard.data.materials.append(beard_mat)
hg = beard.vertex_groups.get("mixamorigHead") or beard.vertex_groups.new(name="mixamorigHead")
jg = beard.vertex_groups.get("mixamorigJaw") or beard.vertex_groups.new(name="mixamorigJaw")
for v in beard.data.vertices:
    p = v.co
    if p.z > 1.520:
        hg.add([v.index], 1.0, "REPLACE")
    elif p.z < 1.500:
        jg.add([v.index], 1.0, "REPLACE")
    else:
        hg.add([v.index], 0.45, "REPLACE")
        jg.add([v.index], 0.55, "REPLACE")
log("beard", mesh_stats(beard), "verts", len(beard.data.vertices))

# ---------------------------------------------------------------------------
# clothing: pull outside the body, then copy body weights
# ---------------------------------------------------------------------------
if cloth and body:
    target_z = 1.472
    for v in cloth.data.vertices:
        p = v.co.copy()
        if p.z > target_z:
            continue
        hit = body_bvh.find_nearest(p)
        if hit[0] is None:
            continue
        cp, nrm, idx, dist = hit
        target = 0.012 if p.z < 1.450 else 0.008
        d = (p - cp).dot(nrm)
        if d < target:
            v.co = cp + nrm * target
    cloth.data.update()
    log("clothing offset done")

    # copy body weights by nearest body vertex
    body_verts = [body.matrix_world @ v.co for v in body.data.vertices]
    kd = KDTree(len(body_verts))
    for i, p in enumerate(body_verts):
        kd.insert(p, i)
    kd.balance()
    group_names = [g.name for g in body.vertex_groups]
    for gname in group_names:
        if gname not in cloth.vertex_groups:
            cloth.vertex_groups.new(name=gname)
    for v in cloth.data.vertices:
        p = cloth.matrix_world @ v.co
        _, idx, _ = kd.find(p)
        src = body.data.vertices[idx]
        for g in src.groups:
            gname = body.vertex_groups[g.group].name
            if gname in cloth.vertex_groups:
                cloth.vertex_groups[gname].add([v.index], g.weight, "REPLACE")
        # ensure normalized sum
        total = sum(g.weight for g in v.groups)
        if total > 0:
            for g in v.groups:
                g.weight = g.weight / total
    log("clothing weights copied from body")

# placket / buttons / pin: lift onto the (now outside) shirt
def lift_object(name, target, front_only=True):
    o = bpy.data.objects.get(name)
    if not o or o.type != "MESH":
        return
    bvh, _ = world_bvh("Terry_Body")
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        if front_only and p.y > -0.04:
            continue
        hit = bvh.find_nearest(p)
        if hit[0] is None:
            continue
        cp, nrm, idx, dist = hit
        d = (p - cp).dot(nrm)
        if d < target:
            v.co = cp + nrm * target
    o.data.update()


lift_object("Terry_Placket_Rev", 0.016)
for n in ("Terry_Button_1", "Terry_Button_2", "Terry_Button_3"):
    lift_object(n, 0.018)
lift_object("Terry_Pin", 0.020)
lift_object("Terry_Pin_Back", 0.022)
log("placket/buttons/pin lifted")

# ---------------------------------------------------------------------------
# save
# ---------------------------------------------------------------------------
bpy.ops.wm.save_as_mainfile(filepath=OUT)
log("saved", OUT, os.path.getsize(OUT))
