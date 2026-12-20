import * as T from 'three'
import {returnTempo} from './cinema-duel'

const {sin,cos,PI}=Math
const smooth=T.MathUtils.smoothstep

// The projector rewinds the fallen body, the cutters scissor past the lens,
// then the ceiling becomes the aperture. All cuts settle on the playing axis.
export function gateShot(stage:number,u:number,reduced:boolean,mild:boolean,cycle:number){
 const f=smooth(u,0,1),arc=sin(PI*f),sweep=sin(2*PI*f)
 const motion=reduced?0:mild?.42:1
 const a=arc*motion,b=sweep*motion
 const eclipse=stage===3&&cycle>=8
 return {
  body:stage===1?1-smooth(u,.12,.65):0,
  pan:stage===1?-.34*b:stage===2?.56*a-.22*b:.13*b,
  tilt:stage===1?-.82*a:stage===2?.32*b:1.04*a,
  roll:stage===1?.09*a:stage===2?-.18*b:(eclipse?-.14:.07)*a,
  lift:stage===3?.21*a:0,lunge:stage===1?.44*a:stage===2?-.38*a:.26*b,
  spill:arc*(.54+.46*sin(PI*u*(stage===3?8:6))**2),
  growth:stage-1+smooth(u,stage===1?.22:.06,.93),
  dolly:1-(stage===1?.18:stage===2?.094:.115)*a
 }
}

// Two continuous negatives on the floor, hinged cutters and the stops of
// the iris. Three draws, independent of resolution. Never built in NG.
export function gatePress(parent:T.Object3D,z:number,cycle:number,reduced:boolean,mild:boolean){
 const root=new T.Group()
 root.name='CINE / interlock'
 root.position.z=z
 parent.add(root)
 const motion=reduced?0:mild?.4:1
 const positions:number[]=[],indices:number[]=[],uv:number[]=[]
 // Film travels up from the carpet through a quarter turn onto the jambs.
 for(const s of [-1,1]){
  const offset=positions.length/3
  for(let i=0;i<=48;i++){
   const v=i/48,y=Math.max(0,6*v-1.42)
   const arc=Math.min(1,y)*PI/2
   for(const edge of [0,1]){
    const x=(edge-.5)*.49
    positions.push(s*(1.28+.89*sin(arc)+x),
     .039+.83*(1-cos(arc))+Math.max(0,y-1),3.64-4.9*v)
    uv.push(edge,v)
   }
   const k=offset+i*2
   if(i<48)indices.push(k,k+1,k+2,k+1,k+2,k+3)
  }
 }
 const strip=new T.BufferGeometry()
 strip.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 strip.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 strip.setIndex(indices)
 const uniforms={turn:{value:0},advance:{value:0},hazard:{value:0},tension:{value:0},unwind:{value:0}}
 const print=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
  vertexShader:`
   varying vec2 st;
   varying float wall;
   uniform float tension;
   void main(){
    wall=sign(position.x);
    st=uv;
    vec3 p=position;
    p.x-=wall*tension*.26*sin(uv.y*3.14159);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec2 st;
   varying float wall;
   uniform float turn,advance,hazard,tension,unwind;
   void main(){
    if(st.y>advance)discard;
    float x=abs(st.x-.5);
    float y=st.y*13.+turn;
    if(x>.346 && x<.45 && abs(fract(3.*y)-.5)<.31)discard;
    float frame=abs(fract(y)-.5);
    float rail=smoothstep(.31,.33,x);
    float border=max(rail,smoothstep(.423,.456,frame));
    float glow=1.-smoothstep(.0,.11,abs(fract(st.y-turn*.12)-.5));
    float warning=step(.5,wall*hazard);
    float brace=1.-step(.5,abs(hazard));
    // A cross on the cutting side, a chevron on the escape side and
    // a closed diamond for parry. Keep the centre HUD authoritative.
    float crossMark=abs(frame-x*.89);
    float arrowMark=abs(frame-.25+(st.x-.5)*.57);
    float notch=mix(arrowMark,crossMark,warning);
    notch=mix(notch,abs(frame+x-.24),brace);
    float mark=1.-smoothstep(.028,.071,notch);
    vec3 tint=mix(vec3(.08,.84,.59),vec3(1.,.092,.022),warning);
    tint=mix(tint,vec3(1.,.56,.09),brace);
    vec3 ink=mix(vec3(.68,.23,.068),tint,clamp(abs(hazard)+tension,0.,1.));
    float band=mix(.036+.92*mark*smoothstep(.04,.31,tension),.45+.37*glow,border);
    band+=unwind*.32*(1.-smoothstep(.02,.1,abs(st.y-.6)));
    gl_FragColor=vec4(ink*band*smoothstep(.0,.075,st.y),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const film=new T.Mesh(strip,print)
 root.add(film)
 // The knife narrows to a hooked tip. Its two pierced slots remain open
 // silhouettes in the side light, including on mobile.
 const edge=new T.Shape()
 edge.moveTo(-.11,0);edge.lineTo(.11,0);edge.lineTo(.22,.91)
 edge.quadraticCurveTo(.29,1.31,-.27,1.8)
 edge.quadraticCurveTo(-.02,1.28,-.15,1.08);edge.lineTo(-.11,0)
 for(const y of [.51,.97]){
  const hole=new T.Path()
  hole.absarc(.023,y,.058,0,2*PI,false);edge.holes.push(hole)
 }
 const iron=new T.ExtrudeGeometry(edge,{depth:.052,bevelThickness:.018,bevelSize:.014,bevelSegments:2,curveSegments:6})
 const steel=new T.MeshStandardMaterial({color:0xb69b77,metalness:.64,roughness:.31,emissive:0x47180c})
 const blades=new T.InstancedMesh(iron,steel,4)
 const brass=new T.MeshStandardMaterial({color:0xffc882,metalness:.51,roughness:.26,emissive:0x762109})
 const iris=new T.InstancedMesh(iron,brass,18)
 iris.position.set(0,2.4,-1.32)
 for(const mesh of [blades,iris]){
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  root.add(mesh)
 }
 const pivot=new T.Object3D()
 let closed=false
 function pose(stage:number,t:number,growth:number,side:number,charge:number,slash:number,fall:number){
  if(closed)return
  const alive=1-smooth(fall,.07,.95)
  const lift=smooth(growth,0,1)*alive,cut=smooth(growth,1,2)*alive,gate=smooth(growth,2,3)*alive
  const beat=t*returnTempo[stage-1]/60
  const pulse=motion*(.5+.5*cos(beat*2*PI))
  root.visible=lift>.002
  if(!root.visible)return
  const trace=cycle>=8?gate:0
  uniforms.turn.value=motion*beat*.32*(1-2*trace)
  uniforms.advance.value=lift
  uniforms.hazard.value=side
  uniforms.tension.value=charge
  uniforms.unwind.value=trace
  blades.visible=cut>.002
  if(blades.visible){
   for(let i=0;i<4;i++){
    const s=i%2?1:-1,top=i>1
    const thrust=motion*(side===s||side===0?1:.06)
    const close=(.53*charge+1.04*slash)*thrust
    pivot.position.set(s*(2.33-.31*close),top?4.37:.14,.11+close*.89)
    pivot.rotation.set((top?-1:1)*.43*close,0,(top?PI:0)+s*(top?-1:1)*(.18+close-.21*thrust*charge))
    pivot.scale.setScalar(cut)
    pivot.updateMatrix()
    blades.setMatrixAt(i,pivot.matrix)
   }
   blades.instanceMatrix.needsUpdate=true
   steel.emissiveIntensity=.57+.21*pulse+.65*charge
  }
  iris.visible=gate>.002
  if(iris.visible){
   const tilt=.15*motion*sin(beat*PI/4)
   iris.rotation.z=motion*(trace?.27:-.27)*beat
   for(let i=0;i<iris.count;i++){
    const a=2*PI*i/iris.count
    const r=2.15-.14*charge
    const opening=.41+.28*motion*charge+.37*slash*motion+tilt
    pivot.position.set(-sin(a)*r,cos(a)*r,.014*(i%3))
    pivot.rotation.set(0,.35,a+PI+opening)
    pivot.scale.set(gate*.93,gate*(.68+.12*motion*charge),gate)
    pivot.updateMatrix()
    iris.setMatrixAt(i,pivot.matrix)
   }
   iris.instanceMatrix.needsUpdate=true
   brass.emissiveIntensity=.58+.22*pulse+.48*slash
  }
 }
 function dispose(){
  if(closed)return
  closed=true
  root.removeFromParent()
  blades.dispose();iris.dispose();steel.dispose();brass.dispose()
  iron.dispose();strip.dispose();print.dispose()
 }
 return {pose,dispose}
}
