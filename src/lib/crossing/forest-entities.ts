import {roots,sheaths} from './forest-grip'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {vec,TAU,ceramic,seed,group,mesh,halo,paint} from './forest-land'

const scraps=[
  ['Bari','Il filo sotto il tavolo','A wire under the table'],
  ['VISIONOIR','Disegnare uno spazio','Drawing a space'],
  ['León','Un nodo con tre anelli','A knot of three rings'],
  ['Roma','La voce del vulcano','The voice of the volcano'],
  ['León','Cinque giorni lontano','Five days away'],
  ['170 BPM','Tenere il tempo','Keeping time'],
  ['NOCTURNE','Oltre una porta','Beyond a door'],
  ['CAMERA MIA','Dove sono adesso?','Where am I now?']
]
export function paper(i:number,it:boolean){
  const rand=seed(733+i)
  const map=paint(512,p=>{
    p.fillStyle='#efe4c8'
    p.fillRect(0,0,512,512)
    for(let n=0;n<9600;n++){
      p.fillStyle=rand()<.4?'#211d1a26':'#8f634417'
      p.fillRect(rand()*512,rand()*512,rand()*2.2,rand()*3.2)
    }
    const scratch=(...a:number[])=>{
      for(let j=0;j<2;j++){
        p.beginPath()
        p.strokeStyle=j?'#271819d9':'#5c32299f'
        p.lineWidth=j?2.3:4
        for(let l=0;l<a.length-2;l+=2){
          const x=a[l],y=a[l+1],dx=a[l+2]-x,dy=a[l+3]-y
          const n=Math.max(2,Math.round(Math.hypot(dx,dy)/13))
          for(let k=0;k<=n;k++)p.lineTo(x+k/n*dx+rand()*2,y+k/n*dy+rand()*2)
        }
        p.stroke()
      }
    }
    const ring=(x:number,y:number,r:number,b=r)=>{
      const a=[]
      for(let j=0;j<43;j++)a.push(x+r*Math.sin(j/41*TAU),y+b*Math.cos(j/41*TAU))
      scratch(...a)
    }
    p.fillStyle='#512d25'
    p.font='bold 34px Georgia, serif'
    p.fillText(scraps[i][0],34,69)
    p.font='26px monospace'
    p.fillText('0'+(i+1)+' / 08',360,67)
    p.font='italic 29px Georgia,serif'
    p.fillText(scraps[i][it?1:2],37,463,436)
    scratch(28,92,478,89)
    switch(i){
      case 0:
        scratch(64,268,450,266,451,372,440,374,439,279,78,278,76,377,65,377,64,268)
        scratch(160,129,344,133,343,234,159,236,160,129,175,148,326,147,326,215,179,211,175,148)
        scratch(243,235,243,256,211,261,288,261,264,257,264,235)
        for(const x of [115,391]){ring(x,224,20);ring(x,182,10);scratch(x-30,158,x+29,158,x+29,258,x-30,258,x-30,158)}
        scratch(195,237,182,333,252,385,279,342,251,328,221,377,370,392,374,248)
        break
      case 1:
        for(let n=0;n<7;n++)scratch(82+5*n,123,246+4*n,388,424+4*n,130,363,143,249,302,149,137,82+5*n,123)
        ring(254,222,127,99);ring(255,215,38);ring(255,216,12)
        break
      case 2:
        for(let n=0;n<4;n++)ring(256,257,126+n*3)
        for(let j=0;j<3;j++){
          p.save();p.translate(256,256);p.rotate(TAU*j/3)
          ring(0,-35,44,74);ring(0,-35,35,66)
          p.restore()
        }
        break
      case 3:
        scratch(68,203,177,154,219,182,239,163,286,178,326,145,438,216)
        scratch(88,236,418,231,421,367,92,372,88,236)
        ring(171,299,38);ring(344,298,38)
        for(let j=0;j<80;j++){
          const x=j*4+100
          scratch(x,299,x,299+(rand()-.5)*Math.sin(j*.29)*93)
        }
        break
      case 4:
        scratch(60,369,68,181,97,126,133,182,135,229,247,146,365,228,367,177,397,121,424,173,438,372,60,369)
        for(const x of [99,395])for(let n=0;n<4;n++)scratch(x-15,182+39*n,x-12,203+39*n,x+13,203+39*n,x+15,182+39*n,x-15,182+39*n)
        ring(249,231,42);ring(249,231,28)
        scratch(193,370,194,327,246,287,302,327,306,372)
        p.font='19px monospace';p.fillText('29 VI – 03 VII 2026',140,413)
        break
      case 5:
        for(let n=0;n<8;n++)for(let m=0;m<8;m++){
          const x=121+35*n,y=129+34*m
          scratch(x,y,x+26,y,x+26,y+26,x,y+26,x,y)
          if((n+m*13)%5===0)for(let k=0;k<8;k++)scratch(x+3*k,y,x+3*k,y+25)
        }
        break
      case 6:
        for(let k=0;k<7;k++){
          const d=k*14
          scratch(91+d,384-d,91+d,124+d,412-d,124+d,412-d,384-d,91+d,384-d)
        }
        ring(250,258,54,24);ring(251,258,19)
        break
      default:
        for(let n=0;n<40;n++){
          const x=85+rand()*330
          scratch(x,382,x+35*(rand()-.5),169+rand()*180,x-52*rand(),139+42*rand())
        }
        ring(248,215,120,54);ring(248,215,39);ring(248,215,9)
    }
    p.fillStyle='#63181358'
    for(let j=0;j<8;j++){
      p.beginPath()
      p.arc(rand()*98+395,rand()*104+346,3+rand()*13,0,TAU)
      p.fill()
    }
  })
  const g=new T.PlaneGeometry(.53,.69,15,12),points=g.getAttribute('position')
  for(let j=0;j<points.count;j++){
    const x=points.getX(j),y=points.getY(j)
    points.setZ(j,.009*Math.cos(x*16)+.006*Math.sin(y*31+x*10)+.002*rand())
    if(Math.abs(x)>.26||Math.abs(y)>.34)points.setX(j,x+.012*(rand()-.5))
  }
  g.computeVertexNormals()
  return new T.Mesh(g,new T.MeshBasicMaterial({map,side:T.DoubleSide}))
}

export function fibre(root:T.Group,glow:T.Texture,high:boolean,mild:boolean){
  // The head is a contracted cable gland. At height H ground roots touch y=0, crown y=H.
  const body=group(root),head=group(body,0,.81,.04)
  const black=ceramic(0x151619,.41,.42),flesh=ceramic(mild?0x604836:0x69190f,.18,.35)
  const ivory=ceramic(0xc0ad8e,.21,.36)
  const light=new T.MeshBasicMaterial({color:mild?0xf8d277:0xff4a29})
  const globe=new T.SphereGeometry(1,16,12)
  const torso=mesh(body,globe,black,0,.6)
  torso.scale.set(.122,.251,.105)
  const heart=mesh(body,globe,flesh,0,.623,.069)
  const slit=mesh(body,globe,light,0,.618,.13)
  slit.scale.set(.014,.093,.027)
  const skull=mesh(head,globe,black)
  skull.scale.set(.081,.109,.074)
  const ring=new T.TorusGeometry(.081,.009,5,21)
  for(let j=0;j<8;j++){
    const rib=mesh(body,ring,j%2?black:flesh,0,.481+j*.033,.024)
    rib.rotation.x=1.28+j*.028;rib.rotation.z=.35*Math.sin(j)
    rib.scale.set(1.34+.3*Math.sin(j*.5),1.34,1)
  }
  for(let j=0;j<7;j++){
    const u=j/7*TAU
    const spine=mesh(head,new T.ConeGeometry(.013,.126,5),black,.051*Math.cos(u),.102,.021*Math.sin(u))
    spine.rotation.z=.65*Math.cos(u)
    spine.rotation.x=.37*Math.sin(u)
  }
  const lamp=halo(head,glow,0xff452e,0,0,.079,.36,.63)
  const count=high?28:17,segments=high?14:10
  const bundle=sheaths(count,segments,high?10:6)
  const jacket=new T.MeshStandardMaterial({vertexColors:true,metalness:.21,roughness:.49})
  const cables=mesh(body,bundle.geo,jacket)
  cables.frustumCulled=false
  const tips=new T.InstancedMesh(new T.BoxGeometry(.018,.014,.028),flesh,count)
  tips.frustumCulled=false
  body.add(tips)
  // The cut fibre ends send a returning pulse along different cables in sequence.
  // A forked ganglion hangs off one shoulder and opens when the bundle reaches.
  const ganglion=group(body,-.066,.678,.004)
  const glass=new T.MeshBasicMaterial({color:mild?0xa9d0ce:0xff784d})
  const fibreTips=new T.InstancedMesh(new T.CylinderGeometry(.8,1,1.05,5),glass,count*2)
  fibreTips.frustumCulled=false
  body.add(fibreTips)
  const feelers=new T.InstancedMesh(new T.ConeGeometry(.006,.078,5),black,13)
  const capillaries=new T.InstancedMesh(new T.SphereGeometry(.0057,6,5),glass,13)
  ganglion.add(feelers,capillaries)
  const spindle=new T.Object3D()
  for(let i=0;i<13;i++){
    const u=i/12
    spindle.position.set(-.067-.11*Math.sin(u*2.35),.059+.13*u,.094*Math.cos(u*2.61))
    spindle.rotation.set(u-.5,-u,1.38-u*.97)
    spindle.scale.set(1,1.08+.5*Math.sin(i),1)
    spindle.updateMatrix()
    feelers.setMatrixAt(i,spindle.matrix)
    spindle.translateY(.034*spindle.scale.y)
    spindle.updateMatrix()
    capillaries.setMatrixAt(i,spindle.matrix)
    const thread=new T.CatmullRomCurve3([
      vec(0,-.045,.012),vec(-.073,-.018+.046*u,.051*Math.cos(u*3.4)),
      vec(-.104,.092+.109*u,.046*Math.cos(u*2.8)),spindle.position.clone()
    ])
    mesh(ganglion,new T.TubeGeometry(thread,12,.0037,5),i%4?black:flesh)
  }
  // Wet insulating sheaths, a fibrous collar and a diaphragm made of severed
  // filaments. One draw call per rigid material, one rotating group for the iris.
  const coating=paint(256,c=>{
    c.fillStyle='#b9b1aa';c.fillRect(0,0,256,256)
    const rng=seed(1277)
    for(let i=0;i<640;i++){
      const x=rng()*256,y=rng()*256
      c.fillStyle=i%4?'#503a2e33':'#f0ebe540'
      c.fillRect(x,y,.4+rng()*1.34,2+rng()*19)
    }
  })
  coating.wrapT=T.RepeatWrapping
  jacket.bumpMap=coating;jacket.bumpScale=.0018
  black.bumpMap=flesh.bumpMap=coating;black.bumpScale=.002;flesh.bumpScale=.003
  const iris=group(head,0,-.013,.071)
  const pupil=mesh(iris,globe,light,0,0,.011)
  const throat=mesh(iris,new T.TorusGeometry(.046,.012,8,32),flesh)
  throat.scale.y=1.28
  const bladeCount=high?27:16
  const teeth=new T.InstancedMesh(new T.ConeGeometry(.004,.042,6),ivory,bladeCount)
  iris.add(teeth)
  const temp=new T.Object3D()
  const gland=new T.InstancedMesh(new T.TorusGeometry(.049,.004,6,36),black,5)
  iris.add(gland)
  for(let j=0;j<5;j++){
    temp.position.set(0,0,j*.003-.011);temp.scale.setScalar(1.38-j*.071)
    temp.scale.y*=1.22;temp.rotation.z=j*.39;temp.updateMatrix();gland.setMatrixAt(j,temp.matrix)
  }
  const filaments:T.BufferGeometry[]=[]
  for(let j=0;j<(high?40:19);j++){
    const s=j%2?1:-1,a=j*.142,off=(j%7)*.006
    const path=new T.CatmullRomCurve3([
      vec(.014*s,.84+off,-.015),
      vec((.085+off)*s,.782,.046*Math.sin(a)),
      vec((.101+.068*Math.cos(a))*s,.718-off,.092*Math.sin(a)+.045),
      vec(.082*s,.615-off,.094),
      vec(.047*s,.495-off,.085*Math.cos(a)),
      vec(.15*s,.41-off,.074*Math.sin(a))
    ])
    filaments.push(new T.TubeGeometry(path,high?26:15,.0028+off*.073,5))
  }
  mesh(body,mergeGeometries(filaments),black);filaments.forEach(g=>g.dispose())
  const stepRoots=roots()
  const lead=new T.Vector3(),trailVelocity=new T.Vector3(),lastPosition=new T.Vector3()
  let velocityReady=false,flex=0,stretched=0
  const jawSlots=new T.InstancedMesh(new T.BoxGeometry(.012,.008,.004),black,count)
  const ports=new T.InstancedMesh(new T.BoxGeometry(.008,.015,.003),ivory,count)
  jawSlots.frustumCulled=ports.frustumCulled=false;body.add(jawSlots,ports)
  const prev=vec(),next=vec(),mid=vec(),dir=vec(),size=vec(),up=vec(0,1,0)
  const q=new T.Quaternion(),m=new T.Matrix4()
  let clock=0
  function pose(dt:number,h:number,moving:boolean,attack:number,tension=0,surge=false,listen=false,distance=30,floor=(x:number,z:number)=>0,road=false,eye?:T.Vector3){
    clock+=dt*(surge?2.84:moving?1.64:listen?.12:.71)
    const pins=stepRoots(body,dt,h,moving,floor,road)
    if(!velocityReady||lastPosition.distanceTo(body.position)>h){
      lastPosition.copy(body.position);velocityReady=true;trailVelocity.set(0,0,0)
    }
    lead.subVectors(lastPosition,body.position).multiplyScalar(1/Math.max(.001,dt*h)).clampLength(0,2.1)
    trailVelocity.lerp(lead,1-Math.exp(-dt*5.2))
    lastPosition.copy(body.position)
    const co=Math.cos(body.rotation.y),si=Math.sin(body.rotation.y)
    const lagX=co*trailVelocity.x-si*trailVelocity.z,lagZ=si*trailVelocity.x+co*trailVelocity.z
    const eyeX=eye?(co*(eye.x-body.position.x)-si*(eye.z-body.position.z))/h:0
    const eyeZ=eye?(si*(eye.x-body.position.x)+co*(eye.z-body.position.z))/h:distance/h
    flex=T.MathUtils.damp(flex,surge?1:0,6,dt)
    stretched=T.MathUtils.damp(stretched,tension,9,dt)
    body.scale.setScalar(h)
    const pulse=.5+.5*Math.sin(clock*4.6)
    const tilt=.12+.33*stretched+Math.min(.73,h*.6/distance)*.66
    head.rotation.set(tilt+.098*Math.sin(clock),.21*Math.sin(clock*.64),.18+.19*Math.sin(clock*.48)-.57*stretched)
    head.position.set(.017*Math.sin(clock*1.35),.81-.089*stretched,.04+.122*stretched+.041*flex)
    iris.rotation.z=.19*Math.sin(clock)+.56*stretched
    pupil.scale.set(.008+.012*pulse,.017+.024*stretched,.014)
    for(let i=0;i<bladeCount;i++){
      const a=i*TAU/bladeCount,r=.028+.011*stretched+.003*Math.sin(clock*3+i*1.77)
      temp.position.set(r*Math.cos(a),r*Math.sin(a)*1.34,.009+(i%3)*.003)
      temp.rotation.set(-.19-.26*stretched,.13,a+Math.PI*.52+.21*Math.sin(i*3))
      temp.scale.set(1,.73+.14*Math.sin(i*16.31)+.17*stretched,1)
      temp.updateMatrix();teeth.setMatrixAt(i,temp.matrix)
    }
    teeth.instanceMatrix.needsUpdate=true
    heart.scale.set(.085+.01*pulse,.12+.03*pulse,.074)
    slit.scale.x=.009+.022*pulse
    ganglion.rotation.z=.27*pulse-.46*attack
    ganglion.rotation.y=-.17*Math.sin(clock*.84)+.52*attack
    lamp.material.opacity=.52+.4*pulse
    for(let j=0;j<count;j++){
      const leg=j<8,phase=TAU*(j%8)/8+.01*j
      const u=clock*2.2+j*3.01,bend=phase+.15*Math.sin(clock+j)*Number(moving)
      const reach=(.22+.039*(j%5))*(1+attack*.24)
      const x=leg?pins[j].x:Math.cos(bend)*reach
      const z=leg?pins[j].z:Math.sin(bend)*reach
      const y=leg?pins[j].y:.33+.23*Math.cos(.8*clock+j)
      const startY=leg?.51:.71+.039*Math.sin(j)
      const ray=Math.floor((clock*(moving?1.12:.45)+j*.371)%1*segments)
      const grip=leg?0:T.MathUtils.smoothstep(attack,.024*(j%6),.84+.025*(j%6))
      prev.set(x*.17,startY,z*.14);bundle.points[0].copy(prev)
      for(let i=1;i<=segments;i++){
        const s=i/segments,b=Math.sin(s*Math.PI),a=2*Math.PI*s+clock*.95+j
        next.set(x*s+.12*Math.cos(bend)*b+.025*Math.sin(a)*s,
          (1-s)*startY+y*s+b*(leg?.12:.17*Math.cos(j))+.028*Math.sin(a)*b,
          z*s+.13*Math.sin(bend)*b+.03*Math.cos(a)*s+(leg&&moving?.072*Math.cos(u)*s:0))
        if(leg){
          next.x-=.025*Math.sin(a)*s*s
          next.z-=(.03*Math.cos(a)+(moving?.072*Math.cos(u):0))*s*s
        }else{
          const lag=s*s*(.059+.052*Math.sin(clock*.8+j)**2)
          next.x+=lag*lagX;next.z+=lag*lagZ
          const tuck=stretched*s*(.61+.28*Math.sin(j*12))
          next.x*=1-tuck
          next.y+=tuck*.19+flex*.06*Math.sin(a-2.2*s)
          next.z-=tuck*.23
        }
        if(grip>0){
          const catchAt=grip*s*s
          next.x=T.MathUtils.lerp(next.x,x*.53,catchAt)
          next.y=T.MathUtils.lerp(next.y,1.59/h+.047*Math.sin(phase),catchAt)
          next.z=T.MathUtils.lerp(next.z,Math.max(.115,eyeZ-.69/h),catchAt)
        }
        const gap=Math.hypot(next.x-eyeX,next.z-eyeZ)
        if(eye&&gap<.57/h&&gap>1e-6&&Math.abs(next.y*h-1.6)<.7){
          next.x=eyeX+(next.x-eyeX)*.57/(gap*h);next.z=eyeZ+(next.z-eyeZ)*.57/(gap*h)
        }
        const len=dir.subVectors(next,prev).length(),r=(leg?.025:.014)*(1.14-s*.77)
        q.setFromUnitVectors(up,dir.normalize())
        mid.addVectors(next,prev).multiplyScalar(.5)
        bundle.points[i].copy(next)
        if(i-1===ray||i-1===(ray+1)%segments){
          const k=r*(i-1===ray?1.05:1.26)
          fibreTips.setMatrixAt(j*2+Number(i-1===ray),m.compose(mid,q,size.set(k,len,k)))
        }
        prev.copy(next)
      }
      bundle.sweep(j)
      temp.position.copy(prev);temp.quaternion.copy(q);temp.scale.setScalar(leg?.76:1)
      temp.rotateX(Math.PI*.5);temp.updateMatrix();tips.setMatrixAt(j,temp.matrix)
      temp.translateZ(-.015);temp.updateMatrix();jawSlots.setMatrixAt(j,temp.matrix)
      temp.translateZ(.019);temp.translateY(.004);temp.updateMatrix();ports.setMatrixAt(j,temp.matrix)
    }
    jawSlots.instanceMatrix.needsUpdate=ports.instanceMatrix.needsUpdate=true
    tips.instanceMatrix.needsUpdate=fibreTips.instanceMatrix.needsUpdate=true
  }
  cables.castShadow=skull.castShadow=torso.castShadow=true
  body.traverse(child=>{
    if(child instanceof T.Mesh&&child.material instanceof T.MeshStandardMaterial)child.receiveShadow=true
  })
  return {body,pose,comfort:(low:boolean)=>{
    flesh.color.setHex(low?0x604836:0x69190f)
    glass.color.setHex(low?0xa9d0ce:0xff784d)
    light.color.setHex(low?0xf8d277:0xff4a29)
    lamp.material.color.setHex(low?0xf4ba64:0xff452e)
  }}
}

export function stalker(scene:T.Group,glow:T.Texture,mild:boolean){
  // The Tollkeeper. The neck bows over an asymmetric coat of tar and exposed sinews.
  const b=group(scene),body=group(b,0,3.54),head=group(body,0,1.89,.38)
  const rand=seed(942)
  const skin=paint(512,p=>{
    p.fillStyle='#cec4ae';p.fillRect(0,0,512,512)
    for(let i=0;i<2400;i++){
      const x=rand()*512,y=rand()*512
      p.fillStyle=rand()<.65?'#2d181735':'#f9edd94d'
      p.fillRect(x,y,rand()*3,rand()*5)
      if(i%13===0){
        p.strokeStyle='#3526256e'
        p.beginPath();p.moveTo(x,y)
        for(let j=1;j<7;j++)p.lineTo(x+j*4+rand()*2,y+j*6+rand()*13)
        p.stroke()
      }
    }
  })
  const porcelain=ceramic(0xe4ddca,.04,.62),black=ceramic(0x171418,.14,.56)
  const rust=ceramic(mild?0x423e38:0x821b0f,.1,.32),tooth=ceramic(0xe9d9c3)
  porcelain.map=porcelain.bumpMap=skin;porcelain.bumpScale=.046
  rust.map=rust.bumpMap=skin;rust.bumpScale=.07
  black.bumpMap=skin;black.bumpScale=.12
  const ball=new T.SphereGeometry(1,15,12)
  const ellipse=(p:T.Group,m:T.Material,x:number,y:number,z:number,a:number,d:number,c:number)=>{
    const part=mesh(p,ball,m,x,y,z)
    part.scale.set(a,d,c)
    return part
  }
  function skinOf(p:T.Group,m:T.Material,levels:number[][]){
    const g=new T.LatheGeometry(levels.map(([y,r])=>new T.Vector2(r,y)),24)
    const v=g.getAttribute('position')
    for(let i=0;i<v.count;i++){
      const [y,,scale,offset]=levels[i%levels.length]
      const a=v.getX(i)
      v.setXYZ(i,a*(1+.04*Math.sin(37*a+21*y)),y,v.getZ(i)*scale+offset)
    }
    g.computeVertexNormals()
    return mesh(p,g,m)
  }
  function cord(p:T.Group,m:T.Material,r:number,points:number[][]){
    const c=new T.CatmullRomCurve3(points.map(([x,y,z])=>vec(x,y,z)))
    return mesh(p,new T.TubeGeometry(c,12,r,5),m)
  }
  skinOf(body,black,[[-.38,.22,.85,-.06],[-.06,.39,.66,-.08],[.3,.24,.71,-.09],[.56,.31,.89,-.06],[.96,.55,.86,-.07],[1.27,.64,.65,-.08],[1.45,.53,.61,-.02],[1.6,.24,.73,.02],[1.72,.17,1,.22],[1.81,.06,.94,.33]])
  skinOf(head,porcelain,[[-.54,.02,1,.29],[-.48,.14,.53,.26],[-.32,.19,.59,.22],[-.15,.28,.84,.13],[0,.4,.91,0],[.15,.418,.96,-.015],[.28,.39,.96,0],[.46,.32,.93,-.03],[.52,.23,.94,-.04],[.58,.015,1,-.05]])
  const mandible=group(head,0,-.14,.344),eyes:T.Group[]=[]
  ellipse(mandible,black,0,-.077,.003,.218,.2,.06)
  for(let k=0;k<4;k++){
    const a=k*.006
    cord(mandible,rust,.019-a*.62,[[-.223,-.012,a],[-.17,-.138,.051],[0,-.272-a,.066],[.17,-.131,.045],[.22,.012,a]])
  }
  for(let i=0;i<15;i++){
    const x=(i-7)*.026
    for(const j of [-1,1]){
      const dz=.392-x*x*.57,y=-.21+j*(.152-.51*Math.abs(x))
      const q=ellipse(j<0?mandible:head,tooth,x,y+(j<0?.14:0),dz-(j<0?.335:0),.013,.028+rand()*.051,.019)
      q.rotation.z=.51*(rand()-.5)
    }
  }
  const arms:T.Group[]=[],legs:T.Group[]=[],knees:T.Group[]=[],elbows:T.Group[]=[]
  const pupil=new T.MeshBasicMaterial({color:0xffebc6})
  for(const s of [-1,1]){
    ellipse(head,rust,s*.178,.056,.331,.174,.144,.067).rotation.z=s*.27
    ellipse(head,black,s*.171,.059,.362,.151,.12,.064).rotation.z=s*.27
    const eye=group(head,.172*s,.042,.423)
    eyes.push(eye)
    ellipse(eye,pupil,0,0,.001,.019,.016,.009)
    ellipse(eye,black,.002,0,.01,.004,.014,.003)
    ellipse(head,porcelain,.238*s,-.073,.309,.115,.045,.072).rotation.z=s*.74
    for(let j=0;j<7;j++){
      const a=s*(.052+j*.036)
      cord(head,j%3?rust:black,.004,[[a,.068,.386],[a*1.17,.179,.374],[a*.91,.22+rand()*.086,.322]])
    }
    halo(head,glow,0xeca770,.171*s,.05,.454,.18,.52)
    ellipse(head,porcelain,.139*s,.189,.367,.2,.04,.043).rotation.z=s*.14
    for(let j=0;j<4;j++){
      const x=.119+j*.038
      cord(head,rust,.008+rand()*.007,[[s*x,.09,.39],[s*x,-.03,.389],[s*(x+.033),-.18,.35],[s*(x-.02),-.29-rand()*.23,.32]])
    }
    for(let j=0;j<9;j++){
      const x=.3+rand()*.11,z=rand()*.26-.11
      cord(head,j%3?black:rust,.008+rand()*.017,[[s*.21,.48,z],[s*x,.27,z],[s*(x+.02),-.21,z+.1],[s*(x+.09),-.52-rand()*.51,z+.24]])
    }
    for(let j=0;j<6;j++){
      const x=.28+j*.06,y=.59+.137*j
      cord(body,j%3?rust:porcelain,.021+rand()*.016,[[s*.034,y,.305],[s*x*.61,y+.117,.314],[s*x,y+.02,.08],[s*x*.79,y-.082,-.24]])
    }
    for(let j=0;j<10;j++){
      const x=.15+.049*j
      cord(body,j%5?black:rust,.021+rand()*.031,[[s*x,1.31,-.14],[s*x*1.04,.64,-.29],[s*x*1.26,.06,-.32],[s*x*1.4,-.23-rand()*.93,-.36-rand()*.29]])
    }
    const hip=group(body,s*.197,.04),arm=group(body,s*.596,1.3,-.03)
    legs.push(hip);arms.push(arm)
    for(const limb of [hip,arm]){
      const out=limb===arm,h=out?2.16:1.75,r=out?.165:.22
      limb.rotation.z=s*(out?.217:.082)
      ellipse(limb,black,0,0,0,r,.212,r)
      skinOf(limb,black,[[-h,.072,1,.06],[-h*.74,.099,.96,0],[-h*.32,r,.97,.019],[-.16,r*.94,1,0],[.08,.12,.91,0]])
      const joint=group(limb,0,-h,.056)
      if(out)elbows.push(joint);else knees.push(joint)
      ellipse(joint,rust,0,0,0,.112,.143,.117)
      skinOf(joint,out?porcelain:black,[[-h,.067,.9,.09],[-h*.6,.094,.87,.014],[-h*.31,.144,.86,-.053],[-h*.16,.131,1,-.032],[0,.078,1,0]])
      for(let j=0;j<3;j++){
        const d=(j-1)*.059
        cord(joint,rust,.015,[[d,.06,.089],[d+.02,-h*.19,.095],[d,-h*.41,.065],[d*.64,-h*.7,.091],[d*.74,-h*.93,.132]])
      }
      ellipse(joint,black,0,-h,.137,.129,.114,.235)
      if(out)for(let j=0;j<5;j++){
        const d=(j-2)*.048
        cord(joint,porcelain,.017,[[d,-h,.19],[d*1.34,-h-.19,.28],[d*1.46,-h-.29,.46],[d*1.38,-h-.22,.56]])
      }
      if(out&&s===1)cord(joint,porcelain,.065,[[0,-h,.15],[.15,-h-.12,.69],[.18,-h+.44,1.18],[.01,-h+1.6,1.4]])
    }
  }
  // Scraps of a soaked, split mantle. Each strip has its own irregular hem.
  // A single geometry and two alternating batches flex behind the rib cage.
  const shreds=[group(body,0,1.42,-.19),group(body,0,1.4,-.23)]
  const raincoat=new T.MeshStandardMaterial({color:0x241e1b,side:T.DoubleSide,roughness:.57,map:skin,bumpMap:skin,bumpScale:.044})
  const tar=ceramic(0x231318,.19,.4)
  for(let i=0;i<78;i++){
    const a=TAU*(i+.22*rand())/78,s=Math.cos(a),c=Math.sin(a)
    const p=shreds[i%2],len=.4+rand()**.34*(2.5-.81*c+.36*s)
    if(c>.56&&s>-.56)continue
    const g=new T.PlaneGeometry(1,1,3,14),v=g.attributes.position
    for(let k=0;k<v.count;k++){
      const u=v.getX(k),t=.5-v.getY(k),theta=a+u*(.12+rand()*.07)+.053*Math.sin(t*7+a*3)
      const width=.38+.2*Math.cos(t*6)*Math.exp(-t*3)+.48*t+.068*Math.sin(16*a+t*7)
      v.setXYZ(k,Math.cos(theta)*width,-t*(len+rand()*.11),Math.sin(theta)*width*.61+.18-t*t*(.24+.32*rand())+.044*Math.cos(6*u))
    }
    g.computeVertexNormals();mesh(p,g,raincoat)
  }
  for(const s of [-1,1]){
    // The muscle bundles run from the flanks to the sternum, below the collar.
    for(let i=0;i<29;i++){
      const u=i/29,y=.14+1.15*u,x=.23+.37*u,z=.21-.06*Math.sin(u*6)
      const path=[[s*.048,y-.12,z],[s*x*.59,y+.012,z+.034],[s*x,y,.04],[s*x*.97,y-.11,-.16]]
      cord(body,i%5?tar:rust,.008+rand()*.012,path)
    }
    for(let i=0;i<30;i++){
      const u=i/30,x=.16+u*.36
      cord(body,i%6?tar:rust,.008+rand()*.013,[[s*x,1.18,.118],[s*x*.91,1.42,.211],[s*x*.67,1.68,.37],[s*.17,1.95,.42]])
    }
    for(let i=0;i<38;i++){
      const u=i/38,x=.31+rand()*.097
      cord(head,i%8?black:tar,.002+rand()*.006,[[.15*s,.49,-.103],[s*x,.29,-.062],[s*(x+.021),-.15,.032],[s*(x+.081*u),-.49-.77*u,.16-.24*u]])
    }
  }
  // Bake only rigid siblings on the same anatomical pivot. The jaw, pupils,
  // strips and each joint keep their own animation transform.
  const recycled=new Set<T.BufferGeometry>()
  b.traverse(o=>{
    if(!(o instanceof T.Group))return
    const batches=new Map<T.Material,T.Mesh[]>()
    for(const child of o.children)if(child instanceof T.Mesh){
      let batch=batches.get(child.material)
      if(!batch)batches.set(child.material,batch=[])
      batch.push(child)
    }
    for(const [m,batch] of batches)if(batch.length>1){
      const parts=batch.map(v=>{
        v.updateMatrix();recycled.add(v.geometry)
        return v.geometry.clone().applyMatrix4(v.matrix)
      })
      const g=mergeGeometries(parts)
      parts.forEach(g=>g.dispose());o.remove(...batch);mesh(o,g,m)
    }
  })
  b.traverse(child=>{if(child instanceof T.Mesh)recycled.delete(child.geometry)})
  recycled.forEach(g=>g.dispose())
  return {body:b,comfort:(low:boolean)=>rust.color.setHex(low?0x534b47:0x821b0f),pose:(time:number,threat=0,gaze=0)=>{
    let reach=0
    for(let i=0;i<2;i++){
      const beat=4.2*time+i*Math.PI
      legs[i].rotation.x=.45*Math.sin(beat)-.21
      knees[i].rotation.x=.19+.67*Math.max(0,Math.cos(beat))
      arms[i].rotation.x=-.5*Math.sin(beat+.14)+.13
      elbows[i].rotation.x=-.49-.3*Math.cos(beat+.14)
      const span=1.75*(Math.cos(legs[i].rotation.x)+Math.cos(legs[i].rotation.x+knees[i].rotation.x))
      reach=Math.max(reach,span)
    }
    body.position.y=reach+.073
    const breath=.5+.5*Math.sin(3.1*time)
    const open=threat*(.66+.34*breath)
    body.rotation.y=.108*Math.sin(4.2*time)
    body.rotation.x=.062+.17*open
    head.position.y=1.89-.17*open
    head.position.z=.38+.16*open
    head.rotation.z=.29*Math.sin(time*.74)-open*.44
    head.rotation.x=.53+.073*Math.cos(time*2.6)+.21*open
    head.rotation.y=gaze-body.rotation.y
    mandible.rotation.x=.12+open*.26
    mandible.scale.y=.74+.25*breath+.66*open
    eyes.forEach((g,i)=>{
      g.scale.y=.93-.921*Math.max(0,Math.cos(1.71*time+.11*i))**65
      g.position.x=(i?1:-1)*.172+.018*Math.sin(time*.73)
    })
    for(let i=0;i<2;i++){
      shreds[i].rotation.x=.028+.103*Math.sin(time*4.2+i*2.74)
      shreds[i].rotation.z=.066*Math.sin(3*time+i*2)
    }
  }}
}

export function coupe(scene:T.Group,glow:T.Texture){
  const b=group(scene),blue=ceramic(0x2d545b,.57,.27),dark=ceramic(0x171b1c,.29,.49),chrome=ceramic(0xa6a8a0,.67,.29)
  const red=new T.MeshBasicMaterial({color:0xe5472c}),lamp=new T.MeshBasicMaterial({color:0xffe6bc})
  const cube=new T.BoxGeometry()
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material=blue)=>{
    const part=mesh(b,cube,m,x,y,z)
    part.scale.set(w,h,d)
    return part
  }
  box(0,.52,0,1.92,.56,4.2)
  box(0,.87,-1.59,1.85,.19,1.07).rotation.x=.082
  box(0,.87,1.68,1.85,.16,.74)
  box(0,1.56,.19,1.69,.097,1.96)
  box(0,.93,-.7,1.81,.33,.41,dark)
  for(const s of [-1,1]){
    box(.894*s,1.19,-.9,.084,.94,.13).rotation.x=.69
    box(.887*s,1.18,1.32,.094,.92,.19).rotation.x=-.64
    box(.89*s,1.19,.41,.091,.76,.14)
    box(.905*s,.84,.13,.115,.22,2.38)
    box(.936*s,.77,.1,.056,.042,3.8,chrome)
    box(.951*s,.676,.22,.07,.07,.27,chrome)
    box(.42*s,.77,.38,.59,.78,.26,dark)
    box(.42*s,1.24,.38,.43,.28,.18,dark)
    box(.615*s,.61,-2.14,.42,.18,.085,lamp)
    box(.671*s,.61,2.121,.42,.18,.075,red)
    halo(b,glow,0xff4331,.68*s,.61,2.159,.73,.68)
    halo(b,glow,0xffe8c1,.62*s,.61,-2.19,1.5,.57)
    for(const z of [-1.34,1.34]){
      mesh(b,new T.CylinderGeometry(.351,.351,.212,20),dark,s*.904,.36,z).rotation.z=Math.PI/2
      mesh(b,new T.CylinderGeometry(.218,.218,.221,12),chrome,s*.91,.36,z).rotation.z=Math.PI/2
    }
    box(0,.294,2.105*s,1.92,.166,.11,chrome)
  }
  const wheel=group(b,-.381,1.04,-.42)
  mesh(wheel,new T.TorusGeometry(.205,.021,7,30),dark)
  mesh(wheel,cube,chrome).scale.set(.39,.042,.032)
  wheel.rotation.x=-.52
  for(let i=0;i<15;i++)box(-.575+.036*i,1.037,-.491,.016,.034,.031,i<11?lamp:red)
  const beam=new T.SpotLight(0xffebc3,96,39,.63,.66,1.21)
  beam.position.set(0,.62,-2.23)
  beam.target=group(b,0,-.58,-24)
  b.add(beam)
  return {body:b,wheel,beam}
}

// A pair of abandoned shortwave receivers. The needle tracks the actual hold time.
export function receiver(scene:T.Group,glow:T.Texture,x:number,z:number,angle:number){
  const rig=group(scene,x,0,z)
  rig.rotation.y=angle
  const olive=ceramic(0x596152,.27,.68),casework=ceramic(0x201f1e,.56,.52),brass=ceramic(0x92745d,.62,.39)
  const led=new T.MeshBasicMaterial({color:0x67ecf4})
  const cube=new T.BoxGeometry()
  const box=(x:number,y:number,z:number,a:number,b:number,c:number,m:T.Material)=>{
    const part=mesh(rig,cube,m,x,y,z)
    part.scale.set(a,b,c)
    return part
  }
  box(0,.48,0,.49,.98,.46,casework)
  box(0,1.18,0,.81,.45,.44,olive)
  box(0,1.17,.23,.76,.35,.03,casework)
  for(const s of [-1,1]){
    box(.28*s,1.43,0,.047,.16,.052,brass)
    mesh(rig,new T.CylinderGeometry(.062,.066,.059,12),brass,.247*s,1.106,.266).rotation.x=Math.PI/2
  }
  box(0,1.51,0,.61,.039,.061,casework)
  const dial=paint(256,p=>{
    p.fillStyle='#061d24';p.fillRect(0,0,256,256)
    p.fillStyle='#b8f5ed';p.font='bold 80px monospace';p.fillText('27.1',27,101)
    for(let i=0;i<34;i++)p.fillRect(10+i*7,136,2,i%5?26:56)
    p.fillRect(6,197,244,3)
  })
  mesh(rig,new T.PlaneGeometry(.325,.253),new T.MeshBasicMaterial({map:dial}),0,1.176,.252)
  const needle=box(-.144,1.124,.258,.009,.08,.008,led)
  for(const s of [-1,1])box(s*.265,1.257,.254,.127,.012,.014,led)
  const rod=mesh(rig,new T.CylinderGeometry(.013,.025,1.49,6),brass,-.321,2.073,-.127)
  const bulb=mesh(rig,new T.SphereGeometry(.055,8,6),led,rod.position.x,2.84,rod.position.z)
  const beam=halo(rig,glow,0x55eaf2,bulb.position.x,bulb.position.y,bulb.position.z,3.8,.92)
  const near=halo(rig,glow,0x6fddff,0,1.21,.31,1.84,.32)
  return (time:number,progress:number,locked:boolean,reduced:boolean)=>{
    needle.position.x=-.144+.288*progress
    led.color.setHex(locked?0x82e8a4:0x67ecf4)
    beam.material.opacity=locked?.12:reduced?.72:.64+.27*Math.sin(time*2.8)
    near.material.opacity=locked?.14:.24+progress*.52
    beam.material.color.copy(led.color)
    near.material.color.copy(led.color)
  }
}
