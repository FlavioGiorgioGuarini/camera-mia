import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {horizon} from './horizon'
import {roadstead} from './roadstead'
import {distantRail,terrace} from './landing'
import {breakwater} from './breakwater'

const {clamp,smoothstep}=T.MathUtils
// One coordinate measures paid-out strap. Reversing never changes the
// current position or rate abruptly. Slats go up inside the opaque lintel.
export function blindTravel(position:number,direction:boolean,dt:number,reduced:boolean){
 if(reduced)return Number(direction)
 return clamp(position+dt*(direction?1:-1)/1.21,0,1)
}
export function bottomAt(progress:number){
 return .436-1.10*smoothstep(progress,0,1)
}
export function casement(frame:T.Group,lite:boolean,reduced:boolean){
 const exterior=new T.Group()
 frame.add(exterior)
 const pier=new T.Group();exterior.add(pier)
 const surface=new T.WebGLRenderTarget(lite?320:720,lite?256:512)
 const sea=horizon(exterior,lite,surface.texture),port=breakwater(pier,lite),channel=roadstead(pier,lite)
 const distant=distantRail(exterior)
 let close:ReturnType<typeof terrace>|undefined
 exterior.traverse(o=>{o.layers.set(1);o.raycast=()=>{}})
 // Slightly dusty glazing. Grazing angles reflect the warm interior rim.
 const glass=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{dusk:{value:0}},
  vertexShader:`
    varying vec2 st;
    varying vec3 ray,normalAt;
    void main(){
     vec4 w=modelMatrix*vec4(position,1.);
     st=uv;ray=cameraPosition-w.xyz;normalAt=mat3(modelMatrix)*normal;
     gl_Position=projectionMatrix*viewMatrix*w;
    }`,
  fragmentShader:`
    varying vec2 st;
    varying vec3 ray,normalAt;
    uniform float dusk;
    float hash(vec2 p){
     vec3 k=fract(vec3(p.xyx)*.1031);
     k+=dot(k,k.yzx+33.33);
     return fract((k.x+k.y)*k.z);
    }
    void main(){
     vec3 d=normalize(ray);
     vec2 cell=st;
     vec2 edge=min(cell,1.-cell);
     float bevel=1.-smoothstep(.021,.083,min(edge.x,.5*edge.y));
     float grit=hash(floor(st*1675.));
     float rough=step(.994,grit)*.13;
     float f=pow(1.-abs(dot(d,normalize(normalAt))),3.);
     vec3 c=mix(vec3(.65,.75,.81),vec3(.11,.15,.25),dusk);
     float alpha=.031+.24*f+.092*bevel*grit+rough;
     gl_FragColor=vec4(c,alpha);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
 })
 glass.side=T.DoubleSide;glass.forceSinglePass=true
 const moving:T.Group[]=[]
 const handles:T.Group[]=[]
 const enamel=new T.MeshStandardMaterial({color:0xe6e1d8,roughness:.43})
 const chrome=new T.MeshStandardMaterial({color:0x9ca6ad,metalness:.78,roughness:.23})
 const rail=new T.MeshStandardMaterial({color:0xb8ab96,roughness:.54,metalness:.18})
 const trim=new T.MeshStandardMaterial({color:0x493f3a,roughness:.56})
 const rubber=new T.MeshStandardMaterial({color:0x5a5451,roughness:.85})
 function bar(x:number,y:number,z:number,w:number,h:number,b:number,m:T.Material,parent=frame){
  const piece=new T.Mesh(new RoundedBoxGeometry(w,h,b,1,.002),m)
  parent.add(piece);piece.position.set(x,y,z);piece.castShadow=true;piece.receiveShadow=true
  return piece
 }
 for(const side of [-1,1]){
  const x=.592*side
  bar(x,0,-.071,.041,1.407,.062,rail)
  bar(x,0,-.039,.021,1.34,.009,trim)
  const sash=new T.Group()
  sash.position.set(.563*side,0,.073)
  moving.push(sash);frame.add(sash)
  const pane=new T.Mesh(new T.PlaneGeometry(.493,1.2),glass)
  pane.position.set(-side*.281,0,-.034);pane.layers.set(1);sash.add(pane)
  for(const u of [.021,.539]){
   bar(-side*u,0,-.029,.041,1.284,.062,enamel,sash)
   bar(-side*(u<.1?.044:.516),0,-.012,.009,1.202,.013,rubber,sash)
  }
  for(const end of [-1,1]){
   bar(-side*.281,end*.619,-.029,.493,.045,.062,enamel,sash)
   bar(-side*.281,end*.593,-.012,.48,.008,.012,rubber,sash)
   const pin=new T.Mesh(new T.CylinderGeometry(.010,.01,.095,14),chrome)
   frame.add(pin);pin.position.set(.565*side,.475*end,.079)
  }
  const handle=new T.Group();handle.position.set(-side*.535,.021,.012)
  handles.push(handle);moving.push(handle);sash.add(handle)
  bar(-side*.535,-.013,.003,.026,.097,.012,chrome,sash)
  bar(0,0,.018,.018,.018,.042,chrome,handle)
  bar(.013*side,-.064,.047,.024,.143,.024,chrome,handle)
 }
 bar(0,.69,-.057,1.292,.15,.082,rail)
 const count=38,step=.0348
 const slats=new T.InstancedMesh(new RoundedBoxGeometry(1.185,step-.0008,.012,1,.0026),rail,count)
 slats.frustumCulled=false;slats.instanceMatrix.setUsage(T.DynamicDrawUsage)
 frame.add(slats)
 const bottom=new T.Mesh(new RoundedBoxGeometry(1.187,.036,.023,1,.002),trim)
 frame.add(bottom)
 // Links overlap behind the bevels, including at a grazing angle.
 const lining=new T.Mesh(new T.PlaneGeometry(1.217,1),trim)
 frame.add(lining)
 const mat=new T.Matrix4(),tint=new T.Color()
 for(let i=0;i<count;i++)slats.setColorAt(i,tint.setScalar(.91+.04*Math.cos(i*44.86)))
 const view=new T.Frustum(),vp=new T.Matrix4()
 const origin=frame.getWorldPosition(new T.Vector3())
 const aperture=new T.Box3().setFromCenterAndSize(origin,new T.Vector3(1.30,1.47,.18))
 // Reflect only the harbour. The room and the sky never enter this pass.
 const reflected=new T.Scene(),flip=new T.Group()
 reflected.add(flip)
 flip.scale.y=-1;flip.position.y=2*(origin.y-4.5)
 const twin=pier.clone();flip.add(twin);twin.position.copy(origin)
 const clear=new T.Color()
 let phase=0,progress=0,prev=-1,opening=0,past=-1
 const priorView=new T.Matrix4()
 let redraw=true
 function reflect(r:T.WebGLRenderer,c:T.Camera){
  if(!exterior.visible)return
  if(!redraw&&priorView.equals(vp)&&Math.abs(phase-past)<(lite?.067:.033))return
  priorView.copy(vp);past=phase;redraw=false
  pier.children.forEach((p,i)=>{
   twin.children[i].position.copy(p.position)
   twin.children[i].quaternion.copy(p.quaternion)
   twin.children[i].visible=p.visible
  })
  const dest=r.getRenderTarget(),alpha=r.getClearAlpha()
  r.getClearColor(clear)
  r.setRenderTarget(surface);r.setClearColor(0,0)
  try{r.render(reflected,c)}
  finally{r.setRenderTarget(dest);r.setClearColor(clear,alpha)}
 }
 function tick(dt:number,c:T.Camera,dusk:number,lowered:boolean,ajar:boolean){
  opening=reduced?Number(ajar):clamp(opening+dt*(ajar?1:-1)/.89,0,1)
  for(const [i,side] of [-1,1].entries()){
   handles[i].rotation.z=side*1.41*smoothstep(opening,0,.23)
   moving[2*i].rotation.y=side*1.47*smoothstep(opening,.145+.097*i,1)
  }
  if(Math.abs(glass.uniforms.dusk.value-dusk)>.001)redraw=true
  progress=blindTravel(progress,lowered,dt,reduced)
  glass.uniforms.dusk.value=dusk
  if(progress!==prev){
   const y=bottomAt(progress)
   bottom.position.set(0,y,-.079)
   lining.scale.y=.729-y
   lining.position.set(0,(y+.729)/2,-.091)
   slats.count=Math.min(count,Math.ceil((.65-y)/step))
   for(let i=0;i<slats.count;i++){
    mat.makeRotationX(-.069)
    mat.setPosition(0,y+.016+step*(.5+i),-.078)
    slats.setMatrixAt(i,mat)
   }
   slats.instanceMatrix.needsUpdate=true
   slats.boundingSphere=null
   prev=progress
  }
  vp.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
  // A camera beyond the sill has the window *behind* its near plane.
  // Never gate time or the harbour reflection on that backwards view.
  if(!reduced)phase+=dt
  frame.userData.seaTime=phase
  const outside=c.position.z<=origin.z+.08
  exterior.visible=outside||progress<1&&view.setFromProjectionMatrix(vp).intersectsBox(aperture)
  // Keep the full ironwork out of distant windows and the reflected scene.
  const approach=exterior.visible&&c.position.z<origin.z+(close?.visible ? .92 : .76)
  if(approach&&!close){
   close=terrace(frame,lite);close.layers.set(1)
  }
  if(close)close.visible=approach
  distant.visible=!approach
  if(exterior.visible){
   sea(phase,dusk);port(phase,dusk);channel(phase,dusk)
  }
  return smoothstep(progress,0,1)
 }
 return {tick,reflect:Object.assign(reflect,{invalidate(){redraw=true}}),moving}
}
