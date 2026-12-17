import {strict as assert} from 'node:assert'
import * as T from 'three'
import {forestDread,dreadPCM} from '../src/lib/crossing/forest-dread.ts'

const raw=Float32Array.from({length:3181},(_,i)=>(i*1747%3181)/1590-1)
for(const name of ['step','brush','breath','whisper','thread','snap']){
 const data=dreadPCM(name,raw)
 let max=0,energy=0
 for(const x of data){max=Math.max(max,Math.abs(x));energy+=x*x}
 assert(max>.3&&max<.84&&energy>1)
 assert(data[0]===0&&data.at(-1)===0)
}
function audio(){
 const nodes=[],takes=[]
 const param=()=>({value:0,setTargetAtTime(v){assert(Number.isFinite(v));this.value=v},cancelScheduledValues(){}})
 const node=props=>{
  const n={connect(to){this.dest=to},disconnect(){this.dest=null},...props}
  nodes.push(n)
  return n
 }
 const ctx={currentTime:0,createGain:()=>node({gain:param()}),createBiquadFilter:()=>node({Q:param(),frequency:param()}),
  createPanner:()=>node({positionX:param(),positionY:param(),positionZ:param()}),createStereoPanner:()=>node({pan:param()}),
  createBuffer:(n,size)=>({getChannelData:()=>new Float32Array(size),size}),
  createBufferSource:()=>node({playbackRate:param(),start(){takes.push(this.buffer.size)},stop(){this.off=true}})}
 return {ctx,fx:{},noise:{getChannelData:()=>raw},nodes,takes}
}
for(const profile of ['full','stereo','mild','reduced','quiet','silent']){
 const a=audio(),camera=new T.PerspectiveCamera(),woods=new T.Group()
 const w={pos:new T.Vector3(),camera,hp:1200,mild:profile==='mild',reduced:profile==='reduced',high:profile!=='stereo',pitch:0,yaw:0,audio:profile==='silent'?undefined:a}
 const floor=new T.MeshStandardMaterial({vertexColors:true}),old=floor.onBeforeCompile
 woods.add(new T.Mesh(new T.PlaneGeometry(),floor))
 const fx=forestDread(w,woods),j=new T.Vector3(6,0,-12)
 const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader}
 floor.onBeforeCompile(shader,{})
 assert(shader.fragmentShader.includes('filament'))
 let maxZoom=1,lastHush=0
 function phase(mode,frames){
  for(let i=0;i<frames;i++){
   const dt=1/60,time=a.ctx.currentTime+=dt
   const state={mode,changed:i===0,age:i*dt,seen:false,distortion:mode==='distort'?.44:0,landing:{x:3,z:-3},dissolve:0,beam:false,spent:false}
   lastHush=fx.update({dt,time},state,j,true,5,profile!=='quiet')
   assert(lastHush>=0&&lastHush<=1)
   maxZoom=Math.max(maxZoom,camera.zoom)
  }
 }
 phase('observe',130)
 if(!w.mild&&!w.reduced)assert(lastHush>.77)
 phase('distort',31);phase('freeze',10);phase('shift',12)
 assert(!a.takes.includes(19680),'interrupted anticipation must cancel')
 phase('distort',50);phase('shift',50);phase('distort',50);phase('shift',50)
 const intense=!w.reduced&&!w.mild&&profile!=='quiet'
 assert.equal(a.takes.filter(x=>x===19680).length,Number(intense&&!!w.audio))
 assert(maxZoom<1.03)
 if(w.mild||w.reduced)assert.equal(maxZoom,1)
 if(profile==='full')assert(a.nodes.find(n=>n.positionX).positionX.value>0)
 if(profile==='stereo')assert(a.nodes.find(n=>n.pan).pan.value>0)
 fx.silence();assert.equal(camera.zoom,1)
 phase('stalk',90)
 fx.dispose();fx.dispose()
 assert.equal(floor.onBeforeCompile,old);assert.equal(woods.children.length,1)
 assert(a.nodes.every(n=>!n.dest))
}
console.log('Dread · 6 bounded transients, spatial cues, interrupted warning, recovery, comfort, silence and teardown OK')
