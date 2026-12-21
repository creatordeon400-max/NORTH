import bpy
import math
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
head = bpy.data.objects.get("Terry_Head")
rig = bpy.data.objects.get("Terry_Rig")

HEAD_SCALE = head.scale.x
HEAD_LOC = head.location.copy()


def gauss(v, c, w):
    return math.exp(-0.5 * ((v - c) / w) ** 2)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def head_world(i):
    return HEAD_SCALE * head.data.vertices[i].co + HEAD_LOC


def add_key(name, fn):
    kb = head.shape_key_add(name=name)
    basis = head.data.shape_keys.key_blocks["Basis"]
    for i in range(len(head.data.vertices)):
        p = head_world(i)
        d_world = fn(p)
        if d_world.length < 1e-12:
            continue
        d_local = d_world / HEAD_SCALE
        kb.data[i].co = basis.data[i].co + d_local
    for k in head.data.shape_keys.key_blocks:
        k.value = 1.0 if k.name == "Basis" else 0.0
    print("added", name, "verts", len(kb.data))


def cheek_raise(p):
    x, y, z = p
    ax = abs(x)
    if not (1.465 < z < 1.565 and 0.025 < ax < 0.115 and y < -0.045):
        return Vector((0.0, 0.0, 0.0))
    f = gauss(z, 1.520, 0.030) * gauss(ax, 0.075, 0.032)
    return Vector((-math.copysign(0.0010 * f, x), -0.0005 * f, 0.0025 * f))


def lip_press(p):
    x, y, z = p
    ax = abs(x)
    if not (ax < 0.060 and 1.488 < z < 1.538 and y < -0.125):
        return Vector((0.0, 0.0, 0.0))
    f = (1.0 - ax / 0.060) * gauss(z, 1.512, 0.020)
    dz = 0.0015 if z < 1.510 else -0.0010
    return Vector((-math.copysign(0.0020 * f, x), -0.0005 * f, dz * f))


def lid_squint(side):
    sgn = -1.0 if side == "L" else 1.0
    cx = sgn * 0.058

    def fn(p):
        x, y, z = p
        if not (1.535 < z < 1.625 and y < -0.075):
            return Vector((0.0, 0.0, 0.0))
        if sgn < 0 and not (-0.105 < x < -0.025):
            return Vector((0.0, 0.0, 0.0))
        if sgn > 0 and not (0.025 < x < 0.105):
            return Vector((0.0, 0.0, 0.0))
        f = gauss(z, 1.575, 0.030) * gauss(abs(x - cx), 0.0, 0.034)
        return Vector((-math.copysign(0.0008 * f, x), -0.0010 * f, -0.0025 * f))

    return fn


if head.data.shape_keys is None:
    head.shape_key_add(name="Basis")

add_key("Cheek_Raise", cheek_raise)
add_key("Lip_Press", lip_press)
add_key("Lid_Squint_L", lid_squint("L"))
add_key("Lid_Squint_R", lid_squint("R"))

bpy.ops.wm.save_as_mainfile(filepath=SRC)
print("SAVED", SRC)
