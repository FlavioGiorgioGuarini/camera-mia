import * as T from 'three'
import {base} from './base'
import {catalog,gallery} from './awards-game'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

type Point=[number,number,number]

// Dimensions in millimetres. The wall is at z=-1.9575, with a clear strip
// between the enamel panels above the mirror and the left edge of the sill.
export function trophies(scene:T.Scene,lite:boolean){
 const root=new T.Group()
 root.name='DOMAIN · CXX'
 root.userData.id='trophies'
 root.position.set(-.402,.575,-1.9)
 root.scale.setScalar(.001)
 scene.add(root)

 const pi=Math.PI,n=lite?10:20,radial=lite?5:8
 const ebony=0x142126,ink=0x0b1218,bronze=0x977044,gold=0xffd998,ivory=0xfff1d8
 const jade=0x19b080,mint=0x84ffcc,steel=0xaac6c8
 const cells=Array.from({length:12},(_,i)=>new T.Vector3((i%3-1)*140,225-Math.floor(i/3)*150,0))

 // Bake each finish into its vertices so curls, rods and trim need no
 // separate materials. Preserve indices on the turned and circular parts.
 const parts:T.BufferGeometry[]=[]
 function add(g:T.BufferGeometry,c:number,x:number,y:number,z:number){
  g.deleteAttribute('uv')
  const count=g.attributes.position.count,color=new T.Color(c)
  if(!g.index)g.setIndex(Array.from({length:count},(_,i)=>i))
  const rgb=new Float32Array(count*3)
  for(let i=0;i<count;i++)color.toArray(rgb,i*3)
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  parts.push(g.translate(x,y,z))
 }
 function batch(){
  const joined=mergeGeometries(parts)
  for(const g of parts)g.dispose()
  parts.length=0
  return joined
 }
 function box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0){
  add(new T.BoxGeometry(w,h,d).rotateZ(a),c,x,y,z)
 }
 function oval(c:number,x:number,y:number,z:number,rx:number,ry:number,rz:number){
  add(new T.SphereGeometry(1,n,radial).scale(rx,ry,rz),c,x,y,z)
 }
 function disc(c:number,x:number,y:number,z:number,r:number,d:number){
  add(new T.CylinderGeometry(r,r,d,n).rotateX(pi/2),c,x,y,z)
 }
 function ring(c:number,x:number,y:number,z:number,r:number,t:number,sx=1,sy=1,a=0){
  add(new T.TorusGeometry(r,t,radial,r<5?n:n*2).scale(sx,sy,1).rotateZ(a),c,x,y,z)
 }
 function inlay(c:number,x:number,y:number,z:number){
  add(new T.RingGeometry(56.9,59.1,lite?24:48),c,x,y,z)
 }
 function rod(c:number,r:number,p:Point,q:Point,top=r,sides=n){
  const u=new T.Vector3(...p),v=new T.Vector3(...q),d=v.clone().sub(u)
  const g=new T.CylinderGeometry(top,r,d.length(),sides)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))
  u.lerp(v,.5)
  add(g,c,u.x,u.y,u.z)
 }
 function relief(c:number,z:number,depth:number,xy:number[]){
  const path=new T.Shape()
  path.moveTo(xy[0],xy[1])
  for(let i=2;i<xy.length;i+=2)path.lineTo(xy[i],xy[i+1])
  path.closePath()
  add(new T.ExtrudeGeometry(path,{depth,bevelEnabled:!lite,bevelSize:.8,bevelThickness:.75,bevelSegments:1}),c,0,0,z-depth/2)
 }
 function stem(y:number){
  rod(bronze,8,[0,-52,0],[0,y,0],4)
  rod(gold,12,[0,-51,0],[0,-48,0],10)
 }

 // Recessed powder-coated case, champagne brass edging and stepped plinths.
 box(ink,0,0,-52,438,628,10)
 for(const sign of [-1,1]){
  box(ebony,sign*214,0,4,10,628,102)
  box(gold,sign*214,0,56,2,628,2)
  box(ebony,0,sign*307,4,418,14,102)
  box(gold,0,sign*307,56,418,2,2)
  box(ebony,sign*70,0,0,4,600,94)
  box(bronze,sign*70,0,47,3,600,2)
 }
 // Polished edges over the laminated shelf. The lite version folds
 // the glass into the opaque frame, without a second transparent pass.
 for(const y of [-150,0,150]){
  if(lite)box(0x35585f,0,y,1,418,7,96)
  box(0xbde3e5,0,y+2.6,49,418,1.8,1)
  box(0x467587,0,y-2.6,49,418,1.8,1)
  for(const x of [-202,-70,70,202])box(gold,x,y,49,13,7,2)
 }
 for(const {x,y} of cells){
  disc(ebony,x,y+5,-45.5,61,3)
  // Silver cove and twin gold tracks, raised off the backplate.
  box(ebony,x,y+69,-16,55,5,62)
  box(0xe4f6ff,x,y+68,15,42,2.4,1)
  for(const s of [-1,1]){
   box(bronze,x+31*s,y+62,-46,16,1.6,2)
   box(bronze,x+50*s,y+51,-45.8,32,1.6,2.4,-s*pi/4)
   box(bronze,x+61*s,y+34,-46,1.6,12,2)
   add(new T.CircleGeometry(2.4,8),gold,x+61*s,y+28,-44.3)
   if(!lite){
    box(steel,x+61*s,y-35,-46,1.4,16,2)
    box(steel,x+53*s,y-51,-45.8,23,1.4,2.4,s*pi/4)
    add(new T.CircleGeometry(2,8),gold,x+45*s,y-59,-44.3)
   }
  }
  // The bottom rail sits half a shelf thickness below the other supports.
  const foot=y===-225?3.5:0
  for(const [h,r,t] of [[-69-foot/2,44,5+foot],[-63,40,7],[-58,36,3],[-54,34,5]]){
   add(new T.CylinderGeometry(r-1,r,t,n).scale(1,1,.73),h===-58?gold:ebony,x,y+h,0)
  }
  box(bronze,x,y-62,33,51,17,5)
  box(ink,x,y-62,36,48,14,2)
  for(const s of [-1,1])box(gold,x+s*15,y-62,37,11,1.3,1)
 }
 // The room's bright environment used to flatten all twelve recesses.
 // Shade the cabinet with its own local strip lights, without adding
 // twelve scene lights. Object coordinates stay in mm in both cameras.
 const frame=new T.Mesh(batch(),new T.ShaderMaterial({
  vertexColors:true,toneMapped:false,
  vertexShader:`
   varying vec3 baseTint, pos, norm, sight;
   void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.);
    pos=position;
    baseTint=color;
    norm=normalMatrix*normal;
    sight=isOrthographic?vec3(0.,0.,1.):-mv.xyz;
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   varying vec3 baseTint, pos, norm, sight;
   void main(){
    vec2 p=mod(pos.xy+vec2(70.,0.),vec2(140.,150.))-vec2(70.,75.);
    vec3 n=normalize(norm), v=normalize(sight);
    float incidence=max(dot(n,normalize(vec3(-.48,.85,.4))),0.);
    float axis=reflect(-v,n).x+.34+pos.x*.002;
    float strip=1.-smoothstep(0.,.32,abs(axis));
    strip+=.72*(1.-smoothstep(0.,.085,abs(axis-.55-pos.y*.00025)));
    float edge=1.-max(dot(n,v),0.);
    float bright=smoothstep(.04,.25,baseTint.r+baseTint.b);
    vec3 rgb=baseTint*(.57+.42*incidence+.47*strip+.36*edge);
    if(pos.z < -43. && bright < .01){
     // Matte velvet behind each object, occluded by the mounting disk.
     float r=length(p-vec2(0.,5.));
     float cove=max(0.,1.-length(vec2(p.x*1.35,69.-p.y))*.009);
     rgb=baseTint*(.43+.75*(1.-smoothstep(42.,60.,r)));
     rgb+=vec3(.09,.13,.16)*cove*cove;
    }else{
     rgb+=vec3(.04,.055,.07)*(1.-bright)*(.32*incidence+strip+edge*.5);
    }
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
   }`
 }))
 root.add(frame)
 if(!lite){
  for(const y of [-150,0,150])box(0x86c4ce,0,y,1,418,7,96)
  add(new T.PlaneGeometry(418,600),0xb9dada,0,0,54)
  const panes=batch(),rgb=panes.getAttribute('color'),p=panes.getAttribute('position')
  const rgba=new T.BufferAttribute(new Float32Array(p.count*4),4)
  for(let i=0;i<p.count;i++){
   const alpha=p.getZ(i)>50 ? .018 : p.getZ(i)>40 ? .4 : .12
   rgba.setXYZW(i,rgb.getX(i),rgb.getY(i),rgb.getZ(i),alpha)
  }
  panes.setAttribute('color',rgba)
  root.add(new T.Mesh(panes,new T.MeshBasicMaterial({
   vertexColors:true,toneMapped:false,transparent:true,depthWrite:false
  })))
 }
 // Only populated slots carry locks. Merge the nameplates into the
 // prize batch, so filtering a tray never leaves twelve false locks.
 inlay(bronze,0,5,-43.5)
 add(new T.RingGeometry(2.55,4.6,lite?8:16,1,0,pi),ivory,0,-61,38)
 box(steel,0,-64,38,11,7,2)
 box(ink,0,-64,39.4,2,4,.5)
 const lock=batch()

 // Original models double as the master casts for the close-up viewer.
 const objects:T.BufferGeometry[]=[]
 const finish=()=>objects.push(batch())

 // I · A rippling vertical breach.
 stem(-36)
 ring(gold,0,5,0,43,4,.79)
 ring(jade,0,5,0,36,2.4,.78)
 for(let i=0;i<3;i++)ring(i===0?ivory:mint,0,5,i*6,27-i*6,1.5,.65,1,i*.54-.54)
 oval(ivory,0,5,21,4,5,4)
 finish()

 // II · The beam reaches a boat below the lantern.
 stem(-35)
 rod(ivory,17,[-15,-34,0],[-15,25,0],9)
 rod(jade,14.2,[-15,-10,0],[-15,3,0],12.6)
 for(const y of [26,42])rod(gold,15,[-15,y-2,0],[-15,y+2,0])
 rod(mint,8,[-15,28,0],[-15,40,0])
 rod(jade,15,[-15,44,0],[-15,55,0],.5)
 for(const y of [19,34,49])rod(gold,1.6,[-4,34,1],[48,y,1],.6,6)
 relief(jade,12,17,[-51,-28,48,-28,36,-38,-33,-38])
 relief(gold,12,6,[10,-22,28,10,28,-22])
 finish()

 // III · Dog-eared field notes.
 stem(-40)
 relief(ivory,0,6,[-34,-40,34,-40,34,28,14,48,-34,48])
 relief(gold,5,2,[14,28,34,28,14,48])
 for(let i=0;i<4;i++)box(ink,-2,i*8-28,3.8,45-i%2*13,2.4,1)
 for(const x of [-14,3,17])relief(jade,4,1,[x-9,6,x+(x===3?-1:1),x===3?33:22,x+9,6])
 finish()

 // IV · Portable radio, tuner and telescopic aerial.
 stem(-27)
 box(jade,0,1,0,91,55,32)
 rod(gold,2,[22,28,0],[-16,57,0])
 oval(ivory,-16,57,0,3,3,3)
 disc(ink,-17,1,17,22,4)
 ring(gold,-17,1,20,20,1.8)
 for(let i=-2;i<=2;i++)box(steel,-17,1+i*6,20,34-3*i*i,2,2)
 box(ink,24,15,17,29,9,3)
 box(mint,24,15,19,23,2,2)
 for(const x of [15,33])disc(gold,x,-6,20,7.5,8)
 finish()

 // V · Low two-door getaway car.
 stem(-16)
 relief(jade,0,40,[-53,-17,-53,8,-36,10,-16,30,14,30,34,11,53,4,53,-16])
 for(const s of [-1,1]){
  relief(ink,21*s,1,[-29,10,-14,26,10,26,28,10])
  box(gold,-6,18,22*s,3,17,1)
  for(const x of [-32,31]){
   disc(ink,x,-16,21*s,14,7)
   disc(steel,x,-16,25*s,9,3)
   disc(gold,x,-16,27*s,4,2)
  }
  box(ivory,47,-2,21*s,10,6,2)
 }
 finish()

 // VI · Wire supermarket basket, with two casters and wrapped goods.
 stem(-30)
 rod(bronze,2.7,[0,-30,-18],[0,-30,18])
 for(const z of [-18,18]){
  rod(gold,2.4,[-49,40,z],[-20,-30,z])
  rod(gold,2.7,[-20,-30,z],[36,-30,z])
  rod(jade,3,[-39,20,z],[49,20,z])
  rod(gold,2,[49,20,z],[37,-14,z])
  rod(gold,2,[-27,-14,z],[37,-14,z])
  for(let i=0;i<5;i++)rod(ivory,1.3,[-26+i*15,18,z],[-21+i*12,-14,z],1.3,6)
  for(const x of [-18,31])disc(jade,x,-35,z,7,5)
 }
 for(const x of [-39,49])rod(jade,3,[x,20,-18],[x,20,18])
 rod(jade,4,[-49,40,-20],[-49,40,20])
 box(gold,15,12,0,20,48,18,-.21)
 rod(jade,9,[-10,-11,0],[-10,29,0])
 rod(steel,7,[-10,29,0],[-10,36,0])
 finish()

 // VII · Giant femur held diagonally by a jeweller's mount.
 stem(-5)
 rod(ivory,9,[-26,-24,0],[26,33,0])
 for(const s of [-1,1]){
  for(const k of [-1,1])oval(ivory,s*26+k*8,4+s*29-k*7,0,12,12,11)
  rod(gold,10,[s*6,4+s*6.6,0],[s*9,4+s*9.9,0])
 }
 finish()

 // VIII · Twin-reel cinema projector.
 stem(-24)
 box(jade,-7,-5,0,63,38,34)
 rod(gold,8,[25,-5,0],[48,-5,0],17)
 rod(ink,14,[48,-5,0],[51,-5,0])
 for(const x of [-29,13]){
  disc(ink,x,31,0,21,11)
  disc(gold,x,31,6,19,3)
  for(let j=0;j<5;j++)disc(ink,x+11*Math.cos(2*pi*j/5),31+11*Math.sin(2*pi*j/5),8,5,2)
  disc(ivory,x,31,9,3,3)
 }
 box(ivory,-8,-4,18,28,4,2)
 finish()

 // IX · Delta-wing interceptor, nose up.
 stem(-31)
 relief(steel,0,5,[0,30,53,-18,53,-24,0,-12,-53,-24,-53,-18])
 relief(jade,0,4,[0,-17,24,-39,0,-34,-24,-39])
 rod(ivory,10,[0,-32,0],[0,20,0],7)
 rod(gold,7,[0,20,0],[0,56,0],.4)
 oval(ink,0,12,7,6,15,7)
 for(const x of [-12,12])rod(jade,5,[x,-30,3],[x,10,3],3)
 finish()

 // X · A sheet curled in zero gravity, a planet in transit.
 stem(-38)
 const sheet=new T.PlaneGeometry(60,79,lite?5:12,1)
 const p=sheet.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,6*Math.sin(p.getX(i)*.1))
 sheet.computeVertexNormals()
 add(sheet.rotateZ(-.32),ivory,0,6,0)
 oval(jade,0,7,20,17,17,17)
 ring(gold,0,7,23,48,2,1,.41,.42)
 oval(mint,38,32,28,6,6,6)
 finish()

 // XI · Mach ten. A sculpted numeral trailing a sonic wake.
 stem(-25)
 rod(bronze,3.8,[-24,-25,0],[29,-25,0])
 relief(ivory,0,10,[-34,21,-13,36,-4,36,-19,-22,-31,-22,-20,19,-34,10])
 ring(gold,21,6,0,25,5.5,.65,1,-.28)
 for(let i=0;i<3;i++)rod(mint,1.3,[-54+i*9,-4-i*11,0],[-35+i*2,-4-i*11,0])
 finish()

 // XII · Petruzzelli, with its blue-green dome and three entrance arches.
 stem(-36)
 oval(jade,0,21,-5,33,25,22)
 rod(gold,5,[0,45,-5],[0,56,-5],.8)
 box(gold,0,-7,0,95,58,27)
 box(ivory,0,-21,15,66,29,5)
 for(const x of [-21,0,21]){
  disc(ink,x,-16,18,8,2)
  box(ink,x,-25,18,16,19,2)
  disc(jade,x,10,14,6,2)
  box(jade,x,5,14,12,11,2)
 }
 for(const x of [-44,-33,33,44])box(ivory,x,-5,14,4,48,5)
 relief(ivory,12,7,[-41,20,0,37,41,20])
 box(jade,0,-36,0,104,5,38)
 finish()


 // Hand-cut dies. Each string is a sequence of strokes in millimetres.
 // Raised wire and bevelled enamel, not flat planes or external fonts.
 const dies=[
  // 30 – 49 · studio equipment
  '-19 -9 -19 13 19 13 19 -9 -19 -9 -23 -14 23 -14 19 -9/ -6 3 -2 0 6 6',
  '-22 -6 -22 14 22 14 22 -6 -22 -6/0 -6 0 -16/-10 -16 10 -16/-14 4 -8 4 -5 9 -1 0 4 7 9 4 14 4',
  '-18 -16 -18 16 18 16 18 -16 -18 -16/-18 8 18 8/-18 0 18 0/-18 -8 18 -8/-9 8 -9 -16/0 8 0 -16/9 8 9 -16',
  '-21 -9 -21 9 21 9 21 -9 -21 -9/-15 0 -9 0/-12 -3 -12 3/-1 0 4 0/10 0 16 0',
  '-13 20 13 20 13 -20 -13 -20 -13 20/-5 13 5 13/-6 -1 0 2 6 -1 8 -7 5 -13 0 -15 -5 -13 -8 -7 -6 -1',
  '-7 15 0 20 7 15 7 1 0 -4 -7 1 -7 15/-14 5 -14 -4 -8 -10 8 -10 14 -4 14 5/0 -10 0 -19/-7 -19 7 -19',
  '0 21 -11 15 0 6 11 15 0 21/-8 9 -16 1 -16 -8 -8 -17 8 -17 16 -8 16 1 8 9',
  '-22 13 22 13 22 -13 -22 -13 -22 13/-15 -13 -10 -6 10 -6 15 -13/-12 4 12 4/-9 7 -9 1/9 7 9 1',
  '-24 0 -9 11 0 13 9 11 24 0 9 -11 0 -13 -9 -11 -24 0/-7 0 0 7 7 0 0 -7 -7 0',
  '-17 -8 -23 -1 -17 6 -11 6 -6 14 3 16 13 10 14 6 19 5 23 0 20 -8 -17 -8/-8 1 -4 -3 -8 -7/1 -5 7 -5',
  '-20 0 -9 11/-20 0 -9 -11/20 0 9 11/20 0 9 -11/-5 -16 5 16',
  '-16 -16 -16 16 16 16 16 -16 -16 -16/0 -16 0 16/-16 1 16 1/-21 -17 21 -17',
  '-15 -17 -15 7 -10 14 10 14 15 7 15 -17 -15 -17/-6 14 -6 20 6 20 6 14/-9 -17 -9 -4 9 -4 9 -17',
  '-22 14 -22 -13/-22 -7 21 -7 21 -13/-22 1 -16 5 -10 1 16 1 21 -2 21 -7',
  '-12 19 -12 1 12 1 12 19 -12 19/-16 1 16 1 16 -5 -16 -5 -16 1/-11 -5 -15 -19/11 -5 15 -19',
  '-8 19 8 19 17 2 -17 2 -8 19/0 2 0 -16/-10 -16 10 -16/12 2 12 -5',
  '-13 14 13 14 13 -18 -13 -18 -13 14/-15 13 -17 20 13 20 13 14/-6 7 6 7/-6 0 2 0/-6 -9 0 -5 5 -9',
  '-23 13 -11 6 0 4 11 6 23 13/-16 8 -16 0 -19 -4 -16 -9 -13 -4 -16 0/0 4 0 -5 -4 -10 0 -15 4 -10 0 -5/16 8 16 0 19 -4 16 -9 13 -4 16 0',
  '-14 -17 -14 11 -7 18 7 18 14 11 14 -17 -14 -17/-8 0 2 10/-6 -9 7 4',
  '-15 -17 -15 18 7 18 15 9 15 -17 -15 -17/7 18 7 9 15 9/-9 9 -4 9/-9 1 8 1/-9 -6 4 -6',
  // 50 – 59 · catches and sets
  '-13 -13 -13 13 13 13 13 -13 -13 -13/-6 -6 -6 6 6 6 6 -6 -6 -6/-5 13 -5 19/5 13 5 19/-5 -13 -5 -19/5 -13 5 -19/-19 0 -13 0/13 0 19 0',
  '-22 -6 -22 11 22 11 22 -6 -22 -6/-14 5 -14 0/-5 5 -5 0/5 5 5 0/14 5 14 0/-17 -12 -3 -12/3 -12 18 -12',
  '-21 10 21 10 21 -9 -21 -9 -21 10/-18 -14 6 -14/-11 -4 -16 3 -8 5 -11 -4/11 -4 6 3 14 5 11 -4',
  '-20 -10 -20 10 20 10 20 -10 -20 -10/-14 -4 -14 4 0 4 0 -4 -14 -4/8 0 14 0/11 3 11 -3',
  '-12 -19 -12 18 12 18 12 -19 -12 -19/-6 -1 -6 11 6 11 6 -1 -6 -1/-4 -10 4 -10/0 -6 0 -14',
  '-12 6 12 6 12 -11 6 -18 -6 -18 -12 -11 -12 6/-8 6 -14 16 0 8 0 22/0 8 14 16 8 6/-12 -1 5 -18/12 -1 -5 -18',
  '-22 5 0 -13 22 5/-20 -5 0 -19 20 -5/0 -13 0 17 7 21/0 6 -6 12',
  '-21 0 0 19 21 0 13 0 13 -16 -13 -16 -13 0 -21 0/-6 -5 0 -10 8 0',
  '-22 4 -11 15 0 4 -12 -8 -22 4/22 -4 11 -15 0 -4 12 8 22 -4/-7 -6 7 6',
  '-24 0 -13 12 0 0 -13 -12 -24 0/24 0 13 12 0 0 13 -12 24 0',
  // 60 – 66 · pressure pads use individual matrix inlays below
  '','','','','','','',
  // 67 – 71 · hidden studio interactions
  '-16 17 -16 -8 -8 -16 1 -16 8 -9 8 3/2 4 14 4 14 13 2 13 2 4/5 13 5 19/11 13 11 19',
  '-17 -13 -17 12 -9 18 9 18 17 12 17 -13 7 -19 -7 -19 -17 -13/-7 6 -7 0/7 6 7 0/-7 -8 0 -12 7 -8',
  '-21 13 21 13 21 -13 -21 -13 -21 13 0 -3 21 13/-21 -13 -7 -2/21 -13 7 -2',
  '-14 -18 -14 18 14 18 14 -18 -14 -18/-8 -11 8 -11/-7 5 0 12 7 5 0 -2 -7 5',
  '-17 10 0 20 17 10 0 0 -17 10/-17 0 0 -10 17 0/-17 -10 0 -20 17 -10',
  // 72 – 83 · Petruzzelli
  '-21 -11 -21 -5 -16 0 -21 5 -21 11 21 11 21 5 16 0 21 -5 21 -11 -21 -11/6 -11 6 11/-13 0 -2 0',
  '-9 -11 -9 13 12 18 12 -6 7 -11 0 -9 5 -5 12 -6/-9 -11 -14 -16 -20 -14 -17 -10 -9 -11/-9 6 12 11',
  '-18 -9 -13 -2 -11 11 -4 16 4 16 11 11 13 -2 18 -9 -18 -9/-4 -15 0 -19 4 -15/0 16 0 21',
  '-19 6 -7 17 18 11 4 -21 -19 6/-7 17 -4 2 4 -21/-19 6 -4 2 18 11',
  '-21 6 -9 18 11 18 21 6 0 -19 -21 6/-21 6 21 6/-9 18 -5 6 0 -19 6 6 11 18',
  '-19 13 19 13/-19 0 13 0/-19 -13 19 -13/-11 18 -11 -18',
  '-20 -15 -20 11 -8 16 7 10 20 16 20 -11 7 -16 -8 -10 -20 -15/-8 16 -8 -10/7 10 7 -16',
  '-20 -2 -6 -16 21 13/-20 6 -6 -7 15 16',
  '0 15 -12 10 -17 -3 -10 -15 3 -19 15 -11 17 2 11 12 0 15/0 15 0 21/-5 21 5 21/0 -3 8 7',
  '-15 -7 -21 12 -8 3 0 17 8 3 21 12 15 -7 -15 -7/-13 -13 13 -13',
  '-22 -5 -18 4 -10 11 0 14 10 11 18 4 22 -5 -22 -5/-20 -11 20 -11/0 14 0 21/-9 -5 -6 5 0 14 6 5 9 -5',
  '-22 3 -8 -7 8 -7 22 3/-22 -5 -8 -15 8 -15 22 -5/-3 0 -3 15 9 12',
  // 84 – 95 · one-run trials
  '-10 -7 -10 16 13 16 13 -7 -10 -7/-16 10 -16 -14 6 -14/-4 7 6 7',
  '-8 -5 -8 18 12 18 12 -5 -8 -5/-14 12 -14 -11 6 -11/-20 6 -20 -17 0 -17',
  '-18 -9 -19 -14 -14 -19 -9 -18 11 2 17 2 21 8 17 13 12 12 11 17 5 20 0 15 1 9 -18 -9',
  '-21 -13 -21 13 21 13 21 -13 -21 -13/-5 6 6 0 -5 -6 -5 6',
  '-21 9 21 9 21 -9 -21 -9 -21 9/-9 9 -9 -9/8 9 8 -9/-17 15 17 15/-17 -15 17 -15',
  '-19 -6 0 15 19 -6 0 3 -19 -6',
  '-19 6 0 18 19 6/-19 -4 0 8 19 -4/-19 -14 0 -2 19 -14',
  '-9 -17 -15 8 6 15 14 -10 -9 -17/0 1 3 7 6 1 1 -2 0 1/-22 2 0 -7 23 2',
  '-17 -9 7 15 0 -9/ -8 -15 9 -15',
  '12 16 -8 16 -12 1 5 1 13 -5 10 -15 -10 -15',
  '-19 12 0 19 19 12 16 -3 0 -19 -16 -3 -19 12/-9 2 -2 -5 10 8',
  '-21 0 -12 11 -4 11 0 5 4 11 12 11 21 0 0 -18 -21 0/-20 -1 -8 -1 -4 6 2 -8 6 -1 20 -1',
  // 96 – 107 · impressions of future chapters
  '-6 14 -14 7 -16 0 -14 -7 -6 -14/5 14 13 7 15 0 13 -7 5 -14/-3 6 -6 0 -3 -6/2 6 5 0 2 -6',
  '-16 17 16 17 16 -17 -16 -17 -16 17/-8 9 8 9/-8 1 8 1/-8 -7 -3 -7',
  '-21 -5 -21 9 -5 9 -5 -5 -12 -5 -17 -12 -17 -5 -21 -5/1 14 20 14 20 -3 16 -3 16 -10 9 -3 3 -3',
  '-8 -10 -8 -4 -16 6 -10 16 0 20 10 16 16 6 8 -4 8 -10 -8 -10/-6 -17 6 -17/0 -10 0 5',
  '-13 -11 -13 15 13 15 13 -11 -13 -11/-13 1 13 1/-8 -11 -16 -18/8 -11 16 -18/0 1 0 14',
  '-21 6 -13 12 -5 6 3 12 11 6 19 12/-21 -4 -13 2 -5 -4 3 2 11 -4 19 2/-21 -14 -13 -8 -5 -14 3 -8 11 -14 19 -8',
  '-6 -9 -6 16 14 16 14 -9 -6 -9/-14 8 -14 -17 6 -17 6 -9',
  '-22 -7 -16 -7 -8 12 0 -15 9 15 15 -7 22 -7',
  '-17 -14 0 18 17 -14 -17 -14/0 18 0 -14',
  '-20 -10 -12 12 0 -10 12 12 20 -10 -20 -10/0 -10 0 19',
  '0 22 6 6 22 0 6 -6 0 -22 -6 -6 -22 0 -6 6 0 22',
  '-22 2 -10 16 0 6 10 16 22 2 0 -17 -22 2/0 -17 0 6'
 ]

 const metals=[steel,0x83dfb0,0x5bbaff,0xd193fa,gold,0xff89b2,0xa0fff8,ivory]
 const matrix=new T.Matrix4(),lit:number[]=[]
 const numeral=['Ø','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII']
 // A blackened hexagonal mount. Two miniature silos, a catenary and an
 // eye beneath it. The reverse bears a survey mark and six cut facets.
 function above(){
  const violet=0xae79fe,edge=0xd4b0ff,titanium=0x9c92ba
  stem(-41)
  function hex(radius:number,depth:number,z:number,color:number){
   add(new T.CylinderGeometry(radius,radius-.58,depth,6).rotateX(pi/2),color,0,3,z)
  }
  hex(53,8,0,0x231635)
  hex(51,9,0,violet)
  hex(49.5,10,0,0x33244b)
  hex(45,11,0,0x7753b3)
  hex(44,12,0,0x141326)
  for(let i=0;i<6;i++){
   const a=i*pi/3
   const x=Math.sin(a),y=Math.cos(a)
   add(new T.OctahedronGeometry(3).scale(.7,1.18,.86).rotateZ(-a),edge,x*47,3+y*47,5.5)
   for(let j=0;j<5;j++){
    const u=(j-2)*.027
    const px=x*Math.cos(u)+y*Math.sin(u),py=y*Math.cos(u)-x*Math.sin(u)
    box(j===2?edge:violet,px*35,3+py*35,-6.25,.43,j===2?10:4,.94,-a-u)
   }
  }
  for(const s of [-1,1]){
   const x=s*24
   rod(0x696481,5.6,[x,-14,9],[x,19,9],5.3)
   for(let j=0;j<6;j++){
    const y=-13+j*6.3
    rod(titanium,5.78,[x,y,9],[x,y+.8,9],5.78)
   }
   rod(edge,6.6,[x,19,9],[x,20.5,9])
   rod(violet,.9,[x+3*s,20,8],[x+3*s,27,8])
   for(const k of [-1,1])box(titanium,x+k*1.65,2.4,15,.53,31,.65)
   for(let j=0;j<10;j++)box(ivory,x,-12+3.1*j,15.1,3.8,.47,.58)
  }
  const link=(x:number,y:number):Point=>[x,11+7*(x/18.5)**2+y,13]
  for(let i=0;i<12;i++){
   const x=37*(i/12-.5),u=x+37/12
   for(const y of [0,5])rod(y?edge:violet,y?.53:.84,link(x,y),link(u,y),y?.53:.84,5)
   if(i%2===0)rod(titanium,.42,link(x,0),link(x,5),.42,5)
   box(titanium,...link((x+u)/2,0),2.7,.86,6,.037*x)
  }
  for(const s of [-1,1]){
   rod(violet,.66,[s*14,-10,8],[0,-10+s*5.7,8],.33)
   rod(violet,.66,[-s*14,-10,8],[0,-10+s*5.7,8],.33)
   rod(titanium,.44,[s*12,-20,7],[0,-27,7],.34)
  }
  add(new T.OctahedronGeometry(5.1).scale(.69,1,1),edge,0,-10,10)
  oval(ink,0,-10,14,.88,2.7,1)
  ring(violet,0,3,-6.4,21,.92)
  ring(titanium,0,3,-6.6,17,.51)
  for(const s of [-1,1]){
   rod(edge,.63,[0,s*13+3,-7],[s*7,3,-7],.4)
   rod(edge,.63,[0,s*13+3,-7],[-s*7,3,-7],.4)
  }
  disc(violet,0,3,-7,3.3,1.1)
  return batch()
 }
 // Two die-cast dashboard trophies. Keep the rear face finished for inspection.
 const chrome=0xdaecf7,blue=0x218eff,ice=0xaff7ff,obsidian=0x101324
 function espresso(diablo:boolean){
  const y=diablo?13:7,z=diablo?-29:-18,r=diablo?42:46
  const rim=diablo?gold:chrome
  stem(-30)
  disc(rim,0,y,z,r,7)
  disc(obsidian,0,y,z,r-1,8)
  ring(rim,0,y,z+4,r-3,1.1)
  ring(diablo?bronze:blue,0,y,z-4,r-5,1.3)
  ring(rim,0,y,z-4,17,.75)
  for(let i=0;i<7;i++)disc(((diablo?110:109)>>i)&1?rim:steel,6*(i-3),y,z-4.5,1.6,1)
  // 0..600. Stack the etched ticks slightly behind the luminous needle.
  for(let i=0;i<=30;i++){
   const a=(i/30-.5)*pi*1.36
   const h=i%5?3:7
   box(i>25?rim:ice,(r-6-h/2)*Math.sin(a),y+(r-6-h/2)*Math.cos(a),z+4.4,i%5?.72:1.55,h,.72,-a)
  }
  if(diablo){
   // Restrained oval plinth, broad enough for the four tyres at rest.
   for(const [h,rx,rz,c] of [[-43,29,20,bronze],[-39,49,32,gold],[-35,52,34,obsidian],[-32,51,33,gold],[-30.5,50,32,ink]]){
    add(new T.CylinderGeometry(1,1,h<-33?4:1.5,n*2).scale(rx,1,rz),c,0,h,11)
   }
   for(let j=-1;j<=1;j++){
    const a=-j*.45,x=j*17,h=5+Math.abs(j)*4
    add(new T.SphereGeometry(1,n,radial+2).scale(6.6,10.6,5).rotateZ(a),gold,x,h,-9)
    const crease=new T.CatmullRomCurve3([-1,-.66,-.32,0,.32,.66,1].map(t=>{
     const dx=1.14*Math.sin(t*pi),dy=t*9.1
     return new T.Vector3(x+dx*Math.cos(a)-dy*Math.sin(a),h+dx*Math.sin(a)+dy*Math.cos(a),-9+5*Math.sqrt(1-(dx/6.6)**2-(dy/10.6)**2))
    }))
    add(new T.TubeGeometry(crease,12,.73,5,false),bronze,0,0,0)
    rod(bronze,1.15,[x,h,-20],[x,h,-12])
   }
   for(const x of [-21,21])rod(bronze,2,[x,-37,6],[x,-14,-26])
  }else{
   // Revolved demitasse with a hollow lip and visible espresso crema.
   const profile=[[0,-31],[11,-31],[13,-30],[14,-26],[18,-22],[21,-16],[22,-7],[22,-4],[20,-4],[19,-13],[0,-16]]
   add(new T.LatheGeometry(profile.map(([x,h])=>new T.Vector2(x,h)),n*2),chrome,0,0,13)
   rod(0x503122,20,[0,-11,13],[0,-6,13])
   add(new T.TorusGeometry(21,1.35,radial,n*2).rotateX(pi/2),steel,0,-4,13)
   ring(steel,23,-14,13,9,2.25,1.17,.92,.3)
   oval(steel,0,-33,12,34,3.8,27)
   oval(chrome,0,-31,12,34,2,27)
   rod(blue,14,[0,-44,8],[0,-36,8],21)
   rod(chrome,14,[0,-45,8],[0,-43,8],15)
   for(const s of [-1,1]){
    const bolt=[26,39,13,21,21,21,14,6,35,27,26,27,34,39]
    relief(blue,1,3,bolt.map((p,i)=>i%2?p:s*p))
    rod(steel,.86,[s*26,30,-15],[s*26,30,1])
   }
  }
  return batch()
 }

 // These luminous parts are shared by the wall and the rotating inspection
 // copy. The miniature is loaded only when the earned award is displayed.
 const specials=new Map<number,T.Group>()
 let loading=false,model:T.Group|undefined,refreshDetail:(()=>void)|undefined
 function illuminated(id:number){
  const diablo=id===110
  const result=new T.Group()
  result.name=diablo?'DiabloDisplay':'CaffeineDisplay'
  const y=diablo?13:7,z=diablo?-23:-12,r=diablo?42:46
  const glow=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
  // Seven-segment speed scale, cast as geometry so zoom needs no text atlas.
  const strokes=[0b1111110,0b0110000,0b1101101,0b1111001,0b0110011,0b1011011,0b1011111]
  function digit(num:number,x:number,h:number){
   const marks=[[0,1.8],[.96,.9],[.96,-.9],[0,-1.8],[-.96,-.9],[-.96,.9],[0,0]]
   marks.forEach(([dx,dy],j)=>{
    if(strokes[num]&(64>>j))box(ice,x+dx,h+dy,z-1.42,dx ? .39 : 1.75,dx?1.56:.39,.29)
   })
  }
  for(let i=0;i<=6;i++){
   const a=(i/6-.5)*pi*1.36
   box(diablo?gold:ice,(r-10)*Math.sin(a),y+(r-10)*Math.cos(a),z-1.1,1.2,6,.45,-a)
   const x=(r-17)*Math.sin(a),h=y+(r-17)*Math.cos(a)
   if(i){digit(i,x-3,h);digit(0,x+3,h)}
   digit(0,x,h)
  }
  if(!diablo)for(const s of [-1,1]){
   const line=(x:number,h:number):Point=>[s*x,h,3.2]
   rod(ice,.75,line(30,37),line(20,24))
   rod(ice,.75,line(20,24),line(27,24))
   rod(ice,.75,line(27,24),line(18,11),.3)
  }
  result.add(new T.Mesh(batch(),glow))
  rod(diablo?ice:blue,1.35,[0,-5,0],[0,r-10,0],.28,6)
  disc(diablo?gold:ice,0,0,0,3.3,1.6)
  const pointer=new T.Mesh(batch(),glow)
  pointer.name='SpeedNeedle'
  pointer.position.set(0,y,z)
  result.add(pointer)
  return result
 }
 function animateDial(display:T.Group,t:number){
  display.children[1].rotation.z=-1.24-.31*Math.sin(t*2.7)-.055*Math.sin(t*6.2)
 }
 function releaseModel(group:T.Group){
  group.removeFromParent()
  group.traverse(node=>{
   if(node instanceof T.Mesh){
    node.geometry.dispose()
    node.material.dispose()
   }
  })
 }
 async function loadMini(){
  if(loading||model)return
  loading=true
  try{
   const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
   if(!flags[110])return
   const {scene}=await new GLTFLoader().loadAsync(base+'crossing/diablo/diablo-mini.glb')
   if(!flags[110]){releaseModel(scene);return}
   model=scene
   model.scale.setScalar(19)
   model.position.set(0,-29.75,11)
   model.rotation.y=pi/2+.24
   specials.get(110)!.add(model)
   refreshDetail?.()
  }catch{
   // The metalwork remains viewable offline. Retry on the next visit.
  }finally{loading=false}
 }
 function placeSpecials(){
  if(!flags[110]&&model){releaseModel(model);model=undefined}
  for(const id of [109,110]){
   const index=ids.indexOf(id)
   if(index<0||!flags[id]){
    specials.get(id)?.removeFromParent()
    continue
   }
   let display=specials.get(id)
   if(!display){
    display=illuminated(id)
    specials.set(id,display)
   }
   display.position.copy(cells[index])
   if(!display.parent)root.add(display)
   if(id===110)void loadMini()
  }
 }

 // Reliefs for the optional discoveries. Keep the existing serial, alloy,
 // reverse, mounts and locked treatment, even at the low geometry setting.
 function discovery(id:number,alloy:number){
  switch(id){
   case 111:
    box(steel,0,4,8,44,28,2)
    for(let i=0;i<8;i++)box(ivory,5.25*(i-3.5),4,10,4.6,25,3)
    for(const i of [-3,-1,0,1,3])box(ink,i*5.25,9,13,3,14,4)
    break
   case 112:
    box(alloy,0,4,9,27,42,4)
    box(ink,0,13,12,24,18,3)
    for(const [x,y] of [[-6,17],[-6,9],[3,13]]){
     disc(steel,x,y,14,3.8,2)
     disc(ebony,x,y,15,2.7,2)
     disc(mint,x-1,y+1,16,.8,1)
    }
    disc(ivory,9,18,14,1.3,1)
    break
   case 113:
    box(ivory,0,4,9,36,36,3)
    box(ink,0,4,11,30,30,2)
    disc(gold,6,11,13,4,2)
    for(let y=-6;y<=0;y+=6)box(mint,5,y,13,19,2,2)
    relief(alloy,14,4,[-16,-12,-4,-17,-4,15,-16,20])
    box(steel,-8,2,17,1.5,6,2)
    break
   case 114:
    ring(steel,0,4,10,22,1.5)
    for(let i=0;i<4;i++){
     const a=i*pi/2
     const x=12*Math.sin(a),y=4+12*Math.cos(a)
     add(new T.SphereGeometry(1,n,radial).scale(6,10,2).rotateZ(-a+.39),alloy,x,y,10)
    }
    disc(ivory,0,4,13,5,4)
    break
   case 115:
    relief(jade,10,4,[-10,-16,-5,9,5,9,10,-16])
    box(mint,0,14,11,10,9,4)
    relief(ivory,11,3,[-9,19,0,25,9,19])
    for(const side of [-1,1])for(let i=-1;i<=1;i++)
     rod(mint,1.1,[side*9,13+i*3,11],[side*(21-i*2),13+i*6,11])
    box(steel,0,-16,10,29,3,4)
    break
   case 116:
    for(let i=-1;i<=1;i++){
     const x=i*14,y=i===0?10:1
     oval(gold,x,y,11,6,9,4)
     box(alloy,x,y-6,11,13,3,7)
     disc(ivory,x,y-10,11,2,3)
     ring(steel,x,y+10,10,2,1)
    }
    break
   case 117:
    for(let i=0;i<=10;i++){
     const a=(i-5)*pi*.145,x=Math.sin(a),y=Math.cos(a)
     rod(i>=8?mint:steel,1.1,[19*x,3+19*y,10],[24*x,3+24*y,10])
    }
    rod(gold,2.7,[0,3,11],[19,12,11],.6)
    disc(ivory,0,3,13,4,4)
    box(alloy,0,-11,11,17,3,3)
    break
   case 118:
    box(steel,0,4,8,46,26,2)
    for(let i=-4;i<=4;i++)for(const y of [-7,15])box(ink,i*5,y,10,3,2,2)
    for(let i=-1;i<=1;i++){
     const x=i*15
     box(ink,x,4,10,13,17,2)
     disc(gold,x+2,7,12,3,2)
     rod(ivory,1.5,[x-4,-2,12],[x,3,12])
     rod(ivory,1,[x,3,12],[x+4,0,12])
    }
    break
   case 119:
    disc(jade,0,4,9,12,4)
    ring(mint,0,4,12,12,1,1,.48,-.4)
    ring(ivory,0,4,12,24,1.3,1,.35,.48)
    for(const x of [-18,18])for(const y of [-10,18])
     add(new T.OctahedronGeometry(3.2),gold,x,y,10)
    break
   case 120: // A hook passing the waterline
    for(const x of [-18,-6,6,18]){
     rod(mint,1.3,[x-5,13,10],[x,16,10])
     rod(mint,1.3,[x,16,10],[x+5,13,10])
    }
    rod(gold,1.6,[1,24,12],[1,-6,12])
    ring(gold,-7,-6,12,8,1.6)
    box(ebony,-7,-2,14,14,12,2)
    relief(gold,15,2,[-17,-6,-16,3,-10,-4])
    rod(steel,1.5,[13,6,11],[13,-10,11])
    relief(ivory,12,2,[7,-7,13,-15,19,-7])
    ring(mint,-10,7,10,2.1,1)
    break
   case 121: // Torpedo sight
    ring(mint,0,4,10,17,1.7)
    for(const sign of [-1,1]){
     rod(ivory,1,[sign*13,4,12],[sign*23,4,12])
     rod(ivory,1,[0,4+sign*13,12],[0,4+sign*23,12])
    }
    rod(alloy,4,[-6,-2,12],[5,9,12])
    rod(gold,4,[5,9,12],[10,14,12],.2)
    relief(steel,11,3,[-5,-2,-14,0,-12,-8,-4,-10])
    break
   case 122: // Reaper jaws
    relief(steel,10,3,[-22,19,0,12,22,19,17,-4,12,1,0,-17,-12,1,-17,-4])
    relief(ink,13,2,[-14,12,0,7,14,12,0,-9])
    disc(0xf77040,0,4,15,4,2)
    rod(gold,1.7,[-18,-14,17],[18,22,17])
    break
   case 123: // Shield
    relief(alloy,9,3,[0,26,19,19,16,-2,9,-12,0,-19,-9,-12,-16,-2,-19,19])
    relief(jade,12,3,[0,22,15,16,12,-1,6,-9,0,-14,-6,-9,-12,-1,-15,16])
    rod(ivory,2,[-10,5,15],[-3,-2,15])
    rod(ivory,2,[-3,-2,15],[10,12,15])
    break
   case 124: // Sawtooth factory roof
    relief(alloy,9,3,[-20,-10,-20,9,-7,16,-7,9,6,16,6,9,12,11,12,23,18,23,20,-10])
    box(steel,15,23,11,9,3,3)
    for(const x of [-14,-6,2,10])box(ink,x,4,12,5,6,2)
    box(ebony,-2,-6,12,16,8,2)
    for(const y of [-7,-4])box(mint,-2,y,14,13,1,1)
    break
   case 125: // Separated layers
    for(let i=0;i<3;i++){
     const y=i*12-8
     relief([steel,jade,alloy][i],9+i*3,2,[-21,y,0,y+9,21,y,0,y-9])
     rod(ivory,.8,[-19,y,12+i*3],[0,y-8,12+i*3])
    }
    break
   case 126: // Light speed
    for(const sign of [-1,1]){
     box(steel,sign*15,4-sign*9,9,15,2,2)
     box(mint,sign*16,4-sign*14,9,8,2,2)
    }
    relief(0x429aff,11,4,[1,25,11,25,3,9,15,9,-8,-18,-3,1,-15,1])
    rod(ivory,1,[1,24,14],[-14,2,14])
    break
   case 127: // Headphones and equalizer
    ring(steel,0,4,9,18,2,1,1.08)
    box(ebony,0,-7,12,40,19,2)
    for(const sign of [-1,1]){
     box(alloy,16*sign,-1,14,8,16,6)
     box(ink,12*sign,-1,16,3,16,3)
    }
    for(let i=-1;i<=1;i++)box(mint,i*5,3,14,2,17-i*i*8-i*3,2)
    break
   case 128: // Zip line trolley
    rod(steel,1.5,[-22,12,9],[20,23,9])
    ring(gold,-4,10,12,6,2)
    disc(steel,-4,10,12,2.5,3)
    rod(alloy,1.8,[-4,10,10],[1,-7,10])
    rod(ivory,2,[-13,-11,11],[15,-3,11])
    rod(mint,1.5,[-8,-10,10],[-6,-16,10])
    rod(mint,1.5,[-6,-16,10],[11,-11,10])
    rod(mint,1.5,[11,-11,10],[9,-5,10])
    break
   case 129: // Falling fire over the pines
    relief(gold,9,3,[-12,14,16,27,3,14,17,18,-2,2])
    disc(0xef672a,-7,8,12,9,3)
    disc(ivory,-7,8,14,5,2)
    for(const x of [-17,3,15]){
     const y=x===3?-5:-1
     relief(jade,13,3,[x-5,y-9,x,y+4,x+5,y-9])
     box(mint,x,y-11,12,2,5,2)
    }
    break
   case 130: // An hourglass with a suspended grain
    for(const sign of [-1,1]){
     box(alloy,0,4+sign*20,11,34,4,4)
     for(const side of [-1,1])rod(steel,1.35,[side*13,4+sign*18,10],[side,4,10])
    }
    relief(mint,11,2,[-8,16,8,16,0,7])
    disc(ivory,0,1,12,1.5,2)
    relief(gold,11,2,[-11,-13,0,-6,11,-13])
    break
   case 131: // A blank face above a black suit and narrow tie
    relief(alloy,9,3,[-20,-10,-16,-2,-7,3,0,-6,7,3,16,-2,20,-10])
    oval(ivory,0,13,12,9,12,4)
    relief(ink,12,2,[-5,0,5,0,2,-4,4,-13,0,-18,-4,-13,-2,-4])
    break
   case 132: // Interlocking fangs
    ring(alloy,0,4,10,19,2,1.13,1)
    for(const s of [-1,1]){
     relief(ivory,12,2,[s*19,13,s*9,20,s*13,0])
     relief(ivory,12,2,[s*8,21,0,22,s*4,11])
     relief(ivory,12,2,[s*15,-8,s*4,-14,s*7,4])
    }
    break
   case 133: // A horseshoe with five recessed nails and a blue jewel
    relief(alloy,9,4,[-19,22,-10,22,-12,4,-10,-2,-6,-6,0,-8,6,-6,10,-2,12,4,
     10,22,19,22,21,4,18,-6,10,-14,0,-17,-10,-14,-18,-6,-21,4])
    for(const [x,y] of [[-15,14],[-16,2],[0,-12],[16,2],[15,14]])disc(ink,x,y,11.3,2,2)
    relief(0x429aff,9.5,5.5,[0,20,5,12,0,4,-5,12])
    break
   case 134: // The awakening · light striking the iris
    relief(ivory,9,3,[-23,1,-12,10,0,13,12,10,23,1,12,-8,0,-11,-12,-8])
    disc(jade,0,1,12,10,3);disc(ink,0,1,14,6,2);disc(mint,-3,4,16,2,1)
    for(const s of [-1,0,1])rod(alloy,1.5,[s*12,15,10],[s*16,24-Math.abs(s)*5,10])
    break
   case 135: // Echo · three expanding wavefronts
    disc(ivory,-17,4,10,4,4)
    for(let i=1;i<=3;i++)
     add(new T.TorusGeometry(8*i,1.8,radial,n,pi*.62).rotateZ(-pi*.31),[mint,gold,alloy][i-1],-12+i*2,4,10)
    break
   case 136: // Two opposing folds in a warped mirror
    relief(steel,10,4,[-19,21,0,14,20,24,16,-14,0,-10,-20,-16])
    relief(ink,13,3,[-15,15,0,10,15,17,12,-9,0,-5,-16,-11])
    relief(alloy,15,3,[-15,15,0,3,-16,-11])
    relief(mint,15,3,[15,17,0,3,12,-9])
    break
   case 137: // Fractured memory · two silvered shards
    relief(alloy,10,4,[-4,25,-18,16,-21,2,-8,-15,-1,1,-10,5])
    relief(ivory,10,4,[3,23,20,11,17,-2,0,-18,8,2,0,8])
    relief(jade,13,2,[-14,12,-7,14,-10,9])
    relief(gold,13,2,[7,14,15,11,9,9])
    break
   case 138: // Descent · nested depth marks
    for(let i=0;i<3;i++){
     const w=22-6*i,y=22-12*i
     relief([alloy,mint,0x4695ff][i],10+i,3,[-w,y,0,y-9,w,y,w,y-6,0,y-15,-w,y-6])
    }
    break
   case 139: // Three edges of an impossible staircase
    relief(alloy,10,4,[0,26,5,17,-11,-11,-22,-11])
    relief(mint,10,4,[5,17,22,-11,11,-11,0,8])
    relief(gold,12,4,[-22,-11,-16,-2,17,-2,22,-11])
    break
   case 140: // A planet breaking along its meridian
    relief(alloy,10,4,[-3,24,-15,19,-21,9,-20,-2,-12,-12,-5,-15,0,0,-10,5])
    relief(jade,10,4,[5,24,15,19,21,9,19,-4,9,-14,2,-16,10,6,-1,11])
    for(const s of [-1,1])add(new T.OctahedronGeometry(3.2),ivory,-s*18,s*18+4,11)
    break
   case 141: // The threshold · a star above the arch
    add(new T.TorusGeometry(14,3,radial,n,pi),alloy,0,5,10)
    for(const s of [-1,1])box(alloy,14*s,-4,10,6,19,5)
    box(steel,0,-14,10,42,4,4)
    relief(gold,14,3,[0,25,2,20,7,18,2,16,0,11,-2,16,-7,18,-2,20])
    break
   case 142: // Singularity · an accretion disc crossing the dark centre
    disc(ink,0,4,10,15,5)
    ring(gold,0,4,12,15,2)
    ring(ivory,0,4,14,23,1.6,1,.21,.37)
    disc(ink,0,4,15,5,3)
    break
   case 143: // Recurrence · two arrows woven into a continuous loop
    for(const s of [-1,1]){
     const color=s===1?gold:mint
     ring(color,s*11,4,10+s,11,2.1,1,.85,s*.56)
     relief(color,14,3,[s*13,4-s*4,s*22,4-s*10,s*13,4-s*15])
    }
    break
   case 144: // NG+ forms · an iris behind an opening shell
    for(const s of [-1,1])relief(alloy,10,4,[s*5,25,s*21,14,s*17,-9,s*4,-17,s*11,5])
    disc(mint,0,4,11,8,4)
    oval(ink,0,4,14,2,7,2)
    break
   case 145: // Final victory · a broken crown
    for(const s of [-1,1]){
     relief(alloy,10,4,[s*4,17,s*11,9,s*22,17,s*16,-6,s*3,-6,s*8,2])
     box(gold,s*10,-12,10,14,4,4)
    }
    add(new T.OctahedronGeometry(5),mint,0,20,10)
    break
   case 146: // All campaign bosses · a star within two laurel branches
    for(const s of [-1,1])for(let i=0;i<5;i++){
     const a=i*.49-.91
     add(new T.SphereGeometry(1,n,radial).scale(3,6,2).rotateZ(s*(a+.5)),gold,s*20*Math.cos(a),4+20*Math.sin(a),11)
    }
    relief(alloy,11,4,[0,20,4,9,14,8,6,1,9,-10,0,-4,-9,-10,-6,1,-14,8,-4,9])
    break
  }
 }

 function mintMedal(id:number,hidden:boolean){
  if(id===108&&!hidden)return above()
  if(id===109||id===110&&!hidden)return espresso(id===110)
  if(id<12)return objects[id].clone()
  const {chapter,rarity}=catalog[id],alloy=metals[rarity]
  const sides=[8,10,12,16,24,7,9,20][rarity]
  function blank(c:number,r:number,d:number,z:number){
   add(new T.CylinderGeometry(r,r-.6,d,sides).rotateX(pi/2),c,0,4,z)
  }
  stem(-31)
  blank(bronze,46,9,0)
  blank(alloy,44,10,0)
  blank(ink,41,12,0)
  blank(ebony,32,14,0)
  ring(alloy,0,4,7,31,1.3)
  // The reverse bears a punched serial and the jewel count denotes the grade.
  const bits=id>=128?8:7
  for(let i=0;i<bits;i++){
   const filled=(id>>i)&1
   disc(filled?alloy:ink,6*(i-(bits-1)/2),4,-7.3,1.8,1.1)
  }
  ring(bronze,0,4,-7,26,1)
  for(let i=0;i<24;i++){
   const a=pi*i/12,x=Math.sin(a)*36,y=Math.cos(a)*36+4
   if(i%3===0&&i/3<=rarity){
    add(new T.OctahedronGeometry(4),alloy,x,y,7.7)
   }else box(i%3===0?alloy:bronze,x,y,6.6,1,i%3===0?5:3,1.6,-a)
  }
  if(hidden){
   ring(steel,0,8,9,10,2.4,1,1.16)
   box(steel,0,-1,12,30,20,5)
   disc(ink,0,2,15,3,2)
   box(ink,0,-2,15,3,8,1)
  }else if(id>=111&&id<=146){
   discovery(id,alloy)
  }else if(id<30){
   const code=numeral[chapter]
   if(!chapter){
    ring(ivory,0,4,10,14,2,1,1.25)
    rod(alloy,2,[-15,-14,10],[15,22,10])
   }
   else for(let j=0;j<code.length;j++){
    const x=(j-(code.length-1)/2)*(code.length===4?10:13)
    for(const s of [-1,1]){
     const bottom=code[j]==='X'?s*5:0,top=code[j]==='I'?0:-s*5
     if(code[j]!=='I'||s<0)rod(ivory,1.5,[x+bottom,-8,10],[x+top,16,10],1.7)
     box(alloy,x+top,16,10,6,2,3)
     box(alloy,x+bottom,-8,10,6,2,3)
    }
   }
   for(const s of [-1,1])box(gold,0,4+s*20,8,25,1.2,2)
  }else if(id>=60&&id<=66){
   for(let j=0;j<36;j++){
    const a=j%6,b=Math.floor(j/6),edge=(a===0||b===0||a===5||b===5)
    const active=[j===20,j<8,true,(a%5===0&&b%5===0),
      a>=2&&a<=3&&b>=2&&b<=3,a===b||a+b===5,edge][id-60]
    box(active?alloy:bronze,(a-2.5)*7,4+(2.5-b)*7,8,5,5,active?6:1)
   }
  }else{
   for(const stroke of dies[id-30].split('/')){
    const xy=stroke.trim().split(' ').map(Number)
    for(let i=2;i<xy.length;i+=2){
     rod(ivory,1.75,[xy[i-2],xy[i-1]+4,9],[xy[i],xy[i+1]+4,9],1.75,radial)
     if(!lite)disc(alloy,xy[i],xy[i+1]+4,9,1.8,3.8)
    }
   }
  }
  return batch()
 }
 function cast(id:number){
  const g=mintMedal(id,catalog[id].secret&&!flags[id])
  if(!flags[id]){
   const colors=g.getAttribute('color')
   for(let i=0;i<colors.count;i++){
    const l=.055+.32*(.21*colors.getX(i)+.72*colors.getY(i)+.07*colors.getZ(i))
    colors.setXYZ(i,l*.68,l*.87,l)
   }
  }
  return g
 }

 const prizes=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({vertexColors:true,metalness:.44,roughness:.36}))
 box(mint,0,-62,40,46,13,1)
 box(ink,-3,-63,41,7,2.3,1,-.78)
 box(ink,2,-62,41,11,2.3,1,.78)
 inlay(jade,0,5,-43)
 const seals=new T.InstancedMesh(batch(),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),12)
 const glints=new T.InstancedMesh(new T.SphereGeometry(2.6,8,5),new T.MeshBasicMaterial({color:mint,toneMapped:false}),12)
 seals.frustumCulled=glints.frustumCulled=false
 for(const x of [-1,1])for(const y of [-1,1]){
  box(ivory,54*x,70*y,58,22,3,2)
  box(ivory,64*x,60*y,58,3,21,2)
 }
 const cursor=new T.Mesh(batch(),new T.MeshBasicMaterial({color:mint,toneMapped:false}))
 root.add(prizes,seals,glints,cursor)
 let flags:boolean[]=[],ids=cells.map((_,i)=>i),selected=-1
 let refreshPage:((next:boolean[])=>void)|undefined
 let paint:((t:number)=>void)|undefined
 function tick(t:number){
  for(let j=0;j<lit.length;j++){
   const i=lit[j],a=t*.86+i*2.4,{x,y}=cells[i]
   glints.setMatrixAt(j,matrix.makeTranslation(x+58*Math.cos(a),y+5+58*Math.sin(a),-41))
  }
  if(lit.length)glints.instanceMatrix.needsUpdate=true
  for(const display of specials.values())if(display.parent)animateDial(display,t)
  paint?.(t)
 }
 // Rebuild only the current tray on a page or unlock change. Nothing gets
 // allocated per frame. The other eight pages do not consume GPU buffers.
 function show(page:number[],choice:number,next:boolean[]){
  const rebuild=!!flags[110]!==!!next[110]||page.length!==ids.length||page.some((id,i)=>id!==ids[i]||Boolean(next[id])!==Boolean(flags[id]))||!prizes.geometry.attributes.position
  flags=next.slice()
  selected=choice
  const at=page.indexOf(choice)
  cursor.visible=at!==-1
  if(at!==-1)cursor.position.copy(cells[at])
  if(!rebuild)return
  ids=page.slice()
  placeSpecials()
  lit.length=0
  const casts:T.BufferGeometry[]=[]
  ids.forEach((id,i)=>{
   const {x,y}=cells[i]
   if(flags[id]){
    seals.setMatrixAt(lit.length,matrix.makeTranslation(x,y,0))
    lit.push(i)
   }else casts.push(lock.clone().translate(x,y,0))
   casts.push(cast(id).translate(x,y,0))
  })
  prizes.geometry.dispose()
  prizes.visible=casts.length>0
  prizes.geometry=casts.length?mergeGeometries(casts):new T.BufferGeometry()
  for(const g of casts)g.dispose()
  seals.count=glints.count=lit.length
  seals.instanceMatrix.needsUpdate=true
 }
 // The physical wall keeps all earned specials on the top row. Numbered
 // catalogue trays retain their canonical order and hit targets.
 function wallPage(next:boolean[],fallback:number[]){
  const pinned=[109,108,110]
  if(!pinned.some(id=>next[id]))return fallback
  let i=0
  return cells.map((_,j)=>next[pinned[j]]?pinned[j]:i++)
 }
 function update(next:boolean[]){
  if(refreshPage){refreshPage(next);return}
  show(wallPage(next,cells.map((_,i)=>i)),-1,next)
 }
 function at(x:number,y:number){
  const col=Math.round(x/140)+1,row=Math.round((225-y)/150)
  if(col<0||col>2||row<0||row>3)return -1
  const i=row*3+col
  return Math.abs(x-cells[i].x)<68&&Math.abs(y-cells[i].y)<73?ids[i]??-1:-1
 }
 function hit(point:T.Vector3){
  const v=root.worldToLocal(point.clone())
  return at(v.x,v.y)
 }
 update([])

 // A close-up and the shelf both use the existing WebGL renderer. Keep
 // copies in two 2D canvases before the room repaints its own frame.
 function viewer(r:T.WebGLRenderer,environment:()=>T.Texture|null,running:()=>boolean,reduced:boolean){
  function surface(w:number,h:number){
   const el=document.createElement('canvas')
   el.width=w;el.height=h
   return el.getContext('2d',{alpha:false})!
  }
  const shelf=surface(470,660),detail=surface(850,600)
  const stage=new T.Scene(),front=new T.OrthographicCamera(-235,235,330,-330,1,1600)
  front.position.z=700
  stage.background=new T.Color(0x081518)
  stage.environmentIntensity=.27
  const camera=new T.PerspectiveCamera(33,detail.canvas.width/detail.canvas.height,1,900)
  const hand=new T.Group()
  const finish=new T.MeshPhysicalMaterial({vertexColors:true,metalness:.48,roughness:.32,clearcoat:lite?0:.23,clearcoatRoughness:.29})
  const medal=new T.Mesh(new T.BufferGeometry(),finish)
  hand.add(medal)
  const halo=new T.Group()
  const metal=new T.MeshBasicMaterial({transparent:true,opacity:.48,toneMapped:false})
  const facets=new T.MeshPhysicalMaterial({metalness:.55,roughness:.17,clearcoat:lite?0:.8})
  const rays=new T.InstancedMesh(new T.OctahedronGeometry(3.2),facets,16)
  const rings=[0,1,2].map(i=>{
   const g=new T.Mesh(new T.TorusGeometry(84+i*6,.55,5,lite?48:96),metal)
   halo.add(g)
   return g
  })
  halo.add(rays)
  halo.position.z=-69
  const key=new T.DirectionalLight(0xfff1de,2.5),rim=new T.DirectionalLight(0xc0eaff,3.1)
  const jewel=new T.PointLight(0xffffff,7900,290)
  key.position.set(-108,92,114)
  rim.position.set(120,50,-44)
  stage.add(new T.HemisphereLight(0xe8ffff,0x84959f,.93),key,rim,jewel,hand,halo)
  const viewport=new T.Vector4(),scissor=new T.Vector4()
  let trayDirty=true,dirty=true,last=-1,frame=0,auto=true,yaw=0,pitch=.04,scale=1,angle=0
  let tier=0,open=false,closed=false,focused=-1
  let display:T.Group|undefined
  function syncDisplay(){
   display?.removeFromParent()
   display=open?specials.get(focused)?.clone():undefined
   if(display){
    display.position.set(0,0,0)
    hand.add(display)
   }
   trayDirty=dirty=true
  }
  refreshDetail=syncDisplay
  function draw(ctx:CanvasRenderingContext2D,c:T.Camera,source=stage){
   const gl=r.domElement,ratio=r.getPixelRatio(),dest=ctx.canvas
   const k=Math.min(gl.width/dest.width,gl.height/dest.height,lite?.72:1)
   const w=Math.floor(k*dest.width),h=Math.floor(k*dest.height)
   if(w<1||h<1)return
   const prev=r.getScissorTest()
   r.getViewport(viewport);r.getScissor(scissor)
   try{
    r.setViewport(0,0,w/ratio,h/ratio)
    r.setScissor(0,0,w/ratio,h/ratio)
    r.setScissorTest(true)
    r.render(source,c)
    ctx.drawImage(gl,0,gl.height-h,w,h,0,0,dest.width,dest.height)
   }finally{
    r.setScissorTest(prev);r.setScissor(scissor);r.setViewport(viewport)
   }
  }
  // The replay borrows the trophy viewport before the room draws. No
  // second WebGL context, cloned scene or stream of recorded frames.
  let reel:(()=>void)|undefined
  function project(drawFrame:(seconds:number)=>{scene:T.Scene;camera:T.Camera},signal:AbortSignal){
   const ctx=surface(lite?480:768,lite?270:432)
   let age=0,lastPaint=0
   function paintActor(){
    if(document.hidden||signal.aborted||!ctx.canvas.isConnected){lastPaint=0;return}
    const now=performance.now()
    if(lastPaint&&now-lastPaint<1000/(lite?20:30)-1)return
    if(lastPaint)age+=Math.min(.1,(now-lastPaint)/1000)
    lastPaint=now
    const {scene,camera}=drawFrame(age)
    draw(ctx,camera,scene)
   }
   reel=paintActor
   signal.addEventListener('abort',()=>{
    if(reel===paintActor)reel=undefined
    ctx.canvas.remove()
   },{once:true})
   return ctx.canvas
  }
  function render(t:number){
   if(closed||r.getContext().isContextLost()||!r.domElement.width||!r.domElement.height)return
   reel?.()
   if(!dirty&&!trayDirty&&(reduced||focused<0||t-last<1/(lite?20:30)))return
   if(auto&&!reduced)angle+=Math.max(0,Math.min(.1,t-last))
   last=t
   stage.environment=environment()
   if(trayDirty){
    hand.visible=halo.visible=jewel.visible=false
    const copy=root.clone()
    copy.scale.setScalar(1)
    copy.position.set(0,0,0)
    copy.rotation.set(0,0,0)
    stage.add(copy)
    try{draw(shelf,front)}
    finally{
     stage.remove(copy)
     copy.traverse(node=>{if(node instanceof T.InstancedMesh)node.dispose()})
    }
    trayDirty=false
   }
   if(focused<0)return
   hand.visible=true
   hand.rotation.set(pitch,yaw+Math.sin(angle*.65)*.39,0,'YXZ')
   hand.position.y=Math.sin(angle*1.65)*2
   if(display)animateDial(display,reduced?0:angle)
   camera.position.z=239/scale
   halo.visible=open
   jewel.visible=open&&tier>=3
   const a=t*(.44+tier*.08)
   jewel.position.set(81*Math.cos(a),57*Math.sin(a),80)
   rings.forEach((g,i)=>{
    g.visible=i===0||tier>=i*3
    g.rotation.set(.16+i*.18,.35+i*.21,a*.4+i*2,'ZXY')
   })
   rays.rotation.z=a
   draw(detail,camera)
   dirty=false
  }
  function reset(){
   yaw=angle=0;pitch=.04;scale=1;auto=true;dirty=true
  }
  function page(items:number[],id:number,next:boolean[]){
   show(items,id,next)
   trayDirty=dirty=true
   if(focused===id&&open===!!flags[id])return
   focused=id
   open=!!flags[id]
   medal.geometry.dispose()
   syncDisplay()
   if(id<0)return
   medal.geometry=cast(id)
   if(!display)medal.geometry.center()
   finish.metalness=display ? .74 : .48
   finish.roughness=display ? .23 : .32
   finish.iridescence=open&&id===108?.88:0
   finish.iridescenceIOR=1.48
   finish.iridescenceThicknessRange=[220,485]
   tier=catalog[id].rarity
   const color=metals[tier]
   jewel.color.setHex(color)
   metal.color.setHex(color)
   facets.color.setHex(color)
   facets.emissive.setHex(color).multiplyScalar(tier/8)
   rays.count=2+2*tier
   for(let i=0;i<rays.count;i++){
    const a=pi*2*i/rays.count
    matrix.makeRotationZ(a).scale(new T.Vector3(1+illuminate(i),.69,1))
    matrix.setPosition(85*Math.cos(a),85*Math.sin(a),0)
    rays.setMatrixAt(i,matrix)
   }
   function illuminate(i:number){return i%2?tier/8:tier/3}
   rays.instanceMatrix.needsUpdate=true
   rays.computeBoundingSphere()
   reset()
  }
  refreshPage=next=>page(ids,focused,next)
  paint=render
  function wake(now:number){
   if(closed)return
   if(!running())render(reduced?0:now/1000)
   frame=requestAnimationFrame(wake)
  }
  frame=requestAnimationFrame(wake)
  return {
   shelf:shelf.canvas,detail:detail.canvas,page,reset,project,
   hit:(x:number,y:number)=>at((x-.5)*470,(.5-y)*660),
   turn(dx:number,dy:number){
    yaw+=dx+Math.sin(angle*.65)*.39
    pitch=T.MathUtils.clamp(pitch+dy,-1.56,1.56)
    angle=0;auto=false;dirty=true
   },
   zoom(delta:number){scale=T.MathUtils.clamp(scale*Math.exp(delta),.75,2.45);dirty=true},
   close(){
    if(closed)return
    closed=true
    paint=undefined;reel=undefined
    refreshDetail=refreshPage=undefined
    display?.removeFromParent()
    cancelAnimationFrame(frame)
    medal.geometry.dispose();finish.dispose();metal.dispose();facets.dispose()
    rays.dispose();rays.geometry.dispose()
    for(const g of rings)g.geometry.dispose()
    const offset=Math.max(0,Math.floor(gallery.indexOf(catalog[focused])/12)*12)
    const normal=gallery.slice(offset,offset+12).map(m=>m.id)
    show(wallPage(flags,normal),-1,flags)
   }
  }
 }
 return {root,update,tick,viewer,hit}
}
