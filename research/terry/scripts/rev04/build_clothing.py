import bpy, bmesh, math, json
from mathutils import Vector
from mathutils.bvhtree import BVHTree

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_hair.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_clothing.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
rig = bpy.data.objects["Terry_Rig"]
cloth = bpy.data.objects["Terry_Clothing"]

def log(*a): print("[CLOTH]", *a, flush=True)

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def smoothstep(a, b, x):
    t = clamp((x - a) / (b - a)) if b != a else 0.0
    return t * t * (3 - 2 * t)

def lerp(a, b, t):
    return a + (b - a) * t

def world_bvh(name):
    o = bpy.data.objects[name]
    return BVHTree.FromPolygons([(o.matrix_world @ v.co) for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons], all_triangles=False)

cbvh = world_bvh("Terry_Clothing")

def cloth_front(x, z):
    hit = cbvh.ray_cast(Vector((x, -0.8, z)), Vector((0, 1, 0)), 1.6)
    return hit[0].y if hit[0] is not None else None

def clean_mesh(me):
    bm = bmesh.new(); bm.from_mesh(me)
    loose_edges = [e for e in bm.edges if len(e.link_faces) == 0]
    if loose_edges:
        bmesh.ops.delete(bm, geom=loose_edges, context="EDGES")
    loose_verts = [v for v in bm.verts if not v.link_edges]
    if loose_verts:
        bmesh.ops.delete(bm, geom=loose_verts, context="VERTS")
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.dissolve_degenerate(bm, dist=1e-6, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free(); me.update()

def finish(obj, weight_fn, solidify=0.0, subsurf=1):
    if solidify > 0:
        m = obj.modifiers.new("Solidify", "SOLIDIFY")
        m.thickness = solidify; m.offset = 0.0; m.use_rim = True
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True); bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=m.name)
    if subsurf > 0:
        m = obj.modifiers.new("Subdivision", "SUBSURF")
        m.levels = subsurf; m.render_levels = subsurf
        bpy.ops.object.modifier_apply(modifier=m.name)
    clean_mesh(obj.data)
    for p in obj.data.polygons:
        p.use_smooth = True
    # assign weights by final vertex position
    for v in obj.data.vertices:
        w = weight_fn(v.co)
        for gname, ww in w.items():
            if ww <= 1e-6:
                continue
            g = obj.vertex_groups.get(gname) or obj.vertex_groups.new(name=gname)
            g.add([v.index], ww, "REPLACE")
    arm = obj.modifiers.new("Armature", "ARMATURE")
    arm.object = rig
    log(obj.name, "verts", len(obj.data.vertices), "polys", len(obj.data.polygons))
    return obj

def z_weights(z, upper=0.65, lower=0.35, neck=0.0):
    # Spine2 chest for upper, Spine1 for lower, optional neck
    if z >= 1.32:
        return {"mixamorigSpine2": 1.0, "mixamorigSpine1": 0.0, "mixamorigNeck": neck}
    if z >= 1.20:
        t = (z - 1.20) / 0.12
        return {"mixamorigSpine2": upper * t + lower * (1 - t),
                "mixamorigSpine1": lower * t + upper * (1 - t),
                "mixamorigNeck": neck}
    return {"mixamorigSpine2": lower, "mixamorigSpine1": 1.0 - lower, "mixamorigNeck": neck}

def make_object(name, verts, faces, mat, weight_fn, solidify=0.0, subsurf=1):
    me = bpy.data.meshes.new(name + "_Mesh")
    me.from_pydata(verts, [], faces)
    me.validate(); me.update()
    obj = bpy.data.objects.new(name, me)
    scene.collection.objects.link(obj)
    obj.data.materials.clear(); obj.data.materials.append(mat)
    return finish(obj, weight_fn, solidify, subsurf)

# ---------------------------------------------------------------- clothing cleanup
# The Rev04 base clothing is already manifold and watertight; preserve it and only
# refresh normals/shading. Do not merge or dissolve, which would open the shell.
bm = bmesh.new(); bm.from_mesh(cloth.data)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bm.to_mesh(cloth.data); bm.free()
for p in cloth.data.polygons:
    p.use_smooth = True
log("clothing prepared", len(cloth.data.vertices), len(cloth.data.polygons))

# remove old accessories
for n in ("Terry_Placket_Rev", "Terry_Button_1", "Terry_Button_2", "Terry_Button_3",
          "Terry_Pin", "Terry_Pin_Back", "Terry_CollarPiping_Rev"):
    o = bpy.data.objects.get(n)
    if o:
        bpy.data.objects.remove(o, do_unlink=True)

# ---------------------------------------------------------------- materials
def principled(name, base, rough=0.7, spec=0.3, sss=0.0, sheen=0.0, coat=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if b is None:
        b = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(b.outputs["BSDF"], out.inputs["Surface"])
    b.inputs["Base Color"].default_value = (*base, 1.0)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in b.inputs:
        b.inputs["Specular IOR Level"].default_value = spec
    if "Subsurface Weight" in b.inputs:
        b.inputs["Subsurface Weight"].default_value = sss
    if "Subsurface Radius" in b.inputs:
        b.inputs["Subsurface Radius"].default_value = (1.0, 0.45, 0.25)
    if "Sheen Weight" in b.inputs:
        b.inputs["Sheen Weight"].default_value = sheen
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
    if "Coat Roughness" in b.inputs:
        b.inputs["Coat Roughness"].default_value = 0.08
    return m

def fabric(name, base, rough=0.72, sheen=0.35, weave=0.12):
    m = principled(name, base, rough=rough, spec=0.25, sheen=sheen)
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tex = nt.nodes.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = 240.0
    tex.inputs["Detail"].default_value = 2.0
    tex.inputs["Roughness"].default_value = 0.55
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = weave
    bump.inputs["Distance"].default_value = 0.00012
    nt.links.new(tex.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.inputs["Scale"].default_value = 420.0
    wave.inputs["Distortion"].default_value = 7.0
    wave.inputs["Detail"].default_value = 2.0
    nt.links.new(wave.outputs["Fac"], b.inputs["Roughness"])
    return m

navy = fabric("Terry_Navy", (0.012, 0.035, 0.105), rough=0.74, sheen=0.38, weave=0.10)
navy_placket = fabric("Terry_Navy_Placket", (0.014, 0.042, 0.120), rough=0.72, sheen=0.35, weave=0.10)
navy_pocket = fabric("Terry_Navy_Pocket", (0.016, 0.048, 0.130), rough=0.73, sheen=0.35, weave=0.10)
navy_seam = fabric("Terry_Navy_Seam", (0.008, 0.025, 0.075), rough=0.80, sheen=0.25, weave=0.08)
button_mat = principled("Terry_Button", (0.012, 0.012, 0.015), rough=0.32, spec=0.55, coat=0.25)
red_mat = principled("Terry_RED", (0.28, 0.004, 0.010), rough=0.34, spec=0.55, coat=0.30)
dark_mat = principled("Terry_Dark", (0.006, 0.008, 0.012), rough=0.80, spec=0.20)
thread_mat = principled("Terry_Thread", (0.52, 0.49, 0.42), rough=0.82, spec=0.15)

# ---------------------------------------------------------------- placket
def build_placket():
    nu, nv = 18, 56
    z0, z1 = 1.115, 1.412
    half = 0.0130
    verts = []
    faces = []
    for j in range(nv + 1):
        v = j / nv
        z = lerp(z0, z1, v)
        for i in range(nu + 1):
            u = i / nu
            x = lerp(-half, half, u)
            yf = cloth_front(x, z)
            if yf is None:
                yf = -0.12
            y = yf + 0.0035 + 0.0011 * math.cos(math.pi * u) + 0.0007 * math.sin(math.pi * v)
            verts.append((x, y, z))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            b = a + 1
            c = a + (nu + 1) + 1
            d = a + (nu + 1)
            faces.append((a, b, c, d))
    def wf(co):
        return z_weights(co.z, 0.7, 0.3)
    return make_object("Terry_Placket_Rev", verts, faces, navy_placket, wf, solidify=0.0015, subsurf=1)

placket = build_placket()
plq_bvh = world_bvh("Terry_Placket_Rev")

# ---------------------------------------------------------------- buttons
def button(z):
    yf = cloth_front(0.0, z)
    if yf is None:
        yf = -0.12
    t = (z - 1.115) / (1.412 - 1.115)
    py = yf + 0.0035 + 0.0011 + 0.0007 * math.sin(math.pi * t)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.0045, location=(0.0, py + 0.0035, z))
    o = bpy.context.object
    o.name = f"Terry_Button_{int(round((z - 1.115) * 1000))}"
    o.scale = (1.0, 0.72, 1.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for p in o.data.polygons:
        p.use_smooth = True
    finish(o, lambda co: {"mixamorigSpine2": 0.8, "mixamorigSpine1": 0.2}, solidify=0.0, subsurf=0)
    o.data.materials.clear(); o.data.materials.append(button_mat)
    log(o.name, "z", round(z, 3), "y", round(py + 0.0035, 4))
    return o

for z in (1.235, 1.315, 1.395):
    button(z)

# ---------------------------------------------------------------- pin
def build_pin():
    x, z = -0.045, 1.340
    yf = cloth_front(x, z)
    if yf is None:
        yf = -0.12
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.0082, location=(x, yf + 0.0012, z))
    back = bpy.context.object; back.name = "Terry_Pin_Back"
    back.scale = (1.0, 0.45, 1.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for p in back.data.polygons: p.use_smooth = True
    finish(back, lambda co: {"mixamorigSpine2": 1.0}, solidify=0.0, subsurf=0)
    back.data.materials.clear(); back.data.materials.append(dark_mat)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.0070, location=(x, yf + 0.0042, z))
    pin = bpy.context.object; pin.name = "Terry_Pin"
    pin.scale = (1.0, 0.42, 1.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for p in pin.data.polygons: p.use_smooth = True
    finish(pin, lambda co: {"mixamorigSpine2": 1.0}, solidify=0.0, subsurf=0)
    pin.data.materials.clear(); pin.data.materials.append(red_mat)
    log("pin", "x", x, "z", z, "y", round(yf + 0.0042, 4))
    return pin

build_pin()

# ---------------------------------------------------------------- collar piping
bpy.ops.mesh.primitive_torus_add(major_radius=0.0955, minor_radius=0.0018, major_segments=72, minor_segments=12, location=(0, 0, 1.4550))
pipe = bpy.context.object; pipe.name = "Terry_CollarPiping_Rev"
for p in pipe.data.polygons:
    p.use_smooth = True
finish(pipe, lambda co: {"mixamorigNeck": 0.72, "mixamorigSpine2": 0.28}, solidify=0.0, subsurf=0)
pipe.data.materials.clear(); pipe.data.materials.append(red_mat)
log("collar piping", len(pipe.data.vertices))

# ---------------------------------------------------------------- waist seam
def build_waist():
    z = 1.115
    n = 80
    pts = []
    norms = []
    for i in range(n):
        a = 2 * math.pi * i / n
        x = 0.170 * math.cos(a)
        y = 0.185 * math.sin(a)
        hit = cbvh.find_nearest(Vector((x, y, z)))
        if hit[0] is None:
            continue
        p = hit[0]
        nn = hit[1].copy()
        if nn.length < 1e-8:
            nn = Vector((0, -1, 0))
        nn.normalize()
        radial = Vector((p.x, p.y, 0.0))
        if radial.length > 1e-8 and nn.dot(radial) < 0:
            nn = -nn
        pts.append(p + nn * 0.0025)
        norms.append(nn)
    verts = []
    faces = []
    rings = 8
    for i, p in enumerate(pts):
        a = pts[(i - 1) % len(pts)]
        b = pts[(i + 1) % len(pts)]
        t = (b - a)
        if t.length < 1e-9:
            t = Vector((1, 0, 0))
        t.normalize()
        nn = norms[i % len(norms)].copy()
        binorm = nn.cross(t)
        if binorm.length < 1e-8:
            binorm = Vector((0, 0, 1))
        binorm.normalize()
        for k in range(rings):
            a2 = 2 * math.pi * k / rings
            offset = (math.cos(a2) * nn + math.sin(a2) * binorm) * 0.0022
            verts.append(tuple(p + offset))
    n = len(pts)
    for i in range(n):
        for k in range(rings):
            a = i * rings + k
            b = i * rings + (k + 1) % rings
            c = ((i + 1) % n) * rings + (k + 1) % rings
            d = ((i + 1) % n) * rings + k
            faces.append((a, b, c, d))
    def wf(co):
        return z_weights(co.z, 0.35, 0.65)
    return make_object("Terry_WaistSeam", verts, faces, navy_seam, wf, solidify=0.0, subsurf=0)

build_waist()

# ---------------------------------------------------------------- pockets
def build_pocket(side):
    cx = side * 0.090
    z0, z1 = 1.190, 1.260
    hw, hh = 0.030, 0.035
    nu, nv = 16, 20
    verts = []
    faces = []
    for j in range(nv + 1):
        v = j / nv
        z = lerp(z0, z1, v)
        for i in range(nu + 1):
            u = i / nu
            x = cx + lerp(-hw, hw, u)
            yf = cloth_front(x, z)
            if yf is None:
                yf = -0.13
            y = yf + 0.0022 + 0.0008 * math.cos(math.pi * u)
            verts.append((x, y, z))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            b = a + 1
            c = a + (nu + 1) + 1
            d = a + (nu + 1)
            faces.append((a, b, c, d))
    def wf(co):
        return z_weights(co.z, 0.85, 0.15)
    return make_object(f"Terry_Pocket_{'L' if side < 0 else 'R'}", verts, faces, navy_pocket, wf, solidify=0.0012, subsurf=1)

build_pocket(-1)
build_pocket(1)

# ---------------------------------------------------------------- stitching
def add_stitches(name, points, normals, offset, mat, dash_len=0.0034, gap=0.0026, radius=0.00062, closed=False):
    dashes = []
    segs = list(zip(points[:-1], points[1:]))
    if closed:
        segs.append((points[-1], points[0]))
    for a, b in segs:
        seg = b - a
        L = seg.length
        if L < 1e-9:
            continue
        t = seg / L
        d = 0.0
        while d < L - 1e-6:
            p = a + t * d
            idx = min(range(len(points)), key=lambda i: (points[i] - p).length)
            n = normals[idx].copy()
            if n.length < 1e-8:
                n = Vector((0, -1, 0))
            n.normalize()
            center = p + n * offset
            quat = t.to_track_quat("Z", "Y")
            mesh = bpy.data.meshes.new(f"{name}_dash_{len(dashes)}")
            bm = bmesh.new()
            bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=8, radius1=radius, radius2=radius, depth=dash_len, matrix=quat.to_matrix().to_4x4())
            bm.to_mesh(mesh); bm.free()
            ob = bpy.data.objects.new(f"{name}_dash_{len(dashes)}", mesh)
            scene.collection.objects.link(ob)
            ob.location = center
            dashes.append(ob)
            d += dash_len + gap
    if not dashes:
        return None
    bpy.ops.object.select_all(action="DESELECT")
    for o in dashes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = dashes[0]
    bpy.ops.object.join()
    j = bpy.context.object
    j.name = name
    for p in j.data.polygons:
        p.use_smooth = True
    finish(j, lambda co: {"mixamorigSpine2": 0.8, "mixamorigSpine1": 0.2}, solidify=0.0, subsurf=0)
    j.data.materials.clear(); j.data.materials.append(mat)
    log(name, "dashes", len(dashes))
    return j

# placket edge stitches, using the placket surface
for side in (-1, 1):
    pts = []
    norms = []
    for k in range(40):
        z = lerp(1.14, 1.40, k / 39)
        x = side * 0.0115
        hit = plq_bvh.ray_cast(Vector((x, -0.8, z)), Vector((0, 1, 0)), 1.6)
        if hit[0] is None:
            continue
        pts.append(Vector((x, hit[0].y + 0.0008, z)))
        norms.append(Vector((0, 1, 0)))
    add_stitches(f"Terry_Stitch_Placket_{'L' if side < 0 else 'R'}", pts, norms, 0.0002, thread_mat, closed=False)

# waist stitch below the seam
z = 1.104
pts = []
norms = []
for i in range(80):
    a = 2 * math.pi * i / 80
    x = 0.170 * math.cos(a)
    y = 0.185 * math.sin(a)
    hit = cbvh.find_nearest(Vector((x, y, z)))
    if hit[0] is None:
        continue
    p = hit[0]
    n = hit[1].copy()
    if n.length < 1e-8:
        n = Vector((0, -1, 0))
    n.normalize()
    radial = Vector((p.x, p.y, 0.0))
    if radial.length > 1e-8 and n.dot(radial) < 0:
        n = -n
    pts.append(p + Vector((0, 0, -0.006)) + n * 0.0012)
    norms.append(n)
add_stitches("Terry_Stitch_Waist", pts, norms, 0.0002, thread_mat, closed=True)

# pocket top stitches
for side in (-1, 1):
    cx = side * 0.090
    pts = []
    norms = []
    for k in range(16):
        x = lerp(cx - 0.027, cx + 0.027, k / 15)
        z = 1.256
        yf = cloth_front(x, z)
        if yf is None:
            continue
        pts.append(Vector((x, yf + 0.0036, z)))
        norms.append(Vector((0, 1, 0)))
    add_stitches(f"Terry_Stitch_Pocket_{'L' if side < 0 else 'R'}", pts, norms, 0.0002, thread_mat, closed=False)

bpy.ops.wm.save_as_mainfile(filepath=OUT)
log("saved", OUT)
