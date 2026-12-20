import * as T from 'three'
import type {World,Frame} from './api'

const prompts:Record<string,string>={
 it:'Scatta sul verde',en:'Boost on green',fr:'Accélère au vert',es:'Impulso en verde','pt-BR':'Acelere no verde',
 uk:'Ривок на зеленому',ru:'Рывок на зелёный',pl:'Przyspiesz na zielonym',ar:'اندفع عند الأخضر',he:'האצה בירוק',
 ja:'緑で加速',ko:'초록색에 가속','zh-Hans':'绿灯加速',sw:'Ongeza kasi ikigeuka kijani'
}
export function sling(w:World,resume:unknown){
 const seen=new Set<number>(),data=resume as {rings?:number[];chain?:number}
 if(Array.isArray(data?.rings))for(const i of data.rings)if(Number.isInteger(i)&&i>=0&&i<17)seen.add(i)
 let chain=Math.min(seen.size,Math.max(0,Number.isInteger(data?.chain)?data.chain!:0))
 let index=-1,ready=false,miss=false,pressed=false,burst=0
 const node=new T.Group(),material=new T.MeshBasicMaterial({transparent:true,opacity:.9,depthWrite:false})
 const ring=new T.Mesh(new T.TorusGeometry(1.13,.019,5,64),material)
 const fins=new T.InstancedMesh(new T.OctahedronGeometry(1),material,24)
 const tmp=new T.Object3D()
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12
  tmp.position.set(Math.sin(a)*1.13,Math.cos(a)*1.13,0)
  tmp.rotation.z=-a
  tmp.scale.set(.05,i%3?.07:.19,.08);tmp.updateMatrix()
  fins.setMatrixAt(i,tmp.matrix)
 }
 node.name='Etere / sling';node.add(ring,fins);w.scene.add(node)
 const button=w.ui&&typeof w.ui.append==='function'?document.createElement('button'):undefined
 const label=prompts[w.lang??'en']??prompts.en
 let last=''
 if(button){
  button.className='cr-sling';button.type='button';button.hidden=true
  button.style.cssText='position:absolute;inset:auto 50% max(24%,124px) auto;transform:translateX(50%);min-height:44px;min-width:139px;padding:8px 13px;background:#011812ef;color:#a8eafd;border:1px solid currentColor;pointer-events:auto;font:600 13px/1.35 var(--cm-mono,monospace);white-space:nowrap;touch-action:manipulation'
  button.onpointerdown=ev=>{if(ev.button===0){pressed=true;ev.preventDefault()}}
  button.onclick=ev=>{if(!ev.detail)pressed=true}
  w.ui!.append(button)
 }
 function hide(){node.visible=false;if(button)button.hidden=true;pressed=ready=false}
 hide()
 function track(f:Frame,id:number,to:T.Vector3,d:number){
  if(id!==index){index=id;ready=miss=false;burst=0}
  if(id===17||d<2.6||seen.has(id)&&burst<=0){hide();return 1}
  // Use last frame's displayed cue. Firing before it opens spends this attempt.
  if((pressed||f.skip)&&!miss&&!seen.has(id)){
   if(ready){seen.add(id);burst=.58;chain++;w.sound('rush');w.sound('chime',id%2?.34:-.34)}
   else{miss=true;chain=0;w.sound('click')}
  }
  pressed=false
  const gap=d-1.89
  const centre=id===0?1.31:3.74+.68*Math.sin(id*2.35)
  const width=w.mild||w.reduced?2.16:Math.max(1.19,1.92-id*.045)
  ready=!miss&&!seen.has(id)&&gap<=centre+width&&gap>=Math.max(.69,centre-width)
  const hit=burst>0
  if(!hit&&(miss||gap<centre-width)){hide();return 1}
  node.visible=!w.reduced||!hit
  node.position.copy(to);node.lookAt(w.pos);node.translateZ(Math.min(1.24,gap*.18))
  const stretch=hit?1+(.58-burst)*6:1
  node.scale.setScalar(stretch)
  fins.rotation.z=w.reduced?0:f.time*(hit?3:.56)
  material.color.setHex(hit?0xffd067:ready?0x42ff9d:0x72cfff)
  material.opacity=hit?burst*1.6:ready?.95:.53
  if(button){
   button.hidden=false
   const words=hit?'✦ × '+chain:(ready?'◆ ':'◇ ')+label+(w.touch?'':'  ␣')
   if(last!==words){
    button.textContent=last=words
    button.style.background=hit?'#ffcd68':ready?'#60ffb7':'#011812ef'
    button.style.color=ready||hit?'#03241d':'#a8eafd'
   }
  }
  burst=Math.max(0,burst-f.dt)
  return hit&&!w.reduced?2.85:1
 }
 return {track,hide,
  bank(id:number){if(!seen.has(id))chain=0;hide()},
  badge:()=>seen.size?'   ✦ '+seen.size+'/17'+(chain>1?' ×'+chain:''):'',
  saved:()=>seen.size?{rings:[...seen],chain}:{},
  dispose(){button?.remove()}
 }
}
