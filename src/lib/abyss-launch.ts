import * as T from 'three'
import {abyssAudio} from './abyss-audio'
import {abyssWords} from './abyss-words'
import {award} from './awards-game'
import {tide as seaLevel} from './horizon'
import {tide,fx} from './audio'
import './abyss.css'
type Battle=Awaited<ReturnType<typeof import('./abyss').dive>>

// The fishing rod stays in the room. Reuse its WebGL context, replace only
// the rendered scene, and give the room its camera and audio back on exit.
export function secret(dialog:HTMLDialogElement,bar:HTMLElement,fish:HTMLButtonElement,hint:HTMLElement,
 reduced:boolean,light:()=>boolean,reset:()=>void,night=()=>false){
 const text=abyssWords(document.documentElement.lang)
 const curtain=document.createElement('div')
 curtain.id='submerge';curtain.hidden=true;dialog.append(curtain)
 const sheet=document.createElement('i')
 sheet.setAttribute('aria-hidden','true');sheet.hidden=reduced
 const read=document.createElement('output'),retry=document.createElement('button')
 retry.type='button';retry.textContent=text.retry
 curtain.append(sheet,read,retry)
 const point=new T.Vector3(),forward=new T.Vector3()
 let presses=0,t=0,dropped=false,revealed=false,ready=false,failed=false,playing=false,dark=false
 let session:AbortController|undefined,request:AbortController|undefined
 let audio:ReturnType<typeof abyssAudio>|undefined,battle:Battle|undefined
 function prepare(){
  if(request||session?.signal.aborted)return
  session??=new AbortController()
  audio??=abyssAudio(session.signal)
  const task=request=new AbortController()
  const timer=setTimeout(()=>{if(task===request&&!battle){fail();task.abort()}},95000)
  function fail(){
   request=undefined;failed=true;read.textContent=text.failed;retry.hidden=false
  }
  const mix=audio
  void import('./abyss').then(m=>{
   task.signal.throwIfAborted()
   return m.dive(task.signal,light(),reduced,mix)
  }).then(game=>{
   if(!task.signal.aborted)battle=game
  }).catch(e=>{if(!task.signal.aborted){console.warn('Abyss',e);fail();task.abort()}}).finally(()=>clearTimeout(timer))
 }
 retry.onclick=()=>{
  failed=false;retry.hidden=true;read.textContent='↓   · · ·'
  audio?.retry();prepare()
 }
 function release(){
  session?.abort();request?.abort();battle?.ui.remove();battle=undefined
  session=request=audio=undefined
  curtain.hidden=true;curtain.style.opacity='';read.textContent='';retry.hidden=true
  presses=t=0;dropped=revealed=ready=failed=playing=false
  bar.style.visibility=fish.style.visibility='';delete fish.dataset.strain
  dialog.querySelectorAll('.ab-shard').forEach(e=>e.remove())
 }
 function done(){
  release();tide('balcony');reset()
  fish.disabled=false;fish.focus({preventScroll:true})
 }
 function shatter(){
  const rect=fish.getBoundingClientRect(),h=rect.height/3,w=rect.width/7
  for(let i=0;i<21;i++){
   const bit=document.createElement('div'),x=i%7-3,y=Math.floor(i/7)-1
   bit.className='ab-shard'
   Object.assign(bit.style,{left:rect.left+(x+3)*w+'px',top:rect.top+(y+1)*h+'px',width:w+'px',height:h+'px'})
   dialog.append(bit)
   const dx=x*(33+Math.random()*39),dy=y*101-133-Math.random()*130
   const anim=bit.animate(reduced?[{opacity:1},{opacity:0}]:[
    {transform:'translate(0,0)',opacity:1},
    {transform:'translate('+dx+'px,'+dy+'px) rotate('+x*80+'deg)',opacity:1,offset:.55},
    {transform:'translate('+dx*1.6+'px,'+(dy+250)+'px) rotate('+x*171+'deg)',opacity:0}
   ],{duration:reduced?150:700+Math.random()*350,fill:'forwards'})
   anim.onfinish=()=>bit.remove()
  }
 }
 function insist(){
  if(dropped)return
  prepare()
  if(++presses<3){
   hint.textContent=presses===1?text.again:text.warning
   fish.dataset.strain=String(presses);fx(presses===1?103:61,0,.37)
   return
  }
  shatter();bar.style.visibility='hidden';fish.disabled=true;dialog.focus()
  dark=night();curtain.dataset.night=String(dark)
  audio?.start();dropped=true;curtain.hidden=false;curtain.style.opacity='0'
  retry.hidden=!failed
 }
 function fall(dt:number,eye:T.PerspectiveCamera,aim:T.Vector3,home:T.Vector3){
  if(ready||!(dt>0))return
  if(t===0){
   point.copy(eye.position)
   eye.getWorldDirection(forward);forward.y=0;forward.normalize()
  }
  const before=t
  t+=dt
  const p=T.MathUtils.smoothstep(t,.22,1.79),drop=Math.min(1,Math.max(0,(t-.38)/1.44))
  if(!reduced){
   eye.position.copy(point).addScaledVector(forward,6.6*p)
   eye.position.y+=Math.sin(Math.PI*p)*.78+(home.y+seaLevel-point.y)*drop*drop
   aim.copy(eye.position).addScaledVector(forward,1-.75*p);aim.y-=.2+1.1*p
  }
  if(!revealed&&t>=1.48){revealed=true;audio?.sound('splash');award('abyss.dive')}
  // The air above the sea loses its high frequencies first. The splash
  // and the score have their own buses and play through this boundary.
  if(t>1.15&&before<1.8){
   const depth=T.MathUtils.smoothstep(t,1.15,1.8)
   tide('away',depth)
   curtain.style.opacity=String(.17*depth+.83*T.MathUtils.smoothstep(t,1.43,1.8))
   if(!reduced){
    const cover=T.MathUtils.smoothstep(t,1.44,1.8)
    sheet.style.transform='translateY('+(101-204*cover)+'%)'
   }
  }
  if(t>=1.81&&!ready){
   if(!audio?.ready()&&t<5)audio?.warm()
   if(!failed)read.textContent='↓   '+text.depth+'   ·   '+Math.min(15,Math.round((t-1.8)*4))+' m'
   if(battle&&(audio?.ready()||t>5)){
    dialog.append(battle.ui);battle.open(done,dark)
    ready=true
   }
  }
 }
 function render(r:T.WebGLRenderer,aspect:number,dt:number,keys:Set<string>){
  if(!battle||!ready)return false
  if(!playing){playing=true;curtain.hidden=true}
  battle.render(r,aspect,dt,keys)
  return true
 }
 return {prepare,release,insist,fall,render,active:()=>dropped,
  drag(x:number,y:number){if(ready)battle?.steer(x,y)},
  confirm(){if(ready)battle?.confirm()},
  cancel(){if(ready)battle?.cancel();else done()}}
}
