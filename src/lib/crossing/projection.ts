import * as T from 'three'
import {base} from '../base'
import {ascension,reversalShot} from './ascension'
import {gatePress,gateShot} from './cinema-press'
import {release} from './scene-release'
import {recital} from './recitals'

type Take=ReturnType<typeof reversalShot>
type Pose=(t:number,u:number,strike:number,cut:Take,dt:number)=>void

// The gallery does not run level logic. Only the unlocked actor, its
// articulated attachments and the camera choreography are reconstructed.
export async function projection(key:string,index:number,reduced:boolean,mild:boolean,signal:AbortSignal){
 const name=recital(key,index)
 if(!name||!Number.isInteger(index)||index<0||index>=3)throw RangeError('Unknown apparition')
 const [family,n]=key.split(':'),id=Number(n),phase=index+1
 const scene=new T.Scene(),group=new T.Group()
 scene.add(group)
 const camera=new T.PerspectiveCamera(36,16/9,.036,95)
 const sun=new T.DirectionalLight(0xffe6c6,2.1),rim=new T.DirectionalLight(0x84f6ff,3.8)
 sun.position.set(3,5,4);rim.position.set(-5,3,-4)
 const tint=family==='fishing'||family==='flight'?0x0b253d:family==='theatre'?0x241423:0x0c1a21
 scene.background=new T.Color(tint)
 scene.fog=new T.FogExp2(tint,.042)
 scene.add(sun,rim,new T.HemisphereLight(0xd0ecff,0xa13d28,1.3))
 const floor=new T.Mesh(new T.CircleGeometry(17,48),new T.MeshStandardMaterial({color:0x101821,roughness:.43}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-.036
 scene.add(floor)
 let pose:Pose,height=2,range=7,bearing=.17,tag=id
 const dispose:Array<()=>void>=[]
 let closed=false
 function close(){
  if(closed)return
  closed=true
  for(const clear of dispose.reverse())clear()
  scene.environment=null
  release(scene)
 }
 try{
  signal.throwIfAborted()
  if(family==='cinema'||family==='usher'||family==='theatre'){
   let host:T.Group,play:Pose
   if(family==='cinema'){
    const {monster}=await import('./cinema-monsters')
    const m=monster(id,false)
    group.add(m.root);host=m.chest
    play=(t,u,a,c)=>m.animate(t,1,a,a*.55,0,c.body,reduced)
   }else if(family==='theatre'){
    const {beast}=await import('./theatre-beasts')
    const m=beast(id,false)
    group.add(m.root);host=m.chest
    height=id===7?1.44:1.9;range=id===7?5.8:7.7
    play=(t,u,a,c)=>m.pose(t,a,a*.6,0,c.body,-1)
   }else{
    const {usher}=await import('./cinema-usher')
    const m=usher(group,false,{mild,reduced})
    const press=gatePress(scene,0,1,reduced,mild)
    dispose.push(press.dispose)
    tag=20;host=m.spine;height=2.34;range=9.4
    play=(t,u,a,c,dt)=>{
     press.pose(phase,t,c.growth,1,a,a*.42,c.body)
     m.animate(t,dt,0,6,a,1.6);m.metamorph(4,t,1,a,a*.47,0,c.body)
     m.eye.visible=false
    }
   }
   const crest=ascension(host,family,family==='usher'?3:id,1,false,reduced)
   dispose.push(crest.dispose)
   pose=(t,u,a,c,dt)=>{
    play(t,u,a,c,dt)
    group.position.set(0,c.lift,c.lunge)
    crest.tick(t,c.growth,a,a*.42,0,c.body,1)
   }
  }else if(family==='rome'){
   const [{visage},{legion},{mantle}]=await Promise.all([import('./rome-visage'),import('./rome-legion'),import('./last-stand')])
   const actor=visage(false),armor=legion(group,false,actor.head)
   const crown=mantle(actor.head,'rome',reduced)
   dispose.push(crown.dispose);height=3.63;range=9.55;tag=24
   pose=(t,u,a)=>{
    const rise=T.MathUtils.smoothstep(u,.26,.81)
    armor.animate(t,t*2,rise,a,mild,reduced);actor.animate(t,rise,a,mild,reduced)
    crown.pose(index,t,u,a)
   }
  }else if(family==='forest'){
   const [{unwired,fetchSkin},{glowMap},{mantle}]=await Promise.all([import('./unwired'),import('./forest-land'),import('./last-stand')])
   const asset=await fetchSkin(base,false,signal)
   const actor=unwired(group,glowMap(),false,mild,asset)
   actor.evolve(4)
   const crown=mantle(actor.body.getObjectByName('skull')!,'forest',reduced)
   dispose.push(crown.dispose);height=4.8;range=11;tag=25
   const aim=new T.Vector3(0,4.2,range)
   pose=(t,u,a,c,dt)=>{
    actor.pose(dt,6.6,false,a,1,true,false,5,undefined,true,aim,false,false,undefined,{mode:'attack',glass:true,pounce:a},7,reduced)
    crown.pose(index,t,u,a)
   }
  }else if(family==='fishing'){
   const [{loadReaper},{metamorphosis}]=await Promise.all([import('../abyss-reaper'),import('../abyss-morph')])
   const m=await loadReaper(signal,reduced)
   group.add(m.root)
   const crown=metamorphosis(m.root,reduced,false,signal)
   dispose.push(m.dispose,crown.dispose);height=-.62;range=13.8;tag=27;floor.visible=false;bearing=-.32
   pose=(t,u,a)=>{m.tick(t,.54,a);crown.pose(index,t,u,a)}
  }else if(family==='flight'){
   const [{GLTFLoader},{sceneFetch},{readSceneGLB},{godzilla},{storm}]=await Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('./scene-fetch'),import('./scene-glb'),import('./flight-godzilla'),import('./flight-encore')])
   const response=await sceneFetch(base+'crossing/flight/godzilla.glb',{signal})
   if(!response.ok)throw Error('Flight '+response.status)
   const asset=await new GLTFLoader().parseAsync(await readSceneGLB(response,signal),'')
   group.add(asset.scene)
   const m=godzilla(asset.scene,asset.animations)
   group.add(m.root)
   const crown=storm({high:false,reduced},group,m.root)
   crown.set(index)
   height=.56;range=2.05;tag=28;bearing=.39
   pose=(t,u,a)=>{m.pose(t,reduced,a);crown.shape(t,u,a)}
  }else throw Error('Unsupported actor')
  signal.throwIfAborted()
  const seconds=3.4+.12*(tag%5)+index*.28
  let last=0
  function frame(t:number){
   const u=Math.min(1,t/seconds)
   const gate=family==='usher'?gateShot(phase,u,reduced,mild,1):undefined
   const cut=gate??reversalShot(tag,phase,u,reduced)
   const impact=Math.sin(Math.PI*T.MathUtils.smoothstep(t,seconds*.74,seconds+1.14))**2
   const power=reduced?.23*impact:impact
   pose(t,u,power,cut,Math.min(.1,Math.max(1/120,t-last)))
   last=t
   const drift=reduced?0:Math.sin(.36*t+id)*.13
   const az=bearing+drift+cut.pan
   const d=range*(1+.075*index-.18*power)*(gate?.dolly??1)
   camera.position.set(d*Math.sin(az),height+d*(.05+cut.tilt*.28),d*Math.cos(az))
   camera.lookAt(0,height+cut.lift*.38,0)
   camera.rotateZ(cut.roll*.68)
   rim.intensity=3.2+(reduced?.37:2.45)*cut.spill
   return {scene,camera}
  }
  signal.addEventListener('abort',close,{once:true})
  return {frame,name}
 }catch(error){close();throw error}
}
