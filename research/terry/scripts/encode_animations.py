import os
import subprocess
import imageio_ffmpeg

BASE = r"C:\Users\hp\Documents\North\research\terry\renders\rev02\animations"
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
print("FFMPEG", ffmpeg)

for tag, count in (("expression_test", 48), ("wave_test", 48), ("idle_test", 40)):
    out = os.path.join(BASE, tag + ".mp4")
    cmd = [
        ffmpeg, "-y", "-framerate", "24",
        "-i", os.path.join(BASE, tag, tag + "_%04d.png"),
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
        "-movflags", "+faststart", out
    ]
    print("ENCODING", tag)
    subprocess.run(cmd, check=True)
print("DONE")
