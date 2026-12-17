"""Diablo VT coupe, original polygon model in metres. Blender 5.x, no add-ons.
  blender -b --factory-startup --python-exit-code 1 --python diablo.py -- output.glb
  python3 -B diablo.py --check      # dry geometry and rig check, no Blender
Coordinates here are the exported glTF frame, X right, Y up, -Z forward.
The speed dial is a fictional instrument for the game.
"""
from collections import defaultdict
from math import *
from pathlib import Path
import struct, json, sys

X,Y,Z=(1,0,0),(0,1,0),(0,0,1)
O=(0,0,0)
def neg(p):return tuple(-v for v in p)
def add(a,b):return tuple(x+y for x,y in zip(a,b))
def sub(a,b):return tuple(x-y for x,y in zip(a,b))
def mul(a,b):return tuple(v*b for v in a)
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def cross(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def unit(a):return mul(a,1/max(1e-12,hypot(*a)))
def lerp(a,b,t):return a+(b-a)*t
def between(a,b,t):return tuple(lerp(x,y,t) for x,y in zip(a,b))
def steps(a,b,n):return [lerp(a,b,i/n) for i in range(n+1)]
def smooth(x,a=0,b=1):
 t=min(1,max(0,(x-a)/(b-a)))
 return t*t*(3-2*t)
def pchip(rows):
 # Shape-preserving Hermite sections. Flat extrema keep creases stationary.
 def sec(i):return (rows[i+1][1]-rows[i][1])/(rows[i+1][0]-rows[i][0])
 slopes=[sec(i) for i in range(len(rows)-1)]
 tangent=[slopes[0]]+[2*a*b/(a+b) if a*b>0 else 0 for a,b in zip(slopes,slopes[1:])]+[slopes[-1]]
 def sample(z):
  if z<=rows[0][0]:return rows[0][1]
  for i,(u,v) in enumerate(rows[1:]):
   if z<=u:
    a,b=rows[i];d=u-a;t=(z-a)/d
    return lerp(b,v,smooth(t))+d*t*(1-t)*((1-t)*tangent[i]-t*tangent[i+1])
  return rows[-1][1]
 return sample
def rx(p,a):
 x,y,z=p
 return x,y*cos(a)-z*sin(a),z*cos(a)+y*sin(a)
def rotate2(a,x,y):return x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)

# sRGB swatch, metal, roughness, coat, emission in linear space, opacity.
mats={}
def mat(n,c,m=0,r=.4,k=0,e=0,a=1):mats[n]=c,m,r,k,e,a;return n
paint=mat('Obsidian','12141a',.54,.21,1)
rubber=mat('Rubber','17181a',0,.82)
grip=mat('Tread','202123',0,.89)
skin=mat('Leather','212126',0,.51,.08)
saddle=mat('Hide','16171b',0,.62)
stitch=mat('Stitch','756e64',0,.71)
void=mat('Grille','060609',.14,.79)
plastic=mat('Graphite','25262c',.19,.43)
satin=mat('Anthracite','373940',.61,.41)
metal=mat('Brushed','a6a7af',.84,.29,.26)
alloy=mat('Alloy','cacbcf',.78,.23,.42)
chrome=mat('Nickel','e6e9f2',.95,.116,.22)
brake=mat('Caliper','95151e',.43,.34,.32)
brass=mat('Enamel','e8ba58',.72,.23,.3)
glass=mat('Windscreen','6f8b96',.08,.084,.45,0,.17)
window=mat('SideGlass','40515a',.13,.115,.45,0,.32)
lamp=mat('Headlight','d3e2f5',.24,.134,.5,.18)
stop=mat('Stop','bd0915',.28,.19,.59,.22)
reverse=mat('Reverse','cdd8dd',.22,.19,.48,.12)
blink=mat('Amber','e89c29',.24,.16,.54,.23)
reflector=mat('Reflector','7c0307',.3,.19,.43,.13)
gauge=mat('DialGlow','daf2dc',.11,.27,.11,1.29)
needle=mat('Needle','ed2921',.18,.34,.2,1.3)
for tag in ['L','R','Centre']:mat('Mirror'+tag,'c0cdd9',.97,.048,.25)

nodes={}
parts=defaultdict(lambda:[[],[],[],[]])
def pivot(name,p=O,parent='DiabloVT',tilt=0):
 assert name not in nodes and (not parent or parent in nodes)
 nodes[name]=p,parent,tilt
 return name
root=pivot('DiabloVT',parent=None)
body=pivot('Coachwork')
cabin=pivot('Cockpit')
belly=pivot('Chassis')
stern=pivot('RearValance')
front=pivot('Nose')
def mesh(g,m,verts,faces,desired=None,smooth_shade=True,uv=None):
 assert m in mats and g in nodes
 if desired:
  normal=O
  for f in faces:
   a,b,c=(verts[j] for j in f[:3])
   normal=add(normal,cross(sub(b,a),sub(c,a)))
  if dot(normal,desired)<0:faces=[f[::-1] for f in faces]
 points,polys,indices,tex=parts[g]
 start=len(points);points.extend(verts)
 for f in faces:
  polys.append(tuple(i+start for i in f))
  indices.append((m,smooth_shade))
 tex.extend(uv or [(0.,0.)]*len(verts))
def quilt(g,m,rows,normal=None,loop=False,link=False,shade=True,uv=False):
 n=len(rows[0]);l=len(rows);assert all(len(row)==n for row in rows)
 points=[v for row in rows for v in row]
 faces=[]
 for j in range(l-1+int(link)):
  a=j*n;b=((j+1)%l)*n
  for i in range(n-1+int(loop)):
   k=(i+1)%n;faces.append((a+i,a+k,b+k,b+i))
 tex=[(i/(n-1),j/(l-1)) for j in range(l) for i in range(n)] if uv else None
 mesh(g,m,points,faces,normal,shade,tex)
def panel(g,m,bound,n):
 # convex cap, with a centre fan to avoid nonplanar ngon triangulation
 centre=mul(tuple(map(sum,zip(*bound))),1/len(bound))
 mesh(g,m,[centre]+bound,[(0,i+1,(i+1)%len(bound)+1) for i in range(len(bound))],n)
def axes(a):
 a=unit(a);u=unit(cross((Z if abs(a[2])<.9 else Y),a))
 return u,cross(a,u)
def ring(o,u,v,r,n,ry=None,a=0):
 return [add(o,add(mul(u,cos(t)*r),mul(v,sin(t)*(ry or r)))) for t in (tau*i/n+a for i in range(n))]
def lathe(g,m,p,axis,sections,n=28,close=True,rounding=True):
 u,v=axes(axis)
 rows=[ring(add(p,mul(axis,l)),u,v,r,n) for l,r in sections]
 quilt(g,m,rows,loop=True,shade=rounding)
 if close:panel(g,m,rows[0],neg(axis));panel(g,m,rows[-1],axis)
def tube(g,m,line,r,n=6,loop=False):
 if len(line)<2:return
 rows=[]
 tangent=unit(sub(line[1],line[0]))
 u,v=axes(tangent)
 for i,p in enumerate(line):
  a=line[(i-1)%len(line)] if loop or i else p
  b=line[(i+1)%len(line)] if loop or i+1<len(line) else p
  t=unit(sub(b,a));v=unit(cross(t,u));u=cross(v,t)
  rows.append(ring(p,u,v,r,n))
 quilt(g,m,rows,loop=True,link=loop)
def cap(g,m,p,u,v,a,b,depth,r=.005,N=2,uv=False):
 # Rounded rectangular bezel. The visible face is centred at p.
 n=unit(cross(u,v));r=min(r,a*.92,b*.92)
 def contour(dx,d):
  result=[]
  for j in range(4):
   sx=1 if j in (0,3) else -1;sy=1 if j in (0,1) else -1
   for k in range(N+1):
    t=(j+k/N)*pi/2
    x=sx*(a-r)+(r-dx)*cos(t);y=sy*(b-r)+(r-dx)*sin(t)
    result.append(add(add(p,mul(n,d)),add(mul(u,x),mul(v,y))))
  return result
 bevel=min(depth*.55,r*.57)
 c=contour(bevel,0)
 if depth>0:quilt(g,m,[contour(0,-depth),contour(0,-bevel),c],loop=True)
 if uv:
  mesh(g,m,c,[tuple(range(len(c)))],n,True,[(.5+dot(sub(q,p),u)/(2*a),.5+dot(sub(q,p),v)/(2*b)) for q in c])
 else:panel(g,m,c,n)
def band(g,m,a,b,n):
 quilt(g,m,[a,b],n)
def offset(line,delta):return [add(p,delta) for p in line]
def curve(a,b,c,d,steps_n):
 return [add(add(mul(a,(1-t)**3),mul(b,3*t*(1-t)**2)),add(mul(c,3*(1-t)*t*t),mul(d,t**3))) for t in steps(0,1,steps_n)]
def lens(g,m,p,axis,r,d,n=22):
 lathe(g,m,p,axis,[(-d,r*.9),(0,r),(.36*d,r*.94),(.58*d,r*.72)],n)


sides=[(-1,'L'),(1,'R')]
wide=pchip([(-2.23,.816),(-2.139,.882),(-1.951,.931),(-1.32,.951),(-.78,.918),(-.2,.904),(.5,.947),(1.095,1.01),(1.48,1.02),(1.94,.991),(2.14,.953),(2.23,.876)])
ridge=pchip([(-2.23,.354),(-2.14,.402),(-1.948,.487),(-1.57,.656),(-1.32,.699),(-1.123,.693),(-.68,.632),(.13,.637),(.61,.679),(1.32,.789),(1.83,.792),(2.16,.736)])
def hood(s,x,z):
 h=.391+(z+2.14)*.164+.015*sin((z+2.14)*2.12)
 w=wide(z)
 k=x/w
 return (s*x,lerp(h,ridge(z),smooth(k,.37,.84))+.016*k*(1-k)-.023*smooth(k,.944,1),z)
def flare(s,y,z):
 return (s*(wide(z)-.062*(1-smooth(y,.1,.36))-.019*smooth(y,.38,.48)*(1-smooth(y,.49,.59))),y,z)
def sidewall(g,s,spans):
 rows=[]
 for z,h in spans:
  top=ridge(z)-.023
  rows.append([flare(s,lerp(h,top,t),z) for t in (0,.046,.16,.29,.45,.63,.79,.92,.985,1)])
 quilt(g,paint,rows,mul(X,s))
 band(g,plastic,[row[0] for row in rows],offset([row[0] for row in rows],(-s*.089,-.012,0)),neg(Y))
def vane(g,m,a,b,d,r):
 strip=offset([a,b],mul(d,.47))
 quilt(g,m,[[a,b],offset(strip,mul(Y,r)),offset([a,b],d)],Y)
# Undertray, transmission tunnel and wheel tubs.
quilt(belly,void,[[(-w,y,z),(w,y,z)] for z,w,y in [(-2.16,.75,.112),(-1.7,.64,.103),(-.9,.597,.101),(-.735,.826,.101),(.823,.843,.101),(.943,.61,.104),(1.85,.61,.107),(2.189,.814,.138)]],neg(Y))
for s,tag in sides:
 sidewall(body,s,[(z,.111) for z in steps(-2.14,-1.641,9)])
 sidewall(body,s,[(z,.111) for z in steps(-.941,-.68,6)])
 sidewall(body,s,[(z,.112) for z in steps(1.728,2.16,9)])
 for zc,cy,rc in [(-1.291,.314,.35),(1.359,.333,.369)]:
  spans=[(zc+rc*cos(t),cy+rc*sin(t)) for t in steps(pi,0,30)]
  sidewall(body,s,spans)
  arch=[flare(s,y,z) for z,y in spans]
  for i in [0,-1]:
   z=spans[i][0]
   skirt=[flare(s,y,z) for y in steps(.111,cy,5)[:-1]]
   arch=skirt+arch if i==0 else arch+skirt[::-1]
  tube(body,paint,arch,.009,6)
  line=[(s*.599,y,z) for x,y,z in arch]
  band(belly,void,arch,line,neg(Y))
  panel(belly,void,line,(s,0,0))
 # A recessed, vaned side intake with a swept lower sill.
 line=steps(.63,.99,12)
 sidewall(body,s,[(z,.25+.337*smooth(z,.63,.99)) for z in line])
 for j in range(6):
  y=.239+j*.051
  vane(belly,satin,(s*.891,y,.657+.053*j),(s*.9,y,.992),(-s*.049,-.014,0),.005)
 panel(belly,void,[(s*.86,.158,.625),(s*.86,.253,.626),(s*.86,.605,.941),(s*.86,.59,.99),(s*.86,.148,.99)],mul(X,s))
 tube(body,paint,[flare(s,.25+.337*smooth(z,.63,.99),z) for z in line],.014)
 quilt(body,paint,[[add(flare(s,y,z),mul(X,s*l)) for y,l in [(.109,-.061),(.107,.036),(.12,.066),(.179,.067),(.201,.054),(.215,.02),(.205,-.085)]] for z in steps(-.941,.99,20)],mul(X,s))
 tube(body,satin,[add(flare(s,.125,z),mul(X,s*.068)) for z in steps(-.937,.99,16)],.006)
 tube(body,plastic,[flare(s,.216,z) for z in steps(-.937,.625,16)],.004)
 # Lift pods pivot on the back of their individual apertures.
 def hoodpatch(g,zvals,x0,x1,n):
  quilt(g,paint,[[hood(s,x,z) for x in steps(x0,x1 if x1 else wide(z),n)] for z in zvals],Y)
 for za,zb,n in [(-2.14,-1.972,4),(-1.972,-1.635,9),(-1.635,-.68,19)]:
  zs=steps(za,zb,n)
  hoodpatch(body,zs,0,.43,7);hoodpatch(body,zs,.79,None,8)
  if za!=-1.972:hoodpatch(body,zs,.43,.79,10)
  else:
   pod=pivot('Lamp'+tag,hood(s,.61,zb))
   hoodpatch(pod,steps(za+.004,zb-.004,9),.434,.786,10)
   for x in [.433,.787]:
    rim=[hood(s,x,z) for z in zs]
    band(pod,plastic,rim,[add(q,(0,-.165*(1-i/9)-.014,0)) for i,q in enumerate(rim)],mul(X,s))
   panel(body,void,[(s*x,.283,z) for x,z in [(.43,za),(.79,za),(.79,zb),(.43,zb)]],Y)
   c=(s*.61,hood(s,.61,za)[1]-.087,za+.004)
   # Lens frame leans into the pod; face becomes vertical at full extension.
   up=rx(Y,-.52);f=rx(neg(Z),-.52)
   for m,w,h,k in [(void,.177,.08,-.021),(metal,.153,.063,-.008),(lamp,.147,.058,-.004)]:
    cap(pod,m,add(c,mul(f,k)),neg(X),up,w,h,.015,.013)
   for i in range(-9,10):
    v=add(c,(i*.0148,0,0))
    tube(pod,reverse,[add(v,mul(up,k)) for k in (-.052,.052)],.001,4)
 tube(body,void,[add(hood(s,.408+.045*smooth(z,-1.97,-.73),z),mul(Y,.002)) for z in steps(-2.09,-.695,23)],.0037,5)
 tube(body,paint,[hood(s,.796,z) for z in steps(-1.98,-.705,22)],.006)
 for i in range(5):
  z=-.87+i*.034
  line=[add(hood(s,x,z),mul(Y,.004)) for x in steps(.066,.386,8)]
  band(body,void,line,offset(line,(0,.002,.019)),Y)
# Leading apron with a low central intake, integrated fog lamps and indicators.
def bumper(x,y,b):
 return (x,y,-2.14+b*(1-(abs(x)/wide(-2.14))**4))
quilt(front,paint,[[bumper(x,y,b) for x in steps(-wide(-2.14),wide(-2.14),40)] for y,b in [(.111,-.084),(.123,-.09),(.154,-.081),(.168,-.072),(.177,-.022),(.258,-.022),(.271,-.066),(.308,-.069),(.321,-.048),(.358,-.024)]]+[[hood(-1 if x<0 else 1,abs(x),-2.14) for x in steps(-wide(-2.14),wide(-2.14),40)]],neg(Z))
for s,tag in sides:
 cap(front,void,(s*.242,.222,-2.177),neg(X),Y,.214,.057,.043,.018)
 for i in range(4):
  y=.186+i*.021
  vane(front,satin,(s*.053,y,-2.186),(s*.437,y,-2.186),(0,-.008,.014),.002)
 d=(.993,0,s*.118)
 for m,x,y,w,h,z in [(rubber,.649,.214,.151,.06,-2.169),(reverse,.649,.214,.14,.052,-2.171),(rubber,.646,.345,.175,.038,-2.164),(reverse,.593,.345,.116,.032,-2.17),(blink,.769,.345,.055,.032,-2.151)]:
  cap(front,m,(s*x,y,z),neg(d),Y,w,h,.026,.008)
 for i in range(10):
  x=.53+i*.026
  tube(front,alloy,[(x*s,y,-2.175+(x-.649)*.118) for y in (.171,.256)],.0014,4)
 tube(front,satin,[bumper(x,.115,-.09) for x in steps(0,s*.882,16)],.009,6)
panel(front,brass,[(-.037,.411,-2.04),(.037,.411,-2.04),(.028,.405,-2.079),(0,.398,-2.107),(-.028,.405,-2.079)],Y)
panel(front,void,[(-.032,.4113,-2.043),(.032,.4113,-2.043),(.022,.406,-2.075),(0,.4,-2.101),(-.022,.406,-2.075)],Y)


# Curved laminated screen, inset rubbers, roof and rear deck.
def shield(u,v):
 return (u*lerp(.851,.625,v),lerp(.641,1.083,v)-(.027-.006*v)*u*u,-.68+.829*v+.051*u*u*(1-v))
def roof(u,v):
 return (u*(.625+.016*sin(v*pi)),1.083+.022*sin(pi*v)-.021*u*u,.149+.53*v)
def aft(u,v):
 return (u*lerp(.621,.66,v),1.083-.021*u*u-.329*v,.679+.147*v)
for fn,m,n in [(shield,glass,(0,.85,-.46)),(roof,paint,Y),(aft,window,Z)]:
 quilt(body,m,[[fn(u,v) for u in steps(-1,1,24)] for v in steps(0,1,9)],n)
 for v in [0,1]:
  tube(body,rubber,[fn(u,v) for u in steps(-1,1,24)],.013,6)
 for u in [-1,1]:
  tube(body,paint,[fn(u,v) for v in steps(0,1,9)],.021,8)
for s,tag in sides:
 belt=[hood(s,x,-.68) for x in steps(0,wide(-.68),15)]
 band(body,paint,belt,[shield(s*i/15,0) for i in range(16)],Y)
 def edge(z):
  return (s*(wide(z)-.063),ridge(z)+.012,z)
 # Scissor doors, inner grab handles, speaker grille, lock and rising beltline.
 door=pivot('Door'+tag,(s*.835,.629,-.683))
 zs=steps(-.675,.625,24)
 sidewall(door,s,[(z,.216) for z in zs])
 upper=[flare(s,ridge(z)-.023,z) for z in zs]
 seal=[edge(z) for z in zs]
 quilt(door,paint,[upper,offset(upper,(-s*.014,.024,0)),seal],Y)
 tube(door,rubber,seal,.009)
 lower=[flare(s,.216,z) for z in zs]
 quilt(door,skin,[seal,offset(seal,(-s*.089,-.018,0)),[(s*.726,.571,z) for z in zs],[(s*.718,.405,z) for z in zs],[(s*.735,.25,z) for z in zs],lower],mul(X,-s))
 for z in [zs[0],zs[-1]]:
  bound=[flare(s,.216,z),flare(s,ridge(z)-.023,z),edge(z),(s*.739,.595,z),(s*.735,.25,z)]
  panel(door,plastic,bound,Z if z>0 else neg(Z))
  tube(door,rubber,bound,.0037,5,True)
 cap(door,skin,(s*.687,.414,.062),mul(Z,s),Y,.357,.043,.071,.036)
 tube(door,stitch,[(s*.686,.431,z) for z in steps(-.254,.386,16)],.0014,4)
 tube(door,plastic,curve((s*.69,.443,-.131),(s*.67,.56,-.11),(s*.67,.46,.115),(s*.695,.44,.139),10),.011)
 cap(door,satin,(s*.708,.528,-.201),mul(Z,s),Y,.069,.021,.028,.007)
 lens(door,void,(s*.706,.345,-.483),mul(X,-s),.071,.015,18)
 for r in (.042,.057,.068):
  tube(door,plastic,ring((s*.696,.345,-.483),Y,Z,r,18),.0014,4,True)
 h=flare(s,.562,.436)
 cap(door,void,add(h,mul(X,s*.007)),mul(Z,-s),Y,.086,.025,.02,.014)
 cap(door,paint,add(h,mul(X,s*.012)),mul(Z,-s),Y,.073,.012,.014,.006)
 lens(door,metal,add(flare(s,.551,.547),mul(X,s*.004)),mul(X,s),.009,.006,10)
 def doorpane(u,v):
  a=between(edge(-.629),shield(s,1),v)
  b=between(edge(.617),roof(s,.895),v)
  return add(between(a,b,u),(s*.017*sin(pi*u)*(1-v),.005*sin(pi*u),0))
 quilt(door,window,[[doorpane(u,v) for u in steps(0,1,12)] for v in steps(0,1,6)],mul(X,s))
 for v in [0,1]:
  tube(door,plastic,[doorpane(u,v) for u in steps(0,1,12)],.009,6)
 for u in [0,.82,1]:
  tube(door,rubber,[doorpane(u,v) for v in steps(0,1,6)],.008 if u!=1 else .018,6)
 # Aerodynamic wing mirror, mounting neck and separate UV reflective glass.
 tube(door,paint,curve((s*.842,.652,-.483),(s*.949,.654,-.467),(s*.903,.721,-.427),(s*1.024,.717,-.412),9),.022,9)
 pod=[ring((s*x,y,z),X,Y,w,18,h) for z,x,y,w,h in [(-.528,1.027,.722,.019,.016),(-.49,1.044,.728,.089,.042),(-.449,1.048,.733,.119,.054),(-.388,1.045,.733,.122,.057),(-.378,1.047,.731,.116,.05)]]
 quilt(door,paint,pod,loop=True);panel(door,paint,pod[0],neg(Z));panel(door,rubber,pod[-1],Z)
 cap(door,'Mirror'+tag,(s*1.046,.731,-.373),X,Y,.103,.044,.005,.033,4,True)
 # Rear flying buttress and perforated engine inlet.
 zs=steps(.63,2.16,31)
 spine=pchip([(.63,1.062),(.794,1.029),(1.29,.911),(1.96,.795),(2.16,.736)])
 def butt(z,t):
  w=wide(z)
  return (s*lerp(.626+.073*smooth(z,.63,1.23),w,t),lerp(spine(z),ridge(z)-.023,smooth(t,.1,.76))+.028*sin(pi*t),z)
 quilt(body,paint,[[butt(z,t) for t in steps(0,1,12)] for z in zs],Y)
 tube(body,paint,[butt(z,.03) for z in zs],.012,7)
 panel(body,paint,[butt(.63,t) for t in steps(0,1,12)]+[(s*.732,.257,.63),(s*.65,.391,.63)],neg(Z))
 panel(body,void,[butt(.627,t) for t in [.078,.19,.28,.39,.511]]+[(s*.794,.724,.626),(s*.68,.737,.626)],neg(Z))
 for i in range(5):
  y=.755+i*.041
  tube(body,satin,[(s*.677,y,.622),(s*(.801-i*.012),y,.622)],.004,4)
 band(body,paint,[butt(z,0) for z in zs],[(butt(z,0)[0],.708,z) for z in zs],mul(X,-s))
# Engine lid with raised slats and three longitudinal ribs.
def engine(x,z):
 return (x,.752+.041*sin(pi*(z-.826)/1.334)-.015*smooth(z,1.88,2.16)-.008*x*x,z)
quilt(stern,paint,[[engine(x,z) for x in steps(-.705,.705,14)] for z in steps(.816,2.16,18)],Y)
for s,tag in sides:
 for lane in range(2):
  x0=.041+lane*.32;x1=x0+.281
  for i in range(12):
   z=.948+i*.076
   a,b=[engine(x*s,z) for x in (x0,x1)]
   band(stern,void,offset([a,b],(0,.01,0)),offset([a,b],(0,.01,.062)),Y)
   vane(stern,satin,add(a,(0,.039,0)),add(b,(0,.039,0)),(0,-.026,.047),.002)
 tube(stern,paint,[add(engine(.653*s,z),(0,.007,0)) for z in steps(.834,2.126,15)],.009)
# A single wiper arm and articulated-looking blade in the windshield plane.
wref=add(shield(.07,.061),(0,.018,-.015))
axis=pivot('WiperAxis',wref,body,1.086)
wiper=pivot('Wiper',wref,axis)
def blade(x,y,h=0):return add(wref,rx((x,y,-h),1.086))
tube(wiper,satin,[blade(0,0),blade(-.072,.023,.005),blade(-.41,.054,.003)],.008)
tube(wiper,plastic,[blade(x,.054,.009+.011*cos(5*(x+.399))) for x in steps(-.746,-.055,12)],.007)
tube(wiper,rubber,[blade(x,.055,-.004) for x in steps(-.74,-.06,9)],.005)
# Boxed rear valance with a shallow ducktail, twin circular optics and diffuser.
def tail(x,y,z):return (x,y,z-.077*(x/.953)**6)
quilt(stern,paint,[[tail(x,y,z) for x in steps(-.953,.953,32)] for y,z in [(.126,2.15),(.206,2.211),(.215,2.23),(.335,2.23),(.354,2.214),(.393,2.178),(.489,2.173),(.504,2.205),(.691,2.205),(.704,2.188),(.719,2.21),(.746,2.208),(.753,2.182),(.736,2.151)]],Z)
for s,tag in sides:
 panel(stern,paint,[(s*.953,y,z) for y,z in [(.108,2.159),(.723,2.148),(.742,2.082),(.128,2.063)]],mul(X,s))
 cap(stern,plastic,(s*.655,.597,2.211),X,Y,.207,.097,.058,.031)
 for j in range(2):
  p=(s*(.558+.19*j),.6,2.211)
  for m,r,b in [(void,.09,.003),(chrome,.079,.006),(reflector,.076,.009),(stop,.066,.012),(blink if j else stop,.041,.013)]:
   lens(stern,m,add(p,(0,0,b)),Z,r,.006,28)
  for r in [.033,.047,.061]:
   tube(stern,reflector,ring(add(p,(0,0,.017)),X,Y,r,24),.0016,4,True)
 cap(stern,reverse,(s*.386,.59,2.212),X,Y,.036,.055,.013,.008)
 for j in range(2):
  p=(s*(.524+.112*j),.161,2.213)
  lathe(stern,chrome,p,Z,[(-.29,.046),(-.045,.048),(.008,.048),(.012,.046),(.011,.041),(-.074,.039)],24,False)
  lathe(stern,void,p,Z,[(-.13,.038),(-.073,.04)],20)
 for j in range(5):
  x=.07+j*.092
  panel(stern,satin,[(s*x,y,z) for z,y in [(1.674,.097),(2.198,.099),(2.21,.23),(1.972,.212)]],mul(X,s))
cap(stern,void,(0,.446,2.198),X,Y,.486,.057,.029,.012)
for i in range(6):
 y=.405+i*.016
 vane(stern,satin,(-.477,y,2.204),(.477,y,2.204),(0,-.006,-.013),.002)
cap(stern,void,(0,.283,2.231),X,Y,.278,.063,.022,.008)
cap(stern,satin,(0,.283,2.233),X,Y,.251,.054,.007,.006)
cap(stern,void,(0,.609,2.208),X,Y,.331,.074,.026,.008)
for i in range(10):
 y=.556+i*.012
 tube(stern,satin,[(-.32,y,2.212),(.32,y,2.212)],.003,4)


# Staggered tyres, directional tread, polished lips and five phone-dial openings.
for s,tag in sides:
 ax=(s,0,0)
 u,v=axes(ax)
 for end,z,y,w,track in [('F',-1.291,.314,.1225,.79),('R',1.359,.333,.1675,.83)]:
  code=end+tag
  p=(s*track,y,z)
  susp=pivot('Susp'+code,p)
  turn=pivot('Steer'+code,p,susp) if end=='F' else susp
  spin=pivot('Wheel'+code,p,turn)
  def W(d,r,t):return add(p,add(mul(ax,d),add(mul(u,r*cos(t)),mul(v,r*sin(t)))))
  def loop(g,m,d,r,n=32,line=.0025):
   tube(g,m,ring(add(p,mul(ax,d)),u,v,r,n),line,4,True)
  lathe(spin,rubber,p,ax,[(w,.22),(w+.005,.242),(w+.005,y-.061),(w+.003,y-.037),(w-.012,y-.013),(w-.027,y-.003),(w-.037,y-.001),(-w+.037,y-.001),(-w+.027,y-.003),(-w+.012,y-.013),(-w-.003,y-.037),(-w-.003,.223),(w,.22)],48,False)
  for di in [-1,1]:
   for fraction in [.3,.64]:
    loop(spin,void,di*(w-.027)*fraction,y-.001,44,.00155)
   for i in range(46):
    t=i*tau/46
    quilt(spin,grip,[[W(di*d,r,t+off+h) for d,r,off in [(.003,y,.004),(.5*(w-.03),y,.042),(w-.028,y-.002,.092),(w-.011,y-.012,.1),(w-.003,y-.023,.085)]] for h in [0,.032]],sub(W(0,1,t),p))
  loop(spin,grip,w+.005,.248,48,.0031)
  loop(spin,grip,w+.005,y-.057,48,.0019)
  lathe(spin,satin,p,ax,[(-w,.212),(w,.214),(w,.201),(-w,.199)],36,False)
  lathe(spin,chrome,p,ax,[(w-.008,.224),(w+.006,.221),(w+.008,.216),(w+.005,.207),(w-.012,.197),(w-.023,.19)],40,False)
  lathe(turn,metal,p,ax,[(w-.096,.171),(w-.072,.172)],32)
  lathe(turn,satin,p,ax,[(w-.071,.09),(w-.069,.085)],24)
  for j in range(20):
   t=j*tau/20
   for r in [.132,.156]:
    panel(turn,void,ring(W(w-.071,r,t+(r-.132)*3),u,v,.0045,5),ax)
  cap(turn,brake,W(w-.054,.148,1.58),u,v,.059,.034,.052,.025,3)
  for j in range(5):
   a=tau*j/5
   # Each cast-aluminium sector has one genuinely open, flared bore.
   bound=([W(w-.021,.195,a+h) for h in steps(0,pi/5,4)[:-1]]
        +[W(w-.017,.195-.128*f,a+pi/5) for f in steps(0,1,4)[:-1]]
        +[W(w-.017,.067,a+h) for h in steps(pi/5,-pi/5,8)[:-1]]
        +[W(w-.017,.067+.128*f,a-pi/5) for f in steps(0,1,4)[:-1]]
        +[W(w-.021,.195,a+h) for h in steps(-pi/5,0,4)[:-1]])
   radial=unit(sub(W(0,1,a),p));side=cross(ax,radial)
   def bore(d,r,b):return ring(W(w-d,.135,a),radial,side,r,24,b)
   quilt(spin,alloy,[bound,bore(.014,.053,.058),bore(.019,.047,.052),bore(.048,.045,.051)],ax,True)
   c=W(w-.011,.044,a+.6283)
   lens(spin,satin,c,ax,.012,.008,10)
   lathe(spin,chrome,c,ax,[(.003,.0085),(.011,.0081)],6,True,False)
  lathe(spin,alloy,p,ax,[(w-.032,.076),(w-.016,.077),(w-.012,.064)],24)
  lathe(spin,satin,p,ax,[(w-.012,.032),(w-.004,.03)],20)
  loop(spin,brass,w-.004,.027,16,.0016)
  tube(turn,satin,[p,add(p,(-s*.225,.116,0))],.02,6)
  tube(turn,metal,[W(-w,.031,0),W(-w,.241,0)],.015,6)
  tube(turn,plastic,[add(W(-w,.058+.177*t,0),(.03*cos(8*pi*t),0,.03*sin(8*pi*t))) for t in steps(0,1,32)],.004,4)


# Separate inner tub, roof liner and fitted hides.
pivot('DriverEye',(-.397,.875,.297),cabin)
quilt(cabin,saddle,[[(-.736,y,z),(.736,y,z)] for y,z in [(.641,-.669),(.232,-.712),(.14,-.452),(.143,.454),(.228,.641),(.781,.812)]],Y)
quilt(cabin,skin,[[add(roof(u,v),(0,-.021,0)) for u in steps(-1,1,16)] for v in steps(0,1,6)],neg(Y))
def pad(g,x,sections):
 # Cross-sections in X and local surface-normal space, with returned edges.
 rows=[]
 for y,z,w,h,ang in sections:
  row=[]
  for t in steps(0,tau,22)[:-1]:
   def sq(v):return copysign(abs(v)**.58,v)
   row.append(add((x,y,z),rx((w*sq(cos(t)),h*sq(sin(t)),0),ang)))
  rows.append(row)
 quilt(g,skin,rows,loop=True)
 panel(g,saddle,rows[0],sub(rows[0][0],rows[1][0]))
 panel(g,saddle,rows[-1],sub(rows[-1][0],rows[-2][0]))
def seam(g,line):
 tube(g,stitch,line,.00145,4)
for s,tag in sides:
 seat=pivot('Seat'+tag,parent=cabin)
 x=s*.397
 pad(seat,x,[(.239,-.105,.157,.022,0),(.248,-.079,.198,.062,0),(.249,-.023,.209,.072,0),(.231,.136,.203,.062,0),(.22,.32,.201,.058,0),(.225,.399,.18,.051,0)])
 back=[(.219,.36,.158,.046,-1.34),(.288,.369,.203,.064,-1.34),(.379,.398,.205,.068,-1.34),(.475,.43,.183,.063,-1.34),(.566,.45,.187,.055,-1.34),(.655,.486,.212,.064,-1.34),(.722,.51,.19,.058,-1.34),(.764,.517,.142,.042,-1.34),(.801,.52,.112,.046,-1.34),(.885,.536,.119,.052,-1.34),(.922,.552,.101,.038,-1.34),(.939,.554,.061,.014,-1.34)]
 pad(seat,x,back)
 for d in (-1,1):
  pad(seat,x+d*.154,[(.293,-.079,.028,.022,0),(.314,-.019,.051,.041,0),(.303,.151,.062,.049,0),(.302,.318,.065,.063,0),(.29,.371,.038,.03,0)])
  pad(seat,x+d*.152,[(.278,.273,.041,.039,-1.34),(.379,.31,.06,.085,-1.34),(.476,.37,.056,.075,-1.34),(.555,.39,.052,.064,-1.34),(.633,.442,.06,.066,-1.34),(.704,.473,.048,.045,-1.34),(.747,.505,.027,.039,-1.34)])
  seam(seat,[(x+d*.136,y,z) for y,z in [(.309,-.078),(.351,-.007),(.351,.165),(.36,.271),(.394,.228),(.477,.298),(.56,.331),(.636,.38),(.703,.43),(.737,.457)]])
 for j in range(7):
  y=.341+.053*j
  z=.32+.297*(y-.341)
  tube(seat,saddle,[(x+dx,y,z+.016*(dx/.105)**2) for dx in steps(-.11,.11,6)],.0035,5)
 # Buckle webbing at the B-pillar.
 tube(seat,rubber,[(x+s*.248,.211,.432),(x+s*.251,.592,.482),(x+s*.195,.909,.573)],.014,5)
 cap(seat,brake,(x-s*.233,.323,.242),X,neg(Z),.014,.028,.037,.006)
# Dashboard scroll with full-width vent slit, air vents and glovebox.
def dash(x,y,z):
 return (x,y+.016*cos(x*2),z-.121*x*x)
quilt(cabin,skin,[[dash(x,y,z) for x in steps(-.761,.761,24)] for y,z in [(.302,-.571),(.367,-.402),(.411,-.351),(.53,-.351),(.576,-.359),(.593,-.401),(.604,-.527),(.592,-.647)]],Z)
tube(cabin,stitch,[dash(x,.576,-.357) for x in steps(-.731,.731,28)],.0016,4)
tube(cabin,void,[dash(x,.603,-.548) for x in steps(-.694,.694,28)],.009,6)
for x0,x1 in [(-.738,-.623),(-.135,-.012),(.007,.129),(.605,.714)]:
 line=[dash(x,.539,-.343) for x in steps(x0,x1,5)]
 band(cabin,void,offset(line,(0,.032,0)),offset(line,(0,-.031,0)),Z)
 for j in range(6):
  tube(cabin,satin,offset(line,(0,-.025+.01*j,.002)),.0016,4)
cap(cabin,saddle,(.379,.47,-.343),X,Y,.206,.047,.061,.014)
cap(cabin,plastic,(.375,.481,-.339),X,Y,.036,.012,.014,.006)
# Angular gauge binnacle and squared instrument fascia.
dialbody=[(-.667,.582),(-.648,.682),(-.599,.735),(-.55,.756),(-.243,.756),(-.172,.718),(-.137,.596),(-.138,.503),(-.655,.503)]
bp=[(x,y,-.378) for x,y in dialbody]
panel(cabin,void,bp,Z)
quilt(cabin,skin,[[(lerp(-.397,x,.86),lerp(.588,y,.273),-.564) for x,y in dialbody],offset(bp,(0,-.002,-.028)),bp,[(lerp(-.397,x,1.023),lerp(.59,y,1.061),-.353) for x,y in dialbody]],loop=True)
tube(cabin,saddle,offset(bp,(0,0,.024)),.01,7,True)
def rect(g,m,o,u,v,w,h):
 panel(g,m,[add(o,add(mul(u,i*w),mul(v,j*h))) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],cross(u,v))
def digits(g,num,p,sz,m=gauge):
 seg=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abcdfg']
 pos=[(0,1,1),(.5,.5,0),(.5,-.5,0),(0,-1,1),(-.5,-.5,0),(-.5,.5,0),(0,0,1)]
 for i,c in enumerate(str(num)):
  for k in seg[int(c)]:
   x,y,t=pos[ord(k)-97]
   rect(g,m,add(p,(((i-(len(str(num))-1)/2)*1.51+x)*sz,y*sz,0)),X,Y,(.46 if t else .086)*sz,(.086 if t else .46)*sz)
for x,y,r,name,full in [(-.478,.666,.068,'TachNeedle',9),(-.318,.666,.068,'SpeedNeedle',600),(-.593,.629,.036,'OilNeedle',10),(-.205,.629,.036,'FuelNeedle',10)]:
 p=(x,y,-.361)
 main=r>.05
 g=pivot(name,p,cabin)
 lathe(cabin,satin,p,Z,[(-.021,r+.005),(-.011,r+.004),(-.009,r)],36)
 lathe(cabin,void,p,Z,[(-.0095,r-.001),(-.006,r-.002)],36)
 looppts=ring(add(p,(0,0,-.008)),X,Y,r,36)
 tube(cabin,metal,looppts,.0012,4,True)
 n=9 if full==9 else 6
 div=5 if main else 2
 def point(theta,k,h):return add(p,(r*k*cos(theta),r*k*sin(theta),h))
 for j in range(n*div+1):
  theta=-2.385-4.65*j/(n*div)
  a=(cos(theta),sin(theta),0);b=(-sin(theta),cos(theta),0)
  large=j%div==0
  rect(cabin,needle if full==9 and j>36 else gauge,point(theta,.829 if large else .863,-.005),a,b,.005 if large else .0026,.00085)
  if main and large:digits(cabin,round(j*full/(n*div)),point(theta,.643,-.004),.0039)
 if full==600:digits(cabin,'018643',add(p,(0,-.026,-.004)),.00345)
 a=-2.385
 panel(g,needle,[point(a,.906,0),point(a+pi/2,.037,0),point(a+pi,.186,0),point(a-pi/2,.037,0)],Z)
 lens(g,metal,p,Z,.0057,.004,12)
for i in range(8):
 lens(cabin,needle if i==1 else gauge if i==6 else plastic,(-.518+i*.035,.571,-.367),Z,.005,.006,8)
# Steering column and dished three-spoke leather wheel.
centre=(-.397,.573,-.225)
col=pivot('Column',centre,cabin,-.255)
steer=pivot('SteeringWheel',centre,col)
def sw(x,y,z=0):return add(centre,rx((x,y,z),-.255))
axis=rx(Z,-.255)
lathe(col,rubber,centre,axis,[(-.213,.062),(-.096,.055),(-.062,.051),(-.046,.044)],16)
tube(steer,skin,ring(centre,X,rx(Y,-.255),.167,54),.016,10,True)
tube(steer,stitch,ring(sw(0,0,.009),X,rx(Y,-.255),.156,52),.0014,4,True)
for a in [.103,pi-.103,-pi/2]:
 def spoke(x,y,z):return sw(*rotate2(a,x,y),z)
 quilt(steer,satin,[[spoke(x,k*w,z) for k in [-1,1]] for x,w,z in [(.032,.026,-.025),(.074,.022,-.019),(.134,.016,-.009),(.159,.024,0)]],Z)
 tube(steer,skin,[spoke(x,0,z) for x,z in [(.133,-.012),(.155,0),(.164,0)]],.018)
lathe(steer,saddle,centre,axis,[(-.046,.052),(-.01,.066),(.006,.056),(.014,.046)],24)
lathe(steer,brass,centre,axis,[(.014,.02),(.017,.018)],20)
panel(steer,void,[sw(-.013,.011,.018),sw(.013,.011,.018),sw(.011,-.006,.018),sw(0,-.015,.018),sw(-.011,-.006,.018)],Z)
for s,tag in sides:
 tube(col,plastic,[sw(s*.031,-.018,-.073),sw(s*.116,.035,-.068),sw(s*.185,.045,-.057)],.007)
 tube(col,saddle,[sw(s*.146,.039,-.062),sw(s*.19,.045,-.056)],.014)
# Inner mirror and visors.
tube(cabin,plastic,[(0,1.066,.148),(0,.959,.092),(0,.944,.099)],.011)
cap(cabin,rubber,(0,.947,.098),X,Y,.116,.037,.043,.012)
cap(cabin,'MirrorCentre',(0,.947,.099),X,Y,.108,.031,.003,.009,3,True)
for s,tag in sides:
 cap(cabin,saddle,(s*.324,1.027,.255),X,Z,.18,.069,.021,.022)
# Sloping central console and mechanical gate.
quilt(cabin,skin,[[(-.141,y-.034,z),(-.126,y-.007,z),(-.096,y,z),(.096,y,z),(.126,y-.007,z),(.141,y-.034,z)] for y,z in [(.489,-.373),(.458,-.331),(.391,-.194),(.37,-.144),(.349,.145),(.347,.39),(.375,.55)]],Y)
for s,tag in sides:
 band(cabin,saddle,[(s*.14,.143,z) for z in [-.366,-.166,.12,.476]],[(s*.14,y,z) for y,z in [(.441,-.366),(.334,-.166),(.314,.12),(.335,.476)]],mul(X,s))
cap(cabin,metal,(0,.372,-.039),X,neg(Z),.085,.08,.019,.016,3)
for i in [-1,0,1]:
 cap(cabin,void,(i*.046,.373,-.039),X,neg(Z),.008,.052,.002,.006)
cap(cabin,void,(0,.374,-.039),X,neg(Z),.053,.008,.001,.005)
gear=pivot('GearLever',(0,.36,-.039),cabin)
lathe(gear,chrome,(0,.361,-.039),Y,[(0,.009),(.136,.008)],12)
lathe(gear,saddle,(0,.508,-.039),Y,[(-.031,.013),(-.022,.025),(0,.035),(.021,.029),(.029,.013)],18)
lathe(gear,metal,(0,.509,-.039),Y,[(.027,.016),(.03,.014)],16)
for j in range(3):
 q=((j-1)*.067,.43,-.261)
 lathe(cabin,plastic,q,(0,.894,.447),[(-.013,.025),(.011,.026),(.017,.023)],14)
 tube(cabin,stitch,[add(q,(.004,.016,.009)),add(q,(.006,.012,.019))],.002)
for j in range(5):
 cap(cabin,plastic,((j-2)*.041,.46,-.313),X,(0,.447,-.894),.016,.016,.012,.004)
for name,x in [('Clutch',-.519),('Brake',-.396),('Throttle',-.288)]:
 g=pivot(name,(x,.386,-.591),cabin)
 tube(g,satin,[(x,.386,-.591),(x,.26,-.527)],.009)
 cap(g,metal,(x,.235,-.501),X,Y,.031,.051,.022,.01)
 for j in range(4):tube(g,rubber,[(x+u,.201+j*.023,-.499) for u in [-.022,.022]],.003)


# Reusable glTF clips. Bake glTF-space quaternions on explicit pivot nodes,
# keeping neutral transforms separate. No scene animation or NLA dependency.
def quat(axis,a):
 q=[0.,0.,0.,cos(a*.5)];q[axis]=sin(a*.5)
 return q
def qmul(p,q):
 return [*add(add(mul(p[:3],q[3]),mul(q[:3],p[3])),cross(p,q)),p[3]*q[3]-dot(p[:3],q[:3])]
def clips(doc,data):
 def stream(entries,width):
  while len(data)%4:data.append(0)
  flat=[f for row in entries for f in row]
  size=len(flat)*4
  view={'buffer':0,'byteOffset':len(data),'byteLength':size}
  data.extend(struct.pack('<%df'%len(flat),*flat))
  doc['bufferViews'].append(view)
  desc={'bufferView':len(doc['bufferViews'])-1,'componentType':5126,'count':len(entries),'type':{1:'SCALAR',3:'VEC3',4:'VEC4'}[width]}
  if width==1:desc.update(min=[min(flat)],max=[max(flat)])
  doc['accessors'].append(desc)
  return len(doc['accessors'])-1
 byname={n['name']:i for i,n in enumerate(doc['nodes']) if 'name' in n}
 assert nodes.keys()<=byname.keys(),sorted(nodes.keys()-byname.keys())
 def clip(name,seconds,items,n=18):
  times=steps(0,1,n)
  ti=stream([(t*seconds,) for t in times],1)
  animation={'name':name,'channels':[],'samplers':[]}
  for obj,fn in items.items():
   poses=[fn(t) for t in times]
   prop='translation' if len(poses[0])==3 else 'rotation'
   sampler={'input':ti,'output':stream(poses,len(poses[0])),'interpolation':'LINEAR'}
   channel={'sampler':len(animation['samplers']),'target':{'node':byname[obj],'path':prop}}
   animation['channels'].append(channel);animation['samplers'].append(sampler)
  doc.setdefault('animations',[]).append(animation)
 def doorpose(s,t):
  a=smooth(t)
  return qmul(qmul(quat(1,s*.16*a),quat(0,-1.15*a)),quat(2,-s*.05*a))
 both={'Door'+tag:lambda t,s=s:doorpose(s,t) for s,tag in sides}
 clip('DoorsOpen',1.12,both)
 for k,v in both.items():clip(k+'Open',1.12,{k:v})
 clip('LightsUp',.52,{'Lamp'+tag:lambda t:quat(0,.52*smooth(t)) for _,tag in sides})
 clip('Wipe',1.09,{'Wiper':lambda t:quat(2,-1.73*(.5-.5*cos(tau*t)))},24)
 clip('Shift',.69,{'GearLever':lambda t:qmul(quat(2,.21*sin(t*tau)),quat(0,.34*sin(t*tau*2))),
                  'Clutch':lambda t:quat(0,.31*sin(t*pi)),
                  'Throttle':lambda t:quat(0,.18*max(0,-sin(tau*t)))})
 clip('Steering',2.45,{'SteeringWheel':lambda t:quat(2,1.31*sin(t*tau)),
                       'SteerFL':lambda t:quat(1,.38*sin(t*tau)),
                       'SteerFR':lambda t:quat(1,.38*sin(t*tau))},28)
 clip('GaugeTest',1.75,{n:lambda t:quat(2,-4.65*(.5-.5*cos(tau*t))) for n in nodes if n.endswith('Needle')},32)
 clip('Suspension',1.44,{n:lambda t,n=n:add(nodes[n][0],(0,.022*sin(2*tau*t)*sin(pi*t)*(1 if n[-2]=='F' else -.63),0)) for n in nodes if n.startswith('Susp')},24)
 clip('Roll',.41,{n:lambda t:quat(0,-tau*t) for n in nodes if n.startswith('Wheel')},16)
 doc['buffers'][0]['byteLength']=len(data)

def validate():
 count=0;tri=0
 for n,(verts,faces,slots,tex) in parts.items():
  assert len(faces)==len(slots) and len(verts)==len(tex)
  assert all(all(isfinite(f) for f in v) and -.001<=v[1]<=1.106 for v in verts), n
  for f in faces:
   assert 0<=min(f)<=max(f)<len(verts)
   assert len(set(verts[i] for i in f))>=3,n
   tri+=len(f)-2
  count+=len(verts)
 stub={'buffers':[{}],'bufferViews':[],'accessors':[],'nodes':[{'name':n} for n in nodes]}
 clips(stub,bytearray())
 print('%d nodes, %d vertices, %d triangles, %d clips'%(len(nodes),count,tri,len(stub['animations'])))
def finish(path):
 raw=path.read_bytes()
 magic,version,length,jlen,jtype=struct.unpack_from('<4sIII4s',raw)
 assert magic==b'glTF' and version==2 and length==len(raw) and jtype==b'JSON'
 doc=json.loads(raw[20:20+jlen])
 blen,btype=struct.unpack_from('<I4s',raw,20+jlen)
 assert btype==b'BIN\0' and blen+jlen+28==length
 data=bytearray(raw[28+jlen:])
 clips(doc,data)
 for mat in doc['materials']:
  # Leather, optical and structural surfaces include thin two-sided panels.
  mat['doubleSided']=True
 document=json.dumps(doc,separators=(',',':'),ensure_ascii=True).encode()
 document+=b' '*(-len(document)%4)
 path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(document)+28+len(data),len(document),jtype)+document+struct.pack('<I4s',len(data),btype)+data)
 print('GLB',path,path.stat().st_size,'bytes',len(doc['meshes']),'meshes',sum(len(m['primitives']) for m in doc['meshes']),'primitives')
def export(path):
 import bpy
 assert bpy.app.background and '--factory-startup' in sys.argv
 def linear(hexcode):
  def channel(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
  return tuple(channel(int(hexcode[i:i+2],16)/255) for i in [0,2,4])+(1.,)
 materials={}
 for name,(color,metallic,rough,coat,emissive,alpha) in mats.items():
  m=bpy.data.materials.new(name)
  materials[name]=m
  m.use_nodes=True
  bs=m.node_tree.nodes.get('Principled BSDF')
  for k,v in {'Base Color':linear(color),'Metallic':metallic,'Roughness':rough,'Coat Weight':coat,'Coat Roughness':.085,'Alpha':alpha}.items():
   bs.inputs[k].default_value=v
  if emissive:
   bs.inputs['Emission Color'].default_value=linear(color)
   bs.inputs['Emission Strength'].default_value=emissive
  if alpha<1:m.surface_render_method='BLENDED'
 def xyz(q):return (q[0],-q[2],q[1])
 bpy.ops.object.select_all(action='DESELECT')
 objects={}
 tilts={}
 for name,(p,parent,tilt) in nodes.items():
  geom=None
  parent_tilt=tilts.get(parent,0.)
  tilts[name]=parent_tilt+tilt
  if name in parts:
   vs,fs,ms,uv=parts[name]
   geom=bpy.data.meshes.new(name+'Shape')
   verts=[xyz(rx(sub(v,p),-tilts[name])) for v in vs]
   geom.from_pydata(verts,[],fs)
   index={}
   for poly,(label,smooth_shade) in zip(geom.polygons,ms):
    if label not in index:
     index[label]=len(index)
     geom.materials.append(materials[label])
    poly.material_index=index[label];poly.use_smooth=smooth_shade
   if any(x!=0 or y!=0 for x,y in uv):
    layer=geom.uv_layers.new(name='UVMap')
    for loop in geom.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
   geom.update()
  obj=bpy.data.objects.new(name,geom)
  bpy.context.scene.collection.objects.link(obj)
  obj.parent=objects.get(parent)
  obj.location=xyz(rx(sub(p,nodes[parent][0] if parent else O),-parent_tilt))
  obj.rotation_euler.x=tilt
  obj.select_set(True)
  objects[name]=obj
 bpy.context.view_layer.update()
 result=bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_yup=True,export_animations=False,export_extras=False,export_materials='EXPORT',export_cameras=False,export_lights=False)
 assert 'FINISHED' in result
 finish(path)

if __name__=='__main__':
 validate()
 if '--check' not in sys.argv:
  args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
  export(Path(args[0] if args else 'diablo-vt.glb').resolve())

