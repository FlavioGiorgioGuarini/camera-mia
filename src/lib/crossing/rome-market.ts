import * as T from 'three'
import {aisle,groceries} from './rome-basket'
import {prng,pi,tau,sign,vec,halo,type Art} from './rome-art'
import {printMap} from './rome-pantry'

export function fixtures(a:Art,g:T.Group){
  const box=a.box.bind(a),rnd=prng(562)
  box(g,0x304341,0,1.9,6.2,12,4,.2)
  box(g,0x263336,0,3.8,0,12,.1,12.5,0,'stone')
  for(let k=-6;k<=6;k++){
    box(g,0x121f21,k,3.72,0,.029,.041,12.2)
    box(g,0x121f21,0,3.72,k,12.2,.041,.03)
  }
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)a.rod(g,vec(s*(4.42+i*.082),3.48,-6.14),vec(s*(4.42+i*.082),3.48,6.12),.052,i===3?0x562e1e:0x212425,'iron')
    box(g,0x142324,s*1.89,.448,-4.76,.73,.96,.78)
    box(g,0x748e85,s*1.89,.964,-4.76,.78,.093,.82)
    box(g,0x182424,s*1.89,1.219,-4.76,.36,.49,.33)
    box(g,0x11151a,s*1.89,1.538,-4.76,.719,.542,.173,0,'matte',-.19)
    sign(g,s<0?'03 : 17':'CASSA',s*1.89,1.552,-4.586,.623,.191,'#71c6a9','#142c21')
    for(let j=0;j<4;j++)box(g,0x73898d,s*1.89,.434+j*.081,-4.36,.42,.028,.023)
    for(let j=0;j<3;j++)box(g,0x391317,s*(3.28+j*.49),.335,-4.93,.36,.67,.59)
  }
  for(let i=-6;i<6;i++)for(let j=-6;j<6;j++)box(g,(i+j)%2?0x476761:0x91a59a,i+.5,-.06,j+.5,.987,.12,.987,0,'wet')
  for(const s of [-1,1]){
    box(g,0x0e2830,6*s,1.9,0,.2,4,12.5)
    for(let i=-5;i<=5;i++){
      box(g,0x142627,s*5.58,1.3,i,.8,2.6,.96)
      box(g,0x34635f,s*5.19,1.3,i,.04,2.37,.85,0,'iron')
      box(g,0x8afce4,s*5.14,2.4,i,.04,.05,.79,0,'light')
      for(let j=0;j<5;j++){
        box(g,0xc0c8b9,s*5.08,.32+j*.4,i,.27,.03,.87)
        for(let l=-2;l<=2;l++)a.put(g,'round',[0xc54c23,0x71a47b,0xe4c89e,0x45736d][Math.floor(rnd()*4)],s*5.06,.49+j*.4,i+l*.154,.109,.29,.109,0,'iron')
      }
    }
    for(let i=0;i<5;i++){
      box(g,0x354041,s*2.7,3.63,i*2.5-5,.38,.15,1.95)
      box(g,i===2&&s<0?0x518c89:0xe6fff6,s*2.7,3.53,i*2.5-5,.29,.04,1.8,0,'light')
    }
    const l=new T.PointLight(s<0?0x7affd7:0xffdcb7,19,10,1.8);l.position.set(s*2.6,3,-.6);g.add(l)
    box(g,0x0b161b,s*3.48,1.36,-5.7,3.55,2.7,.45)
    box(g,0x13292d,s*3.76,1.94,-6.18,4.52,4,.19)
    sign(g,s<0?'深夜 24 • NIGHT':'ROMA • 03 17',s*3.42,2.4,-5.44,2.8,.4,'#ffb9a2','#461722')
    for(let k=0;k<8;k++)box(g,0x274947,s*3.5,.25+k*.25,-5.4,3.3,.19,.1)
  }

  box(g,0x162224,0,3.29,-6.16,3.16,1.28,.19)
  sign(g,'出口    •    USCITA',0,3.04,-6.05,3.2,.58,'#baffdf','#144036')
  for(const [i,p] of groceries.entries()){
    const x=aisle(i)
    box(g,0x25383d,x,.45,0,1.8,.9,3.3)
    box(g,0x597369,x,.94,0,1.96,.11,3.42,0,'stone')
    for(const dir of [-1,1]){
      box(g,0x122127,x+dir*.932,.51,0,.061,.793,3.25)
      box(g,0x9aa79b,x+dir*.904,.73,0,.025,.18,3.25)
      box(g,0x4b5651,x+dir*.906,.96,0,.027,.059,3.31)
      box(g,0x192621,x+dir*.932,.26,0,.062,.032,3.24)
    }
    for(let j=-4;j<=4;j++)box(g,0x273c39,x+j*.214,.201,1.654,.146,.094,.021)
    for(let j=-2;j<=2;j++)box(g,0xc0ad8e,x+j*.379,.914,1.726,.228,.076,.021)
    box(g,0x132122,x,2.573,.06,2.34,.604,.102)
    box(g,p.ink,x,.7,1.66,1.78,.12,.03,0,'light')

    const tag=aislePrint(i)
    for(const dir of [-1,1]){
     const signboard=new T.Mesh(new T.PlaneGeometry(2.26,.526),tag)
     signboard.position.set(x,2.57,.06+dir*.057)
     if(dir<0)signboard.rotation.y=pi
     g.add(signboard)
     const end=new T.Mesh(new T.PlaneGeometry(1.47,.344),tag)
     end.position.set(x,.461,1.67*dir);if(dir<0)end.rotation.y=pi
     g.add(end)
     a.rod(g,vec(x+dir*.88,2.8,.12),vec(x+dir*.88,3.78,.12),.018,0x647679)
     a.put(g,'pool',0x050c0f,x,.005,dir*1.52,3.68,1,1.93,0,'shade')
     a.put(g,'pool',p.ink,x,.006,dir*1.686,2.4,1,1.67,0,'sheen')
    }
    for(let k=0;k<8;k++)box(g,0x424f49,x-.864+k*.247,.996,0,.009,.003,3.25)
    for(let k=-4;k<=4;k++)box(g,0x132323,x+k*.21,.156,1.654,.159,.059,.022)
    halo(g,p.ink,x,.815,1.79,1.5,.6,.154)
  }
  refrigerate(a,g)
}
function aislePrint(i:number){
 const item=groceries[i]
 const map=printMap(960,224,c=>{
  c.fillStyle=item.dark;c.fillRect(0,0,960,224)
  c.fillStyle=item.color;c.fillRect(0,0,206,224)
  c.strokeStyle=item.light;c.lineWidth=3;c.strokeRect(7,7,946,210)
  c.fillStyle=item.light;c.font='900 130px system-ui';c.textAlign='center';c.textBaseline='middle'
  c.fillText(item.mark,102,108,151)
  c.fillStyle='#fffbdb';c.font='900 111px system-ui';c.fillText(item.word,499,100,515)
  c.fillStyle=item.light;c.font='600 25px monospace';c.fillText('0'+(i+1)+'   /   03:17   •   ROMA',499,181,530)
  c.beginPath();c.arc(855,112,65,0,tau);c.fillStyle='#f8b167';c.fill();c.stroke()
  c.fillStyle='#602722';c.font='900 78px system-ui';c.fillText('1',855,111)
 })
 return new T.MeshBasicMaterial({map})
}
// A single printed material for the refrigerated wall. The glass has
// condensation along the seals and long, broken reflections of the lights.
function refrigerate(a:Art,g:T.Group){
 const map=printMap(256,640,c=>{
  const r=prng(8281)
  c.fillStyle='#0a1e230d';c.fillRect(0,0,256,640)
  const mist=c.createLinearGradient(0,0,247,0)
  mist.addColorStop(0,'#cfffff6c');mist.addColorStop(.14,'#dcfff710')
  mist.addColorStop(.76,'#badfd900');mist.addColorStop(1,'#befff463')
  c.fillStyle=mist;c.fillRect(0,0,256,640)
  c.fillStyle='#9dc2c637'
  for(let i=0;i<1640;i++){
   const x=r()*256,y=r()*640
   if(x>30&&x<220&&r()<.86)continue
   c.fillRect(x,y,1+r()*3,1+r()**4*28)
  }
  c.save();c.transform(1,0,-.31,1,0,0);c.fillStyle='#e3fff322'
  for(const x of [217,253,394])c.fillRect(x,0,x===217?31:9,640)
  c.restore()
 })
 const glass=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.63})
 const geo=new T.PlaneGeometry(.92,2.17)
 for(const dir of [-1,1]){
  const panel=new T.InstancedMesh(geo,glass,11),p=new T.Object3D()
  p.rotation.y=-dir*pi/2
  for(let i=-5;i<=5;i++){
   p.position.set(dir*4.925,1.367,i);p.updateMatrix();panel.setMatrixAt(i+5,p.matrix)
   a.box(g,0x192423,dir*4.897,1.31,i-.46,.08,2.57,.048,0,'iron')
   a.box(g,0x8eafa1,dir*4.836,1.37,i-.394,.032,.58,.033,0,'iron')
   a.box(g,0xacffe1,dir*4.919,2.361,i,.036,.027,.88,0,'light')
   a.put(g,'pool',0x50e2da,dir*4.89,.01,i,2.33,1,2.53,0,'sheen')
   for(let j=0;j<5;j++){
    const y=.32+.4*j
    a.box(g,0x143439,dir*4.941,y,i,.027,.043,.9)
    for(let k=-2;k<=2;k++){
     const x=dir*5.06,z=i+k*.154,tone=[0x963622,0x176449,0xf4ddae,0x63303c,0x161b23][(k+j*3+i+50)%5]
     a.put(g,'round',tone,x,y+.155,z,.116,.127,.116)
     a.put(g,'round',0xf3ebc5,x,y+.229,z,.115,.013,.115)
     a.put(g,'round',0xa2b4a1,x,y+.318,z,.068,.036,.068,0,'iron')
     if(k%2===0)a.box(g,0xe2c685,dir*4.92,y,i+k*.154,.016,.034,.1)
    }
   }
  }
  g.add(panel)
 }
 // Missing diffuser and a few exposed filaments over the tills.
 for(const x of [-2.7,2.7])for(let i=-2;i<=2;i++){
  a.box(g,0x283739,x,3.495,i*2.5,.021,.036,1.8)
  for(const z of [-.84,.84])a.box(g,0x354548,x,3.497,i*2.5+z,.34,.057,.039)
  halo(g,x<0?0x8affda:0xffe9bd,x,3.457,i*2.5,2.58,1.13,.14)
 }
}
