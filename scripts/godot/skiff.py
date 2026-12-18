"""M106 | Pelagia. Original Mars skiff, modeled in millimetres, nose +Y in Blender.

blender --background --factory-startup --disable-autoexec --threads 1 --python-exit-code 1 --python scripts/godot/skiff.py
The exported GLB is in metres, nose -Z, up +Y. The game supplies hover height.
"""
from pathlib import Path
from math import cos, sin, tau
import json
import struct
import bpy

target = Path(__file__).resolve().parents[2] / "public/orbit/skiff.glb"
vertices, faces, slots = [], [], []
CARBON, STEEL, PEARL, GOLD, GLASS, MINT = range(6)


def ring(points):
    start = len(vertices)
    vertices.extend(tuple(v * .001 for v in p) for p in points)
    return list(range(start, len(vertices)))


def face(indices, material):
    faces.append(indices)
    slots.append(material)


def loft(sections, materials, ends):
    """CCW sections as viewed from the last station. Vary finish per chine."""
    last = ring(sections[0])
    face(last[::-1], ends[0])
    for points, finish in zip(sections[1:], materials, strict=True):
        top = ring(points)
        for i in range(len(top)):
            m = finish if isinstance(finish, int) else finish[i]
            face([last[i-1], last[i], top[i], top[i-1]], m)
        last = top
    face(last, ends[1])


def plate(points, z, height, paint, edge=STEEL, bevel=.12, slope=0):
    """Convex armour panel with an inset shoulder, optionally canted outboard."""
    if sum(a*y-b*x for (a,b), (x,y) in zip(points,points[1:]+points[:1])) < 0:
        points = points[::-1]
    cx = sum(p[0] for p in points) / len(points)
    cy = sum(p[1] for p in points) / len(points)

    def layer(t, shrink):
        return [(x, y, z + t + slope*(abs(x)-100))
                for a,b in points for x,y in [((1-shrink)*a+shrink*cx, (1-shrink)*b+shrink*cy)]]

    if bevel:
        loft([layer(0,0), layer(height*.62,0), layer(height,bevel)],
             [edge,paint], [edge,paint])
    else:
        loft([layer(0,0),layer(height,0)], [edge], [edge,paint])


def fuselage():
    # y, half beam, keel, deck. Clockwise XZ gives +Y in Blender.
    sections = []
    for y,w,k,d in [(-242,30,-15,2),(-166,79,-47,27),(-25,99,-77,47),
                    (126,78,-57,40),(286,42,-30,18),(380,8,-9,2)]:
        sections.append([(x*w,y,k+(d-k)*h) for x,h in
                         [(-.56,0),(-1,.35),(-1,.65),(-.74,.90),(-.47,1),
                          (.47,1),(.74,.90),(1,.65),(1,.35),(.56,0)]])
    finish = [CARBON,CARBON,STEEL,GOLD,PEARL,CARBON,PEARL,GOLD,STEEL,CARBON]
    loft(sections, [finish]*5, [STEEL,GOLD])
    # Cockpit blister tapers into the prow. Raised centre rib catches the sky.
    glass = []
    for y,w,b,h in [(69,29,39,47),(105,47,37,74),(153,40,33,78),
                    (214,28,25,55),(288,7,15,23)]:
        glass.append([(x*w,y,b+(h-b)*t) for x,t in
                      [(-1,0),(-.72,.66),(0,1),(.72,.66),(1,0)]])
    loft(glass, [[CARBON,GOLD,GLASS,GLASS,GOLD]]*4, [GOLD,GLASS])


def reactor():
    # Alternating polished and recessed concentric lips around the navigation core.
    sections = [[(r*cos(tau*i/16),-19+r*sin(tau*i/16),z) for i in range(16)]
                for r,z in [(76,32),(76,51),(67,59),(58,59),(54,53),
                            (44,53),(41,62),(32,73),(17,78)]]
    loft(sections, [CARBON,STEEL,GOLD,GOLD,CARBON,GLASS,MINT,MINT], [CARBON,MINT])
    for x in (-1,1):
        for i in range(3):
            y = -112 - i*25
            plate([(x*5,y),(x*(49-6*i),y+9),(x*(43-6*i),y-6),(x*5,y-14)],
                  32-i*4, 6, GOLD if i == 0 else STEEL, CARBON, 0)


def wing(side):
    def panel(points,*args,**kwargs):
        plate([(side*x,y) for x,y in points],*args,**kwargs)

    # Swept lift planes fork to leave two open channels behind the tail.
    panel([(47,153),(116,86),(249,-107),(300,-309),(231,-250),(69,-114)],
          -41, 40, CARBON, STEEL, .07, .16)
    panel([(80,111),(113,83),(240,-112),(269,-224),(192,-149),(112,-40)],
          -4, 17, PEARL, STEEL, .08, .16)
    panel([(126,-64),(183,-153),(248,-220),(222,-215),(127,-138)],
          -5, 12, STEEL, CARBON, .06, .16)
    panel([(208,-65),(250,-113),(297,-302),(274,-262)],
          -1, 13, GOLD, CARBON, .04, .16)
    panel([(226,-98),(253,-115),(300,-309),(287,-285)],
          7, 11, CARBON, STEEL, .06, .16)
    panel([(239,-126),(248,-136),(266,-207),(257,-197)],
          17, 3, MINT, MINT, 0, .16)

    # Paired canards and a separate fillet at each intake.
    panel([(39,263),(64,240),(127,117),(99,113),(58,155)],
          -6, 24, PEARL, STEEL, .11)
    panel([(57,239),(69,222),(115,135),(102,142)],17,3,GOLD,GOLD,0)
    panel([(66,103),(105,67),(116,0),(83,-69),(62,-26)],
          17, 21, PEARL, GOLD)
    panel([(79,75),(94,60),(100,12),(90,13)],38,3,GLASS,GLASS,0)

    # Vector thruster pod, turbine hoop and hot plasma mouth.
    sections = []
    for y,c,w,h in [(-380,134,25,17),(-347,132,31,21),(-336,131,41,31),
                    (-316,130,43,33),(-288,129,42,30),(-175,117,51,43),
                    (-80,108,43,37),(-17,93,15,13)]:
        sections.append([(side*c + w*cos(-tau*i/8), y, h*sin(-tau*i/8)-8)
                         for i in range(8)])
    loft(sections, [MINT,GLASS,GOLD,STEEL,CARBON,STEEL,CARBON], [MINT,CARBON])
    panel([(75,-100),(108,-49),(154,-128),(161,-203),(143,-273),
           (99,-226),(74,-163)], 14, 25, PEARL, CARBON)
    for i in range(3):
        y = -143-24*i
        panel([(95+4*i,y),(141+3*i,y-15),(141+3*i,y-25),(95+4*i,y-10)],
              38,4,GLASS,CARBON,0)
    panel([(117,-257),(137,-271),(149,-330),(124,-327)],
          15, 13, MINT, GOLD, .12)

def surface(name, base, metal, rough, glow=None):
    material = bpy.data.materials.new(name)
    if material.node_tree is None:
        material.use_nodes = True
    pbr = material.node_tree.nodes.get('Principled BSDF').inputs
    pbr['Base Color'].default_value = (*base,1)
    pbr['Metallic'].default_value = metal
    pbr['Roughness'].default_value = rough
    if glow:
        pbr['Emission Color'].default_value = (*glow,1)
        pbr['Emission Strength'].default_value = 1.65
    return material


def export():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    fuselage()
    reactor()
    wing(1)
    wing(-1)
    mesh = bpy.data.meshes.new("Pelagia | M106")
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    assert not mesh.validate(), "Mesh needed repairs"
    for mat in [
        surface("Carbon weave",(.013,.026,.043),.43,.34),
        surface("Titanium",(.071,.119,.16),.58,.29),
        surface("Pearl ceramic",(.95,.90,.76),.16,.27),
        surface("Brushed rose gold",(.93,.43,.13),.64,.33),
        surface("Ion glass",(.006,.111,.14),.37,.13),
        surface("Mint plasma",(.33,1,.85),.11,.22,(.28,1,.78)),
    ]:
        mesh.materials.append(mat)
    for polygon, slot in zip(mesh.polygons,slots,strict=True):
        polygon.material_index = slot
        assert polygon.area > 1e-10
    obj = bpy.data.objects.new("M106 Pelagia",mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.update()
    status = bpy.ops.export_scene.gltf(
        filepath=str(target),export_format="GLB",export_yup=True,
        export_animations=False, export_lights=False, export_cameras=False,
        export_texcoords=False,export_tangents=False,export_materials="EXPORT")
    assert 'FINISHED' in status
    data = target.read_bytes()
    magic,version,length,chunk = struct.unpack_from('<4sIII',data)
    assert magic==b'glTF' and version==2 and length==len(data)
    scene = json.loads(data[20:20+chunk])
    assert len(scene['nodes'])==len(scene['meshes'])==1 and not scene.get('cameras')
    primitives = scene['meshes'][0]['primitives']
    positions = [scene['accessors'][p['attributes']['POSITION']] for p in primitives]
    lo = [min(a['min'][i] for a in positions) for i in range(3)]
    hi = [max(a['max'][i] for a in positions) for i in range(3)]
    assert all(abs(a+b) < .002 for a,b in zip(lo,hi))
    assert abs(hi[0]-.3)<.001 and abs(hi[2]-.38)<.001
    assert len(data) <= 100000, "Skiff exceeds size budget"
    print("M106",length,"bytes,",len(mesh.loop_triangles),"triangles,",len(primitives),
          "draws, bounds (m)",[round(x,4) for x in lo+hi])


if __name__ == "__main__":
    export()

