import * as T from 'three'
import {Relief} from './bari-relief'

const blue=0x284369,dark=0x161b23,lining=0x292f39,trim=0x83939b,reflector=0xeccba2
const surface=(roughness:number,metalness:number)=>new T.MeshStandardMaterial({roughness,metalness,vertexColors:true})

// Shoulder pads and a fitted jacket. Keep the high collar below the rim
// when the rider tucks in, including on the recoil frame.
export function courierKit(spine:T.Group,head:T.Group,high:boolean){
 const jacket=new Relief(high)
 jacket.profile(lining,[
  [-.048,.153,.102],[.012,.186,.126],[.044,.184,.128],[.066,.163,.119],
  [.115,.176,.13],[.168,.171,.124],[.21,.183,.129],[.32,.206,.143],
  [.405,.217,.151],[.46,.234,.149],[.501,.224,.141],[.55,.155,.112],[.574,.11,.094]
 ],high?24:16,(p,a,i)=>{
  const seam=Math.abs(Math.sin(a)),fold=Math.sin(5*a+2.7*i)
  if(i>=3&&i<=7)p.x+=.006*fold*seam
  return i<=2?.52:.87+.11*fold+.24*seam
 })
 jacket.profile(dark,[[.542,.137,.107],[.57,.133,.107],[.6,.105,.093],[.63,.092,.084]],16)
 jacket.tube(trim,[[0,.054,.124,.004],[0,.115,.131,.004],[0,.168,.125,.004],
  [0,.21,.13,.004],[0,.32,.144,.004],[0,.405,.152,.004],[0,.46,.15,.004],
  [0,.501,.142,.004],[0,.55,.113,.004],[0,.578,.105,.004]],.65,5)
 jacket.slab(trim,[0,.517,.133],[.013,.028,.009],.003)
 for(const s of [-1,1]){
  jacket.tube(dark,[[s*.064,.573,.078,.018],[s*.126,.544,.085,.023],
   [s*.175,.52,.082,.026],[s*.194,.478,.071,.023]],.64)
  jacket.tube(reflector,[[s*.012,.403,.15,.008],[s*.085,.419,.138,.008],
   [s*.14,.44,.114,.008],[s*.189,.474,.083,.005]],.75)
  jacket.tube(trim,[[s*.05,.229,.127,.004],[s*.113,.265,.108,.004],[s*.155,.307,.09,.003]])
 }
 jacket.bake(spine,'Bari · rider jacket',surface(.72,.04))

 const helmet=new Relief(high),n=high?28:20
 helmet.profile(blue,[
  [-.144,.09,.087,.025],[-.13,.124,.15,.032],[-.099,.14,.164,.031],
  [-.047,.149,.174,.017],[.054,.155,.167,-.009],[.074,.159,.178,-.002],
  [.087,.153,.177,-.003],[.125,.132,.148,-.011],[.154,.096,.112,-.017],
  [.174,.055,.061,-.018],[.18,.012,.014,-.018]
 ],n,(p,a,i)=>{
  if(i<=3)p.y-=.016*Math.max(0,Math.cos(a))
  return .8+.24*Math.cos(a)**2+(i===5?.15:0)
 })
 // Smoked curved screen. A narrow bright band reflects the sunset at
 // grazing incidence. It follows the head pose rather than the camera.
 helmet.profile(0x243b4c,[
  [-.065,.149,.179,.017],[-.055,.156,.186,.017],
  [-.01,.16,.193,.012],[.001,.16,.194,.011],[.014,.161,.194,.009],
  [.056,.161,.191,.005],[.069,.156,.182,.005]
 ],n,(p,a,i)=>{
  p.y+=.028*Math.sin(a)**2
  if(i===3)p.y+=.006*Math.sin(13*a)
  return [.15,.28,.66,.29,1.56,.54,.16][i]+Math.max(0,Math.sin(a*3))**8*.28
 })
 for(const s of [-1,1]){
  helmet.stud(dark,s*.154,.017,.007,.013,.032,.031)
  helmet.stud(trim,s*.166,.017,.007,.005,.014,.014)
  helmet.tube(reflector,[[s*.018,-.095,.197,.005],[s*.062,-.09,.18,.005],
   [s*.105,-.077,.148,.005],[s*.136,-.066,.102,.005]])
  helmet.tube(reflector,[[s*.026,.084,.173,.006],[s*.026,.125,.135,.006],
   [s*.026,.154,.092,.006],[s*.026,.175,.038,.006],[s*.026,.18,-.012,.006],
   [s*.026,.174,-.064,.006],[s*.026,.154,-.125,.006]])
 }
 helmet.slab(dark,[0,-.116,.194],[.058,.03,.012],.005)
 for(const x of [-.016,0,.016])helmet.slab(trim,[x,-.115,.2],[.005,.02,.004],.001)
 helmet.bake(head,'Bari · full face helmet',surface(.26,.46))
}

export function runningGear(bike:T.Group,bar:T.Group,high:boolean,apron:T.BufferGeometry){
 const g=new Relief(high),lamp=new Relief(high)
 // Follow the stamped surface on its own station edges, including the
 // recess in each side duct. No raycasts or per-frame updates.
 const v=apron.getAttribute('position')
 const at=(row:number,col:number,u=0)=>{
  const k=32*row+(col+32)%32
  const a=new T.Vector3().fromBufferAttribute(v,k)
  return u?a.lerp(new T.Vector3().fromBufferAttribute(v,k+32),u):a
 }
 // Pair of fork legs, turned ferrules, valance trim and louvres.
 for(const s of [-1,1]){
  g.tube(trim,[[s*.094,.278,.65,.028],[s*.094,.47,.59,.031],[s*.094,.783,.467,.031]])
  g.tube(dark,[[s*.094,.277,.65,.043],[s*.094,.386,.615,.042]])
  g.tube(trim,[1,2,3,4,5,6].map(i=>{
   const {x,y,z}=at(i,5*s)
   return [x,y,z,.005]
  }))
  for(let i=0;i<4;i++){
   g.tube(dark,[1,2,3,4].map(j=>{
    const {x,y,z}=at(3,j*s,.12+i*.218)
    return [x,y,z+.003,.009]
   }),.75)
  }
  const {x,y,z}=at(4,4*s,.5)
  g.stud(0xe28a26,x,y,z,.022,.038,.015)
  lamp.stud(trim,s*.49,.19,.163,.087,.048,.011)
 }
 const badge=at(4,0,.49)
 g.slab(trim,[0,badge.y,badge.z],[.046,.058,.013],.006)
 g.slab(blue,[0,badge.y,badge.z+.007],[.037,.048,.006],.003)
 g.bake(bike,'Bari · apron trim',surface(.35,.52))
 lamp.stud(blue,0,-.032,.056,.158,.121,.136)
 lamp.loop(trim,0,-.038,.171,.121,.089,.009)
 lamp.bake(bar,'Bari · headlamp bezel',surface(.27,.58))
}

// One transparent quad. The two dense contact patches are centred under
// the tyres, the wider lobe beneath the chassis. No depth writes.
export function riderContact(parent:T.Group){
 const n=64,rgba=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=((x+.5)/n-.5)*2.1,z=(.5-(y+.5)/n)*3.1
  const soft=Math.exp(-4.7*u*u-1.6*z*z)
  const tyre=Math.exp(-97*u*u-55*Math.min((z+.58)**2,(z-.65)**2))
  rgba[(x+n*y)*4+3]=Math.min(235,152*soft+153*tyre)
 }
 const map=new T.DataTexture(rgba,n,n)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 const mesh=new T.Mesh(new T.PlaneGeometry(2.1,3.1).rotateX(-Math.PI/2),
  new T.MeshBasicMaterial({transparent:true,depthWrite:false,map}))
 mesh.position.y=.016
 mesh.name='Bari · scooter contact'
 parent.add(mesh)
 return mesh
}
