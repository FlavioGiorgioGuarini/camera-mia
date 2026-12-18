import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {World} from './api'
import './filo-ui.css'

const pi=Math.PI,brass=0xc99c62,wood=0x663534,ink=0x101722,ivory=0xffedcc,claret=0x771b3b
const put=<TObject extends T.Object3D>(root:T.Object3D,item:TObject,x=0,y=0,z=0)=>{
 root.add(item);item.position.set(x,y,z);return item
}
// One vertex-coloured mesh per static part, independent moving mechanisms.
type Add=(g:T.BufferGeometry,c:number,x:number,y:number,z:number,rz?:number,rx?:number,ry?:number)=>void
function tools(add:Add){
  return {
   add,
   box:(c:number,x:number,y:number,z:number,a:number,b:number,d:number,rz=0,ry=0)=>add(new T.BoxGeometry(a,b,d),c,x,y,z,rz,0,ry),
   disc:(c:number,x:number,y:number,z:number,r:number,d:number)=>add(new T.CylinderGeometry(r,r,d,24),c,x,y,z,0,pi/2),
   oval:(c:number,x:number,y:number,z:number,a:number,b:number,d:number)=>add(new T.SphereGeometry(1,14,9).scale(a,b,d),c,x,y,z),
   ring:(c:number,x:number,y:number,z:number,r:number,t:number)=>add(new T.TorusGeometry(r,t,6,36),c,x,y,z)
  }
 }
function casting(root:T.Group,fn:(add:ReturnType<typeof tools>)=>void){
 const parts:T.BufferGeometry[]=[]
 const add=(g:T.BufferGeometry,c:number,x:number,y:number,z:number,rz=0,rx=0,ry=0)=>{
  const geometry=g.index?g.toNonIndexed():g
  if(g!==geometry)g.dispose()
  geometry.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z)
  const colour=new T.Color(c),n=geometry.getAttribute('position').count
  const rgb=new Float32Array(n*3)
  for(let i=0;i<n;++i)colour.toArray(rgb,i*3)
  geometry.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(geometry)
 }
 fn(tools(add))
 const g=mergeGeometries(parts)
 for(const m of parts)m.dispose()
 return put(root,new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.22,roughness:.48})))
}

export function chamber(w:World,final:boolean){
 const {scene,camera,high}=w
 const floor=put(scene,new T.Group()),velvet=put(scene,new T.Group())
 const host=w.ui?.closest('.cr-shell')
 host?.classList.add('filo-stage')
 w.cinematic=true
 w.music('')
 scene.fog=new T.FogExp2(0x080d18,.087)
 scene.background=new T.Color(0x04070c)
 const sky=put(scene,new T.HemisphereLight(0xbddfec,0x4a2d4d,1.1))
 put(floor,new T.PointLight(0xffdb94,5,5),-1.6,2.38,.8)
 put(floor,new T.PointLight(0xa9d7ff,6,6),1.8,1.7,-.38)
 const flash=put(floor,new T.PointLight(0x93ffcf,0,4),0,1.2,.72)
 const glow=(root:T.Group,c:number,x:number,y:number,z:number,r:number,wire=false)=>{
  const shape=wire?new T.TorusGeometry(r,.012,6,60):new T.SphereGeometry(r,12,8)
  return put(root,new T.Mesh(shape,new T.MeshBasicMaterial({color:c})),x,y,z)
 }
 casting(floor,({box,disc,oval,ring})=>{
  // The listening desk, isolation pads, twin monitors, record sleeves and boom.
  box(0x271f2b,0,.79,0,3.54,.145,1.16)
  box(brass,0,.784,.585,3.49,.014,.018)
  for(let i=-13;i<=13;i++)box(i%2?0x60443c:0x493a38,i*.218,-.044,-.24,.214,.08,9)
  for(const s of [-1,1]){
   const x=s*1.41
   box(ink,x,.39,.02,.08,.75,.93)
   box(ink,x,1.2,-.27,.39,.68,.39)
   box(0x252b37,x,1.21,-.062,.37,.63,.04)
   for(const [y,r] of [[1.12,.148],[1.403,.062]]){
    disc(ink,x,y,-.021,r,.042)
    ring(0x56545a,x,y,.006,r*.89,.009)
    disc(0x42404c,x,y,.004,r*.7,.018)
    oval(ink,x,y,.009,r*.32,r*.32,.019)
   }
   for(let j=0;j<20;j++)box([ink,brass,wood,0x233d49][j%4],x+(j-10)*.027,.255,-.96,.024,.44+.055*Math.sin(j),.25)
   for(let j=0;j<11;j++)box(j%2?0x44333b:0x211c29,s*(1.15+j*.128),1.65,-1.7,.105,2.6,.18)
  }
  box(ink,0,1.45,-.665,1.42,.84,.09)
  box(0x112732,0,1.45,-.61,1.33,.75,.028)
  box(ink,0,1,-.616,.062,.27,.078)
  for(let j=0;j<46;j++){
   const h=.032+.22*Math.abs(Math.sin(j*.52)*Math.cos(j*.17))
   box(0x92d8c6,(j-22.5)*.026,1.4,-.578,.013,h,.015)
  }
  box(ink,.99,1.94,-.44,.95,.036,.048,-.51)
  box(ink,1.564,1.37,-.44,.048,.96,.04,.32)
  oval(0x657077,.539,2.073,-.38,.07,.159,.074)
  for(let i=0;i<9;i++)ring(ink,.539,2.001+i*.018,-.302,.039,.004)
  for(let j=0;j<27;j++)box(0x2d2330,-2.62,1.4,j*.12-2.1,.2,3.35,.105)
  // Window and moonlit Adriatic beyond the right edge of the stage.
  box(0x1a4958,2.59,1.13,-.6,.05,1,3.8)
  for(let j=0;j<38;j++)box(0x618b94,2.54,.7+.82*(j%11)/11,Math.sin(j*21)*1.24-.6,.01,.006,.21)
  for(let j=0;j<4;j++)box(0x9a8d87,2.49,1.65,j*1.19-2.23,.14,3.35,.085)
 })
 const archLights:T.Mesh[]=[]
 casting(velvet,({box,disc,oval,add})=>{
  for(let row=0;row<3;row++){
   const y=.38+row*1.22
   for(let i=-8;i<=8;i++){
    const a=i*.128,x=Math.sin(a)*6,z=1.42-6*Math.cos(a)
    const p=(u:number,v:number)=>[x+Math.cos(a)*u-Math.sin(a)*v,z+Math.sin(a)*u+Math.cos(a)*v]
    box(claret,x,y+.55,z,.783,1.18,.18,0,-a)
    for(const dy of [-.045,.154]){
     const [xx,zz]=p(0,.23)
     box(brass,xx,y+dy,zz,.792,.066,.38,0,-a)
    }
    const [u,v]=p(.368,.17)
    box(ivory,u,y+.58,v,.064,1.05,.08,0,-a)
    const [bx,bz]=p(0,.19)
    add(new T.TorusGeometry(.354,.027,6,16,pi),brass,bx,y+.715,bz,0,0,-a)
    const [lx,lz]=p(.07,.464)
    disc(brass,lx,y+.065,lz,.061,.035)
    if(i%2===0||high)archLights.push(glow(velvet,0xffdb9c,lx,y+.079,lz+.044,.034))
    if(high)for(let k=-2;k<=2;k++){
     const [hx,hz]=p(k*.123,.117)
     oval(k%2?0x822642:0x631c31,hx,y+.52,hz,.061,.372,.088)
    }
   }
  }
  for(const s of [-1,1])for(let i=0;i<8;i++){
   oval(i%2?claret:0x53142d,s*(1.84+i*.15),2,-1.52,.104,2.8,.183)
  }
 })
 velvet.visible=final
 const bridge=put(floor,new T.Group(),0,1.63,-.44)
 const portal=glow(bridge,0x74ffd4,0,0,0,.543,true)
 const iris=glow(bridge,0x6984e5,0,0,.026,.467,true)
 const shards=Array.from({length:high?32:16},(_,i)=>{
  const a=i*(high?pi/16:pi/8)
  return glow(bridge,i%4?0xffdda0:0xc9f8fe,.5*Math.cos(a),.5*Math.sin(a),.015,i%4?.009:.019)
 })
 // A pivoted ivory pointer has its own bearing. It strikes the mint mark
 // at t=1, between the false response and the real one, even without audio.
 const bearing=put(floor,new T.Group(),0,1.46,-.205)
 const baton=put(bearing,new T.Group())
 casting(baton,({box,disc})=>{
  box(brass,0,.108,0,.021,.252,.024)
  box(ivory,0,.215,.012,.014,.196,.013)
  disc(brass,0,0,.016,.047,.044)
  disc(ink,0,0,.041,.027,.014)
 })
 const mark=glow(bearing,mint,0,.334,0,.022)
 const copy=put(floor,new T.Group(),0,1.48,-.41)
 casting(copy,({oval,box})=>{
  oval(0x080a13,0,.23,.04,.126,.184,.131)
  oval(0x090d17,0,-.17,.019,.277,.33,.13)
  for(const s of [-1,1]){
   box(ivory,s*.047,.224,.164,.043,.007,.015,-.09*s)
   oval(ink,s*.218,-.188,.095,.085,.29,.098)
  }
 })
 copy.visible=false
 const hubs=Array.from({length:final?4:2},(_,i)=>{
  const x=final?(i-1.5)*.587:(i-.5)*1.37
  const hub=put(floor,new T.Group(),x,.891,.26)
  casting(hub,({box,disc})=>{
   box(ink,0,.008,0,.51,.044,.427)
   box(brass,0,.028,0,.5,.006,.42)
   for(let k=0;k<=i;k++)disc(ivory,(k-i/2)*.034,-.003,.217,.008,.01)
  })
  const halo=glow(hub,0x50736e,0,.047,0,.208,true)
  halo.rotation.x=pi/2
  const props=[0,1,2,3].map(id=>{
   const prop=put(hub,new T.Group(),0,.07,0)
   if(final&&i!==id)return prop
   casting(prop,({box,oval,ring,disc,add})=>{
    if(id===0){
     for(let k=0;k<8;k++)box(ivory,(k-3.5)*.043,.045,0,.04,.08,.21)
     for(const k of [-3,-1,0,1,3])box(ink,k*.043,.1,-.042,.029,.049,.118)
    }else if(id===1){
     for(let k=0;k<16;k++)box(k===5?mint:0x577979,(k%4-1.5)*.073,.04,(Math.floor(k/4)-1.5)*.073,.061,.047,.061)
    }else if(id===2){
     const outline=[new T.Vector2(.023,.321),new T.Vector2(.08,.27),new T.Vector2(.106,.133),new T.Vector2(.165,.078)]
     add(new T.LatheGeometry(outline,24),brass,0,0,0)
     oval(brass,0,.078,0,.168,.02,.168)
     ring(brass,0,.35,0,.036,.009)
     oval(ivory,0,.043,0,.032,.034,.032)
    }else{
     box(wood,-.127,.176,0,.032,.352,.055)
     box(wood,0,.351,0,.3,.046,.057)
     box(wood,0,.022,0,.31,.043,.055)
     box(brass,.133,.16,0,.03,.337,.036)
     for(let j=0;j<6;j++)box(ivory,(j-2.5)*.038,.177,.019,.004,.31,.004)
    }
   })
   return prop
  })
  return {hub,halo,props}
 })
 const target=new T.Vector3(),eye=new T.Vector3()
 let selected=-1
 const gaze={signal:-1,turn:()=>{},hit(x:number,y:number,width:number,height:number){
  let nearest=Infinity
  selected=-1
  for(const [i,h] of hubs.entries()){
   h.hub.getWorldPosition(target);target.y+=.17;target.project(camera)
   const d=Math.hypot((target.x+1)*width*.5-x,(1-target.y)*height*.5-y)
   if(d<nearest&&d<Math.max(34,Math.min(width,height)*.125)){selected=i;nearest=d}
  }
  return selected>=0
 }}
 w.gaze=gaze
 const reduced=w.reduced||w.mild
 function frame(t:number,id:number,active:number,pulse:number,gate:number,ghost:number,choir=false,gesture=-1){
  const narrow=Math.max(0,1-camera.aspect)
  const distance=Math.max(2.31,(final?2.72:2.33)/Math.max(.23,camera.aspect)+.34)
  const zoom=reduced?0:Math.sin(t*.39)*.038
  eye.set(reduced?0:Math.sin(t*.22)*.078,1.77+narrow*1.17,distance+zoom)
  camera.position.copy(eye)
  camera.lookAt(0,1.19+narrow*.09+gate*.16,0)
  if(camera.fov!==54){camera.fov=54;camera.updateProjectionMatrix()}
  bearing.visible=gesture>=0
  if(bearing.visible){
   baton.rotation.z=reduced?gesture<1?.88:0:T.MathUtils.clamp((1-gesture)*1.6,-.88,.88)
   mark.scale.setScalar(gesture>=1&&gesture<1.27?1.9:1)
  }
  bridge.scale.setScalar(.43+gate*.64+pulse*.044)
  bridge.rotation.z=reduced?0:t*(.07+.3*gate)
  iris.rotation.y=reduced?.28:.37*Math.sin(t*.67)
  portal.material.color.setHex(ghost>0?0xf7688e:choir?0xffdf8f:mint)
  for(let j=0;j<shards.length;j++)shards[j].scale.setScalar(1+gate*.73+(j%4===id?pulse*.71:0))
  copy.visible=ghost>0
  copy.scale.setScalar(.4+.68*ghost)
  copy.rotation.z=reduced?0:.1*Math.sin(t*5)
  sky.intensity=1.12+.53*gate+Number(choir)*.24
  if(final){
   velvet.position.y=(1-gate)*(reduced?0:-.4)
   for(let j=0;j<archLights.length;j++)archLights[j].scale.setScalar(1+(choir?gate:.22)+Number(j%4===id)*pulse*.5)
  }
  for(const [i,h] of hubs.entries()){
   const p=i===active?pulse:0
   h.halo.material.color.setHex(p>0?ghost>0?0xff8296:mint:0x5d797d)
   h.halo.scale.setScalar(1+.12*p)
   for(const [j,g] of h.props.entries()){
    g.visible=final?i===j:j===id
    if(!g.visible)continue
    g.position.y=.075+(reduced?0:p*(j===0?-.04:.039))
    g.rotation.z=!reduced&&j===2?p*.32:0
   }
  }
  flash.intensity=pulse*(reduced?.38:1.55)
  flash.position.x=hubs[active]?.hub.position.x??0
  flash.color.setHex(ghost>0?0xff546f:mint)
 }
 function dispose(){
  host?.classList.remove('filo-stage')
  w.gaze=undefined;w.actions=undefined
 }
 return {frame,dispose,gaze,select:()=>{const n=selected;selected=-1;return n}}
}
const mint=0x86ffdb
