import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const steeringThreshold=.22
const tau=Math.PI*2
const bankStart=-1.34,pitch=.084
const dialX=-.82,dialZ=.544,tabX=-1.438,tabZ=.531

// Two banks of lamps, one opaque mesh for the whole fixed cabin. Keep all
// readouts in local panel coordinates, including the centre used by the hand.
function keys(){
 const g=new T.BoxGeometry(),normals=g.attributes.normal
 const tint=new T.Float32BufferAttribute(new Float32Array(normals.count*3),3)
 for(let i=0;i<normals.count;i++){
  const light=normals.getY(i)>.5?1:normals.getZ(i)>.5?.54:.28
  tint.setXYZ(i,light,light,light)
 }
 g.setAttribute('color',tint)
 return g
}

function bank(attic:T.Group,s:number,g:T.BufferGeometry,lamps:T.Material){
 const panel=new T.Group(),meter=new T.Vector4()
 panel.position.set(s*2.28,-.835,-2.14)
 panel.rotation.y=-s*.48;panel.updateMatrix();attic.add(panel)
 const bars=new T.InstancedMesh(g,lamps,35)
 const tmp=new T.Object3D(),color=new T.Color(),ice=new T.Color(0x86edf2),warm=new T.Color(0xffb871)
 panel.add(bars)
 function key(i:number,x:number,z:number,width:number,depth:number,angle=0){
  tmp.position.set(s*x,.022,z);tmp.rotation.set(0,angle*s,0)
  tmp.scale.set(width,.042,depth);tmp.updateMatrix()
  bars.setMatrixAt(i,tmp.matrix);bars.setColorAt(i,ice)
 }
 for(let i=0;i<21;i++)key(i,bankStart+pitch*i,.28,.044,i%5?.101:.223)
 for(let i=0;i<8;i++){
  const a=i*tau/8
  key(21+i,dialX+.104*Math.cos(a),dialZ+.104*Math.sin(a),.052,.036,-a)
 }
 // Keep both arrows inboard, including on narrow portrait screens at full roll.
 for(let i=0;i<6;i++)key(29+i,tabX+.084*(i%3),tabZ+(i<3?-1:1)*.077*(1-(i%3)*.33),.073,.04)
 let previous=-1
 return {panel,meter,show(phase:number,dir:number,course:number,charge:number,voice:number,remaining:number){
  const called=phase===1&&dir===s,correct=course*s>=steeringThreshold
  const level=phase===2?Math.round(21*charge):phase===1?11+Math.round(course*s*10):Math.ceil(4+voice*16)
  const dial=phase===2?Math.ceil(charge*8):called?Math.ceil(remaining*8):0
  meter.set(level,dial,called?(correct?1:-1):0,T.MathUtils.smoothstep(charge,0,1))
  const state=level*36+dial*4+Number(called)*2+Number(correct)
  if(state===previous)return
  previous=state
  const cue=called&&!correct?warm:ice
  for(let i=0;i<21;i++)bars.setColorAt(i,color.copy(cue).multiplyScalar(i<level?.82:.068))
  for(let i=0;i<8;i++)bars.setColorAt(21+i,color.copy(cue).multiplyScalar(i<dial?.98:.135))
  for(let i=29;i<35;i++)bars.setColorAt(i,color.copy(cue).multiplyScalar(called?.97:.05))
  bars.instanceColor!.needsUpdate=true
 }}
}

function enamel(left:T.Vector4,right:T.Vector4){
 const m=new T.MeshStandardMaterial({color:0x374555,roughness:.36,metalness:.51})
 m.onBeforeCompile=s=>{
  s.uniforms.portGauge={value:left};s.uniforms.starboardGauge={value:right}
  const link='varying vec3 vCabin;\n'
  s.vertexShader='attribute float finish;\n'+link+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vCabin=vec3(uv,finish);`)
  s.fragmentShader='uniform vec4 portGauge,starboardGauge;\n'+link+s.fragmentShader
   .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    float part=abs(vCabin.z);
    vec2 p=vCabin.xy;
    vec2 pixel=fwidth(p);
    vec3 cyan=vec3(.11,.74,.85);
    if(part<1.5){
     // Anodised spar, rubber channel and a recessed light pipe along it.
     float across=abs(fract(p.y+(part<.5?.16:.385))-.5);
     float joint=abs(fract(p.x*(part<.5?32.:9.)+.5)-.5);
     float aa=min(.032,pixel.y*.6);
     float groove=1.-smoothstep(.043-aa,.058+aa,across);
     float fibre=1.-smoothstep(.006-aa,.013+aa,across);
     float clampBand=1.-smoothstep(.031,.055+min(.06,pixel.x),joint);
     float edge=1.-smoothstep(.008,.037,abs(across-.073));
     diffuseColor.rgb*=mix(1.34+.85*edge,.23,groove);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.047,.044),clampBand);
     totalEmissiveRadiance+=cyan*(.285*fibre+.021*groove)*(1.-clampBand);
     roughnessFactor=.29+.21*groove;
    }else if(part<2.5){
     // The light cast onto the deck follows the illuminated keys exactly.
     vec4 display=vCabin.z<0.?portGauge:starboardGauge;
     float slot=(p.x+1.34)/.084;
     float rangeBar=1.-smoothstep(.0,.83,max(-slot,slot-display.x+1.));
     float strip=1.-smoothstep(.0,.155,abs(p.y-.28));
     float dial=1.-smoothstep(.0,.076,abs(length(p-vec2(-.82,.544))-.104));
     float arrow=1.-smoothstep(.025,.161,length(p-vec2(-1.354,.531)));
     vec3 activeLight=display.z<0.?vec3(.96,.41,.105):cyan;
     float spill=rangeBar*strip*.128+dial*(.016+.012*display.y)+arrow*abs(display.z)*.22;
     totalEmissiveRadiance+=activeLight*spill;
     float lip=min(1.57-abs(p.x),.70-abs(p.y));
     diffuseColor.rgb*=.29+.48*smoothstep(.0,.08,lip);
     roughnessFactor=.25;
    }else if(part<3.5){
     diffuseColor.rgb=vec3(.229,.256,.269);
     metalnessFactor=.73;
     roughnessFactor=.27;
    }else{
     float ribs=abs(fract(27.*p.x)-.5);
     diffuseColor.rgb*=.52+.22*smoothstep(.01,.12,ribs)*(1.-smoothstep(.006,.026,pixel.x));
    }`)
   .replace('#include <opaque_fragment>',`
    // Broad reflection of the globe on the inward-facing metal. The fiery
    // meridian closes with Earth.split(), including while charge unwinds.
    vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float earthshine=smoothstep(.32,.998,-ray.z);
    float seam=(1.-portGauge.w)*(1.-smoothstep(.0,.25,abs(ray.x+.13*ray.y)));
    vec3 limb=mix(vec3(.037,.095,.169),vec3(.224,.077,.023),seam);
    outgoingLight+=limb*earthshine*(.5+metalnessFactor);
    #include <opaque_fragment>`)
 }
 return m
}

export function cockpit(attic:T.Group,detail:boolean){
 const g=keys(),lamps=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const banks=[bank(attic,-1,g,lamps),bank(attic,1,g,lamps)]
 const parts:T.BufferGeometry[]=[]
 function insert(shape:T.BufferGeometry,finish:number,space?:T.Matrix4){
  const {uv,position}=shape.attributes
  if(Math.abs(finish)===2)for(let i=0;i<uv.count;i++)uv.setXY(i,Math.sign(finish)*position.getX(i),position.getZ(i))
  shape.setAttribute('finish',new T.Int8BufferAttribute(new Int8Array(position.count).fill(finish),1))
  if(space)shape.applyMatrix4(space)
  parts.push(shape)
 }
 const tubeCuts=detail?10:8
 insert(new T.TorusGeometry(3.43,.17,tubeCuts,detail?88:64).scale(1.8,1,1).translate(0,0,-3.9),0)
 for(const s of [-1,1]){
  const path=new T.CatmullRomCurve3([new T.Vector3(s*4,-3.2,-4),new T.Vector3(s*4.3,1,-4),new T.Vector3(s*2.7,3.8,-4)])
  const spar=new T.TubeGeometry(path,detail?20:16,.14,tubeCuts)
  const uv=spar.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setY(i,s*uv.getY(i))
  insert(spar,1)
  for(const u of [.25,.53,.80]){
   const band=new T.CylinderGeometry(.166,.166,.11,tubeCuts)
   band.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),path.getTangentAt(u)))
   const point=path.getPointAt(u)
   insert(band.translate(point.x,point.y,point.z),3)
  }
  const space=banks[s<0?0:1].panel.matrix
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,tag:number)=>
   insert(new T.BoxGeometry(w,h,d).translate(s*x,y,z),tag,space)
  box(0,-.785,0,3.14,1.52,1.4,4)
  // The key bases and the pad sit on the same +1 mm plane. Close the old
  // 26 mm air gap without moving the visitor's target or the seats.
  box(0,-.012,0,3.14,.026,1.4,2*s)
  // Interrupt the raised lip around the dial's outer radius.
  box(-1.26,.016,.681,.55,.03,.028,3)
  box(.445,.016,.681,2.2,.03,.028,3)
  box(-1.544,.016,0,.03,.03,1.332,3)
  box(0,-.06,.711,3.13,.021,.022,3)
  insert(new T.TorusGeometry(.144,.01,detail?5:4,detail?28:18).rotateX(-Math.PI/2)
   .translate(s*dialX,.011,dialZ),3,space)
 }
 const shell=new T.Mesh(mergeGeometries(parts),enamel(banks[0].meter,banks[1].meter))
 shell.name='VII · cabina';attic.add(shell)
 for(const part of parts)part.dispose()
 return banks
}
