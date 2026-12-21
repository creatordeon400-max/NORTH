import bpy, json, statistics
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend")
out = {}
for name in ("Terry_Head","Terry_Body","Terry_Hair_Rev","Terry_Beard_Rev","Terry_Clothing","Terry_Eye_Sclera.L","Terry_Lid_L_Upper"):
    o = bpy.data.objects.get(name)
    if not o: continue
    me = o.data
    edges = [ (v.co - me.edges[e].verts[0].co).length for e,v in [] ]
    # world edge lengths
    ws = []
    for e in me.edges:
        a, b = e.vertices
        ws.append((o.matrix_world @ me.vertices[a].co - o.matrix_world @ me.vertices[b].co).length)
    ws.sort()
    areas = [p.area for p in me.polygons]
    areas.sort()
    out[name] = {"verts": len(me.vertices), "polys": len(me.polygons),
        "edge_len_p10": round(ws[len(ws)//10],4), "median": round(statistics.median(ws),4), "p90": round(ws[len(ws)*9//10],4), "max": round(ws[-1],4),
        "area_p10": round(areas[len(areas)//10],6), "median_area": round(statistics.median(areas),6), "max_area": round(areas[-1],6)}
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))