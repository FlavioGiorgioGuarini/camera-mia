"""An original impossible projector / shotgun prop, authored in camera space.
From project root, run Blender -b --factory-startup -t 2 -P scripts/cinema-shotgun.py.
The measurements are model units. These closed solids have no functional internals.
"""
import bpy
import math
import random
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
rng = random.Random(17017)
sin, cos, tau = math.sin, math.cos, math.tau
ink, iron, steel, nick, shine = 0x151720, 0x302d36, 0x534e51, 0x8e8380, 0xc3b5a0
rust, brass, gold, ash = 0x86412d, 0xae703b, 0xd8a25c, 0x635451
oak, burl, bark, hide, stitch = 0x844125, 0xa65733, 0x491f18, 0x3e3134, 0xac845a
red, ruby = 0xa32623, 0xff5532

class Part:
    def __init__(self, name):
        self.name = name
        self.v, self.f, self.c, self.smooth = [], [], [], []

    def vertex(self, p, color):
        self.v.append((p[0], -p[2], p[1]))
        f = rng.uniform(.86, 1.07)
        self.c.append(tuple(min(1, (((color >> i) & 255) / 255)**2.2 * f) for i in [16,8,0]) + (1,))
        return len(self.v) - 1

    def face(self, ids, smooth=False):
        self.f.append(tuple(ids))
        self.smooth.append(smooth)

    def skins(self, rings, smooth):
        n = len(rings[0])
        for a,b in zip(rings, rings[1:]):
            for k in range(n):
                j=(k+1)%n
                self.face([a[k], a[j], b[j], b[k]], smooth)
        self.face(reversed(rings[0]))
        self.face(rings[-1])

    # Superellipse profiles. Each section is (z, x, y, radius x, radius y).
    def hull(self, color, rows, power=.46, n=16, smooth=False):
        path = []
        def shape(v):
            return math.copysign(abs(v)**power, v)
        for z,x,y,w,h in rows:
            path.append([self.vertex((x+w*shape(cos(a)), y+h*shape(sin(a)), z),color)
                         for a in ((i+.5)*tau/n for i in range(n))])
        self.skins(path, smooth)

    def plate(self, color, x,y,z, w,h,d, bevel=.012):
        b=min(bevel,w*.27,h*.27,d*.27)
        self.hull(color, [(z-d/2,x,y,w/2-b,h/2-b), (z-d/2+b,x,y,w/2,h/2),
                          (z+d/2-b,x,y,w/2,h/2), (z+d/2,x,y,w/2-b,h/2-b)],.27,8)

    def shaft(self,color,a,b,r,end=None,n=12,smooth=False):
        p,q=Vector(a),Vector(b)
        axis=(q-p).normalized()
        u=axis.orthogonal().normalized()
        v=axis.cross(u)
        path=[]
        for ctr,rad in [(p,r),(q,r if end is None else end)]:
            path.append([self.vertex(ctr+rad*(cos(t)*u+sin(t)*v),color)
                         for t in (tau*i/n for i in range(n))])
        self.skins(path,smooth)

    def join(self):
        mesh=bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.v, [], self.f)
        mesh.update()
        for polygon, smooth in zip(mesh.polygons, self.smooth):
            polygon.use_smooth=smooth
        tint=mesh.color_attributes.new(name="Color",type='BYTE_COLOR',domain='POINT')
        for attr,c in zip(tint.data,self.c):
            attr.color=c
        mesh.color_attributes.active_color=tint
        obj=bpy.data.objects.new(self.name,mesh)
        bpy.context.scene.collection.objects.link(obj)
        print(self.name, len(self.v), 'vertices')

frame=Part("Projector")
# Two concentric ridges, vent slots and aged barrel jackets.
for y,r,finish,z in [(0,.143,steel,-3.04),(-.272,.111,iron,-2.81)]:
    frame.shaft(finish,(0,y,z),(0,y,-.487),r,r+.023,24,True)
    frame.shaft(nick,(0,y,z-.025),(0,y,z+.041),r+.014,r+.008,24)
    frame.shaft(ink,(0,y,z-.03),(0,y,z-.024),r*.84,n=24)
for z in [-2.895,-2.67,-1.03,-.963,-.77]:
    frame.shaft(iron,(0,0,z),(0,0,z+.061),.165,.169,24)
    frame.shaft(nick,(0,0,z),(0,0,z+.012),.166,.164,24)
frame.plate(iron,0,-.116,-2.653,.367,.591,.162)
frame.plate(steel,0,.148,-1.853,.096,.073,1.983)
for i in range(13):
    frame.plate(ink,0,.186,-2.592+.117*i,.078,.008,.066)
frame.plate(iron,0,.194,-2.803,.089,.129,.135)
frame.plate(ruby,0,.257,-2.803,.041,.046,.09)
# Sculpted camera housing. A cracked brass film gate stands in for sights.
frame.hull(iron,[(-.839,0,-.101,.179,.281),(-.703,0,-.095,.257,.324),
                 (.318,0,-.095,.273,.337),(.531,0,-.106,.227,.294),(.633,0,-.128,.162,.241)],.36,20)
frame.plate(steel,0,.188,-.142,.365,.127,1.20,.042)
frame.plate(ink,0,.252,-.117,.181,.019,1.02)
for s in [-1,1]:
    frame.plate(brass,.129*s,.251,-.11,.023,.022,1.047)
    frame.plate(iron,.108*s,.283,.219,.082,.141,.142)
    frame.plate(gold,.087*s,.349,.26,.026,.037,.042)
    frame.plate(steel,s*.249,-.082,-.119,.043,.468,1.066,.028)
    frame.plate(ink,s*.267,.046,-.175,.028,.149,.721)
    frame.plate(brass,s*.27,-.192,-.059,.031,.067,.789)
    for k in range(7):
        frame.plate(ink,s*.287,-.193,-.36+k*.093,.009,.041,.048)
    for z in [-.566,.351]:
        for y in [.081,-.231]:
            frame.shaft(nick,(s*.266,y,z),(s*.302,y,z),.041,n=8)
            frame.shaft(ink,(s*.302,y,z),(s*.307,y,z),.017,n=6)
# Art Deco gilding and a XVII tally scratched across the receiver.
for s in [-1,1]:
    frame.shaft(gold,(-.072*s,.27,-.532),(.072*s,.27,-.397),.01,n=6)
    frame.shaft(gold,(.072,.27,-.245+.074*s),(-.072,.27,-.245),.01,n=6)
    for z in [-.082,.054]:
        frame.shaft(gold,(.07,.27,z),(-.07,.27,z),.01,n=6)
        frame.shaft(gold,(.067*s,.27,z-.031),(.067*s,.27,z+.031),.008,n=6)
    # Pitting across the rail and thin streaks where the finish has worn off.
    for i in range(26):
        z=rng.uniform(-.524,.272)
        y=rng.choice([rng.uniform(-.166,-.044),rng.uniform(.127,.151)])
        frame.shaft(rng.choice([nick,ash,rust,iron]),(s*.271,y,z),
                    (s*.271,y+rng.uniform(-.019,.019),z+rng.uniform(.016,.09)),rng.uniform(.003,.008),.001,n=4)
    for k in range(9):
        z=-1.071-.177*k
        x=s*(.058+.037*sin(k*7.4))
        y=math.sqrt((.158-.011*k/9)**2 - x*x)
        frame.shaft(ash if k%2 else nick,(x,y,z),(x,y-.002,z-.098),.004,.001,n=4)
for k in range(21):
    x=rng.choice([-1,1])*rng.uniform(.151,.181)
    z=rng.uniform(-.704,.331)
    frame.shaft(rng.choice([rust,nick]),(x,.248,z),(x*.973,.251,z+rng.uniform(.024,.121)),.004,n=4)
# Scalloped walnut, stitched leather cuff and fluted cap.
frame.hull(oak,[(.461,0,-.101,.219,.24),(.606,0,-.114,.224,.269),(.786,0,-.21,.171,.22),
                (.974,0,-.321,.147,.194),(1.312,0,-.463,.175,.207),(1.433,0,-.493,.19,.199)],.671,20)
for i in range(8):
    z=.635+.067*i
    y=-.131-.035*i
    frame.hull(bark if i%2 else hide,[(z,0,y,.226-.009*i,.269-.008*i),
               (z+.043,0,y-.023,.223-.009*i,.269-.008*i)],.71,12)
frame.hull(brass,[(.532,0,-.117,.228,.273),(.58,0,-.121,.229,.274)],.569,16)
# Filigree cassette. Isolated moving piece.
bolt=Part("Shutter")
for s in [-1,1]:
    bolt.plate(nick,.286*s,.047,-.306,.023,.097,.402)
    bolt.shaft(steel,(.28*s,.02,-.158),(.393*s,.026,-.158),.036,.051)
    bolt.shaft(nick,(.38*s,.026,-.158),(.401*s,.026,-.158),.066)
# A ridged wood shoe, bound with copper and heat-darkened at the front.
shoe=Part("Pump")
shoe.hull(bark,[(-2.409,0,-.227,.153,.149),(-2.354,0,-.223,.235,.213),
                (-1.293,0,-.224,.232,.216),(-1.248,0,-.217,.184,.167)],.523,16)
for k in range(12):
    z=-2.374+.091*k
    r=.245+.011*sin(k*.779)
    shoe.hull([brass,oak,burl,oak,bark,oak,burl,oak,burl,oak,oak,brass][k],
              [(z,0,-.226,r-.011,.214),(z+.019,0,-.226,r,.233),
               (z+.066,0,-.226,r,.233),(z+.084,0,-.226,r-.011,.211)],.584,16)
# The supporting glove wraps around the pump. Knuckles, cuff and glove
# seams all move with the pump instead of skating across it during recoil.
glove=Part("Gauntlet")
glove.hull(hide,[(-2.024,-.179,-.371,.17,.111),(-1.946,-.132,-.349,.241,.179),
                 (-1.522,-.104,-.372,.241,.223),(-1.407,-.156,-.394,.166,.154)],.769,14,True)
for k in range(4):
    z=-1.978+.127*k
    x=.224-.017*abs(k-1)
    cuts=[(-.159,-.459,z),(.068,-.487,z),(x,-.398,z),(.285,-.247,z),(.264,-.143-.027*abs(k-1),z)]
    for i,(p,q) in enumerate(zip(cuts,cuts[1:])):
        glove.shaft(hide if i<2 else ash,p,q,.079,.071,n=9,smooth=True)
    glove.shaft(ink,(.29,-.29,z),(.295,-.258,z),.069,n=9)
glove.shaft(hide,(-.297,-.28,-1.53),(-.287,-.126,-1.712),.123,.102,n=12,smooth=True)
glove.shaft(ash,(-.287,-.126,-1.712),(-.199,-.026,-1.91),.101,.083,n=12,smooth=True)
glove.shaft(stitch,(-.374,-.082,-1.753),(-.268,.012,-1.915),.009,n=6)
glove.hull(ink,[(-1.661,-.123,-.483,.219,.147),(-1.431,-.227,-.497,.229,.196),
                 (-1.282,-.32,-.612,.233,.206),(-.564,-.664,-.937,.299,.323),
                 (.04,-.787,-1.211,.361,.396)],.757,14)
for i in range(4):
    p=(-.296-.065*i,-.542-.054*i,-1.417+.103*i)
    q=(p[0]-.028,p[1]-.024,p[2]+.051)
    glove.shaft([hide,brass,iron,hide][i],p,q,.258,.261,n=14)
for part in (frame,shoe,bolt,glove):
    part.join()
target=Path(__file__).resolve().parents[1]/'public/models/cinema-shotgun.glb'
bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',export_materials='NONE',
                          export_vertex_color='ACTIVE', export_yup=True,export_texcoords=False)
