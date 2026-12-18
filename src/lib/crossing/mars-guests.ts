import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from '../catalog'
import {ease} from './orbit'
import type {World} from './api'

function rig(object:T.Group,smoke:boolean){
 const bones=new Map<string,(x:number,y:number,z:number)=>void>()
 object.updateMatrixWorld(true)
 object.traverse(n=>{
  if(n instanceof T.SkinnedMesh){
   n.frustumCulled=false
   if(n.material.name.includes('ArmorHands'))n.visible=false
   n.material.roughness=Math.min(.87,n.material.roughness)
   if(n.material.name==='Frame'||n.material.name==='Lens'){
    n.material.emissive.setHex(n.material.name==='Frame'?0x371b05:0x001420)
    n.material.metalness=.26
   }
  }
  if(!(n instanceof T.Bone))return
  const rest=n.quaternion.clone(),parent=n.parent!.getWorldQuaternion(new T.Quaternion()),inv=parent.clone().invert()
  const e=new T.Euler(),delta=new T.Quaternion()
  bones.set(n.name,(x,y,z)=>n.quaternion.copy(inv).multiply(delta.setFromEuler(e.set(x,y,z,'YXZ'))).multiply(parent).multiply(rest))
 })
 const rot=(name:string,x=0,y=0,z=0)=>bones.get(name)?.(x,y,z)
 object.visible=false
 return {object,pose(time:number,say:number,still:boolean){
  const t=still?1.4:time,b=Math.sin(3.2*t),nod=still?0:Math.sin(7.7*t)
  const wave=still?.45:ease(t,.18,.84)*(1-ease(t,2,2.95))
  if(smoke){
   rot('spine',.065+.035*b,-.12+.09*b,-.055*nod)
   rot('head',.015+.105*nod-.065*say,.14-.19*b,.084*b)
   rot('jaw',.22*say)
   rot('Lshoulder',0,-.17,-1.34+.055*b)
   rot('Lelbow',-.43,0,.1)
   rot('Lwrist',.13,0,.1)
   rot('Rshoulder',0,.23+.17*wave,1.28-.28*wave)
   rot('Relbow',-.43-.24*wave,.32,-.13-.19*wave)
   rot('Rwrist',-.08,.21,.23*Math.sin(10*t)*wave)
  }else{
   rot('bone_54333800',.253+.054*nod,.16*b,-.08*b)
   rot('bone_2ea180b0',0,-.18,-1.36+.36*wave)
   rot('bone_4c2509da',-.43-.5*wave,0,.092+.4*wave)
   rot('bone_d4aebdd3',0,.2,1.29-.14*wave)
   rot('bone_b62a34b9',-.54-.2*wave,0,-.18)
   rot('bone_cb9c12a5',.16*say)
   rot('bone_ab59b61a',.19*say)
   rot('bone_4133ca11',.23*wave,0,-.06*b)
   rot('bone_bb3cf772',-.12*wave,0,.1*b)
  }
 }}
}
const synthetic:Record<string,string>={
 it:'Voce sintetica',en:'Synthetic voice',es:'Voz sintética',fr:'Voix de synthèse','pt-BR':'Voz sintética',pl:'Głos syntetyczny',
 ru:'Синтезированный голос',uk:'Синтезований голос',ar:'صوت اصطناعي',he:'קול סינתטי',sw:'Sauti ya sintetiki',ja:'合成音声',ko:'합성 음성','zh-Hans':'合成语音'
}
export async function appearances(w:World){
 const loader=new GLTFLoader()
 const actors=await Promise.all(['shrk','dog'].map(async(file,i)=>loader.loadAsync(base+'guest/'+file+'.glb').then(g=>rig(g.scene,!!i)).catch(()=>undefined)))
 return (root:T.Group)=>{
  const gate=new T.Group();root.add(gate)
  const light=new T.PointLight(0xffe6c6,0,3.8,2);gate.add(light)
  const rim=new T.PointLight(0x56cdea,0,3.6,2);gate.add(rim)
  const band=new T.Mesh(new T.TorusGeometry(1,.007,8,90),new T.MeshBasicMaterial({color:0xffc073,transparent:true,opacity:.67,depthWrite:false,blending:T.AdditiveBlending}))
  gate.add(band);gate.visible=false
  for(const a of actors)if(a)gate.add(a.object)
  function reset(){gate.visible=false;for(const a of actors)if(a)a.object.visible=false}
  return {reset,display(index:number,pass:number,person:T.Object3D){
   const t=pass-3.32,smoke=index===1,actor=actors[index]
   if(!actor||t<0){reset();return}
   const still=w.reduced
   const intro=still?1:ease(t,0,.5),outro=still?0:ease(t,3.23,3.67)
   const phase=intro*(1-outro)
   const q=still?1:t,scale=smoke?1.21:.777
   const obj=actor.object
   gate.visible=obj.visible=true;person.visible=false
   obj.scale.setScalar(scale)
   obj.position.set(0,(smoke?.004:-.052)-.18*(1-phase), (smoke?.59:.09)-(1-phase)*1.62)
   obj.rotation.y=still?0:.19*(1-phase)-.064*Math.sin(q*2.7)
   actor.pose(t,w.audio?.vocalPower?.()??0,still)
   const matte=w.mild?.42:1
   band.material.color.setHex(smoke?0xff9a5c:0x73ffd9)
   band.material.opacity=matte*(.28+.5*(1-phase))
   band.position.set(0,1.91,-.44);band.scale.setScalar(.78+.36*(1-phase))
   rim.color.copy(band.material.color)
   rim.position.set(-.56,2.12,-.47);rim.intensity=2.1*matte
   light.position.set(-.49,2.41,1.41);light.intensity=smoke?2.45:2.1
   w.trip=matte*.17*(1-phase)
   w.hud(smoke?'SNOOP DOGG':'SHREK',synthetic[w.lang??'en']??synthetic.en)
  }}
 }
}

