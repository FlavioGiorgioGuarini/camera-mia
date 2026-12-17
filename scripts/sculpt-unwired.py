"""Blender background authoring tool. Original quad lofts in metres, bind axes Y-up after export."""
import bpy, math, sys, random
from math import sin,cos,pi,exp,sqrt
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[-1]).resolve()
out.mkdir(parents=True,exist_ok=True)
def xyz(x,y,z):return (x,-z,y)
def soft(x):return exp(-x*x)
def clamp(x):return max(0,min(1,x))
def mix(a,b,t):return a+(b-a)*t
def curve(seq,f):
 i=min(len(seq)-2,int(f));t=f-i
 a,b,c,d=(seq[max(0,min(len(seq)-1,i+j))] for j in [-1,0,1,2])
 return [v+.5*t*(w-u+t*(2*u-5*v+4*w-x+t*(3*v-3*w+x-u))) for u,v,w,x in zip(a,b,c,d)]
def bone(name,parent,x,y,z):
 b=arm.edit_bones.new(name);b.head=xyz(x,y,z);b.tail=xyz(x,y+.08,z)
 b.use_deform=True
 if parent:b.parent=arm.edit_bones[parent]
def weight(y,chain):
 for i,(name,lo,width) in enumerate(chain):
  if i and y<lo+width:
   t=clamp(.5+(y-lo)/(width*2))
   return [(chain[i-1][0],1-t),(name,t)]
 return [(chain[-1][0],1.)]
def tube(points,segments,chain,color,k=2,part='',s=1):
 start=len(verts); n=segments if hd else max(5,int(segments*.61))
 steps=(len(points)-1)*(k if hd else max(1,round(k*.64)))
 for j in range(steps+1):
  u=j/steps
  cx,y,cz,rx,rz=curve(points,u*(len(points)-1))
  for i in range(n+1):
   a=(2*i/n-1)*pi;sa=sin(a);ca=cos(a)
   x=cx+max(.0003,rx)*sa;z=cz+max(.0003,rz)*ca
   front=clamp(ca*2.7);ax=abs(x)
   shade=.91+.047*sin(12*a+y*4)+.04*sin(17*y-3*a)
   dx=dy=dz=0
   if part=='mask':
    # Orbital depressions, malar ridge, nasal bridge, nostrils, labial cleft, mentalis
    v=y+.075*x+.003*sin(33*x)
    orbit=soft((ax-.059)/.034)*soft((v-2.807)/.028)
    brow=soft((ax-.061)/.052)*soft((v-2.841-.011*sin(37*ax))/.015)
    cheek=soft((ax-.082)/.029)*soft((v-2.766-.22*ax)/.023)
    fold=soft((ax-.031-(2.755-v)*.32)/.006)*soft((v-2.72)/.048)
    nose=soft(x/.019)*soft((v-2.781)/.068)+.88*soft(x/.024)*soft((v-2.753)/.019)
    nostril=soft((ax-.016)/.009)*soft((v-2.743)/.006)
    line=2.69+.006*sin(45*x)-.16*ax
    r=sqrt((x/.046)**2+((v-line)/.035)**2)
    lips=soft((r-1)/.18)
    dark=clamp((1.05-r)*5)
    jaw=soft((v-2.617)/.024)*soft(x/.049)
    cheekDip=soft((ax-.072)/.025)*soft((v-2.719)/.044)
    groove=soft((x+.005*sin(46*v)-.013)/.004)*soft((v-2.937)/.068)
    z+=front*(-.049*orbit+.015*brow+.022*cheek-.007*fold+.023*nose-.019*nostril+.005*lips-.054*dark+.011*jaw-.014*cheekDip-.006*groove)
    shade*=max(.014,1-front*(1.22*orbit+.83*nostril+.99*dark+.44*groove+.34*fold+.35*cheekDip+.21*lips))
    shade*=1-.48*clamp((v-2.889)*11)
    dy=-.065*front*soft(x/.068)*clamp((2.699-v)*24)+.008*front*brow
    dx=front*.12*x*soft((v-2.69)/.039);dz=-.018*front*soft((v-2.64)/.062)
   if part=='chest':
    fold=sin(76*(y-.055*abs(sa))+.65*sin(4*a))
    ribs=soft((y-2.118)/.211)*(.015*fold+.008*sin(6*a+7*y))*abs(sa)**.6
    notch=soft((x-cx)/.019)*soft((y-2.23)/.25)
    collar=soft((y-2.356-.16*ax)/.016)*soft((ax-.14)/.153)
    tendon=.012*sin(9*a+4*y)*soft((y-2.52)/.13)
    ridge=(.023+.007*cos(92*y))*soft((x-cx)/.028)
    rho=ribs+front*(.018*collar-.012*notch)+tendon+max(-ca,0)*ridge+.004*sin(11*a+y*12)
    z+=rho*ca;x+=rho*sa;shade*=.84+rho*6-.22*notch
   if part=='limb':
    radius=(.005*sin(a*5+y*3)+.0027*sin(11*a+y*5.7))*min(1,rx*17)
    x+=radius*sa;z+=radius*ca
    shade*=.92+12*radius
   if part=='iris':shade*=.28+.47*soft((y-2.806)/.007)
   verts.append(xyz(x,y,z)); morph.append(xyz(dx,dy,dz))
   colors.append(tuple(max(.001,min(1,f*shade)) for f in color)+(1,))
   weights.append(weight(y,chain) if type(chain)!=str else [(chain,1.)])
   uv.append((i/n,u))
   if j and i:
    l=len(verts)-1
    faces.append((l-n-2,l-n-1,l,l-1))
def assemble():
 bone('hips',None,0,1.51,0)
 bone('lumbar','hips',.022,1.79,-.03);bone('thorax','lumbar',-.029,2.095,-.07)
 bone('throat','thorax',.006,2.40,-.022);bone('skull','throat',.02,2.65,.105)
 trunk=[('hips',0,0),('lumbar',1.8,.14),('thorax',2.088,.18),('throat',2.43,.08),('skull',2.64,.052)]
 skin=(.108,.099,.085); ash=(.31,.269,.213); sinew=(.066,.054,.047)
 tube([(0,1.37,0,.027,.049),(0,1.44,.004,.135,.091),(.008,1.565,.004,.175,.109),(.027,1.665,-.023,.151,.09),(.035,1.81,-.044,.102,.069),(.004,1.917,-.062,.137,.092),(-.029,2.07,-.091,.204,.123),(-.027,2.205,-.111,.258,.169),(-.009,2.326,-.078,.294,.159),(.006,2.397,-.058,.252,.131),(.006,2.455,-.036,.153,.104),(.017,2.546,.022,.08,.096),(.017,2.655,.099,.088,.083),(.021,2.719,.131,.056,.046)],56,trunk,skin,6,'chest')
 tube([(.009,2.574,.178,.002,.003),(.008,2.592,.177,.045,.045),(.004,2.636,.159,.079,.077),(.003,2.686,.152,.091,.092),(0,2.748,.14,.112,.111),(0,2.799,.135,.13,.115),(-.003,2.845,.12,.136,.128),(-.009,2.92,.109,.127,.131),(-.01,2.971,.106,.091,.091),(-.014,2.996,.1,.041,.045),(-.014,3.001,.1,.001,.001)],100,'skull',ash,8,'mask')
 for s,tag in [(-1,'L'),(1,'R')]:
  eye=.058*s
  tube([(eye,2.798-eye*.075,.206,.003,.003),(eye,2.805-eye*.075,.205,.015,.007),(eye,2.814-eye*.075,.206,.003,.002)],12,'skull',(.115,.108,.085),2,'iris')
  a='arm'+tag;b='ulna'+tag;c='palm'+tag
  shift=s*.056
  bone(a,'thorax',s*.272,2.34+shift,-.054);bone(b,a,s*.399,1.766+shift,-.084);bone(c,b,s*.439,1.15+shift,.092)
  armChain=[(c,0,0),(b,1.154+shift,.054),(a,1.766+shift,.094),('thorax',2.398+shift,.089)]
  pts=[(.447,.939,.119,.054,.033),(.45,1.033,.12,.077,.037),(.437,1.157,.092,.043,.039),(.433,1.23,.073,.048,.045),(.429,1.413,.011,.051,.056),(.44,1.602,-.041,.076,.073),(.408,1.71,-.063,.059,.059),(.397,1.757,-.083,.064,.07),(.38,1.83,-.082,.054,.061),(.349,2.055,-.052,.065,.09),(.336,2.197,-.049,.091,.103),(.296,2.325,-.057,.115,.126),(.258,2.409,-.064,.099,.09),(.209,2.46,-.068,.022,.032)]
  tube([(s*x,y+shift,z,rx,rz) for x,y,z,rx,rz in pts],25,armChain,skin,3,'limb')
  for i in range(5):
   name='digit'+tag+str(i); x=.449+(i-2)*.034;y=.99+shift+(.084 if not i else 0)
   length=[.20,.302,.35,.325,.251][i]*(1+.06*s)
   bone(name,c,s*x,y,.121);bone(name+'b',name,s*(x+(i-2)*.012),y-length*.47,.147)
   pts=[]
   for f,r in [(0,.019),(.17,.016),(.36,.012),(.46,.015),(.56,.012),(.76,.009),(.82,.011),(.93,.007),(1,.001)]:
    pts.append((s*(x+(i-2)*(.034 if i else .057)*f+.009*sin(f*pi)),y-length*f,.111+f*.115-.135*f**3,r,r*1.2))
   tube(pts[::-1],10,[(name+'b',0,0),(name,y-length*.47,.03),(c,y,.018)],skin,2)
  a='femur'+tag;b='tibia'+tag;c='foot'+tag
  bone(a,'hips',s*.117,1.514,.004);bone(b,a,s*.158,.819,.054);bone(c,b,s*.192,.128,-.046)
  leg=[(c,0,0),(b,.13,.077),(a,.823,.096),('hips',1.531,.105)]
  pts=[(.2,.009,.038,.071,.142),(.2,.048,.058,.081,.167),(.199,.083,.012,.07,.131),(.192,.133,-.047,.048,.06),(.17,.222,-.061,.043,.052),(.159,.452,-.076,.05,.058),(.162,.639,-.047,.066,.094),(.162,.747,.017,.056,.066),(.158,.821,.056,.07,.083),(.155,.906,.033,.062,.078),(.145,1.191,-.009,.087,.11),(.131,1.44,.001,.096,.117),(.121,1.56,0,.085,.084),(.094,1.621,-.019,.039,.037)]
  tube([(s*x,y,z,rx,rz) for x,y,z,rx,rz in pts],26,leg,skin,4,'limb')
  # Paired wet sinews ascending from the sternum; buried ends.
  for i in range(5):
   pts=[]
   for j in range(23):
    f=j/22;rad=.002+(.009-.001*i)*sin(pi*f)
    pts.append((s*(.026+.009*i+(.145+.009*i)*sin(f*pi)**1.4),1.82+f*.62+i*.015,.033+sin(f*pi)*.009+.03*f-.11*f**5,rad,rad))
   tube(pts,8,trunk,sinew,1)
for hd in [False,True]:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 arm=bpy.data.armatures.new('Scapula')
 rig=bpy.data.objects.new('Unwired',arm);bpy.context.collection.objects.link(rig)
 bpy.context.view_layer.objects.active=rig;rig.select_set(True)
 bpy.ops.object.mode_set(mode='EDIT')
 verts=[];faces=[];weights=[];colors=[];uv=[];morph=[]
 assemble()
 bpy.ops.object.mode_set(mode='OBJECT')
 obj=bpy.data.meshes.new('Envelope')
 obj.from_pydata(verts,[],faces);obj.update()
 actor=bpy.data.objects.new('Integument',obj)
 bpy.context.collection.objects.link(actor);actor.parent=rig
 col=obj.color_attributes.new(name='Silt',type='BYTE_COLOR',domain='POINT')
 for d,v in zip(col.data,colors):d.color=v
 uvmap=obj.uv_layers.new()
 for loop in obj.loops:uvmap.data[loop.index].uv=uv[loop.vertex_index]
 for p in obj.polygons:p.use_smooth=True
 actor.shape_key_add(name='Basis')
 grimace=actor.shape_key_add(name='Gasp')
 for idx,d in enumerate(morph):grimace.data[idx].co+=Vector(d)
 groups={b.name:actor.vertex_groups.new(name=b.name) for b in arm.bones}
 for i,chain in enumerate(weights):
  for b,w in chain:
   if w>0:groups[b].add([i],w,'REPLACE')
 actor.modifiers.new('Skin','ARMATURE').object=rig
 mat=bpy.data.materials.new('Waxy cuticle');actor.data.materials.append(mat)
 if hd:bpy.ops.wm.save_as_mainfile(filepath=str(out/'Sculpt.blend'),compress=True)
 path=out/('unwired'+('' if hd else '-lite')+'.glb')
 bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_morph=True,export_morph_normal=False,export_vertex_color='ACTIVE',export_skins=True,export_yup=True)
 print(path,len(verts),len(faces),len(groups),path.stat().st_size)
