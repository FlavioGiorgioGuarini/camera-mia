import * as T from 'three'
import {profiles,type InstrumentId} from './profiles'
import {buildLX} from './keys-lx'
import {buildROLI,keywaveNote} from './keys-roli'
import {inspectorFrame} from './keys-fit.ts'
import {surface} from './keys-controls.ts'

export type KeysMode='play'|'inspect'|'explode'|'cover'
const ray=new T.Raycaster()
const clamp=T.MathUtils.clamp
export function keysStage(host:HTMLElement,reduced:boolean,caption:string){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})
 const canvas=renderer.domElement
 canvas.setAttribute('aria-label',caption)
 canvas.setAttribute('role','img')
 host.append(canvas)
 const world=new T.Scene()
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,15)
 const key=new T.DirectionalLight(0xfff3e5,2.1)
 key.position.set(-1.3,3,1.4)
 const rim=new T.DirectionalLight(0xbde9ff,2.7)
 rim.position.set(1,1,-2)
 const edge=new T.DirectionalLight(0xa1ffe5,.58)
 edge.position.set(-2,.4,-.6)
 world.add(key,rim,edge,new T.HemisphereLight(0xeaf0ff,0x948474,1.7))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 key.castShadow=true
 key.shadow.mapSize.set(1024,1024)
 key.shadow.bias=-.00015
 const active=new Map<number,number>(),cc=new Map<number,number>()
 let id:InstrumentId='m',model:ReturnType<typeof buildLX|typeof buildROLI>|undefined
 let mode:KeysMode='play',yaw=0,pitch=1.28,zoom=1,pan=0,w=1,h=1
 let ex=0,cov=0,frame=0,last=0,to=0,killed=false
 let lost=false,dpr=0,bank:number|undefined,ledTimer=0
 const origin=new T.Vector3()
 const fit=inspectorFrame()
 function align(){
  const p=profiles[id],width=p.widthMM/1000,ratio=w/h
  const depth=p.depthMM/1000+.08*width
  origin.set(pan*width,p.heightMM*.0005,0)
  camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(3).add(origin)
  camera.lookAt(origin)
  // Keep the playable keybed stationary under a finger as the keys travel.
  const view=model&&mode!=='play'?fit(model.root,camera,ratio):undefined
  const half=(view?.half??Math.max(width*.54,.55*depth*ratio))/zoom
  const x=view?.x??0,y=view?.y??0
  camera.left=x-half;camera.right=x+half
  camera.top=y+half/ratio;camera.bottom=y-half/ratio
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function paint(now:number){
  frame=0
  if(killed||lost||!model||document.hidden||!canvas.isConnected)return
  const dt=clamp((now-last)*.001,.001,.05)
  last=now
  const approach=(x:number,b:boolean)=>Math.abs(+b-x)<.002||reduced?+b:T.MathUtils.damp(x,+b,10,dt)
  ex=approach(ex,mode==='explode')
  cov=approach(cov,mode==='cover')
  const until=model.tick(dt,active,ex,cov,cc)
  align()
  renderer.render(world,camera)
  if(now<to||ex!==+(mode==='explode')||cov!==+(mode==='cover'))frame=requestAnimationFrame(paint)
  else if(until){
   // A resting keyboard needs just one more frame to clear the display.
   ledTimer=window.setTimeout(()=>{ledTimer=0;update(0)},Math.max(1,Math.ceil(until-performance.now())))
  }
 }
 function update(ms=350){
  if(ledTimer){clearTimeout(ledTimer);ledTimer=0}
  to=Math.max(to,performance.now()+ms)
  if(!killed&&!lost&&!frame&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 function resize(){
  if(killed||lost)return
  const width=host.clientWidth||1,height=host.clientHeight||1
  const scale=Math.min(window.devicePixelRatio||1,2.5,Math.sqrt(2350000/(width*height)))
  if(width===w&&height===h&&scale===dpr)return
  w=width;h=height;dpr=scale
  renderer.setDrawingBufferSize(w,h,dpr)
  update(0)
 }
 const observer=new ResizeObserver(resize)
 observer.observe(host)
 function release(){
  if(ledTimer){clearTimeout(ledTimer);ledTimer=0}
  if(!model)return
  world.remove(model.root);model.dispose();model=undefined
 }
 function view(next:KeysMode){
  mode=next;zoom=1;pan=0
  pitch=mode==='play'?1.34:mode==='cover'?1.01:.74
  yaw=mode==='play'?0:-.29
  update()
 }
 function mount(){
  const size=profiles[id].widthMM*.72e-3
  Object.assign(key.shadow.camera,{top:size,right:size,left:-size,bottom:-size,near:1,far:6})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias=size*.0015
  if(id==='lx'){
   const lx=buildLX(cc)
   if(bank!==undefined)lx.padMap(bank,false)
   model=lx
  }else model=buildROLI(id)
  model.root.traverse(m=>{if(m instanceof T.Mesh){m.castShadow=true;m.receiveShadow=true}})
  world.add(model.root)
 }
 function instrument(next:InstrumentId){
  release()
  id=next;ex=cov=0;bank=undefined;cc.clear();active.clear()
  if(!lost)mount()
  view('play');resize()
 }
 // Dispose GPU listeners while the old context is still lost. Otherwise
 // changing instruments tries to delete buffers from the previous context.
 function onLoss(){
  lost=true;cancelAnimationFrame(frame);frame=0
  release();key.shadow.dispose();key.shadow.map=null
 }
 function onRestore(){
  lost=false;dpr=0
  mount();resize();update()
 }
 canvas.addEventListener('webglcontextlost',onLoss)
 canvas.addEventListener('webglcontextrestored',onRestore)
 function pick(x:number,y:number){
  if(!model)return
  const rect=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((x-rect.left)/rect.width*2-1,1-2*(y-rect.top)/rect.height),camera)
  const hits=ray.intersectObject(model.root,true)
  for(const hit of hits){
   let o:T.Object3D|null=hit.object,part='',visible=true
   while(o){
    part ||= o.userData.part||''
    if(!o.visible){visible=false;break}
    o=o.parent
   }
   if(!visible)continue
   const d=hit.object.userData
   const u=hit.uv?.x??.5,v=hit.uv?.y??.5
   const wave=d.kind==='keywaves'&&id!=='lx'
   const note:number|undefined=wave&&id!=='lx'?keywaveNote(id,u,v):d.midi??d.notes?.[hit.instanceId??-1]
   if(mode!=='play'||note!==undefined||d.kind||d.octave||d.preset){
    let track:ReturnType<typeof surface>={}
    if(mode==='play'&&(d.kind==='slider'||d.kind==='xy')){
     const scale=new T.Vector3().setFromMatrixScale(hit.object.matrixWorld)
     track=surface(id,d.kind,hit.object.worldToLocal(hit.point.clone()),
      scale.x*rect.width/(camera.right-camera.left),scale.z*rect.height*Math.sin(pitch)/(camera.top-camera.bottom))
    }
    return {note,part,kind:d.kind as string|undefined,cc:(d.bend?128:d.cc) as number|undefined,ccY:d.ccY,
      octave:d.octave,preset:d.preset,pad:d.pad as number|undefined,u:track.u??u,v:track.v??v,wave,
      spanX:track.spanX,spanY:track.spanY}
   }
  }
 }
 return {canvas,active,cc,instrument,view,pick,update,
  padMap(index:number){
   bank=index
   if(model&&'padMap' in model){model.padMap(index);update(0)}
  },
  orbit(dx:number,dy:number){
   if(mode==='play'){pan=clamp(pan+dx,-.5+.5/zoom,.5-.5/zoom)}
   else{yaw+=dx*3.5;pitch=clamp(pitch+dy*3,-1.47,1.54)}
   update(0)
  },
  zoom(value:number){
   zoom=clamp(value,1,5)
   pan=clamp(pan,-.5+.5/zoom,.5-.5/zoom)
   update(0)
  },
  close(){
   killed=true;cancelAnimationFrame(frame);observer.disconnect()
   canvas.removeEventListener('webglcontextlost',onLoss)
   canvas.removeEventListener('webglcontextrestored',onRestore)
   release();key.shadow.dispose();renderer.dispose();renderer.forceContextLoss()
  }}
}
