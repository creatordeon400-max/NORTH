import bpy, bmesh, math, json
from mathutils import Vector
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_base.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_lids.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene

def log(*a): print("[LIDS]", *a, flush=True)

def world_bvh(name):
    o = bpy.data.objects.get(name)
    if not o: return None
    return BVHTree.FromPolygons([(o.matrix_world @ v.co) for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons], all_triangles=False)

head = bpy.data.objects["Terry_Head"]
hbvh = world_bvh("Terry_Head")

def head_front_y(x, z, start=-0.6, end=0.4):
    hit = hbvh.ray_cast(Vector((x, start, z)), Vector((0, 1, 0)), end - start)
    return hit[0].y if hit[0] is not None else None

def eye_front_y(x, z, cx, cy=-0.106, cz=1.575, rx=0.0125, ry=0.01025, rz=0.0125):
    dx = (x - cx) / rx
    dz = (z - cz) / rz
    q = 1.0 - dx * dx - dz * dz
    if q <= 0:
        return cy
    return cy - ry * math.sqrt(q)

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def lerp(a, b, t):
    return a + (b - a) * t

def smoothstep(a, b, x):
    t = clamp((x - a) / (b - a)) if b != a else 0.0
    return t * t * (3 - 2 * t)

def copy_nla(src_sk, dst_sk):
    if src_sk is None or dst_sk is None:
        return
    if src_sk.animation_data is None:
        return
    if dst_sk.animation_data is None:
        dst_sk.animation_data_create()
    for t in src_sk.animation_data.nla_tracks:
        nt = dst_sk.animation_data.nla_tracks.new()
        nt.name = t.name
        nt.mute = t.mute
        for s in t.strips:
            ns = nt.strips.new(s.name, int(s.frame_start), s.action)
            ns.frame_end = int(s.frame_end)

def build_lid(side, upper, lid_name):
    sgn = -1.0 if side == "L" else 1.0
    cx = sgn * 0.058
    cz = 1.575
    rx, ry, rz = 0.0125, 0.01025, 0.0125
    nu, nv = 44, 14
    grid = []
    verts = []
    faces = []
    for j in range(nv + 1):
        v = j / nv
        row = []
        for i in range(nu + 1):
            u = i / nu
            x = cx + sgn * lerp(-(rx + 0.0010), (rx + 0.0010), u)
            edge = math.sin(math.pi * u) ** 0.65
            corner_fade = math.sin(math.pi * u) ** 2
            if upper:
                margin_z = cz + 0.0072 * edge
                height = 0.0105 * (math.sin(math.pi * u) ** 0.42) + 0.0015 * math.sin(math.pi * u)
                crease_z = margin_z + height
            else:
                margin_z = cz - 0.0072 * edge
                height = 0.0090 * (math.sin(math.pi * u) ** 0.42) + 0.0012 * math.sin(math.pi * u)
                crease_z = margin_z - height
            ym = eye_front_y(x, margin_z, cx) - 0.0009
            hf = head_front_y(x, crease_z)
            if hf is None or hf > -0.095 or hf < -0.160:
                hf = ym - 0.004
            yc = lerp(ym, hf, corner_fade) - 0.0006
            yc = max(ym - 0.020, min(ym + 0.002, yc))
            y = lerp(ym, yc, smoothstep(0.0, 1.0, v)) + 0.0013 * math.sin(math.pi * v) * math.cos(math.pi * (u - 0.5))
            z = lerp(margin_z, crease_z, v)
            verts.append((x, y, z))
            row.append((x, y, z, v, u))
        grid.append(row)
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
    scene.collection.objects.link(obj)
    m = obj.modifiers.new("Solidify", "SOLIDIFY")
    m.thickness = 0.0008
    m.offset = 0.0
    m.use_rim = True
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=m.name)
    m = obj.modifiers.new("Subdivision", "SUBSURF")
    m.levels = 1
    m.render_levels = 1
    bpy.ops.object.modifier_apply(modifier=m.name)
    for p in me.polygons:
        p.use_smooth = True

    # shape keys from the original grid, mapped onto the subdivided lid
    if obj.data.shape_keys is None:
        obj.shape_key_add(name="Basis")
    for name in ("Blink", "Squint"):
        if name not in [kb.name for kb in obj.data.shape_keys.key_blocks]:
            obj.shape_key_add(name=name)
    new_sk = obj.data.shape_keys
    new_basis = new_sk.key_blocks["Basis"]
    grid_coords = [g[:3] for row in grid for g in row]
    kd = KDTree(len(grid_coords))
    for i, co in enumerate(grid_coords):
        kd.insert(co, i)
    kd.balance()
    grid_index = []
    for v in obj.data.vertices:
        _, idx, _ = kd.find(v.co)
        grid_index.append(idx)
    for i, v in enumerate(obj.data.vertices):
        new_basis.data[i].co = v.co.copy()
    for name, amount, squash in (("Blink", 1.0, 1.0), ("Squint", 0.38, 1.0)):
        kb = new_sk.key_blocks[name]
        for i, v in enumerate(obj.data.vertices):
            x, y, z, vgrid, u = grid[grid_index[i] // (nu + 1)][grid_index[i] % (nu + 1)]
            edge = math.sin(math.pi * u) ** 0.5
            close = (-0.0075 if upper else 0.0075) * (1.0 - vgrid) + (-0.0012 if upper else 0.0012) * vgrid
            kb.data[i].co = basis_co(new_basis, i) + Vector((0.0, 0.0004 * edge * amount, close * edge * amount * squash))
    # weights: head only
    g = obj.vertex_groups.get("mixamorigHead") or obj.vertex_groups.new(name="mixamorigHead")
    for v in obj.data.vertices:
        g.add([v.index], 1.0, "REPLACE")

    # copy animation from the old lid, if captured
    if lid_name in old_sk:
        copy_nla(old_sk[lid_name], obj.data.shape_keys)
    else:
        act = bpy.data.actions.get(f"Expr_Terry_Lid_{side}_{'Upper' if upper else 'Lower'}_Rev03")
        if act:
            if obj.data.shape_keys.animation_data is None:
                obj.data.shape_keys.animation_data_create()
            if obj.data.shape_keys.animation_data.action is None:
                obj.data.shape_keys.animation_data.action = act

    log(side, "Upper" if upper else "Lower", "verts", len(obj.data.vertices), "polys", len(obj.data.polygons),
        "bounds", [round(min(p.co.x for p in obj.data.vertices),4), round(min(p.co.y for p in obj.data.vertices),4), round(min(p.co.z for p in obj.data.vertices),4),
                   round(max(p.co.x for p in obj.data.vertices),4), round(max(p.co.y for p in obj.data.vertices),4), round(max(p.co.z for p in obj.data.vertices),4)])
    return obj

def basis_co(basis, i):
    return basis.data[i].co

# capture old lid animation before removal
old_sk = {}
for n in ("Terry_Lid_L_Upper","Terry_Lid_L_Lower","Terry_Lid_R_Upper","Terry_Lid_R_Lower"):
    o = bpy.data.objects.get(n)
    if o and o.data.shape_keys:
        old_sk[n] = o.data.shape_keys

# remove old lids
for n in ("Terry_Lid_L_Upper","Terry_Lid_L_Lower","Terry_Lid_R_Upper","Terry_Lid_R_Lower"):
    o = bpy.data.objects.get(n)
    if o:
        bpy.data.objects.remove(o, do_unlink=True)

build_lid("L", True, "Terry_Lid_L_Upper")
build_lid("L", False, "Terry_Lid_L_Lower")
build_lid("R", True, "Terry_Lid_R_Upper")
build_lid("R", False, "Terry_Lid_R_Lower")

bpy.ops.wm.save_as_mainfile(filepath=OUT)
log("saved", OUT)
