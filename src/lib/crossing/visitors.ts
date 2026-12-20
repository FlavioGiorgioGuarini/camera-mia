import {dermis} from './dermis'
import type {Expression} from './performance'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {sceneAsset} from './scene-fetch'
import {base} from '../catalog'
import {pigment,neon,ease,group,shape,put,line,random} from './orbit'

// Mint Gray Alien Creature, CC0. Source mesh in bind pose, Y up, face on +Z.
// Weight the continuous skin before posing. A forearm blend closes over the
// hand instead of revealing a joint when the translator reaches forward.
export async function visitors(signal?:AbortSignal){
 const file=await sceneAsset(new GLTFLoader(),base+'orbit/grey.glb',signal)
 const src=file.scene.children[0] as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
 const geometry=src.geometry,p=geometry.attributes.position
 const indices=new Uint16Array(p.count*4),weights=new Float32Array(p.count*4)
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),x=p.getX(i),z=p.getZ(i),w=Math.abs(x)
  const head=ease(y,.385,.493)
  const jaw=head*(1-ease(y,.479,.505))*ease(z,.099,.192)
  const lips=(1-ease(Math.abs(y-.488),.004,.022))*(1-ease(w,.026,.057))*ease(z,.213,.239)
  const arm=ease(w,.097+Math.max(0,.1-y)*.09,.135+Math.max(0,.1-y)*.095)*(1-ease(y,.30,.397))*ease(y,-.61,-.54)
  const lower=arm*(1-ease(y,-.038,.106))
  const hand=lower*(1-ease(y,-.304,-.212))
  const a=x<0?3:6
  if(arm>.00001){
   weights.set([1-arm,arm-lower,lower-hand,hand],i*4);indices.set([0,a,a+1,a+2],i*4)
  }else{
   weights.set([1-head,(head-jaw)*(1-lips),jaw*(1-lips),head*lips],i*4)
   indices.set([0,1,2,9],i*4)
  }
 }
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
 geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 const skin=src.material
 skin.metalness=.078;skin.roughness=.91
 skin.normalScale.set(.9,.9)
 if(skin.map)skin.map.anisotropy=4
 function actor(parent:T.Group,hue:number,third=true,build=0){
  const g=group(parent),container=group(g,0,1.449)
  container.scale.setScalar(1.53)
  const material=skin.clone()
  material.color.setHex(hue)
  dermis(material)
  // Alter the silhouette in rest space, keeping the original UVs, face and skeleton.
  const body=build?geometry.clone():geometry
  if(build){
   const q=body.attributes.position
   for(let i=0;i<q.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const cranium=ease(y,.48,.74),crest=ease(y,.69,.92)
    const rib=ease(y,-.11,.16)*(1-ease(y,.27,.39))*(1-ease(Math.abs(x),.086,.16))
    q.setXYZ(i,x*(1+.14*build*cranium+.19*build*rib),y-.053*build*crest,z+.027*build*rib-.062*build*crest)
   }
   body.computeVertexNormals()
  }
  const puppet=new T.SkinnedMesh(body,material)
  puppet.frustumCulled=false
  const hips=new T.Bone()
  const skull=put(hips,new T.Bone(),0,.428,0)
  const jaw=put(skull,new T.Bone(),0,.091,.119)
  const joints=[hips,skull,jaw]
  const limbs=[-1,1].map(s=>{
   const arm=put(hips,new T.Bone(),s*.119,.33,-.03)
   const elbow=put(arm,new T.Bone(),s*.066,-.298,-.021)
   const hand=put(elbow,new T.Bone(),s*.076,-.294,.047)
   joints.push(arm,elbow,hand)
   return {arm,elbow,hand,s}
  })
  // The mouth lies on the continuous face. Blend the lip rim independently
  // of the jaw so rounded vowels project and consonants can close.
  const lips=put(skull,new T.Bone(),0,.060,.239)
  joints.push(lips)
  puppet.add(hips)
  const skeleton=new T.Skeleton(joints)
  puppet.bind(skeleton)
  container.add(puppet)
  const iris=group(skull,0,.327,.254)
  iris.visible=third;iris.rotation.x=-.36
  const pupil=pigment(0x130c0a,.22,.13)
  shape(iris,pupil,0,0,.003,.035,.019,.012)
  shape(iris,neon(0xbde5df),-.007,.003,.016,.002,.003,.0015)
  const lid=pigment(0x393e33,.067,.41)
  for(const s of [-1,1])line(iris,lid,.0038,[[-.038,.003,0],[-.021,.014*s,.011],[0,.018*s,.014],[.02,.014*s,.007],[.038,.003,0]],10)
  function animate(t:number,reach:number,face?:Expression,turn=.115*Math.sin(t*.62)){
   const {open=0,round=0,stress=0}=face??{}
   const breath=Math.sin(t*1.65),speed=Math.sin(5.62*t)
   hips.rotation.x=.021*breath+.036*reach
   hips.scale.z=1+.025*breath-.009*stress
   skull.rotation.set(.132+.062*Math.sin(.94*t)-.114*reach,turn,-.091+.13*Math.cos(t*.56),'YXZ')
   skull.rotation.x-=.024*stress
   jaw.rotation.x=.005+.104*open
   lips.position.set(0,.060-.0041*open,.239+.0045*round)
   lips.scale.set(1-.125*round,1+.32*open,1)
   iris.rotation.y=.035*stress
   iris.scale.y=.047+.97*reach
   iris.visible=third&&reach>.07
   for(const {arm,elbow,hand,s} of limbs){
    const l=s<0?reach:0
    arm.rotation.set(-.065+Math.sin(1.8*t+s)*.06-l*1.17,-s*(.141-.13*l),-s*(.074+.248*l),'XYZ')
    elbow.rotation.set(-.189-.1*Math.sin(t+s)-l*.392,-s*(.142-.13*l),-s*.04)
    hand.rotation.set(.099-l*.12,-s*.14,.12*s*speed)
   }
  }
  return {g,animate,skull,limbs,iris}
 }
 // Shared living skin, individual phase and height. One draw call for dancers.
 function dancers(parent:T.Group,high:boolean){
  const material=skin.clone(),clock={value:0},gain={value:1}
  material.onBeforeCompile=shader=>{
   shader.uniforms.danceAt=clock;shader.uniforms.danceGain=gain
   shader.vertexShader='uniform float danceAt,danceGain;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    float f=instanceMatrix[3].x*1.64+instanceMatrix[3].z*.14;
    float t=danceAt+sin(f)*.61;
    float k=smoothstep(-.8,.4,position.y);
    float arm=smoothstep(.117,.182,abs(position.x))*(1.-smoothstep(.15,.43,position.y))*smoothstep(-.65,-.5,position.y);
    transformed.x*=1.+.147*sin(f*3.1)*smoothstep(.42,.79,position.y);
    transformed.x+=.12*k*sin(t*.5+f)*danceGain;
    transformed.y+=.078*k*sin(t)*danceGain;
    transformed.z+=.14*k*cos(t+f)*danceGain;
    float lift=(.41+.36*sin(t*.5+f))*arm*danceGain;
    transformed.x+=sign(position.x)*lift*.33;
    transformed.y+=lift;transformed.z+=lift*.41;
   `)
  }
  const n=high?28:13,all=new T.InstancedMesh(geometry,material,n)
  all.frustumCulled=false;parent.add(all)
  const r=random(169),o=new T.Object3D()
  for(let i=0;i<n;i++){
   const k=.74+.48*r(),x=(i%2?1:-1)*(5.55+r()*6.15),z=-4.5+r()*18.7
   o.scale.set(k*(.88+.264*r()),k,k);o.position.set(x,.94*k,z)
   o.rotation.y=Math.atan2(-x,-9-z);o.updateMatrix()
   all.setMatrixAt(i,o.matrix);all.setColorAt(i,new T.Color().setHSL(.04+r()*.63,.21,.56+r()*.29))
  }
  return (t:number,reduced:boolean)=>{clock.value=t*2*Math.PI*170/60;gain.value=reduced?.085:1}
 }
 return {actor,dancers}
}
