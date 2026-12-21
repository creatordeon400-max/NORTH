import bpy
import os
import glob

scene = bpy.context.scene
props = bpy.types.ImageFormatSettings.bl_rna.properties["file_format"]
print("FILE FORMAT ENUM:", [e.identifier for e in props.enum_items])
print("FFMPEG PROP:", scene.render.ffmpeg is not None)
if scene.render.ffmpeg:
    print("FFMPEG FORMAT ENUM:", [e.identifier for e in scene.render.ffmpeg.bl_rna.properties["format"].enum_items])
    print("FFMPEG CODEC ENUM:", [e.identifier for e in scene.render.ffmpeg.bl_rna.properties["codec"].enum_items])

print("\nBLENDER BIN FFMPEG:")
for p in glob.glob(r"C:\Program Files\Blender Foundation\Blender 5.3\**\ffmpeg*", recursive=True):
    print(p)

print("\nPYTHON MODULES:")
for mod in ("imageio", "imageio_ffmpeg", "moviepy", "av"):
    try:
        __import__(mod)
        print(mod, "YES")
    except Exception as e:
        print(mod, "no")
