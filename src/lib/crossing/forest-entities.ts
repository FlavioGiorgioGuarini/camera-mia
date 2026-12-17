import type {Reach} from './forest-space'
import {terminations,insulation} from './forest-plug'
import {thorax} from './forest-pulse'
import {splitFace,tollEyes,tollCage} from './forest-mask'
import {roots,sheaths} from './forest-grip'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {vec,TAU,ceramic,seed,group,mesh,halo,paint} from './forest-land'

export function fibre(root:T.Group,glow:T.Texture,high:boolean,mild:boolean){
  // The head is a contracted cable gland. At height H ground roots touch y=0, crown y=H.
  const body=group(root),head=group(body,0,.81,.04)
  const black=ceramic(0x151619,.41,.42),flesh=ceramic(mild?0x604836:0x69190f,.18,.35)
  const ivory=ceramic(0xc0ad8e,.21,.36)
  const light=new T.MeshBasicMaterial({color:mild?0xf8d277:0xff4a29})
  const stunned=new T.Color(0x66eeff)
  const globe=new T.SphereGeometry(1,16,12)
  const torso=mesh(body,globe,black,0,.6)
  torso.scale.set(.122,.251,.105)
  const skull=mesh(head,globe,black)
  skull.scale.set(.081,.109,.074)
  const heartbeat=thorax(body,head,glow,high)
  const mask=splitFace(head,high,mild)
  const lamp=halo(head,glow,0xff452e,0,0,.079,.36,.63)
  const count=high?28:17,segments=high?14:10
  const bundle=sheaths(count,segments,high?10:6)
  const jacket=new T.MeshStandardMaterial({vertexColors:true,metalness:.21,roughness:.49})
  const cables=mesh(body,bundle.geo,jacket)
  cables.frustumCulled=false
  const plug=terminations(body,count,high)
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({transparent:true,map:glow,depthWrite:false,color:0x040209,opacity:.95}),8)
  shadows.frustumCulled=false
  body.add(shadows)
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
  const tines:T.BufferGeometry[]=[]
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
    tines.push(new T.TubeGeometry(thread,12,.0037,5))
  }
  mesh(ganglion,mergeGeometries(tines),black);tines.forEach(g=>g.dispose())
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
  jacket.map=jacket.roughnessMap=jacket.bumpMap=insulation();jacket.bumpScale=.0027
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
      vec(.034*s,.79+off,-.035),
      vec((.085+off)*s,.782,.046*Math.sin(a)),
      vec((.101+.068*Math.cos(a))*s,.718-off,.092*Math.sin(a)+.045),
      vec(.114*s,.615-off,.086),
      vec(.047*s,.495-off,.085*Math.cos(a)),
      vec(.15*s,.41-off,.074*Math.sin(a))
    ])
    filaments.push(new T.TubeGeometry(path,high?26:15,.0028+off*.073,5))
  }
  mesh(body,mergeGeometries(filaments),black);filaments.forEach(g=>g.dispose())
  const stepRoots=roots()
  const lead=new T.Vector3(),trailVelocity=new T.Vector3(),lastPosition=new T.Vector3()
  let velocityReady=false,flex=0,stretched=0
  cables.name='Living bundle';fibreTips.name='Optical pulses'
  const prev=vec(),next=vec(),mid=vec(),dir=vec(),size=vec(),up=vec(0,1,0)
  const q=new T.Quaternion(),m=new T.Matrix4()
  let clock=0,gait=0,rayPhase=0
  function pose(dt:number,h:number,moving:boolean,attack:number,tension=0,surge=false,listen=false,distance=30,floor=(x:number,z:number)=>0,road=false,eye?:T.Vector3,beam=false,spent=false,limit?:Reach){
    gait=T.MathUtils.damp(gait,Number(moving),10,dt)
    const advance=dt*(surge?2.84:moving?1.64:listen?0:.71)
    clock+=advance
    rayPhase=(rayPhase+advance*(.45+.67*gait))%1
    const pins=stepRoots(body,dt,h,moving,floor,road,limit)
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
    const dazzle=heartbeat(dt,beam,spent,stretched,flex,mild,attack)
    const tilt=.12-.28*dazzle+.33*stretched+Math.min(.73,h*.6/distance)*.66
    head.rotation.set(tilt+.098*Math.sin(clock),.21*Math.sin(clock*.64),.18+.19*Math.sin(clock*.48)-.57*stretched)
    head.position.set(.017*Math.sin(clock*1.35),.81-.089*stretched,.04+.122*stretched+.041*flex)
    const front=Math.max(.055,eyeZ-head.position.z)
    mask.pose(dt,clock,attack,stretched,flex,dazzle,
      Math.atan2(eyeX-head.position.x,front)-head.rotation.y,
      Math.atan2(head.position.y-1.6/h,front)-head.rotation.x)
    iris.rotation.z=.19*Math.sin(clock)+.56*stretched
    pupil.scale.set(.008+.012*pulse-.005*dazzle,.017+.024*stretched,.014)
    lamp.material.opacity=(mild?1:.56)*(.56+.17*pulse-.22*dazzle)
    lamp.material.color.setHex(mild?0xf4ba64:0xff452e).lerp(stunned,dazzle)
    light.color.setHex(mild?0xf8d277:0xff4a29).lerp(stunned,dazzle)
    glass.color.setHex(mild?0xa9d0ce:0xff784d).lerp(stunned,dazzle)
    for(let i=0;i<bladeCount;i++){
      const a=i*TAU/bladeCount,r=.028+.011*stretched+.003*Math.sin(clock*3+i*1.77)
      temp.position.set(r*Math.cos(a),r*Math.sin(a)*1.34,.009+(i%3)*.003)
      temp.rotation.set(-.19-.26*stretched,.13,a+Math.PI*.52+.21*Math.sin(i*3))
      temp.scale.set(1,.73+.14*Math.sin(i*16.31)+.17*stretched,1)
      temp.updateMatrix();teeth.setMatrixAt(i,temp.matrix)
    }
    teeth.instanceMatrix.needsUpdate=true
    ganglion.rotation.z=.27*pulse-.46*attack
    ganglion.rotation.y=-.17*Math.sin(clock*.84)+.52*attack
    for(let j=0;j<count;j++){
      const leg=j<8,phase=TAU*(j%8)/8+.01*j
      const u=clock*2.2+j*3.01,bend=phase+.15*Math.sin(clock+j)*gait
      // The leading bundle recoils sideways under the torch. Its eight
      // planted ends remain pinned, even when the beam is interrupted.
      const forward=Math.max(0,Math.sin(phase))
      const avoid=(j%8===1||j%8===2&&j%16<8?1:-1)*forward**3*(.052+.155*dazzle)
      const reach=(.22+.039*(j%5))*(1+attack*.24)
      const x=leg?pins[j].x:Math.cos(bend)*reach
      const z=leg?pins[j].z:Math.sin(bend)*reach
      const y=leg?pins[j].y:.33+.23*Math.cos(.8*clock+j)
      const startY=leg?.51:.71+.039*Math.sin(j)
      const ray=Math.floor((rayPhase+j*.371)%1*segments)
      const grip=leg?0:T.MathUtils.smoothstep(attack,.024*(j%6),.84+.025*(j%6))
      prev.set(x*.17,startY,z*.14);bundle.points[0].copy(prev)
      for(let i=1;i<=segments;i++){
        const s=i/segments,b=Math.sin(s*Math.PI),a=2*Math.PI*s+clock*.95+j
        next.set(x*s+.12*Math.cos(bend)*b+.025*Math.sin(a)*s,
          (1-s)*startY+y*s+b*(leg?.12:.17*Math.cos(j))+.028*Math.sin(a)*b,
          z*s+.13*Math.sin(bend)*b+.03*Math.cos(a)*s+(leg?.072*gait*Math.cos(u)*s:0))
        if(leg){
          next.x-=.025*Math.sin(a)*s*s
          next.z-=(.03*Math.cos(a)+.072*gait*Math.cos(u))*s*s
        }else{
          const lag=s*s*(.059+.052*Math.sin(clock*.8+j)**2)
          next.x+=lag*lagX;next.z+=lag*lagZ
          const tuck=stretched*s*(.61+.28*Math.sin(j*12))
          next.x*=1-tuck
          next.y+=tuck*.19+flex*.06*Math.sin(a-2.2*s)
          next.z-=tuck*.23
        }
        next.x+=avoid*(leg?b:Math.sin(1.86*s))*(1-grip)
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
        const r=(leg?.025:.014)*(1.14-s*.77)
        if(limit){
          const k=limit(h*(co*next.x+si*next.z),h*(co*next.z-si*next.x),h*(r+.013))
          next.x*=k;next.z*=k
        }
        const len=dir.subVectors(next,prev).length()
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
      temp.rotateX(Math.PI*.5);temp.updateMatrix();plug(j,temp.matrix)
      if(leg){
        const lift=road?0:floor(body.position.x+h*(co*x+si*z),body.position.z+h*(co*z-si*x))
        const riseAboveGround=body.position.y+h*y-lift
        const shade=.19*(1-T.MathUtils.smoothstep(riseAboveGround,.032,.37))
        temp.position.set(x,(lift+.018-body.position.y)/h,z)
        temp.quaternion.identity();temp.scale.setScalar(shade)
        temp.updateMatrix();shadows.setMatrixAt(j,temp.matrix)
      }
    }
    shadows.instanceMatrix.needsUpdate=fibreTips.instanceMatrix.needsUpdate=true
  }
  cables.castShadow=skull.castShadow=torso.castShadow=true
  body.traverse(child=>{
    if(child instanceof T.Mesh&&child.material instanceof T.MeshStandardMaterial)child.receiveShadow=true
  })
  return {body,pose,comfort:(low:boolean)=>{
    mild=low
    mask.comfort(low)
    flesh.color.setHex(low?0x604836:0x69190f)
    glass.color.setHex(low?0xa9d0ce:0xff784d)
    light.color.setHex(low?0xf8d277:0xff4a29)
    lamp.material.color.setHex(low?0xf4ba64:0xff452e)
  }}
}

export function stalker(scene:T.Group,glow:T.Texture,mild:boolean,high=true){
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
  const porcelain=ceramic(0xe4ddca,.04,.48),black=ceramic(0x221f23,.14,.39)
  const rust=ceramic(mild?0x534b47:0x5c121b,.1,.24),tooth=ceramic(0xe9d9c3)
  porcelain.emissive.setHex(0x272324)
  tooth.emissive.setHex(0x483e30)
  porcelain.map=porcelain.bumpMap=skin;porcelain.bumpScale=.046
  rust.map=rust.bumpMap=skin;rust.bumpScale=.07
  black.bumpMap=skin;black.bumpScale=.12
  const ball=new T.SphereGeometry(1,high?15:10,high?12:7)
  const ellipse=(p:T.Group,m:T.Material,x:number,y:number,z:number,a:number,d:number,c:number)=>{
    const part=mesh(p,ball,m,x,y,z)
    part.scale.set(a,d,c)
    return part
  }
  function skinOf(p:T.Group,m:T.Material,levels:number[][]){
    const g=new T.LatheGeometry(levels.map(([y,r])=>new T.Vector2(r,y)),high?24:14)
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
    return mesh(p,new T.TubeGeometry(c,high?12:7,r,high?5:4),m)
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
    eyes.push(eye);eye.visible=mild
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
      ellipse(limb,black,0,0,0,r*1.3,.244,r*1.15)
      skinOf(limb,black,[[-h,.089,1,.06],[-h*.935,.104,1,.057],[-h*.84,.074,1,.035],
        [-h*.62,r*.76,1.18,.014],[-h*.48,r*.92,1.13,.027],[-h*.29,r*.82,.96,.027],
        [-.37,r*1.09,1,.01],[-.17,r*1.22,1,0],[.08,.13,.91,0]])
      const joint=group(limb,0,-h,.056)
      if(out)elbows.push(joint);else knees.push(joint)
      ellipse(joint,rust,0,0,0,.133,.153,.143)
      skinOf(joint,black,[[-h,.077,1,.101],[-h*.92,.082,.97,.085],[-h*.84,.061,.9,.083],
        [-h*.63,.067,.86,.036],[-h*.43,.108,.9,-.016],[-h*.32,.154,.92,-.046],
        [-h*.21,.156,1,-.049],[-h*.113,.117,1,-.028],[0,.096,1,0]])
      for(let j=0;j<3;j++){
        const d=(j-1)*.059
        cord(joint,rust,.015,[[d,.06,.089],[d+.02,-h*.19,.095],[d,-h*.41,.065],[d*.64,-h*.7,.091],[d*.74,-h*.93,.132]])
      }
      ellipse(joint,black,0,-h,.137,out?.152:.129,.114,.235)
      if(out)for(let j=0;j<5;j++){
        const d=(j-2)*.048
        cord(joint,porcelain,.017,[[d,-h,.19],[d*1.34,-h-.19,.28],[d*1.46,-h-.29,.46],[d*1.38,-h-.22,.56]])
      }
      if(out){
        cord(joint,porcelain,.033,[[-s*.076,-h+.07,.11],[-s*.218,-h-.066,.24],[-s*.22,-h-.185,.36],[-s*.1,-h-.21,.48]])
        if(s===1)cord(joint,porcelain,.046,[[0,-h,.15],[.05,-h-.12,.69],[.05,-h+.44,1.18],[.01,-h+1.6,1.4]])
      }
    }
  }
  // Scraps of a soaked, split mantle. Each strip has its own irregular hem.
  // A single geometry and two alternating batches flex behind the rib cage.
  const shreds=[group(body,0,1.42,-.19),group(body,0,1.4,-.23)]
  const raincoat=new T.MeshStandardMaterial({color:0x2d3036,side:T.DoubleSide,roughness:.42,map:skin,bumpMap:skin,bumpScale:.044})
  const tar=ceramic(0x221d21,.19,.36)
  for(let i=0;i<78;i++){
    const a=TAU*(i+.22*rand())/78,s=Math.cos(a),c=Math.sin(a)
    const p=shreds[i%2],len=.4+rand()**.34*(2.5-.81*c+.36*s)
    if(c>.56&&s>-.56)continue
    const g=new T.PlaneGeometry(1,1,high?3:2,high?14:8),v=g.attributes.position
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
  const stare=tollEyes(head,mandible,mild,high)
  const cage=tollCage(body,head,arms,elbows,mild,high)
  return {body:b,comfort:(low:boolean)=>{
    rust.color.setHex(low?0x534b47:0x5c121b)
    stare.comfort(low)
    cage.comfort(low)
    eyes.forEach(g=>{g.visible=low})
  },pose:(time:number,threat=0,gaze=0)=>{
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
    stare.pose(time,open,gaze)
    cage.pose(time,open,breath)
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
