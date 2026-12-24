"""Models every object in the office and bakes soft light into it. Run: python office.py  (needs: pip install bpy)
Units: one desk cell is 1 wide and 1.25 deep. Blender is z-up, y points away from the viewer. Output: web/vendor/office.glb"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'vendor'); CW, CD = 1.0, 1.25
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
def lin(h): return tuple(((c / 255 + .055) / 1.055) ** 2.4 if c > 10 else c / 3294 for c in ((h >> 16) & 255, (h >> 8) & 255, h & 255))
WHITE, PUTTY, DARK, INK, GREY, SCREEN = lin(0xF1F2EE), lin(0xDEDCD0), lin(0x34363C), lin(0x1C1D21), lin(0xA9ACAE), lin(0xffffff)
class Part:
    def __init__(s, name): s.name, s.bm = name, bmesh.new(); s.col = s.bm.verts.layers.float_color.new('c')
    def add(s, bm2, m, color):
        me = bpy.data.meshes.new('t'); bm2.transform(m); bm2.to_mesh(me); bm2.free(); n = len(s.bm.verts); s.bm.from_mesh(me); s.bm.verts.ensure_lookup_table()
        for v in s.bm.verts[n:]: v[s.col] = (*color, 1)
        bpy.data.meshes.remove(me); return s
    def box(s, c, d, color, r=.012, seg=2, cuts=(0, 0), taper=None, rot=None):
        b = bmesh.new(); bmesh.ops.create_cube(b, size=1)
        for v in b.verts: v.co = Vector((v.co.x * d[0], v.co.y * d[1], v.co.z * d[2]))
        if taper:
            for v in b.verts:
                if v.co.y > 0: v.co.x *= taper; v.co.z *= taper
        if r: bmesh.ops.bevel(b, geom=b.edges[:], offset=r, segments=seg, profile=.5, affect='EDGES')
        for ax, n in enumerate(cuts):
            for k in range(1, n):
                no = Vector((0, 0, 0)); no[ax] = 1; co = Vector((0, 0, 0)); co[ax] = d[ax] * (k / n - .5); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=co, plane_no=no)
        return s.add(b, Matrix.Translation(c) @ (rot or Matrix()), color)
    def ball(s, c, d, color, u=16, v=10, cut=None, rot=None):
        b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=u, v_segments=v, radius=.5)
        for q in b.verts: q.co = Vector((q.co.x * d[0], q.co.y * d[1], q.co.z * d[2]))
        if cut: bmesh.ops.delete(b, geom=[q for q in b.verts if cut(q.co)], context='VERTS')
        return s.add(b, Matrix.Translation(c) @ (rot or Matrix()), color)
    def rod(s, a, z, r, color, r2=None, u=8, cap=True):
        a, z = Vector(a), Vector(z); dd = z - a; b = bmesh.new(); bmesh.ops.create_cone(b, cap_ends=True, segments=u, radius1=r, radius2=r2 or r, depth=dd.length)
        s.add(b, Matrix.Translation((a + z) / 2) @ dd.to_track_quat('Z', 'Y').to_matrix().to_4x4(), color)
        if cap: s.ball(a, (r * 2,) * 3, color, u, 5); s.ball(z, ((r2 or r) * 2,) * 3, color, u, 5)
        return s
    def loft(s, rings, color, u=16):
        b = bmesh.new(); L = []
        for (x, y, z, rx, ry) in rings: L.append([b.verts.new((x + rx * math.copysign(abs(math.cos(t)) ** .8, math.cos(t)), y + ry * math.copysign(abs(math.sin(t)) ** .8, math.sin(t)), z)) for t in [2 * math.pi * k / u for k in range(u)]])
        for A, B in zip(L, L[1:]):
            for k in range(u): b.faces.new((A[k], A[(k + 1) % u], B[(k + 1) % u], B[k]))
        b.faces.new(L[0][::-1]); b.faces.new(L[-1]); return s.add(b, Matrix(), color)
P = {}
def part(n): P[n] = Part(n); return P[n]
# ---- desk: white laminate, drawers, a low screen behind it, a tube monitor
p = part('desk'); p.box((0, .1, .40), (.90, .46, .03), WHITE, .008, 1, (10, 5)); p.box((.29, .1, .195), (.26, .42, .37), PUTTY, .008)
for k in range(3): p.box((.29, -.113, .085 + k * .115), (.235, .012, .105), WHITE, .004, 1); p.box((.29, -.124, .115 + k * .115), (.09, .012, .012), GREY, .003, 1)
p.box((-.425, .1, .195), (.025, .42, .37), PUTTY, .004, 1); p.box((-.02, .205, .515), (.36, .22, .27), PUTTY, .022, 2, taper=.82); p.box((-.02, .15, .42), (.2, .16, .02), PUTTY, .006, 1)
p.box((-.02, .092, .52), (.31, .012, .222), DARK, .008, 2); p.box((-.02, -.055, .421), (.30, .10, .014), PUTTY, .005, 1); p.box((-.02, -.055, .43), (.275, .078, .008), WHITE, .002, 1, (12, 4))
p = part('wall'); p.box((0, .355, .37), (.985, .035, .70), WHITE, .008, 2, (10, 0, ))
# ---- glass of the monitor: a slightly domed sheet, uv mapped
def glass():
    b = bmesh.new(); uv = b.loops.layers.uv.new('u'); N = 6; g = [[b.verts.new((-.02 + .27 * (x / N - .5), .084 - .010 * (1 - (2 * x / N - 1) ** 2) * (1 - (2 * y / N - 1) ** 2), .522 + .185 * (y / N - .5))) for x in range(N + 1)] for y in range(N + 1)]
    for y in range(N):
        for x in range(N):
            f = b.faces.new((g[y][x], g[y][x + 1], g[y + 1][x + 1], g[y + 1][x]))
            for l, (a, c) in zip(f.loops, ((x, y), (x + 1, y), (x + 1, y + 1), (x, y + 1))): l[uv].uv = (a / N, c / N)
    return b
# ---- chair
p = part('chair'); CY = -.27
p.box((0, CY, .245), (.27, .26, .05), DARK, .022, 2); p.box((0, CY - .135, .42), (.25, .04, .22), DARK, .018, 2); p.box((0, CY - .14, .30), (.05, .02, .12), INK, .006, 1); p.rod((0, CY, .06), (0, CY, .23), .016, GREY, u=8, cap=False)
for k in range(5): a = k * 1.2566 + .3; e = (math.cos(a) * .14, CY + math.sin(a) * .14, .03); p.rod((0, CY, .055), e, .012, GREY, u=6); p.ball((e[0], e[1], .018), (.036,) * 3, INK, 6, 4)
# ---- a person at work: shirt, hands, head, hair and trousers are separate so each one can be a different person
p = part('shirt'); p.loft([(0, CY - .005, .265, .085, .066), (0, CY - .01, .32, .088, .066), (0, CY, .40, .10, .068), (0, CY + .005, .475, .108, .062), (0, CY + .01, .515, .085, .05), (0, CY + .012, .537, .036, .032)], (1, 1, 1))
for s in (-1, 1): p.rod((s * .102, CY + .005, .485), (s * .132, CY + .045, .385), .032, (1, 1, 1), .028); p.rod((s * .132, CY + .045, .385), (s * .085, CY + .185, .435), .028, (1, 1, 1), .022)
p = part('hands')
for s in (-1, 1): p.ball((s * .075, CY + .212, .441), (.038, .055, .026), (1, 1, 1), 8, 6)
p = part('head'); p.rod((0, CY + .012, .52), (0, CY + .015, .565), .026, (1, 1, 1), cap=False); p.ball((0, CY + .02, .622), (.128, .142, .152), (1, 1, 1), 14, 10)
for s in (-1, 1): p.ball((s * .064, CY + .02, .617), (.018, .03, .036), (1, 1, 1), 8, 6)
p.ball((0, CY + .09, .618), (.020, .022, .026), (1, 1, 1), 8, 6)
# two faces: at work, and caught
FY = CY + .02; BLACK, RED = lin(0x17181b), lin(0x7d2a22)
p = part('face'); p.box((0, FY + .0615, .589), (.030, .010, .006), RED, .002, 1)
for s in (-1, 1): p.ball((s * .025, FY + .0605, .634), (.026, .016, .026), WHITE, 10, 8); p.ball((s * .024, FY + .0675, .633), (.013, .009, .015), BLACK, 8, 6); p.box((s * .025, FY + .064, .652), (.026, .010, .006), BLACK, .002, 1)
p = part('shock'); p.ball((0, FY + .058, .583), (.030, .022, .036), RED, 10, 8)
for s in (-1, 1): p.ball((s * .027, FY + .0605, .637), (.042, .022, .046), WHITE, 12, 10); p.ball((s * .026, FY + .0715, .637), (.011, .008, .012), BLACK, 8, 6)
p = part('hair'); p.ball((0, CY + .014, .632), (.146, .158, .160), (1, 1, 1), 20, 14, cut=lambda c: c.z < -.012 - c.y * -.62 or c.y > .066)
p = part('longhair'); p.ball((0, CY + .010, .628), (.152, .160, .164), (1, 1, 1), 20, 14, cut=lambda c: c.y > .03 and c.z < .03); p.loft([(0, CY - .035, .53, .058, .024), (0, CY - .038, .58, .068, .036), (0, CY - .02, .63, .066, .05)], (1, 1, 1))
p = part('legs')
for s in (-1, 1): p.rod((s * .045, CY, .285), (s * .055, CY + .19, .285), .042, (1, 1, 1), .036); p.rod((s * .055, CY + .19, .285), (s * .055, CY + .20, .05), .034, (1, 1, 1), .026); p.box((s * .055, CY + .225, .02), (.05, .11, .036), INK, .012, 2)
# ---- the one that is leaving: standing, carrying a box with a plant in it. legs are separate so they can walk
p = part('leaver'); p.loft([(0, 0, .30, .078, .06), (0, 0, .36, .08, .06), (0, 0, .44, .098, .064), (0, 0, .52, .104, .06), (0, 0, .555, .08, .048), (0, 0, .575, .034, .03)], (1, 1, 1))
for s in (-1, 1): p.rod((s * .1, 0, .52), (s * .125, -.03, .425), .03, (1, 1, 1), .026); p.rod((s * .125, -.03, .425), (s * .095, -.15, .425), .026, (1, 1, 1), .021)
p = part('box'); K = lin(0xC89B66); p.box((0, -.17, .455), (.2, .15, .12), K, .004, 1); p.box((0, -.17, .519), (.18, .13, .006), lin(0x8F6A40), 0); p.rod((.03, -.16, .5), (.03, -.16, .55), .026, WHITE, .03)
for k in range(7): a = k * .9; p.ball((.03 + .03 * math.cos(a), -.16 + .03 * math.sin(a), .59 + .012 * (k % 3)), (.03, .03, .075), lin(0x2F7D4B), 6, 5, rot=Matrix.Rotation(.5, 4, Vector((-math.sin(a), math.cos(a), 0))))
p = part('leg'); p.rod((0, 0, 0), (0, 0, -.25), .036, (1, 1, 1), .026); p.box((0, -.02, -.278), (.05, .11, .036), INK, .012, 2)
# ---- things people leave on desks
p = part('mug'); p.rod((.17, .02, .416), (.17, .02, .476), .026, (1, 1, 1), .028, 14, False); p.rod((.17, .02, .468), (.17, .02, .4775), .022, lin(0x3a2417), u=12, cap=False)
p = part('papers')
for k in range(6): p.box((-.33, .03, .4175 + k * .006), (.15, .2, .005), WHITE, 0, rot=Matrix.Rotation(((k * 37) % 11 - 5) * .035, 4, 'Z'))
p = part('plant'); p.rod((-.34, .2, .416), (-.34, .2, .49), .034, (1, 1, 1), .044, 14, False)
for k in range(11): a = k * 2.4; p.ball((-.34 + .045 * math.cos(a), .2 + .045 * math.sin(a), .54 + .02 * (k % 4)), (.04, .04, .13), lin([0x2F7D4B, 0x3C9159, 0x276A40][k % 3]), 6, 6, rot=Matrix.Rotation(.55, 4, Vector((-math.sin(a), math.cos(a), 0))))
# ---- the empty chair at the back. nobody is the boss yet
p = part('throne'); L, L2, M = lin(0x2A2320), lin(0x352C28), lin(0xC9CCCE)
p.box((0, 0, 3.0), (3.7, 3.5, .75), L, .32, 5); p.box((0, .15, 3.42), (3.0, 2.8, .3), L2, .15, 4)
for k in range(4): p.box((0, 1.62 + k * .10, 4.25 + k * 1.18), (3.45 - k * .10, .72, 1.24), L if k % 2 else L2, .28, 5, rot=Matrix.Rotation(-.09, 4, 'X'))
p.box((0, 2.0, 9.1), (2.3, .74, 1.05), L2, .30, 5, rot=Matrix.Rotation(-.09, 4, 'X'))
for s in (-1, 1): p.box((s * 2.05, .1, 4.55), (.52, 2.7, .34), L2, .15, 4); p.box((s * 2.05, .9, 3.75), (.22, .4, 1.5), M, .08, 3); p.box((s * 2.05, -.7, 3.75), (.22, .4, 1.5), M, .08, 3)
p.rod((0, 0, .7), (0, 0, 2.8), .26, M, u=20, cap=False)
for k in range(5): a = k * 1.2566 + .31; e = (math.cos(a) * 2.0, math.sin(a) * 2.0, .42); p.rod((0, 0, .62), e, .2, M, .13, 12); p.ball((e[0], e[1], .24), (.46,) * 3, INK, 14, 10)
# ---- building things for the floors below
p = part('drawer'); p.box((0, 0, 0), (.86, .9, .52), (1, 1, 1), .02, 2, (4, 6)); p.box((0, -.46, .0), (.90, .03, .56), (1, 1, 1), .012, 2); p.box((0, -.49, -.1), (.3, .04, .045), GREY, .014, 2); p.box((0, -.479, .11), (.34, .012, .15), WHITE, .004, 1)
# ---- light: soft shade from a bright ceiling, plus a window on the left. rays, so it is real occlusion
def dirs(n, seed):
    r = random.Random(seed); o = []
    for i in range(n): z = math.sqrt((i + .5) / n); a = i * 2.39996 + r.random() * .2; q = math.sqrt(1 - z * z); o.append(Vector((math.cos(a) * q, math.sin(a) * q, z)))
    return o
D = dirs(72, 4)
def tri(bms):
    V, F = [], []
    for b, off in bms:
        n = len(V); V += [v.co + off for v in b.verts]; F += [[n + v.index for v in f.verts] for f in b.faces]
    return BVHTree.FromPolygons(V, F)
for q in P.values(): bmesh.ops.triangulate(q.bm, faces=q.bm.faces[:]); q.bm.verts.index_update(); q.bm.faces.ensure_lookup_table(); q.bm.normal_update()
def group(names, floor=True, rep=True):
    L = [(P[n].bm, Vector((x * CW, y * CD, 0))) for n in names for x in ((-1, 0, 1) if rep else (0,)) for y in ((-1, 0, 1) if rep else (0,))]
    if floor: f = bmesh.new(); [f.verts.new(c) for c in ((-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0))]; f.verts.ensure_lookup_table(); f.faces.new(f.verts[:]); f.verts.index_update(); L.append((f, Vector()))
    return tri(L)
def shade(t, co, no, reach, eps=.004):
    q = Vector((0, 0, 1)).rotation_difference(no); hit = 0.
    for v in D:
        h = t.ray_cast(co + no * eps, q @ v, reach)
        if h[0] is not None: hit += 1 - .55 * (h[3] / reach)
    return 1 - hit / len(D)
seat = ['desk', 'wall', 'chair', 'shirt', 'hands', 'head', 'hair', 'legs']
def bake(names, t, reach, k=1.0):
    for n in names:
        b = P[n].bm; c = P[n].col
        for v in b.verts: a = shade(t, v.co, v.normal, reach); a = max(.12, 1 - (1 - a) * k); w = v[c]; warm = 1 - a; v[c] = (w[0] * a * (1 + .05 * warm), w[1] * a, w[2] * a * (1 - .04 * warm), 1)
bake(seat, group(seat), .75); bake(['longhair'], group(['longhair', 'shirt']), .5); bake(['mug', 'papers', 'plant'], group(['desk', 'mug', 'papers', 'plant'], rep=False), .4); bake(['leaver', 'box', 'leg'], group(['leaver', 'box'], rep=False), .5); bake(['throne'], group(['throne'], rep=False), 3.2, 1.1); bake(['drawer'], group(['drawer'], False, False), .5)
# the soft shadow one desk leaves on the carpet. black with alpha, so neighbours multiply together
N, TW, TD = 160, 2.0, 2.2; t = group(['desk', 'wall', 'chair', 'legs', 'shirt'], rep=False); up = Vector((0, 0, 1)); px = []
for y in range(N):
    for x in range(N):
        u, w = (x + .5) / N - .5, (y + .5) / N - .5; a = shade(t, Vector((u * TW, w * TD, 0)), up, 1.0); e = min(1, (.5 - max(abs(u), abs(w))) * 7); px += [0, 0, 0, (1 - a) * .8 * e]
im = bpy.data.images.new('tile', N, N, alpha=True); im.pixels = px; im.filepath_raw = os.path.join(OUT, 'tile.png'); im.file_format = 'PNG'; im.save()
# ---- write it out
tris = 0
def emit(name, b):
    global tris
    me = bpy.data.meshes.new(name); b.to_mesh(me); tris += len(me.polygons); o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
    for f in me.polygons: f.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(38))
    if 'c' in me.color_attributes: me.color_attributes.active_color_index = 0; me.color_attributes.render_color_index = 0
    print(f'{name:9} {len(me.polygons):6} tris'); return o
for n, q in P.items(): emit(n, q.bm)
g = glass(); emit('glass', g)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'office.glb'), export_format='GLB', export_yup=True, export_vertex_color='ACTIVE', export_materials='NONE', export_animations=False)
print('total', tris, 'glb', os.path.getsize(os.path.join(OUT, 'office.glb')) // 1024, 'KB')
bpy.ops.wm.save_as_mainfile(filepath=sys.argv[1]) if len(sys.argv) > 1 else None
