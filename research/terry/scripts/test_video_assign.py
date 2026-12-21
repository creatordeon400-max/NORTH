import bpy

scene = bpy.context.scene
print("runtime enum:", [e.identifier for e in scene.render.image_settings.bl_rna.properties["file_format"].enum_items])
scene.render.ffmpeg.format = "MPEG4"
scene.render.ffmpeg.codec = "H264"
try:
    scene.render.image_settings.file_format = "FFMPEG"
    print("assigned FFMPEG ok ->", scene.render.image_settings.file_format)
except Exception as e:
    print("assign fail:", e)
    try:
        scene.render.image_settings.file_format = "MPEG4"
        print("assigned MPEG4 ok ->", scene.render.image_settings.file_format)
    except Exception as e2:
        print("assign MPEG4 fail:", e2)
print("ffmpeg format", scene.render.ffmpeg.format, "codec", scene.render.ffmpeg.codec)
