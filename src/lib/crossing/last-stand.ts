import * as T from 'three'
import {encore} from './encore.ts'
import {balance} from './journey.ts'
import type {World,Frame} from './api'

// The creature is still the chapter's live actor. The extra anatomy is
// rooted at its skull or armour and follows the original rig's motion.
type Kind='forest'|'rome'|'fishing'
const paint={forest:[0xeee8df,0x68fccc,0xff653b],rome:[0xee9954,0xffcf64,0x4af9ff],fishing:[0x6bb2ff,0xd66cff,0xe6ffac]}
export function mantle(parent:T.Object3D,kind:Kind,reduced:boolean){
 const root=new T.Group(),bones:T.Group[]=[],night=kind==='forest',sea=kind==='fishing'
 const iron=new T.MeshStandardMaterial({color:night?0x472326:sea?0x244562:0x8e5732,metalness:sea?.23:.62,roughness:.36})
 const edge=new T.MeshStandardMaterial({metalness:.34,roughness:.26,emissiveIntensity:1.35})
 const spike=night?new T.ConeGeometry(.102,1.3,6):sea?new T.OctahedronGeometry(.63):new T.BoxGeometry(.23,1,.082)
 const ring=sea?new T.TorusGeometry(.24,.027,6,20):new T.IcosahedronGeometry(.081,1)
 parent.add(root)
 const lamp=new T.PointLight(0xffcc88,0,9)
 root.add(lamp);lamp.position.set(0,.1,1)
 for(let i=0;i<18;i++){
  const joint=new T.Group(),blade=new T.Mesh(spike,iron),tip=new T.Mesh(ring,edge)
  blade.position.y=.48;tip.position.y=night?1.14:.95
  if(sea)blade.scale.set(.32,1,.14)
  joint.add(blade,tip);root.add(joint);bones.push(joint)
 }
 function pose(stage:number,t:number,u:number,strike:number){
  const tone=paint[kind][stage]
  edge.color.setHex(tone);edge.emissive.setHex(tone);lamp.color.setHex(tone)
  lamp.intensity=(1+strike*3)*u
  const n=6+stage*6,time=reduced?0:t
  root.rotation.y=sea?Math.PI:0
  root.rotation.z=stage===2&&!night?.42*time:0
  for(let i=0;i<18;i++){
   const j=bones[i]
   j.visible=i<n
   if(!j.visible)continue
   const side=i%2?-1:1,band=i>>1
   const spread=night?.48+.29*band:sea?.26+.32*(band%3):Math.PI*(i*2/n)
   j.position.set(sea?side*(1+band%3*.45):night?side*.25:Math.sin(spread)*.61,
    night?.16-.076*band:sea?.24-.25*(band%3):Math.cos(spread)*.61,
    sea?-1-band*1.14:night?-.1*band:-.44)
   j.rotation.set((sea?-1.27:night?-.62:-.25)+strike*.95,0,(night||sea?-side:1)*spread+.09*Math.sin(time*(2+stage)+i))
   const rise=T.MathUtils.smoothstep(u*1.5-i*.025,0,1)
   j.scale.setScalar((sea?2.45:night?.92:.74)*rise*(1+.11*strike+.07*Math.cos(i*13+time)))
  }
 }
 return {pose,dispose(){root.removeFromParent();lamp.dispose();spike.dispose();ring.dispose();iron.dispose();edge.dispose()}}
}

const names={
 forest:['Vesper','Mordax','Lupus in vitro'],
 rome:['Signifer','Testudo','Legio nulla']
}
type Pursuit=keyof typeof names
export function lastStand(w:World,kind:Pursuit,anchor:T.Object3D,initial:number,
 animate:(f:Frame,stage:number,cut:number,attack:number,side:number)=>void,save:(n:number)=>void){
 const {rank,hp}=balance(w.cycle),forest=kind==='forest',id=kind+':0'
 const rig=mantle(anchor,kind,w.reduced)
 let stage=-1,clock=0,turn=0,left=0,side=1,target=0,locked=false
 let score:ReturnType<typeof encore>|undefined
 const clip=()=> (forest?[3.5,2.4,2.85]:[3,2.85,3.8])[stage]
 function next(n:number){
  stage=n;turn=0;clock=0;target=0;locked=false
  left=Math.ceil((2+n*.6)*Math.sqrt(hp))
  score?.dispose();w.music('')
  w.cinematic=true;w.actions=undefined;w.driving=true
  w.form?.(id,n);save(n)
  score=w.audio&&encore(w.audio,kind,0,n)
  w.sound(n===0?'growl':forest?'impact':'rush')
 }
 next(Number.isInteger(initial)&&initial>=0&&initial<3?initial:0)
 function tick(f:Frame){
  score?.tick(left===1&&locked,w.cycle);clock+=f.dt
  const cut=Math.min(1,clock/clip())
  const duration=(forest?1.84:2.08)-.125*stage-.053*rank+(w.mild?.42:0)+(w.touch?.19:0)
  const t=(clock-clip())/duration
  const wind=T.MathUtils.smoothstep(t,0,.91)
  const beat=locked?Math.max(0,1-t):wind
  rig.pose(stage,f.time,cut,beat);animate(f,stage,cut,beat,side)
  const head=names[kind][stage]+'   '+'◆'.repeat(left)
  if(t<0){w.hud(head,'◌');return false}
  if(!target){
   // Fix the answer before the signal, even on a late reversal.
   const pattern=(forest?['PRPL','LRRL','RPLRLP']:['LRPL','PPRL','RLRPLP'])[stage]
   let cue=pattern[(turn+(rank>=2?rank:0))%pattern.length]
   if(stage===2&&rank>=4&&turn%3===2)cue=side>0?'L':'R'
   target=cue==='L'?-1:cue==='R'?1:2
   if(target!==2)side=target
   w.sound(target===2?'pulse':'rush',target*.41)
  }
  const glyph=target===2?'◈':side===1?'→':'←'
  const open=t>=(stage===1?.26:.14)
  w.hud(head,locked?'✓':glyph+'   '+(target===2?'':side>0?'D':'A')+'   '+'━'.repeat(Math.max(0,Math.ceil(9*(1-t)))),target===2&&open?'◈':'')
  if(!locked&&open&&(target===2?f.pressed:f.right*target>.42)){
   locked=true;w.sound('chime',side*.4)
  }
  if(t<1)return false
  if(locked)left--
  else{w.hurt(Math.round((forest?141:125)*balance(w.cycle).damage));w.sound('impact')}
  turn++;target=0;locked=false;clock=clip()
  if(left>0||w.hp<=0)return false
  if(stage<2){next(stage+1);return false}
  w.victory?.(id);w.sound('chime');w.driving=false
  return true
 }
 return {tick,pause:()=>score?.pause(),dispose(){score?.dispose();rig.dispose()}}
}
