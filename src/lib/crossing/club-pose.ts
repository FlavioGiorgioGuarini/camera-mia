import * as T from 'three'
import type {ClubFrame} from './club-track.ts'
import {soles} from './club-sole.ts'
type Kind='biped'|'ob'|'slayer'
const {sin,cos,PI}=Math

// Axis corrections are measured in the exported character's coordinate
// system. Keep the artist's bone roll and use its local axes at runtime.
export function choreography(root:T.Object3D,kind:Kind){
 const big=kind==='ob',slayer=kind==='slayer'
 const base=new Map<T.Object3D,T.Quaternion>()
 const channel=(joint:string,x:number,y:number,z:number)=>{
  const bone=root.getObjectByName(joint)
  if(!bone)throw Error('Missing dance joint '+joint)
  base.set(bone,bone.quaternion.clone())
  const axis=new T.Vector3(x,y,z).applyQuaternion(bone.getWorldQuaternion(new T.Quaternion()).invert()).normalize()
  return (angle:number)=>bone.rotateOnAxis(axis,angle)
 }
 const joints=slayer?['bip_spine_1','bip_head']:big?['CC_Base_Spine01','CC_Base_Head']:['Bip001_Spine1','Bip001_Head']
 const nod=channel(joints[1],1,0,0),twist=channel(joints[0],0,1,0)
 const lean=channel(joints[0],0,0,1),dip=channel(joints[0],1,0,0)
 const sides=['L','R'].map((side,i)=>{
  const joint=(a:string,b:string,c:string)=>slayer?'bip_'+c+'_'+side:big?'CC_Base_'+side+'_'+b:'Bip001_'+side+'_'+a
  const shoulder=joint('UpperArm','Upperarm','upperArm')
  const elbow=joint('Forearm','Forearm','lowerArm')
  const raise=channel(shoulder,1,0,0)
  const out=channel(shoulder,0,0,1)
  const fold=channel(elbow,1,0,0)
  const hip=channel(joint('Thigh','Thigh','hip'),1,0,0)
  const knee=channel(joint('Calf','Calf','knee'),1,0,0)
  const ankle=channel(joint('Foot','Foot','foot'),1,0,0)
  return (sway:number,press:number,bend:number,pump:number,k:number)=>{
   const s=i?-1:1,up=.5+.5*s*pump
   // Bend both legs without rolling the planted foot. Tuck one elbow
   // on the backbeat and send the opposite hand up on the next kick.
   hip(-bend);knee(bend*2);ankle(-bend)
   raise(-k*((big?.17:.32)+up*(slayer?.58:.93)+press*.23))
   out(s*k*(.19+.23*up+.05*sway))
   fold(-k*((big?.16:.26)+.55*up+.29*press))
  }
 })
 return {
  reset(){for(const [bone,q] of base)bone.quaternion.copy(q)},
  apply(m:ClubFrame,v:number,drive:number){
   const b=m.beat*PI
   const sway=sin(b*.5+v*1.57),pump=sin(b*(v%2?.5:1)+v*2.7+.35)
   const kick=.5+.5*cos(2*b-.35-v*.12),press=kick*(.48+.38*m.low)+m.hit*.14
   const k=drive*(slayer?.85:big?.72:1)
   const bend=k*(.11+.28*press)
   dip(k*(.07+.15*press));twist(k*(.32*sway+.11*pump))
   lean(k*.13*pump);nod(k*(.32*press+.095*sin(2*b+.5)))
   for(const side of sides)side(sway,press,bend,pump,k)
   return (1-cos(bend))*(big?.84:slayer?.94:.72)
  }
 }
}

// One row per choreography variation. The palette contains world-space skin
// matrices, so differently scaled FBX roots use the same metre-based stage.
export function poseBank(root:T.Group,clip:T.AnimationClip,kind:'biped'|'ob',count:number){
 const mixer=new T.AnimationMixer(root)
 mixer.clipAction(clip).play()
 const poses=choreography(root,kind)
 const skin=root.getObjectByProperty('isSkinnedMesh',true) as T.SkinnedMesh
 const skeleton=skin.skeleton,stride=skeleton.bones.length*16
 const feet=kind==='biped'?soles(root,skeleton,count):undefined
 const data=new Float32Array(stride*count),dip=new Float32Array(count)
 const map=new T.DataTexture(data,stride/4,count,T.RGBAFormat,T.FloatType)
 map.magFilter=map.minFilter=T.NearestFilter
 function update(m:ClubFrame,drive:number){
  for(let row=0;row<count;row++){
   poses.reset()
   // The short weight shift loops. Reverse the long routine at each
   // extreme to avoid a pose jump where the original take ends.
   const fraction=kind==='biped'?(m.beat/8+row*.25)%1:
    .5-.4999*cos(PI*(m.beat/32+row*.5))
   mixer.setTime(clip.duration*fraction)
   const bend=poses.apply(m,row,drive)
   root.updateMatrixWorld(true)
   skeleton.update()
   dip[row]=feet?.measure(row)??bend
   data.set(skeleton.boneMatrices!.subarray(0,stride),row*stride)
  }
  map.needsUpdate=true
 }
 return {map,update,dip,feet,dispose(){mixer.stopAllAction();mixer.uncacheRoot(root);map.dispose();skeleton.dispose()}}
}

export function paintShader(mat:T.MeshStandardMaterial,palette:T.DataTexture,kind:'biped'|'ob'){
 // Preserve rubber, visor, machined surfaces and the wear on the original
 // paint. Tint orange panels on O.B. and the dedicated Biped paint slot.
 const panel=kind==='ob'?1:mat.name==='Paint'?2:0
 mat.customProgramCacheKey=()=> 'club-paint-'+panel
 mat.onBeforeCompile=shader=>{
  shader.uniforms.clubPoses={value:palette}
  shader.vertexShader=shader.vertexShader.replace('#include <skinning_pars_vertex>',`
   #define USE_SKINNING
   attribute vec4 skinIndex;
   attribute vec4 skinWeight;
   attribute float clubRow;
   uniform highp sampler2D clubPoses;
   const mat4 bindMatrix=mat4(1.);
   const mat4 bindMatrixInverse=mat4(1.);
   mat4 getBoneMatrix(float i) {
    int x=int(i)*4;
    int y=int(clubRow);
    return mat4(texelFetch(clubPoses,ivec2(x,y),0),texelFetch(clubPoses,ivec2(x+1,y),0),
     texelFetch(clubPoses,ivec2(x+2,y),0),texelFetch(clubPoses,ivec2(x+3,y),0));
   }`)
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',panel===0?'':`
   vec3 c=diffuseColor.rgb;
   float mask=${panel===2?'1.0':'smoothstep(.04,.26,c.r-c.b)*smoothstep(.015,.16,c.r-c.g)'};
   float lightness=max(c.r,max(c.g,c.b));
   diffuseColor.rgb=mix(c,vColor.rgb*lightness*1.22,mask*.94);`)
 }
}
