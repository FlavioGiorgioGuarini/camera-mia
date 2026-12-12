import * as T from 'three'
import {flex,parts} from './fittings.ts'

// A scissor arm, with a swivelling pedestal and a levelling wrist. The lower
// clamp is fixed to the shelf. The cable is one moving tube through the clips.
export function microphone(root:T.Group,lite:boolean){
 const {mesh,pivot,panel,disc,ring,curve}=parts(lite)
 const half=Math.PI*.5,full=Math.PI*2
 const paint=(color:number,roughness:number,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const iron=paint(0x19191c,.39,.39),felt=paint(0x101014,.89),rubber=paint(0x060609,.54)
 const steel=paint(0x9a9896,.29,.7),dark=paint(0x333237,.37,.45),cord=paint(0xad1212,.46)
 const gold=paint(0xd0a157,.38,.55),black=paint(0x08070b,.45)
 const base=pivot(root),lo=pivot(base),hi=pivot(lo,0,.448),wrist=pivot(hi,0,.41)
 const balance=pivot(wrist,-.054,-.009,.005),mic=pivot(balance)
 // A millimetre-scale relief pattern survives reduction through mip filtering.
 function weave(repeat:number,y:number,meshColor:number,gloss:number){
  const tile=document.createElement('canvas');tile.width=tile.height=32
  const ctx=tile.getContext('2d')!
  ctx.fillStyle='#25262b';ctx.fillRect(0,0,32,32)
  for(const sign of [-1,1])for(let i=-1;i<=1;i++){
   ctx.beginPath();ctx.moveTo(i*32,0);ctx.lineTo((i+sign)*32,32)
   for(const [width,col] of [[8,'#676866'],[5,'#c7c7c9'],[2,'#eeefef']] as const){
    ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke()
   }
  }
  const map=new T.CanvasTexture(tile);map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(repeat,y);map.anisotropy=lite?1:4
  const m=paint(meshColor,gloss,.12)
  m.map=map
  if(!lite){m.bumpMap=map;m.bumpScale=.00023}
  return m
 }
 const braid=weave(86,28,0x53545b,.49)
 const wrap=weave(23,180,0x202024,.87)
 const decal=document.createElement('canvas');decal.width=512;decal.height=128
 const ctx=decal.getContext('2d')!
 ctx.font='900 117px Arial,sans-serif';ctx.fillStyle='#f9f4e7';ctx.textAlign='center'
 ctx.fillText('RØDE',256,105)
 const logo=new T.CanvasTexture(decal);logo.colorSpace=T.SRGBColorSpace;logo.anisotropy=4
 const silk=new T.MeshStandardMaterial({map:logo,roughness:.72,alphaTest:.47})
 // A double-lipped seat with a pivot bolt, screw shoe and sliding handle.
 panel(root,iron,0,-.0215,-.047,.048,.015,.099,.004)
 panel(root,black,0,-.0285,-.061,.046,.002,.071)
 panel(root,iron,0,-.0635,-.025,.044,.086,.013,.004)
 panel(root,iron,0,-.103,-.045,.044,.01,.065,.003)
 disc(root,steel,0,-.105,-.061,.0044,.064)
 disc(root,rubber,0,-.058,-.061,.018,.007)
 disc(root,dark,0,-.069,-.061,.012,.016,.018)
 disc(root,iron,0,-.135,-.061,.008,.019)
 disc(root,steel,0,-.136,-.061,.003,.069).rotation.z=half
 for(const sign of [-1,1])disc(root,black,sign*.034,-.136,-.061,.0045,.005).rotation.z=half
 disc(root,iron,0,-.002,0,.027,.035,.017)
 disc(root,dark,0,-.011,0,.028,.002)
 function bearing(p:T.Object3D,x:number,y:number,r:number){
  disc(p,iron,x,y,0,r,.050).rotation.x=half
  for(const s of [-1,1]){
   disc(p,rubber,x,y,s*.025,r*.91,.0036).rotation.x=half
   ring(p,dark,x,y,s*.027,r*.81,.00085)
   disc(p,steel,x,y,s*.0275,r*.25,.0034).rotation.x=half
   disc(p,black,x,y,s*.029,r*.108,.001).rotation.x=half
  }
 }
 function sleeve(p:T.Object3D,len:number,upper:boolean){
  const start=upper?.047:.046,end=upper?.331:len-.041
  bearing(p,0,0,.0325)
  for(const i of [-1,1])panel(p,iron,i*.013,len/2,0,.012,len-.012,.028,.003)
  panel(p,wrap,0,(start+end)/2,0,.049,end-start,.043,.008)
  panel(p,black,-.0237,(start+end)/2,-.003,.002,end-start-.006,.003)
  for(const y of [start,end]){
   panel(p,iron,0,y,0,.05,.009,.044,.004)
   panel(p,dark,0,y+.004,0,.05,.0014,.044)
  }
  const label=mesh(p,new T.PlaneGeometry(.091,.027),silk,0,upper?.26:.307,.02175)
  label.rotation.z=upper?-half:half
  for(const y of upper?[.076,.267,.322]:[.066,.252,.382]){
   panel(p,rubber,.023,y,.006,.015,.013,.031,.003)
   panel(p,dark,.029,y,.014,.013,.011,.014,.003)
   panel(p,rubber,.031,y,.014,.002,.005,.015)
  }
 }
 sleeve(lo,.448,false);sleeve(hi,.41,true)
 bearing(wrist,0,0,.026)
 disc(wrist,steel,-.029,-.004,0,.008,.056).rotation.z=half
 disc(wrist,rubber,-.049,-.004,.003,.013,.016).rotation.z=half
 mic.rotation.z=1.48
 // Centre of the capsule and three sprung bands inside the yoke.
 const head=pivot(mic,0,.098,0)
 disc(head,iron,0,-.025,0,.026,.13,.0255)
 disc(head,dark,0,-.085,0,.0265,.006)
 disc(head,black,0,-.076,0,.0262,.002)
 disc(head,black,0,.051,0,.0235,.077)
 disc(head,braid,0,.053,0,.0258,.072)
 disc(head,dark,0,.090,0,.0255,.005,.022)
 disc(head,braid,0,.0924,0,.0218,.0016)
 disc(head,iron,0,.0165,0,.0266,.0045)
 for(const x of [-.025,.025])panel(head,iron,x,.054,0,.0018,.072,.003)
 disc(head,gold,0,.002,.0255,.0029,.0017).rotation.x=half
 for(const y of [-.066,-.018]){
  ring(head,black,0,y,0,.028,.0035).rotation.x=half
  ring(head,iron,0,y,0,.058,.0023).rotation.x=half
 }
 for(let i=0;i<8;i++){
  const a=i/8*full,dx=Math.sin(a),dz=Math.cos(a)
  disc(head,iron,.058*dx,-.042,.058*dz,.0017,.057)
  for(const s of [-1,1]){
   const b=a+s*.49
   curve(head,rubber,[[dx*.058,-.067,dz*.058],[Math.sin(b)*.029,-.042,Math.cos(b)*.029],[dx*.058,-.016,dz*.058]],.00124,true)
  }
 }
 // Balanced cradle meets the hinge at a rigid U bracket below the body.
 curve(head,iron,[[0,-.05,-.058],[0,-.08,-.061],[0,-.098,-.047],[0,-.098,0]],.005)
 for(const s of [-1,1])curve(head,iron,[[.045*s,-.067,-.036],[.036*s,-.094,-.028],[0,-.098,-.023]],.0033)
 disc(head,dark,0,-.096,0,.014,.016)
 disc(head,iron,0,-.124,0,.0105,.047)
 disc(head,steel,0,-.113,0,.0108,.004)
 disc(head,rubber,0,-.149,0,.0108,.024,.008)
 for(let i=0;i<4;i++)disc(head,iron,0,-.143-.004*i,0,.0106-.00065*i,.0014)
 // The screen faces across the mic's diaphragm. Its arm is anchored to the cage.
 const veil=weave(115,115,0x15151c,.97)
 Object.assign(veil,{transparent:true,opacity:.76,depthWrite:false,side:T.DoubleSide})
 const filter=pivot(head,0,.045,.128)
 ring(filter,iron,0,0,0,.078,.0035)
 ring(filter,black,0,0,.001,.074,.0018)
 mesh(filter,new T.CircleGeometry(.076,lite?36:72),veil)
 curve(head,iron,[[0,-.043,.058],[0,-.055,.071],[0,-.055,.11],[0,-.049,.128],[0,-.031,.128]],.0035)
 panel(filter,iron,0,-.077,0,.021,.013,.014,.003)
 disc(filter,dark,0,-.09,0,.0078,.015)
 // Red XLR. The last three guide points ride on the swivelling connector.
 const lead=flex(root,cord,.0039,lite,[
  [root,.003,.010,.019],[root,.024,.013,.022],
  [lo,.029,.066,.014],[lo,.029,.252,.014],[lo,.029,.382,.014],
  [lo,.037,.433,.015],[lo,.034,.466,.016],[hi,.034,.012,.014],
  [hi,.029,.076,.014],[hi,.029,.267,.014],[hi,.029,.322,.014],
  [hi,.034,.393,.012],[wrist,-.018,.034,.017],
  [head,.014,-.186,.003],[head,0,-.179,0],[head,0,-.154,0]
 ])
 let last=-1
 function pose(extension:number){
  if(extension===last)return
  last=extension
  base.rotation.y=.087+.57*extension
  lo.rotation.z=-.348+.245*extension
  const angle=1.135+.174*extension
  hi.rotation.z=angle-lo.rotation.z
  wrist.rotation.z=-angle
  balance.rotation.y=-1.047-.19*extension
  balance.rotation.x=.033-.12*extension
  lead.update()
 }
 pose(0)
 return {pose,moving:[base,lo,hi,wrist,balance,lead.wire],head}
}
