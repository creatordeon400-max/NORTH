import bpy, json, statistics
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend")
head = bpy.data.objects["Terry_Head"]
me = head.data
def stats(pred):
    ws=[]; ar=[]
    for e in me.edges:
        a,b=e.vertices
        pa=head.matrix_world@me.vertices[a].co; pb=head.matrix_world@me.vertices[b].co
        if pred((pa+pb)/2): ws.append((pa-pb).length)
    for p in me.polygons:
        c=head.matrix_world@p.center
        if pred(c): ar.append(p.area)
    ws.sort(); ar.sort()
    return {"n":len(ws), "median_edge": round(statistics.median(ws),4) if ws else None, "p90_edge": round(ws[int(len(ws)*0.9)],4) if ws else None,
            "median_area": round(statistics.median(ar),8) if ar else None, "p90_area": round(ar[int(len(ar)*0.9)],8) if ar else None}
out = {}
out["face"] = stats(lambda p: p.z>1.45 and p.y<0.06)
out["jaw"] = stats(lambda p: 1.38<p.z<1.46 and p.y<0.06)
out["scalp"] = stats(lambda p: p.z>1.60)
out["neck"] = stats(lambda p: 1.30<p.z<1.42 and abs(p.x)>0.08)
out["all"] = stats(lambda p: True)
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))