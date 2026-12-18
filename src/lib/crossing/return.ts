import {award} from '../awards-game'
import {visitors} from './visitors'
import * as T from 'three'
import {planet,stars,sky,ship,group,shape,line,flare,mesh,put,neon,pigment,tau,V,ease,limit} from './orbit'
import type {World,Frame} from './api'
import {bariMap} from './bari-map'
import {copy} from './beyond'

export async function create(w:World,resume?:{land?:boolean;earth?:boolean}){
 const {scene,camera:c}=w,t=copy(w.lang)
 const space=group(scene),town=group(scene),attic=group(space)
 const map=await bariMap(town,w.high)
 const a=map.route[0],view=sky(scene,town),fog=scene.fog
 scene.fog=null;scene.background=new T.Color(0x030618)
 town.visible=false
 c.far=2450;c.updateProjectionMatrix()
 stars(space,w.high)
 const earth=planet(space,false,w.high);earth.sphere.position.set(0,0,-133);earth.split(1)
 const sun=put(space,new T.DirectionalLight(0xffead8,3),15,8,7)
 put(space,new T.HemisphereLight(0xb9c9ff,0xd58455,.51))
 flare(space,0xb7d2ff,72,48,-217,158)
 const black=ship(space);black.position.set(53,0,-112)
 const shell=pigment(0x222632,.44),silver=pigment(0x74777b,.29),eye=pigment(0x080c10,.39,.09),led=neon(0x84f6ff)
 const arch=mesh(attic,new T.TorusGeometry(3.43,.17,12,120),shell,0,0,-3.9)
 arch.scale.x=1.8
 for(const s of [-1,1]){
  line(attic,shell,.14,[[s*4,-3.2,-4],[s*4.3,1,-4],[s*2.7,3.8,-4]])
  const dash=shape(attic,shell,s*2.28,-1.62,-2.14,3.14,1.52,1.4,true);dash.rotation.y=-s*.48
  for(let j=0;j<21;j++)shape(dash,j%4?led:eye,-.38+.039*j,.507,Math.cos(j*2.5)*.17,.022,.005,.08,true)
 }
 const grey=await visitors()
 const hosts=[-1,1].map(s=>{
  const host=grey.actor(attic,s>0?0xc1bcb4:0xacaabf,false,s*.94)
  host.g.scale.setScalar(.91+s*.028)
  return {...host,s}
 })
 put(attic,new T.PointLight(0x8ab2f7,7,5),0,.41,.13)
 const crack=flare(space,0xff682c,0,0,-82,28)
 crack.scale.set(27,128,1)
 const rings=Array.from({length:7},(_,i)=>mesh(space,new T.TorusGeometry(2,.032,5,50),i%2?led:silver))
 const start=resume?.land?3:resume?.earth?2:0
 let phase=start,time=0,charge=0,side=0,count=0,dodges=0,started=false
 w.cinematic=true
 const change=(n:number)=>{
  time=0;phase=n;started=false
  if(n===2)w.checkpoint({earth:true})
  if(n===3)w.checkpoint({land:true})
 }
 w.music(start===3?'adriatic':'repair')
 return {tick(f:Frame){
  time+=f.dt
  const enter=!started;started=true
  w.driving=phase===1
  if(phase<=2){
   if(enter&&phase!==1)w.line(phase===0?'save':'home',5)
   const portrait=c.aspect<1
   const frame=portrait?2.16:.32
   c.position.set(0,0,frame);c.lookAt(0,0,-10)
   earth.sphere.position.z=-133-(portrait?68:0)+(phase===2?time*.6:0)
   earth.sphere.rotation.z=.13
   black.rotation.y=f.time*.88
   black.position.z=-45;black.position.x=phase===1?ease(time,0,8)*-61+34:27
   black.position.y=8+Math.sin(time)*2;black.scale.setScalar(phase===1?3.5:1.55)
   hosts.forEach(({animate,g,s},i)=>{
    g.position.set(s*(portrait?1.03:1.55),-2.17,-2.36)
    const turn=-s*(.53+(phase===1?1.54:.175*Math.sin(f.time+i)))
    g.rotation.y=turn
    animate(f.time+i*1.72,0,w.audio?.face?.(i===0?'greyA':'greyB'),-s*.18)
   })
   rings.forEach((g,i)=>{
    g.visible=phase===1
    const u=(f.time*.59+i/7)%1
    g.position.set(Math.sin(i*2.1)*12-side*4,2*Math.cos(i),-73+u*66)
    g.scale.setScalar(1+u*4)
   })
   if(phase===0){
    w.hud(t[0],t[1])
    if(time>=6||f.pressed||f.skip){w.line('',0);change(1)}
   }else if(phase===1){
    const dir=[1,-1,1,-1][count]
    side=limit(side+f.dt*f.right*2.26,-1,1)
    if(!w.reduced)c.rotateZ(-.13*side)
    const span=w.mild?3.7:2.63
    w.hud(t[1]+' · '+(count+1)+'/4',(dir>0?'→':'←')+'   '+Math.max(0,span-time).toFixed(1)+' s')
    if(time>=span){
     if(side*dir<.22){w.hurt(w.mild?130:328);w.sound('impact')}
     else{
      w.sound('rush',dir)
      if(w.hp>0)award('evade',++dodges)
     }
     time=0
     if(++count===4)change(2)
    }
   }else{
    black.visible=false
    charge=limit(charge+f.dt*(f.use?.63:-.21),0,1)
    earth.split(1-ease(charge,0,1));crack.material.opacity=1-charge
    w.hud(t[2],Math.floor(charge*100)+' %',t[3])
    if(charge>=1){change(3);w.sound('chime');w.music('adriatic')}
   }
  }else if(phase===3){
   if(enter){w.line('echo',5);w.music('adriatic')}
   const dive=ease(time,0,4.52)
   earth.split(0);crack.visible=false;attic.visible=black.visible=false
   earth.sphere.position.z=-133+dive*82
   earth.sphere.rotation.y=.4+dive*.84
   sun.position.x=10+dive*12
   c.position.set(0,0,0);c.lookAt(0,0,-1)
   if(time>4.5||f.skip)change(4)
   w.hud(t[4],'41°08′ N  ·  16°52′ E')
  }else{
   if(enter){space.visible=false;town.visible=true;scene.fog=fog}
   const d=ease(time,0,12.6),h=1-(1-d)**2.82
   c.position.set(-180+(a.x+180)*h,1.72+173*(1-d)**1.39,-150+(a.z+150)*h)
   view.sky.position.copy(c.position)
   c.lookAt(-14,8*d,-14)
   w.hud('Bari  /  '+t[4],'Piazza San Nicola · '+Math.round(c.position.y)+' m')
   if(time>13.33||f.skip)w.done()
  }
 }}
}
