import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const pi=Math.PI,tau=2*pi
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export function mount(p:T.Object3D,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);p.add(g);return g
}

// Both the road visions and the fairings have many small sculpted details.
// Merge by moving part, retaining the colour of each surface.
export function foundry(high:boolean,fog=true,alloy=false){
 const paint=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,fog,
  specular:alloy?0x9ca8c5:0x5d4344,shininess:alloy?58:21,emissive:alloy?0x030509:0x10070c})
 const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog})
 const sphere=new T.SphereGeometry(1,high?12:8,high?8:6)
 const boxGeo=new T.BoxGeometry()
 function batch(part:T.Object3D){
  const sets:T.BufferGeometry[][]=[[],[]]
  function add(g:T.BufferGeometry,c:number,lit=false){
   const rgb=new T.Color(c),n=g.getAttribute('normal'),cols=new Float32Array(3*n.count)
   g.deleteAttribute('uv')
   if(!g.index)g.setIndex(Array.from({length:n.count},(_,i)=>i))
   for(let i=0;i<n.count;i++){
    const shade=lit?1:.84+.16*n.getY(i)
    cols[i*3]=rgb.r*shade;cols[i*3+1]=rgb.g*shade;cols[i*3+2]=rgb.b*shade
   }
   g.setAttribute('color',new T.BufferAttribute(cols,3))
   sets[lit?1:0].push(g)
  }
  function body(c:number,x:number,y:number,z:number,a:number,b:number,d:number,tilt=0,lit=false){
   add(sphere.clone().scale(a,b,d).rotateZ(tilt).translate(x,y,z),c,lit)
  }
  function box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,tilt=0,lit=false){
   add(boxGeo.clone().scale(w,h,d).rotateZ(tilt).translate(x,y,z),c,lit)
  }
  function cable(c:number,nodes:number[][],r:number,end=r,lit=false){
   const curve=new T.CatmullRomCurve3(nodes.map(([x,y,z])=>vec(x,y,z)))
   const steps=nodes.length===2?1:(nodes.length-1)*(high?4:3),sides=high?8:5
   const g=new T.TubeGeometry(curve,steps,1,sides),v=g.getAttribute('position'),p=vec()
   for(let j=0;j<=steps;j++){
    const u=j/steps,m=curve.getPointAt(u),radius=r+(end-r)*u
    for(let i=0;i<=sides;i++){
     const k=j*(sides+1)+i
     p.fromBufferAttribute(v,k).sub(m).multiplyScalar(radius).add(m)
     v.setXYZ(k,p.x,p.y,p.z)
    }
   }
   g.computeVertexNormals();add(g,c,lit)
  }
  function panel(c:number,edge:number[][],lit=false){
   const g=new T.BufferGeometry(),idx:number[]=[]
   g.setAttribute('position',new T.Float32BufferAttribute(edge.flat(),3))
   for(let i=2;i<edge.length;i++)idx.push(0,i-1,i)
   g.setIndex(idx);g.computeVertexNormals();add(g,c,lit)
  }
  function finish(){
   sets.forEach((list,i)=>{
    if(!list.length)return
    part.add(new T.Mesh(mergeGeometries(list),i?glow:paint))
    list.forEach(g=>g.dispose());list.length=0
   })
  }
  return {body,box,cable,panel,add,finish}
 }
 return batch
}

type Part=ReturnType<ReturnType<typeof foundry>>
const bone=0xf9d3ac,ash=0xb88d7f,night=0x1d1525,voidInk=0x090714,coal=0x4a3141
const sinew=0x9e1528,wet=0xe82e3d,amber=0xffce68
const sides=[-1,1]
function eye(b:Part,x:number,y:number,z:number,s:number,c=amber){
 b.body(voidInk,x,y,z,s*1.41,s*1.1,s*.92)
 b.body(c,x,y,z+s*.53,s,s,s*.66,0,true)
 b.body(voidInk,x,y,z+s*1.09,s*.31,s*.78,s*.12)
 b.body(0xffffea,x+s*.23,y+s*.35,z+s*1.21,s*.15,s*.15,s*.09,0,true)
}
function maw(b:Part,x:number,y:number,z:number,w:number,h:number){
 b.body(voidInk,x,y,z,w,h,.32*w)
 for(let j=-4;j<=4;j++){
  const u=j/5,q=Math.sqrt(1-u*u)
  for(const s of sides)b.cable(bone,[[x+u*w,y+s*q*h*.95,z+.14*w],[x+u*w*.84,y+s*q*h*(.27+.16*Math.sin(j*4+s)),z+.37*w]],w*.091,.004*w)
 }
}

function* procession(parent:T.Object3D,high:boolean){
 const giant=mount(parent),batch=foundry(high,false),spine=mount(giant,0,162,0),b=batch(spine)
 giant.name='L’ultimo acquedotto'
 // An open, broken rib vault around a second moving heart.
 b.body(coal,0,0,0,18,16,14)
 for(const s of sides){
  b.cable(ash,[[0,-9,4],[s*18,-6,9],[s*24,9,2],[s*31,19,-9]],10,4)
  for(let k=0;k<6;k++){
   b.cable(k%2===0?bone:ash,[[s*12,2,-3],[s*(26+k),12,2],[s*(33+k),19+k*2,4],[s*(25+k*2),28+k*1.52,-12]],4,.26)
   b.cable(coal,[[s*24,7,0],[s*17,38-2*k,18],[s*(12+5*k),63,12]],2.5,1.3)
  }
 }
 b.cable(ash,[[0,0,0],[-8,56,-17],[8,123,-26],[-7,148,-21],[6,169,4]],10,8)
 for(let i=0;i<17;i++){
  const y=8+i*8.15
  b.body(i%3?bone:ash,Math.sin(.067*y+pi)*7,y,-6-y*.14,11,5,12,.21*Math.cos(i))
 }
 for(const s of sides){
  b.cable(bone,[[0,121,-13],[s*26,131,-9],[s*64,125,-6]],7,9)
  for(let i=0;i<10;i++){
   const h=46+i*8,x=28+1.6*i+13*Math.sin(i*.27),front=s<0&&i%3===0
   const chain=[[0,h,-15],[s*x*.8,h+6,-9],[s*x,h-2,7],[s*x*.87,h-10,23]]
   if(!front)chain.push([s*(8+9*Math.cos(i*.47)),h-13,30])
   b.cable(i%3?bone:ash,chain,4.7,front ? .2:2)
  }
  yield
 }
 for(let i=0;i<11;i++){
  const x=i*7-34,y=120+Math.sin(i)*4
  b.cable(coal,[[x,y,-4],[x*1.38,y+14,-26],[x*1.65,y+21+i*3,-19]],3.8,.12)
 }
 b.finish()
 yield
 const core=mount(spine,5,76,15),pulse=batch(core)
 pulse.body(0xff6a27,0,0,0,12,17,11,.33,true)
 for(let i=0;i<8;i++){
  const a=i*tau/8
  pulse.cable(coal,[[0,0,0],[12*Math.sin(a),11*Math.cos(a),8],[6*Math.sin(a),20*Math.cos(a),13]],2.6,.46)
 }
 pulse.finish()
 yield
 const exposed=mount(spine),gut=batch(exposed)
 for(let i=0;i<20;i++){
  const x=Math.sin(47*i)*42
  gut.cable(i%2?wet:sinew,[[x,88+i*1.6,12],[x*.86,86-i*1.11,21],[x*.53,28+14*Math.sin(i),22],[x*.69,74,16]],1+i%3,.53)
 }
 gut.finish();exposed.visible=false;exposed.name='Tendons'
 yield
 // Pelvic ridges, split shafts and an articulated shin. The bulk sits high
 // above the bare joints, like the abutments of a collapsed aqueduct.
 const limbs:{hip:T.Group;knee:T.Group;joint:T.Group;hand:T.Group;veil:T.Group;s:number}[]=[]
 for(const s of sides){
  const hip=mount(giant,s*19,164.4,0),leg=batch(hip)
  leg.cable(ash,[[0,0,0],[s*9,-19,4],[s*6,-52,11],[s*11,-76,18]],13,6)
  leg.cable(bone,[[s*11,-78,18],[s*5,-65,15],[s*3,-31,13],[s*8,-16,11]],9,2.4)
  for(const k of sides){
   leg.body(ash,s*11+6*k,-77,17,7,10,9,k*.26)
   leg.cable(coal,[[k*8,0,10],[s*11+k*11,-24,8],[s*7+k*8,-49,12],[s*11+k*8,-77,18]],3.5,1.52)
  }
  leg.cable(bone,[[s*11,-84,26],[s*11,-76,29],[s*7,-66,18]],4.6,6)
  for(let j=0;j<4;j++)leg.cable(j===1?coal:ash,[[s*13,5,3],[s*(21-j*3),-10,7],[s*(19-j*3),-38,10],[s*14,-69+7*j,19]],2.6,.24)
  leg.finish()
  const knee=mount(hip,s*11,-78,18),shin=batch(knee)
  knee.name='Tibia '+s
  for(const edge of sides){
   shin.cable(edge<0?bone:ash,[[5*edge,0,0],[s*4+10*edge,-15,-4],[s*6+5*edge,-49,-19],[s,-74,-22]],6,3)
   shin.cable(coal,[[edge*8,-7,4],[edge*8,-42,-6],[s+edge*4,-70,-18]],2,.72)
  }
  shin.cable(bone,[[0,-5,2],[0,-19,-2],[s*3,-63,-18]],6,.92)
  shin.body(ash,s,-70,-21,8,7.5,8,0)
  for(let j=-2;j<3;j++)shin.cable(ash,[[s,-72,-23],[s*3+j*4,-79,-12],[s*3+j*6,-81,14+4*Math.sin(j)]],4.7,1.5)
  shin.finish()
  yield
  const joint=mount(spine,s*61,124,-5),arm=batch(joint),elbow=s<0?112:87,wrist=s<0?203:154
  arm.body(coal,0,0,0,17,17,14)
  arm.cable(bone,[[0,0,0],[s*13,-18,-9],[s*12,-elbow*.61,-25],[s*27,-elbow,-11]],9.5,6.6)
  arm.cable(ash,[[s*28,-elbow,-9],[s*21,-elbow*.72,-9],[s*24,-elbow*.43,-18],[s*8,-19,1]],7,3)
  for(let k=0;k<6;k++){
   const h=7-k*3
   arm.cable(k%2?bone:ash,[[-s*17,h,-1],[s*4,h+12,1],[s*(18+k*1.7),h-1,4],[s*(21+k*1.89),h-17-k*4,-9]],4.2,.26)
   arm.cable(k%3?coal:ash,[[s*12,1,6],[s*(17-k*4),-29,3],[s*(12-k*3),-elbow*.85,-16],[s*22,-elbow-7,-3]],1.3,.46)
  }
  for(const edge of sides){
   arm.body(ash,s*27+edge*5,-elbow,-11,7,11,11,.34*edge)
   arm.cable(ash,[[s*27,-elbow,-11],[s*(31+8*edge),-elbow-22,27],[s*17,-wrist,72]],6,4)
   arm.cable(coal,[[s*26,-elbow+9,0],[s*(21+edge*15),-elbow-25,35],[s*21,-wrist+11,67]],2.6,.56)
  }
  arm.finish()
  yield
  const hand=mount(joint,s*17,-wrist,72),palm=batch(hand)
  hand.name='Carpo '+s
  palm.body(coal,0,-8,3,14,16,8)
  for(let j=-2;j<=2;j++){
   const x=s*j*7,reach=1-.093*Math.abs(j)-.08*(j===-2?1:0)
   const tip=reach*(s<0?63:48)
   palm.cable(ash,[[0,7,0],[x*.65,-6,9],[x,-20,13]],4,2.9)
   palm.body(bone,x,-20,13,3.8,4.7,4)
   palm.cable(bone,[[x,-20,13],[x*1.45,-22-tip*.49,18],[x*1.79,-31-tip*.41,34]],3.47,2)
   palm.cable(ash,[[x*1.79,-31-tip*.41,34],[x*1.81,-27-tip*.42,47],[x*1.49,-12-tip*.3,57]],2.74,.19)
  }
  palm.finish()
  const veil=mount(joint,s*4,5,-12),threads=batch(veil)
  for(let j=0;j<(high?13:7);j++){
   const x=s*(2*j-11),d=44+66*(.5+.5*Math.sin(j*39.4+s))
   threads.cable(j%3===0?ash:coal,[[x,0,1],[x+5*s,-d*.24,-10],[x*2,-d*.7,-23],[x*2+9*s,-d,-34]],j%3===0?2.16:1.04,.21)
  }
  threads.finish()
  limbs.push({hip,knee,joint,hand,veil,s})
  yield
 }
 const head=mount(spine,6,190,8),mask=batch(head)
 for(const s of sides){
  for(let j=0;j<7;j++){
   mask.cable(j%3===0?bone:coal,[[s*12,22,12],[s*(23+j*2),17-j*2,6],[s*(32+j*1.9),-12-j*2,-6],[s*(33+j*2),-51-23*Math.sin(j),-10]],3.1,.22)
  }
  mask.cable(bone,[[s*29,-4,12],[s*24,4,29],[s*10,8,36],[s*2,2,38]],4,2.1)
 }
 mask.body(ash,0,2,0,31,34,32,-.22)
 mask.body(bone,-6,9,13,28,29,25,-.28)
 // The fractured face is offset from the old skull; the larger socket is blind.
 for(const s of sides){
  mask.body(coal,s*15,-8,26,12,16,9,-s*.33)
  mask.body(bone,s*23,-11,25,7,14,9,-s*.48)
  mask.body(bone,s*12,6,32,17,5,7,s*.36)
  if(s<0)eye(mask,-13,-2,34,7,0xff412b)
  else {
   mask.body(voidInk,14,-3,34,11,10,5)
   for(let j=0;j<4;j++)mask.cable(ash,[[8+4*j,5,38],[10+4*j,-4,40],[8+4*j,-16,38]],.85,.29)
  }
 }
 for(let i=0;i<6;i++)mask.cable(bone,[[i*6-19,21,2],[i*8-34,33,1],[i*10-49,41-i*2,-8]],4.1,.4)
 mask.body(voidInk,0,-12,37,5,8,2.4)
 for(let i=-6;i<=6;i++)mask.cable(bone,[[i*2.7,-16,35],[i*2.45,-23+1.8*Math.sin(i*3),36]],1.7,.45)
 mask.finish()
 yield
 const jaw=mount(head,0,-14,9),hinge=batch(jaw)
 hinge.cable(ash,[[-23,0,0],[-18,-20,20],[0,-25,26],[18,-20,20],[23,0,0]],4.8)
 for(let i=-6;i<=6;i++)hinge.cable(bone,[[i*2.57,-24+.14*i*i,25-i*i*.11],[i*2.34,-15+.12*i*i,25-i*i*.11]],1.53,.39)
 hinge.finish()
 // Pitted travertine and darker eroded joints. Object-space striations
 // follow each articulated bone instead of sliding through world space.
 const roughen=new Set<T.Material>()
 giant.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.material.isMeshPhongMaterial||roughen.has(o.material))return
  const stone=o.material as T.MeshPhongMaterial
  roughen.add(stone)
  stone.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 surface;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n surface=position;')
   shader.fragmentShader='varying vec3 surface;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float stratum=surface.y*.62+1.91*sin(surface.z*.26)+1.2*sin(surface.x*.47);
    float ash=.5+.5*sin(stratum+2.2*sin(.62*stratum));
    float crack=1.-smoothstep(.0,.14,abs(sin(stratum*.37)));
    float tint=1.-smoothstep(2.,11.,fwidth(stratum));
    float veins=.64+.29*ash-.36*crack;
    diffuseColor.rgb*=mix(.722,veins,tint)*vec3(1.,.895,.917);
    totalEmissiveRadiance+=vec3(.029,.013,.012)*(.27+.73*ash);
   `)
  }
 })
 function pose(t:number,d:number,mild:boolean){
  if(!giant.visible)return
  const p=t*1.53,f=Math.sin(p)
  const swing=Math.cos(p)
  spine.rotation.set(.122+.076*d+.042*Math.cos(2*p),-.135*f,.052*f)
  spine.position.y=161.3+3.1*swing*swing
  limbs.forEach(({hip,knee,joint,hand,veil,s})=>{
   const lift=Math.max(0,-s*swing),angle=.326*s*f-.35*lift
   const hinge=.081+.885*lift,below=angle+hinge
   hip.rotation.x=angle;knee.rotation.x=hinge
   // The ankle describes a step, rather than a pendulum cutting through
   // the road. Solve for the lowest of the toe and heel contacts.
   const ball=-78*Math.cos(angle)-18*Math.sin(angle)
   const toe=-81*Math.cos(below)-14*Math.sin(below)-1.5
   const heel=-79*Math.cos(below)+12*Math.sin(below)-3.4
   const span=-ball-Math.min(toe,heel)
   // Keep the hip socket attached to the pelvis throughout the stride.
   hip.scale.z=hip.scale.y=(spine.position.y-24*lift*lift)/Math.max(1,span)
   hip.position.y=spine.position.y
   joint.rotation.set(-.102-s*f*.28-.16*d,.141*s*swing,.042*s-.088*f)
   hand.rotation.set(-.101+.29*s*Math.sin(p-.38),s*.26*Math.sin(p-.61),-.13*s)
   veil.rotation.x=.171+s*.36*Math.sin(p-.54)
   veil.rotation.z=.09*s*swing
  })
  head.rotation.x=.48+.117*d+.059*f
  head.rotation.y=.126*f-.051
  head.rotation.z=-.194+.113*Math.sin(t*.72)
  jaw.rotation.x=.14+.36*d+.13*Math.cos(t*2.2)
  core.scale.setScalar(1+.12*Math.sin(5.6*t))
  exposed.visible=!mild&&d>.24
 }
 return {giant,pose}
}

// Eight silhouettes, sorted by how near they should appear to the amphitheatre.
export function* createHorde(parent:T.Object3D,high:boolean){
 const {giant,pose}=yield* procession(parent,high),batch=foundry(high)
 const names=['Lanterna','Corteo','Falena','Vedova','Trono','Corolla','Testimoni','Ventre']
 const bodies:{root:T.Group;pivot:T.Group;joint:T.Group;wound:T.Group}[]=[]
 for(const [i,name] of names.entries()){
  const root=mount(parent),pivot=mount(root,0,1.4,0),b=batch(pivot),wound=mount(pivot),f=batch(wound)
  root.name=name
  const iris=[0x92fcfc,amber,0xffeee0,0xff873a,0xffef89,0xff1758,0xff2746,0xff192a][i]
  const joint=mount(pivot),k=batch(joint)
  switch(i){
   case 0: // A suspended lantern supported by three stilt legs.
    eye(k,0,.62,0,.415,iris)
    for(let n=0;n<3;n++){
     const a=tau*n/3,x=Math.cos(a),z=Math.sin(a)
     b.cable(ash,[[0,.54,0],[.73*x,.03,z*.54],[.46*x,-.5,z*.31],[.82*x,-1.4,z*.48]],.112,.018)
     b.cable(coal,[[0,.56,0],[.5*x,.82,z*.6],[.26*x,1.34,z*.21]],.074,.003)
    }
    for(let j=0;j<7;j++)b.cable(coal,[[.25*Math.sin(j),.4,0],[.29*Math.cos(j),-.14,.13],[.38*Math.cos(j),-.38-j*.095,.18]],.044,.009)
    break
   case 1: // The concertina centipede.
    for(let j=0;j<10;j++){
     const x=.21*Math.sin(j*.55),y=-1.24+.226*j
     b.body(j%2?coal:ash,x,y,0,.32,.217,.3)
     for(const s of sides)b.cable(night,[[x,y,.04],[x+s*.41,y+.14,.12],[x+s*.55,y+.1,.33],[x+s*.6,y-.14,.49]],.063,.008)
    }
    k.body(coal,-.19,.88,.09,.347,.393,.35)
    for(const s of sides)eye(k,-.19+.166*s,.937,.376,.097,iris)
    maw(k,-.19,.716,.4,.143,.162);break
   case 2: // A moth opening a second pair of eyes.
    b.body(night,0,.03,0,.216,.88,.34)
    for(const s of sides){
     k.panel(ash,[[0,.2,0],[s*.52,.91,-.12],[s*.89,1.246,-.07],[s*.84,.31,.05],[s*.69,.03,.19]])
     k.panel(coal,[[0,.06,0],[s*.61,.02,.1],[s*.79,-.56,.02],[s*.31,-1.21,.19]])
     eye(k,s*.543,.527,.19,.207,iris)
     for(let j=0;j<4;j++)k.cable(night,[[0,.17,.1],[s*(.87-.053*j),1.2-.34*j,.125]],.026,.006)
     b.cable(bone,[[0,.78,0],[s*.21,1,.1],[s*.46,1.26,.23]],.029,.003)
    }
    maw(b,0,.12,.233,.174,.47);break
   case 3: // A pale dancer with hinged arms.
    b.body(ash,0,.06,0,.224,.566,.222)
    k.body(bone,0,.895,0,.32,.436,.222,.29)
    eye(k,.046,.928,.173,.127,iris);maw(k,-.039,.731,.19,.113,.118)
    for(const s of sides){
     b.cable(ash,[[s*.108,-.3,0],[s*.309,-.79,.151],[s*.46,-1.41,.03]],.131,.035)
     b.cable(bone,[[0,.445,0],[s*.34,.438,0],[s*.713,.891,.194],[s*.863,.03,.377]],.112,.044)
     for(let j=0;j<4;j++)b.cable(coal,[[s*.864,.04,.371],[s*(.82-.041*j),-.17,.46],[s*(.69-.059*j),-.471,.596]],.023,.008)
    }
    break
   case 4: // A walking stone arch.
    for(const s of sides){
     b.box(ash,.519*s,-.376,0,.314,1.91,.54,.049*s)
     for(let j=0;j<6;j++)b.box(coal,.526*s,-1.21+j*.31,.076,.404,.048,.502)
    }
    b.add(new T.TorusGeometry(.541,.21,7,20,pi).translate(0,.51,0),bone)
    k.body(night,0,.328,0,.4,.586,.32)
    maw(k,0,.178,.227,.332,.383);eye(k,.023,.627,.273,.164,iris)
    for(let j=-2;j<=2;j++)b.cable(ash,[[j*.1,.057,0],[j*.106,-.47,.05],[j*.147,-.73-.11*Math.sin(j),.27]],.052,.009)
    break
   case 5: // A rotating fleshy flower with a throat instead of pollen.
    b.cable(ash,[[0,-1.39,0],[.26,-.93,0],[0,.267,0]],.112,.27)
    for(let n=0;n<9;n++){
     const a=tau*n/9
     k.body(n%2?ash:coal,.54*Math.sin(a),.345+.54*Math.cos(a),-.02,.222,.425,.234,-a)
     eye(k,.61*Math.sin(a),.345+.61*Math.cos(a),.173,.094,iris)
    }
    maw(k,0,.342,.109,.391,.389)
    break
   case 6: // Faces growing from knotted stems.
    for(let j=-1;j<2;j++){
     const x=.51*j,y=.81-.523*Math.abs(j)
     b.cable(ash,[[.24*j,-1.4,0],[.127*j,-.45,.05],[x,y,.03]],.184,.115)
     k.body(bone,x,y,0,.283,.398,.254,j*.445)
     for(const s of sides)eye(k,x+.129*s,y+.065,.221,.067,iris)
     maw(k,x,y-.107,.176,.153,.186)
    }
    break
   case 7: // A mass that runs on folded ribs.
    b.body(coal,0,.053,0,.531,.836,.49)
    for(const s of sides){
     for(let n=0;n<6;n++){
      const y=n*.199-.49
      b.cable(ash,[[s*.2,y,-.294],[s*.59,y+.16,.06],[s*.49,y-.06,.439],[s*.28,y-.118,.49]],.076,.023)
     }
     b.cable(ash,[[s*.26,-.4,0],[s*.765,-.78,.184],[s*.511,-1.405,.343]],.124,.043)
     b.cable(bone,[[0,.416,0],[s*.59,.78,0],[s*.781,1.24,.105]],.136,.032)
     eye(k,s*.154,.75,.308,.112,iris)
    }
    maw(k,0,-.076,.449,.306,.581)
    break
  }
  yield
  for(let n=0;n<=i+1;n++){
   const x=.26*Math.sin(5.72*n),y=.28-.094*(n%4),z=i===7 ? .582:.348
   const bottom=y-.21-.116*(n%7)
   f.cable(n%2?wet:sinew,[[x,y,z],[x+.069,y-.201,z+.081],[x*1.35,bottom,z+.114]],.051,.012)
   f.body(wet,x*1.35,bottom,z+.114,.037,.063,.029)
  }
  b.finish();k.finish();f.finish()
  wound.visible=false;wound.name='Tendons'
  bodies.push({root,pivot,joint,wound})
  yield
 }
 function animate(time:number,threat:number,mild:boolean,stride=time){
  const d=T.MathUtils.clamp(threat,0,1)
  pose(stride,d,mild)
  bodies.forEach(({root,pivot,joint,wound},i)=>{
   if(!root.visible)return
   const t=time*(1.9+.077*i)+i
   pivot.rotation.z=.057*Math.sin(t)
   pivot.position.y=1.4+(i===2 ? .06:.025)*Math.sin(t*2)
   joint.rotation.y=(i===2 ? .53:.18)*Math.sin(t*1.47)
   joint.rotation.z=i===5 ? .29*Math.cos(t):.076*Math.cos(t*1.11)
   joint.position.z=.044*Math.cos(t*2.35)
   wound.visible=!mild&&d>.19
   wound.scale.y=.7+.41*d+.079*Math.cos(t*2.1)
  })
 }
 return {giant,mobs:bodies.map(b=>b.root),animate}
}
