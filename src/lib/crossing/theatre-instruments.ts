import * as T from 'three'
import {Plate} from './club-print.ts'
import {pianoNote} from './theatre-score.ts'

const {PI,sin,cos}=Math
const black=0x171418,iron=0x35323a,ebony=0x231819,brass=0xc8994b,glint=0xf5d58b,paper=0xffefd8
export const pit=1.2

// Reuse the cinema geometry builder, replace the printed shading with lit colours.
export function carved(p:Plate){
 const g=p.bake()
 g.setAttribute('color',g.getAttribute('pigment'))
 g.deleteAttribute('pigment');g.deleteAttribute('finish')
 return g
}
function cut(path:T.Shape,depth:number,high:boolean,bevel=.004){
 const g=new T.ExtrudeGeometry(path,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:high?5:3})
 g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
 return g
}

// The bridge has a shallow crown. The bow and the stopped notes share these
// coordinates with the strings, including the gradual flattening at the nut.
export const rise=.0045
export const wireRadius=.00155
export const stringX=(y:number,s:number)=>s*.0245*(1-.31*(y+.064)/.678)
export const actionAt=(y:number)=>.0004+(.614-y)*.012
export function stringZ(y:number,string=0){
 return .098+(.048-rise*string*string)*(.614-y)/.678
}
// The back of the tapered neck is not parallel to the strings. Project
// the actual end rings onto local Y and Z, including their axial tilt.
const heel=[0,.27,.005],scroll=[0,.76,.045],heelR=.033,scrollR=.028
const dy=scroll[1]-heel[1],dz=scroll[2]-heel[2],axis=Math.hypot(dy,dz)
const lowerY=heel[1]+heelR*dz/axis,upperY=scroll[1]+scrollR*dz/axis
const lowerZ=heel[2]-heelR*dy/axis,upperZ=scroll[2]-scrollR*dy/axis
export function neckBack(y:number){
 return lowerZ+(upperZ-lowerZ)*(y-lowerY)/(upperY-lowerY)
}
// The playing surface follows the four courses and narrows toward the nut.
// The same clearance drives the depressed string in the two close-ups.
function fingerboard(){
 const board=new T.BoxGeometry(1,1,1,6,2),a=board.getAttribute('position')
 for(let i=0;i<a.count;i++){
  const y=.309+a.getY(i)*.61,s=a.getX(i)*2.96
  const top=stringZ(y,s)-actionAt(y)-wireRadius
  a.setXYZ(i,stringX(y,s),y,top+.022*(a.getZ(i)-.5))
 }
 board.computeVertexNormals()
 return board
}
// Local Y follows the fingerboard. The same luthier's outline is scaled down for violins.
export function bowed(high:boolean,solo=false){
 const b=new Plate(),path=new T.Shape()
 path.moveTo(0,-.37)
 path.bezierCurveTo(-.21,-.37,-.29,-.23,-.163,-.09)
 path.bezierCurveTo(-.079,-.04,-.102,.1,-.169,.126)
 path.bezierCurveTo(-.195,.25,-.155,.35,0,.36)
 path.bezierCurveTo(.155,.35,.195,.25,.169,.126)
 path.bezierCurveTo(.102,.1,.079,-.04,.163,-.09)
 path.bezierCurveTo(.29,-.23,.21,-.37,0,-.37)
 b.put(cut(path,.12,high,.008),0x612311,0,0,0,-.06)
 // Crown the spruce table with rings of increasing height. A single convex
 // ellipsoid would cut through the sound holes and leave a lip at the waist.
 const rim=path.getPoints(solo?9:high?5:3).slice(0,-1)
 const vertices:number[]=[],triangles:number[]=[],n=rim.length
 const levels=solo?[1.026,1.022,.987,.975,.947,.818,.63,.424,.21,.001]:[1.02,1.014,.85,.46,.001]
 for(const [j,r] of levels.entries())for(const [k,v] of rim.entries()){
  vertices.push(v.x*r,v.y*r,j===0?.054:.072+.022*(1-r*r))
  const u=j*n+k,w=j*n+(k+1)%n
  if(j)triangles.push(u-n,u,w-n,w-n,u,w)
 }
 const board=new T.BufferGeometry()
 board.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 board.setIndex(triangles);board.computeVertexNormals()
 b.put(board,0xd66f2e)
 const color=board.getAttribute('pigment'),hue=new T.Color(),heart=new T.Color(0xe29043)
 for(let i=0;i<levels.length;i++)for(let j=0;j<n;j++){
  // Shaded varnish follows the long axis of the wood. Preserve the thin
  // purfling on the soloists without drawing dark concentric bands at a distance.
  const x=rim[j].x*levels[i],y=rim[j].y*levels[i]
  const edge=x*x*23+y*y*6,grain=1+.066*sin(x*293+.42*sin(y*13))+.034*sin(y*71)
  hue.setHex(0x631c0b).lerp(heart,Math.max(0,1.04-edge)**1.55)
  if(i<2||solo&&i===3)hue.setHex(i===1?0xe09b54:i?0x331612:0x662115)
  const shadow=Math.max(0,1-Math.abs(x)*20)*(Math.abs(y)>.07?.39:.18)
  hue.multiplyScalar(grain*(1-shadow))
  color.setXYZ(i*n+j,hue.r,hue.g,hue.b)
 }
 b.tube(heel,scroll,heelR,0x74311c,0,scrollR)
 if(solo){
  b.shell([[.282,.03,.044,.055],[.374,.029,.041,.046],[.588,.023,.027,.05],[.617,.024,.027,.05]],0x994b26,0,9)
  b.put(fingerboard(),ebony)
 }else b.put(new T.BoxGeometry(.077,.617,.022),ebony,0,0,.311,.101,-.073)
 b.oval(0,.758,.047,.036,.051,.041,0xc1652c)
 b.tube([0,-.35,.067],[0,-.213,.109],.016,ebony,0,.032)
 if(solo){
  const bridge=new T.Shape()
  bridge.moveTo(-.05,.094);bridge.lineTo(-.027,.094);bridge.bezierCurveTo(-.02,.12,.02,.12,.027,.094)
  bridge.lineTo(.05,.094);bridge.lineTo(.038,.11);bridge.lineTo(.047,.128)
  bridge.quadraticCurveTo(0,.165,-.047,.128);bridge.lineTo(-.038,.11);bridge.closePath()
  for(const s of [-1,1]){
   const hole=new T.Path()
   hole.absellipse(s*.021,.126,.008,.009,0,2*PI,true,0);bridge.holes.push(hole)
   b.box(s*.038,-.064,.094,.03,.021,.006,glint)
   b.tube([s*.034,.005,.111],[s*.034,.608,.065],.002,0x564339,0,.0013,4)
   b.cable([[s*.068,.058,.093],[s*.084,.047,.092],[s*.074,-.028,.091],[s*.085,-.097,.09],[s*.105,-.099,.088]],.0066,black,0,18,6)
   b.oval(s*.068,.059,.093,.011,.011,.004,black)
   b.oval(s*.104,-.098,.088,.012,.012,.004,black)
   b.box(s*.073,-.03,.095,.03,.004,.003,ebony,0,s*.18)
   for(const at of [.645,.706]){
    b.oval(s*.066,at+s*.012,.057,.013,.022,.018,ebony)
    b.oval(s*.075,at+s*.012,.062,.007,.008,.008,glint,0,6)
   }
  }
  b.put(cut(bridge,.012,high,.001),0xf1c381,0,0,-.057,0,PI/2)
  b.cable(Array.from({length:17},(_,j)=>{
   const a=j*.56,r=.035-.0017*j
   return [cos(a)*r,.759+sin(a)*r,.084]
  }),.0045,0x80381e,0,32,5)
  b.box(0,.61,.094,.06,.008,.013,0xffddb4)
  b.tube([0,-.343,.088],[0,-.201,.121],.01,0x35201a,0,.013,6)
 }else b.box(0,-.064,.119,.083,.012,.045,0xecc17e)
 for(const s of [-1,1]){
  if(!solo)b.cable([[s*.067,.065,.09],[s*.085,.054,.09],[s*.072,-.02,.09],[s*.087,-.098,.09],[s*.104,-.098,.09]],.006,ebony,0,high?11:5,4)
  for(const y of [.64,.701])b.tube([0,y,.057],[s*.061,y+s*.012,.057],.007,ebony,0,.014,5)
 }
 const count=4
 for(let i=0;i<count;i++){
  const x=(i/(count-1)-.5)*.049
  if(solo){
   b.tube([x,-.243,.116],[x,-.203,.125],.0032,brass,0,.003,5)
   b.oval(x,-.243,.119,.006,.007,.006,iron,0,6)
  }
  const z=stringZ(-.064,x/.0245)
  b.tube([x,-.21,.119],[x,-.064,z],.0019,paper,0,.0019,3)
  // The principal instruments receive instanced, articulated lengths.
  if(!solo)b.tube([x,-.064,z],[x*.69,.614,.098],wireRadius,paper,0,wireRadius,3)
  if(solo)b.tube([x*.69,.614,.098],[Math.sign(x)*.013,i%2?.706:.645,.06],.0015,iron,0,.0015,4)
 }
 return carved(b)
}

// These are the physical contact points, in the unscaled instrument frame.
export const fluteLip=.148,lipDepth=.016,mouthCup=.013,buttons=.073
export const drumScale=1.26,headHeight=.848,feltRadius=.027,stickLength=.41

// Share the footprint with the stage shadows. Shearing a vertical taper
// gives the brace a flat sole instead of balancing it on a skewed cap.
export const tripod=Array.from({length:3},(_,i)=>[.153*cos(i*2*PI/3),.153*sin(i*2*PI/3)])
export const kettleFeet=[[.32,0],[0,.32],[-.32,0],[0,-.32]]
export const pianoX=-4.52,pianoZ=-14.63,pianoFeet=[[.25,.586],[.25,-.59],[2.25,-.376]]
function brace(p:Plate,x:number,z:number,h:number,inset:number,r:number){
 const leg=new T.CylinderGeometry(r,r*1.52,h,6)
 leg.applyMatrix4(new T.Matrix4().makeShear(0,0,-x*inset/h,-z*inset/h,0,0))
 p.put(leg,black,0,x*(1-inset*.5),h*.5,z*(1-inset*.5))
}

// One shared metallic finish. The wooden barrel, the reed and the skin
// stay matte while the curved tubes catch the light of the stage rails.
export function windFinish(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.46,roughness:.262})
 mat.onBeforeCompile=shader=>{
  const link='varying float vAlloy;\n'
  shader.vertexShader='attribute float finish;\n'+link+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nvAlloy=1.-finish;')
  shader.fragmentShader=link+shader.fragmentShader
   .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    metalnessFactor*=vAlloy;
    roughnessFactor=mix(.72,roughnessFactor,vAlloy);`)
   .replace('#include <opaque_fragment>',`
    if(vAlloy>.5){
     vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     float band=abs(r.y-.28+.15*r.x);
     float stripe=1.-smoothstep(.012,.097,band);
     float rim=1.-smoothstep(.0,.194,abs(r.y+.59));
     outgoingLight+=irradiance*diffuseColor.rgb*(vec3(.69,.51,.39)*stripe+vec3(.22,.25,.32)*rim);
    }
    #include <opaque_fragment>`)
 }
 return mat
}

export function wind(kind:'horn'|'flute'|'reed'|'drum',high:boolean){
 const p=new Plate(),cuts=high?8:6
 // Roll the return lip and the inner flare in the same profile. A bore is
 // darker than its rim, even when the mouth of the bell faces the audience.
 function bell(profile:number[][],steps:number,turn:number){
  const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),steps)
  p.put(g,brass,0,0,0,0,turn)
  const pigment=g.getAttribute('pigment'),tint=new T.Color()
  for(let i=0;i<pigment.count;i++){
   const j=i%profile.length
   tint.setHex(j<4?0xe7a555:j<=6?0xffdc92:j===7?0xc47830:j===8?0x784128:0x301914)
   pigment.setXYZ(i,tint.r,tint.g,tint.b)
  }
 }
 if(kind==='horn'){
  bell([[.013,0],[.016,.26],[.029,.39],[.071,.473],[.12,.496],[.126,.5],
   [.124,.507],[.115,.501],[.063,.479],[.023,.393],[.012,.261]],high?18:12,PI/2)
  p.tube([0,0,.248],[0,0,.265],.014,black,1,.014,cuts)
  p.cable([[0,0,.27],[.062,-.01,.332],[.071,-.087,.314],[.035,-.114,.204],
   [.035,-.114,.105],[.03,-.104,.056],[.006,-.066,.045],[0,0,.079]],.0136,brass,0,high?19:14)
  for(let i=0;i<3;i++){
   const z=.13+i*.04
   p.tube([.026,-.123,z],[.026,.032,z],.0145,glint,0,.0145,cuts)
   p.tube([.026,.031,z],[.026,buttons-.006,z],.005,iron,0,.005,5)
   p.tube([.026,buttons-.006,z],[.026,buttons,z],.014,paper,1,.014,cuts)
  }
  p.tube([0,0,-mouthCup],[0,0,.043],.015,brass,0,.008,cuts)
  if(high)p.cable([[.026,-.028,.13],[-.087,-.049,.239],[-.121,-.086,.199],[-.109,-.101,.086],[.026,-.068,.13]],.008,glint)
 }else if(kind==='drum'){
  const cuts=high?20:12
  p.put(new T.LatheGeometry([[.02,.27],[.134,.294],[.248,.402],[.327,.57],[.33,.81],[.362,.83]].map(([r,y])=>new T.Vector2(r,y)),cuts),0xb36539)
  const skin=new T.CylinderGeometry(.354,.354,headHeight-.814,cuts)
  p.put(skin,paper,1,0,(headHeight+.814)*.5)
  const pos=skin.getAttribute('position'),pigment=skin.getAttribute('pigment')
  for(let i=0;i<pos.count;i++)if(Math.abs(pos.getX(i))+Math.abs(pos.getZ(i))>.1){
   pigment.setXYZ(i,.72,.554,.417)
  }
  p.hoop(0,.837,0,.36,.011,glint,0,PI/2,0,cuts)
  for(let j=0;j<8;j++){
   const x=cos(PI*j/4),z=sin(PI*j/4)
   p.tube([x*.315,.545,z*.315],[x*.369,.842,z*.369],.009,iron,0,.009,5)
   p.tube([x*.369,.827,z*.369],[x*.369,.86,z*.369],.016,glint,0,.012,5)
  }
  for(const [x,z] of kettleFeet)brace(p,x,z,.447,.076/.32,.013)
 }else{
  const flute=kind==='flute',dir=flute?1:-1
  if(flute){
   p.tube([0,0,0],[0,.63,0],.014,0xd4d3c7,0,.014,cuts)
   p.tube([0,fluteLip,-.01],[0,fluteLip,-lipDepth],.011,glint,0,.012,cuts)
  }else{
   // A narrow double reed, binding, blackwood body and a hollow bell.
   p.tube([0,0,0],[0,.047,0],.003,0xe4c580,1,.006,5)
   p.tube([0,.034,0],[0,.054,0],.007,0x883b32,1,.008,5)
   p.tube([0,.05,0],[0,.589,0],.012,ebony,1,.023,cuts)
   p.put(new T.LatheGeometry([[.022,.567],[.029,.636],[.052,.674],[.052,.68],
    [.047,.68],[.024,.634],[.011,.578]].map(([r,y])=>new T.Vector2(r,y)),high?12:8),iron)
  }
  const span=flute?.014:.02
  p.tube([span,.174,.009*dir],[span,.581,.009*dir],.0026,glint,0,.0026,4)
  for(let i=0;i<8;i++){
   const y=.193+i*.055,r=flute?.017:.016+i*.0016
   if(i%3===0||high)p.put(new T.CylinderGeometry(r,r,.009,cuts,1,true),glint,0,0,y,0)
   p.tube([.007,y,.008*dir],[.007,y,(r+.005)*dir],.011,paper,0,.012,high?6:4)
  }
 }
 const g=p.bake()
 g.setAttribute('color',g.getAttribute('pigment'));g.deleteAttribute('pigment')
 g.setAttribute('finish',new T.Uint8BufferAttribute(g.getAttribute('finish').array,1))
 return g
}

export function stand(high:boolean){
 const b=new Plate()
 b.tube([0,0,0],[0,.847,0],.013,iron)
 for(const [x,z] of tripod)brace(b,x,z,.16,1,.011)
 b.put(new T.BoxGeometry(.417,.315,.014),black,0,0,.9,0,.37)
 b.box(0,.751,-.086,.416,.012,.069,iron)
 for(const s of [-1,1]){
  b.put(new T.BoxGeometry(.184,.278,.008),paper,0,s*.094,.909,-.014,.37,-s*.05)
  if(high)for(let i=0;i<5;i++){
   const y=.813+i*.045
   for(const k of [-1,0,1])b.box(s*.094,y+.006*k,-.025+(y-.909+.006*k)*.388,.151,.0014,.001,ebony)
   for(const k of [-1,1])b.box(s*.094+k*.042,y+.004*sin(i),-.026+(y-.909)*.388,.009,.006,.003,ebony)
  }
 }
 return carved(b)
}

export function podium(parent:T.Group,mat:T.Material){
 const p=new Plate()
 p.box(0,.077,0,1.08,.154,.98,0x503126)
 p.box(0,.157,0,1.065,.01,.972,0x681b26)
 p.box(0,.121,.49,1.08,.017,.007,brass)
 for(const s of [-1,1])p.tube([s*.46,.15,.439],[s*.46,1.038,.439],.018,brass)
 p.tube([-.46,1.038,.439],[.46,1.038,.439],.022,glint)
 const obj=new T.Mesh(carved(p),mat)
 obj.position.set(0,pit,-14.35);parent.add(obj)
}

// A0–C8. The keyboard runs along Z, hinged lid along X.
const naturals=[0,2,4,5,7,9,11]
export function noteZ(midi:number){
 const pitch=midi%12,white=naturals.indexOf(pitch)
 const slot=white<0?naturals.indexOf(pitch-1)+.5:white
 return (Math.floor(midi/12)*7+slot-12-25.5)*.0236
}

// The stage has no environment map. Reflect the soft bands of the house
// lights in the varnish, in piano space, using the actual ambient irradiance.
// One material and a byte per vertex for hardware, lacquer, veneer and spruce.
const lacquer=1,veneer=2,spruce=3
function pianoCase(body:Plate){
 const g=body.bake()
 g.setAttribute('color',g.getAttribute('pigment'));g.deleteAttribute('pigment')
 g.setAttribute('finish',new T.Uint8BufferAttribute(g.getAttribute('finish').array,1))
 const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.27})
 mat.onBeforeCompile=shader=>{
  const varyings='varying vec4 vCase; varying vec3 vGlaze;\n'
  shader.vertexShader='attribute float finish;\n'+varyings+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vCase=vec4(position,finish);
   vec3 observer=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
   vGlaze=reflect(position-observer,normal);
  `)
  shader.fragmentShader=varyings+shader.fragmentShader
   .replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    float surface=vCase.w;
    float footprint=fwidth(vCase.y)+fwidth(vCase.z);
    if(surface>.5){
     metalnessFactor=0.;
     roughnessFactor=surface>2.5?.47:.19;
     if(surface>1.5){
      // Local grain follows the soundboard and the open lid. Fade both
      // scales before they become subpixel during the camera move.
      float along=vCase.x;
      float across=surface>2.5?vCase.z:dot(vCase.yz-vec2(.984,-.716),vec2(.87236,.48887));
      float ring=across+.021*sin(4.3*along+7.*across)+.007*sin(9.*along-15.*across);
      float broad=sin(57.*ring+1.6*sin(24.*ring));
      float fine=sin(460.*ring+3.*broad);
      diffuseColor.rgb*=1.+.139*broad*(1.-smoothstep(.012,.036,footprint))
                           +.106*fine*(1.-smoothstep(.002,.006,footprint));
     }
    }
   `)
   .replace('#include <opaque_fragment>',`
    if(surface>.5 && surface<2.5){
     vec3 ray=normalize(vGlaze);
     float band=abs(ray.y+.73+.19*ray.x);
     float balcony=1.-smoothstep(.018,.17,band);
     float rail=1.-smoothstep(.0,.032,abs(band-.069));
     float foot=1.-smoothstep(.0,.28,abs(ray.y+.08-.12*ray.x));
     vec3 house=vec3(.109,.067,.042)*balcony+vec3(.064,.046,.029)*rail
               +vec3(.055,.042,.044)*foot;
     outgoingLight+=house*irradiance;
    }
    #include <opaque_fragment>
   `)
 }
 return new T.Mesh(g,mat)
}
export function grand(parent:T.Group,high:boolean){
 const body=new Plate(),path=new T.Shape(),origin=new T.Group()
 origin.name='Pianoforte · lacca nera'
 origin.position.set(pianoX,pit,pianoZ);parent.add(origin)
 path.moveTo(.23,-.716);path.lineTo(2.28,-.716)
 path.bezierCurveTo(2.82,-.716,2.89,.205,2.19,.246)
 path.bezierCurveTo(1.33,.226,1.26,.716,.815,.716)
 path.lineTo(.23,.716);path.closePath()
 const lid=.984
 const lacquerTint=0x342129
 // Keep the top cap below the spruce instead of two coincident y=.992 faces.
 body.put(cut(path,.296,high,.008),lacquerTint,lacquer,0,lid-.008,0,PI/2)
 body.put(cut(path,.021,high),0xc68347,spruce,0,lid+.004,0,PI/2)
 body.box(.147,.666,0,.354,.085,1.43,lacquerTint,lacquer)
 body.box(.254,.759,0,.021,.113,1.26,ebony)
 body.box(.241,.804,0,.008,.007,1.25,glint)
 body.box(.238,.772,0,.014,.012,1.25,0x7d1a2e)
 for(const s of [-1,1]){
  body.box(.118,.768,s*.666,.282,.211,.085,lacquerTint,lacquer)
  body.box(.13,.852,s*.709,.29,.012,.013,brass)
 }
 for(const [x,z] of pianoFeet){
  body.tube([x,.07,z],[x,.691,z],.05,lacquerTint,lacquer,.097,8)
  body.tube([x,.018,z],[x,.099,z],.059,brass)
  body.oval(x,.031,z,.053,.031,.053,iron)
 }
 for(const d of [-1,1])body.tube([.22,.084,d*.077],[.32,.629,d*.118],.025,black)
 body.box(.222,.082,0,.1,.073,.237,black)
 for(let i=-1;i<=1;i++)body.tube([.221,.057,i*.051],[.04,.042,i*.051],.012,glint,0,.021)
 body.tube([.577,lid,.456],[.637,2.124,-.026],.017,lacquerTint,lacquer)
 // Cast frame, felt, tuning pins and lid hinges, all part of one static draw.
 for(const x of [.44,1.08,1.83]){
  body.tube([x-.056,lid,-.719],[x+.056,lid,-.719],.014,brass)
  body.box(x,lid+.014,-.68,.112,.006,.061,glint)
 }
 for(const [z,x] of [[-.61,2.38],[-.19,2.19],[.19,1.73],[.55,.97]]){
  body.tube([.329,1.013,z],[x,1.015,z-.42*(z+.61)],.022,brass,0,.013,6)
  body.tube([.329,1.031,z],[x,1.026,z-.42*(z+.61)],.004,glint,0,.002,5)
 }
 body.box(.372,1.004,0,.027,.014,1.289,0x891c2b)
 body.box(.301,.998,0,.04,.019,1.31,0x391e19)
 if(high)for(let i=0;i<52;i++){
  const z=(i-25.5)*.0236,x=.319+.019*(i%2)
  body.tube([x,.988,z],[x,1.021,z],.005,iron,0,.006,5)
  body.box(x,1.022,z,.007,.006,.007,glint)
 }
 for(let j=0;j<(high?42:19);j++){
  const z=j/(high?41:18)*1.246-.636
  body.tube([.338,.999,z],[2.398-.74*(z+.61)**2,.999,z-.42*(z+.61)],.0027,glint,0,.0027,3)
 }
 const angled=cut(path,.033,high,.009)
 // Classify the flat faces in the extrusion's frame before hinging the lid.
 // Reuse its bevel as the gilded binding, including the curved tail.
 body.put(angled,brass)
 const normal=angled.getAttribute('normal'),finish=angled.getAttribute('finish'),tint=angled.getAttribute('pigment')
 const wood=new T.Color(0x743921),enamel=new T.Color(lacquerTint)
 for(let i=0;i<normal.count;i++){
  const z=normal.getZ(i)
  if(Math.abs(z)<.99)continue
  const c=z>0?wood:enamel
  finish.setX(i,z>0?veneer:lacquer)
  tint.setXYZ(i,c.r,c.g,c.b)
 }
 angled.rotateX(PI/2).translate(0,0,.716).rotateX(-1.06).translate(0,lid,-.716)
 body.tube([.24,lid,-.72],[2.28,lid,-.72],.008,glint)
 body.cable([[.23,.995,.716],[.78,.995,.716],[1.12,.995,.621],[1.62,.995,.327],[2.29,.995,.222]],.008,glint)
 const keyboard=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.27}),88)
 const ivory=new T.Object3D(),color=new T.Color()
 const strike=(midi:number,down:number)=>{
  const white=naturals.includes(midi%12)
  const length=white?.253:.152,drop=down*(white?.009:.008),angle=Math.asin(drop/length)
  ivory.scale.set(length,.042,white?.02265:.0137)
  ivory.position.set((white?.12:.17)+length*.5*(1-cos(angle)),(white?.73:.756)-drop*.5,noteZ(midi))
  ivory.rotation.z=angle;ivory.updateMatrix()
  keyboard.setMatrixAt(midi-21,ivory.matrix)
 }
 for(let i=21;i<=108;i++){
  strike(i,0)
  keyboard.setColorAt(i-21,color.setHex(naturals.includes(i%12)?paper:black))
 }
 keyboard.instanceMatrix.setUsage(T.DynamicDrawUsage);origin.add(keyboard)
 const piano=pianoCase(body)
 origin.add(piano)
 // An impossible reflection on the underside of the lid. No downloaded type or clock asset.
 const digits=(sequence:number[])=>{
  const clock=new Plate()
  for(const [i,digit] of sequence.entries()){
   const x=(i-(sequence.length-1)/2)*.295
   if(digit===-1){
    for(const s of [-1,1])clock.oval(x,.079*s,0,.02,.02,.01,0xdafff4)
    continue
   }
   for(const s of [-1,1]){
    clock.box(x,.192*s,0,.203,.025,.009,0xbafbea)
    clock.box(x+.105*(digit===2?s:1),.096*s,0,.024,.17,.009,0xe3fff5)
    if(digit===0)clock.box(x-.105,.096*s,0,.024,.17,.009,0xe3fff5)
   }
   if(digit)clock.box(x,0,0,.199,.025,.009,0xc1fffd)
  }
  const glow=new T.Mesh(carved(clock),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}))
  glow.rotation.x=PI/2-1.06
  glow.visible=false;origin.add(glow)
  return glow
 }
 const cipher=digits([2,3]),clock=digits([3,0,-1,0,0])
 let last=-1,pressure=0
 return (beat:number,press:number,show:number,time:number,timer=false)=>{
  const note=pianoNote(beat)
  if(press!==pressure||press>0&&note!==last){
   if(note!==last&&pressure>0)strike(last,0)
   if(press>0||note===last)strike(note,press)
   keyboard.instanceMatrix.needsUpdate=true
  }
  last=note;pressure=press
  cipher.visible=show>.001&&!timer
  clock.visible=show>.001&&timer
  const reflection=timer?clock:cipher
  reflection.material.opacity=show*(.84+.08*sin(time*2.7))
  const across=.727+sin(time*1.53)*.014
  reflection.position.set(1.265+(timer?.024:.154)*sin(time*1.14),lid+across*sin(1.06)-.031,-.716+across*cos(1.06)+.056)
 }
}
