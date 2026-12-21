import bpy

src = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Rigged3.blend"
out = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Rigged4.blend"
bpy.ops.wm.open_mainfile(filepath=src)

rig = bpy.data.objects["Terry_Rig"]
for action in bpy.data.actions:
    if not action.slots:
        action.slots.new(id_type="OBJECT", name="Terry_Rig")

if rig.animation_data is None:
    rig.animation_data_create()

for track in rig.animation_data.nla_tracks:
    for strip in track.strips:
        if strip.action and strip.action.slots:
            strip.action_slot = strip.action.slots[0]
            strip.action_slot_handle = strip.action_slot.handle

rig.animation_data.action = None

bpy.ops.wm.save_as_mainfile(filepath=out)
print("SAVED", out)
for action in bpy.data.actions:
    print("ACTION", action.name, "slots", [(s.name, s.identifier) for s in action.slots])
if rig.animation_data:
    for track in rig.animation_data.nla_tracks:
        for strip in track.strips:
            print("STRIP", track.name, strip.name, "slot", strip.action_slot.name if strip.action_slot else None)