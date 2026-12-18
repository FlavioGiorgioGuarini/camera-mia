import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {mxMaster,mxControlName,mxPartName,type MxControl} from './mx-master.ts'
import type {Board} from './m96-model'
import {switches} from './m96-layout.ts'
import {mxTour} from './mx-tour.ts'
import {blueprint,workSurface,inspectionLight,cyclorama} from './exploded-stage.ts'

type Mouse=ReturnType<typeof mxMaster>
type Part={node:T.Group,hidden:boolean}
const controls:MxControl[]=['left','middle','right','wheel','thumbWheel','mode','forward','back','gesture','haptic','easy','power']
function mirror(source:T.Object3D,copy:T.Object3D){
 if(source instanceof T.InstancedMesh&&copy instanceof T.InstancedMesh){
  copy.instanceMatrix=source.instanceMatrix;copy.instanceColor=source.instanceColor
 }
}

// Illustrative mechanics for the inspection scene only. Each repeated
// component is one instanced draw across all switches.
function keyboardLayers(board:Board){
 const layers=Array.from({length:6},()=>new T.Group())
 for(const child of board.root.children){
  const copy=child.clone()
  mirror(child,copy)
  layers[child.userData.layer].add(copy)
 }
 const make=(color:number,metalness=.1)=>new T.MeshStandardMaterial({color,metalness,roughness:.43})
 const pcb=layers[2],stems=layers[3],gilt=make(0xcab279,.66)
 pcb.add(new T.Mesh(new T.BoxGeometry(.37,.0016,.136),make(0x135349)))
 function repeat(parent:T.Group,mat:T.Material,shapes:T.BufferGeometry[]){
  const g=mergeGeometries(shapes)
  shapes.forEach(s=>s.dispose())
  const group=new T.InstancedMesh(g,mat,switches.length)
  const matrix=new T.Matrix4()
  switches.forEach(({x,z},i)=>group.setMatrixAt(i,matrix.makeTranslation(x,0,z)))
  parent.add(group)
 }
 const box=(x:number,y:number,z:number,w:number,h:number,d:number)=>new T.BoxGeometry(w,h,d).translate(x,y,z)
 repeat(pcb,gilt,[
  box(0,.00086,0,.009,.0001,.0045),box(0,.00086,.004,.00045,.0001,.007),
  box(0,.00086,.006,.016,.0001,.00038),
  ...[-1,1].map(s=>new T.CylinderGeometry(.00096,.00096,.0026,10).translate(.005*s,0,0))
 ])
 repeat(stems,make(0x333e47),[box(0,.002,0,.014,.006,.014),box(0,.006,0,.012,.003,.012)])
 repeat(stems,make(0x82e0c0),[box(0,.008,0,.0055,.003,.0016),box(0,.008,0,.0016,.003,.0055)])
 repeat(stems,gilt,[-1,1].map(s=>box(.003*s,-.002,0,.00067,.005,.00067)))
 const dial=layers[5].getObjectByName(board.dial.name)!
 const heights=[-.087,0,-.041,.039,.084,.057]
 return {parts:layers.map((node,i)=>({node,hidden:i===2||i===3})),pose(amount:number){
  dial.rotation.y=board.dial.rotation.y
  layers.forEach((layer,i)=>{layer.position.y=heights[i]*T.MathUtils.smoothstep(amount,i===3||i===2?.1:0,1)})
 }}
}

export function assembly(rig:Mouse|Board){
 const model=new T.Group()
 let parts:Part[],pose:(amount:number)=>void
 if('keys' in rig){
  const board=keyboardLayers(rig)
  parts=board.parts;pose=board.pose
  model.add(...parts.map(p=>p.node))
 }else{
  const mm=rig.root.children[0].clone(false)
  model.add(mm)
  const live:[T.Object3D,T.Object3D][]=[]
  const clones=rig.parts.map(part=>{
   const node=part.node.clone(),from:T.Object3D[]=[]
   part.node.traverse(o=>from.push(o))
   let i=0
   node.traverse(o=>{
    const ref=from[i++]
    if(ref!==part.node&&(ref instanceof T.Group&&ref.userData.mxControl||ref instanceof T.Mesh&&ref.material instanceof T.MeshBasicMaterial))live.push([ref,o])
   })
   mm.add(node)
   return {...part,node,hidden:part.internal}
  })
  parts=clones
  pose=amount=>{
   rig.explode(amount,clones)
   for(const [a,b] of live){b.position.copy(a.position);b.quaternion.copy(a.quaternion);b.scale.copy(a.scale)}
  }
 }
 const ghost=new T.MeshBasicMaterial({color:0x97e9de,transparent:true,opacity:.085,depthWrite:false})
 const light='parts' in rig?inspectionLight(parts):undefined
 const meshes:{mesh:T.Mesh,part:number,material:T.Material|T.Material[]}[]=[]
 parts.forEach(({node},part)=>node.traverse(o=>{
  if(o instanceof T.Mesh)meshes.push({mesh:o,part,material:o.material})
 }))
 function arrange(amount:number,selected:number,ghosted:boolean){
  pose(amount)
  parts.forEach(({node,hidden},i)=>{
   node.visible=(!hidden||amount>0)&&(selected<0||selected===i||ghosted)
  })
  for(const p of meshes)p.mesh.material=selected>=0&&p.part!==selected&&ghosted?ghost:p.material
 }
 return {model,parts,arrange,ghost,light}
}

export function partsView(renderer:T.WebGLRenderer,rig:Mouse|Board,reduced:boolean,liftFromDesk?:(value:boolean)=>void){
 const {model,parts,arrange,ghost,light}=assembly(rig)
 const mouse='parts' in rig?rig:undefined,board='keys' in rig?rig:undefined
 const stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,.6,-.6,.01,4)
 camera.position.z=1.5
 const key=new T.DirectionalLight(0xffefd8,2.65),rim=new T.DirectionalLight(0x88baff,2.9)
 key.position.set(-.6,.8,.5);rim.position.set(.4,.6,-.8)
 stage.add(model,key,rim,new T.HemisphereLight(0xf5fffe,0x596975,1.3))
 stage.background=new T.Color(0x0b1216);stage.environmentIntensity=.38
 const canvas=document.createElement('canvas'),out=canvas.getContext('2d',{alpha:false})!
 canvas.width=1400;canvas.height=840;canvas.tabIndex=0
 const surface=mouse?workSurface():undefined,plate=mouse?blueprint(canvas):undefined
 const backdrop=mouse?cyclorama():undefined
 if(backdrop)stage.add(backdrop)
 if(surface){
  model.add(surface)
  // A softer neutral key leaves the grooves of both metal wheels visible.
  // The grazing light traces the change of slope over the thumb rest.
  key.color.set(0xfff5eb);key.intensity=2.38;key.position.set(-.67,.88,.34)
  rim.color.set(0xc0d9ef);rim.intensity=2.86;rim.position.set(.66,.34,-.81)
  const fill=new T.DirectionalLight(0xe4edf8,.68)
  fill.position.set(.77,.1,.76);stage.add(fill)
  stage.environmentIntensity=.41
 }
 const markers=mouse?.parts.map(({id},index)=>({point:mouse.anchor(id),index,x:0,y:0}))
 const projection=new T.Vector3()
 let report:((t:number,silent:boolean)=>void)|undefined
 let tour:ReturnType<typeof mxTour>
 const from=new T.Vector3()
 let startPitch=0,startYaw=0,startZoom=1,returnTime=0,lastWidth=0
 function capture(){
  from.copy(model.position);startPitch=model.rotation.x;startYaw=model.rotation.y;startZoom=camera.zoom
 }
 function finish(){
  target=fraction;dirty=true
  if(fraction===1&&!reduced){capture();returnTime=.38}
 }
 let instant=false
 function scrub(position:number){
  tour?.stop();returnTime=0
  target=fraction=T.MathUtils.clamp(position,0,1)
  instant=dirty=true
 }
 const viewport=new T.Vector4(),scissor=new T.Vector4(),bounds=new T.Box3(),centre=new T.Vector3(),size=new T.Vector3()
 const ray=new T.Raycaster(),point=new T.Vector2()
 let target=0,fraction=0,selection=-1,xray=false,magnification=1,yaw=0,pitch=0
 let spin=false,dirty=true,last=-1,animated=0
 function reset(){
  tour?.stop();returnTime=0
  target=fraction=0;selection=-1;xray=spin=false;magnification=1
  yaw=mouse?1.94:-.12;pitch=mouse?.76:1.04;dirty=instant=true
  plate?.hover(-1,-1)
  liftFromDesk?.(false)
 }
 function turn(dx:number,dy:number){
  tour?.stop()
  yaw+=dx;pitch=T.MathUtils.clamp(pitch+dy,-1.7,1.7);dirty=true
 }
 function draw(dt:number,env:T.Texture|null){
  if(!canvas.isConnected||canvas.closest('[hidden]'))return
  const touring=tour?.active()===true
  const shot=tour?.step(dt,reduced||fraction===1)
  if(tour?.paused())dt=0
  if(mouse&&lastWidth!==innerWidth){lastWidth=innerWidth;dirty=true}
  const tall=mouse&&innerWidth<=620&&innerHeight>=625
  const depth=tall?1:.6
  if(canvas.height!==canvas.width*depth){
   canvas.height=canvas.width*depth
   camera.top=depth;camera.bottom=-depth;dirty=true
  }
  const phase=board?.version()??0
  if(!dirty&&returnTime<=0&&(!spin||touring)&&phase===last&&stage.environment===env&&
     ((target===fraction&&animated<=0)||tour?.paused()))return
  stage.environment=env
  const gl=renderer.domElement,ratio=renderer.getPixelRatio()
  const width=Math.min(gl.width,Math.floor(gl.height/depth),canvas.width),height=Math.floor(width*depth)
  if(!width||!height)return
  if(spin&&!touring)yaw+=dt*.42
  const delta=target-fraction
  const duration=mouse?(delta>0?4.6:2.6):.88
  fraction=reduced||Math.abs(delta)<=dt/duration?target:fraction+Math.sign(delta)*dt/duration
  const ease=T.MathUtils.smoothstep
  const lift=ease(fraction,0,.24),spread=mouse?Math.max(0,(fraction-.2)/.8):fraction
  const k=ease(spread,0,1),flight=reduced?0:lift*(1-ease(fraction,.23,.55))
  // Keep the feet on the tray during inspection. Move from the contact
  // shadow to the centre of the exploded assembly as the lens pulls out.
  if(surface){
   surface.position.y=-.0002-lift*.045
   surface.material.uniforms.lift.value=lift
   surface.material.uniforms.strength.value=1-ease(fraction,.17,.4)
   surface.visible=fraction<.4&&selection<0&&pitch>0
  }
  arrange(spread,selection,xray)
  if(backdrop){
   backdrop.visible=fraction>0
   backdrop.material.uniforms.aspect.value=width/height
   backdrop.material.uniforms.phase.value=fraction
   rim.position.set(.66-.46*flight,.34+.53*flight,-.81)
   rim.intensity=2.86+1.62*flight+.42*k
  }
  if(plate&&light){
   const hot=plate.active()
   if(selection>=0||fraction<1||(shot?!shot.members.includes(hot):magnification>1.19))plate.hover(-1,-1)
   light(height,reduced?0:fraction,plate.active(),shot)
  }
  // Present the click plates, then come back to the original annotated
  // angle at full spread. User orbit offsets and the keyboard are unchanged.
  const arc=mouse?k:0
  if(shot?.takeoff){capture();returnTime=0}
  const framePitch=shot?.pitch??(pitch-.23*k+.08*flight-.14*arc)
  const frameYaw=shot?.yaw??(yaw+(reduced?0:.26*k+.49*flight)-1.26*arc)
  const blend=shot?.mix??(returnTime>0?1-ease(returnTime,0,.38):1)
  if(blend<1){
   const delta=frameYaw-startYaw
   model.rotation.set(T.MathUtils.lerp(startPitch,framePitch,blend),startYaw+Math.atan2(Math.sin(delta),Math.cos(delta))*blend,0)
  }else model.rotation.set(framePitch,frameYaw,0)
  model.position.set(0,0,0);model.updateMatrixWorld(true)
  bounds.makeEmpty()
  // Frame the actual three groups, leaving space for the side labels.
  if(shot){for(const i of shot.members)bounds.expandByObject(parts[i].node)}
  else for(const {node} of parts)if(node.visible)bounds.expandByObject(node)
  bounds.getCenter(centre);bounds.getSize(size)
  model.position.copy(centre).multiplyScalar(-1)
  if(mouse&&selection<0)model.position.y+=size.y*(.052*flight-.02*(1-lift))
  const layout=mouse?(selection<0?1.84-.08*lift+.06*flight:1.7):1.76
  const room=shot?(canvas.clientWidth<555?.74:.59):mouse&&selection<0?1-.36*ease(fraction,.42,.94):1
  const goal=(shot?1.65:layout*magnification)/Math.max(.018,size.x/room,size.y/depth)
  if(blend<1)model.position.lerp(from,1-blend)
  camera.zoom=blend===1?goal:startZoom*Math.pow(goal/startZoom,blend)
  returnTime=Math.max(0,returnTime-dt)
  camera.updateProjectionMatrix()
  renderer.getViewport(viewport);renderer.getScissor(scissor)
  const test=renderer.getScissorTest()
  try{
   renderer.setViewport(0,0,width/ratio,height/ratio);renderer.setScissor(0,0,width/ratio,height/ratio)
   renderer.setScissorTest(true);renderer.render(stage,camera)
   out.drawImage(gl,0,gl.height-height,width,height,0,0,canvas.width,canvas.height)
   if(plate&&markers){
    for(const m of markers){
     projection.copy(m.point).applyMatrix4(parts[m.index].node.matrixWorld).project(camera)
     m.x=(projection.x+1)*.5;m.y=(1-projection.y)*.5
    }
    plate.paint(fraction,markers,selection,magnification,shot,touring&&!shot?0:blend)
    report?.(fraction,instant||reduced)
    instant=false
   }
   last=phase;dirty=!shot&&blend<1;animated-=dt
  }finally{renderer.setScissorTest(test);renderer.setScissor(scissor);renderer.setViewport(viewport)}
 }
 function pick(x:number,y:number){
  const label=plate?.find(x,y)
  if(label!==undefined)return {part:label}
  ray.setFromCamera(point.set(2*x-1,1-2*y),camera)
  for(const {object,instanceId} of ray.intersectObject(model,true)){
   if(!(object instanceof T.Mesh)||object.material===ghost)continue
   let visible=true
   for(let p:T.Object3D|null=object;p;p=p.parent)if(!p.visible)visible=false
   if(!visible)continue
   if(object.userData.m96&&instanceId!==undefined)return {key:instanceId}
   if(object.userData.m96Dial||object.parent?.userData.m96Dial)return {key:switches.length}
   if(object.userData.mxControl&&fraction===0)return {control:object.userData.mxControl as MxControl}
   const part=parts.findIndex(p=>p.node.getObjectById(object.id))
   if(part>=0)return {part}
  }
 }
 function hit(control:MxControl,amount=1){
  tour?.stop()
  if(!mouse)return
  mouse.input(control,amount);animated=1.6
  return mouse.read()
 }
 reset()
 return {canvas,draw,reset,turn,hit,pick,mouse:!!mouse,controls,scrub,
  parts:mouse?.parts.map(p=>p.id),
  hover(x:number,y:number){if(plate?.hover(x,y))dirty=true},
  connect(lang:string,names:string[],listener?:typeof report){
   tour?.dispose()
   tour=mouse&&names.length?mxTour(canvas,lang,names,mouse.parts.map(p=>p.id),reduced,
    ()=>{dirty=true},finish):undefined
   plate?.configure(lang,names);report=listener;dirty=true
  },
  label:(lang:string,key:MxControl)=>mxControlName(key,lang),
  names:(lang:string,fallback:string[])=>mouse?.parts.map(p=>mxPartName(p.id,lang))??fallback,
  key(i:number){if(board){if(i===switches.length)board.step();else board.strike(i)}},
  zoom(value:number){tour?.stop();magnification=T.MathUtils.clamp(value,1,3);dirty=true},
  opacity(value:number){tour?.stop();ghost.opacity=T.MathUtils.clamp(value,.01,.4);dirty=true},
  rotate(value:boolean){tour?.stop();spin=value;dirty=true},
  show(value:boolean,part=-1,ghosted=false){
   tour?.stop()
   if(part>=0)returnTime=0
   liftFromDesk?.(value)
   if(mouse&&value&&part>=0&&fraction<1)scrub(1)
   target=Number(value);selection=value?part:-1;xray=ghosted;dirty=true
  }}
}
export type PartsView=ReturnType<typeof partsView>
