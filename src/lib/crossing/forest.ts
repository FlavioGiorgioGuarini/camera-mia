import * as T from 'three'
import type {World,Frame,Factory} from './api'
import {glowMap,vec,seed,places,car,woodland,group,mesh,halo,ceramic,TAU} from './forest-land'
import type {Terrain} from './forest-land'
import {paper,fibre,stalker,coupe,receiver} from './forest-entities'
import {localize} from './forest-text'
import {collapse} from './forest-fall'

type Stage='woods'|'drive'|'turn'|'chase'|'verge'|'rupture'
const ease=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp
const hypot=Math.hypot
const detour=[69,38,7,-24,-55,-86,-116]
const roadEnd=-132
const lanes=[1,-1,1,-1,-1,1,-1]

function haze(w:World,root:T.Group,map:T.Texture){
  const rand=seed(100)
  const sky=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;
    void main(){
      vec3 d=normalize(dir),l=normalize(vec3(-.26,.39,-1.));
      float dist=length(d-l);
      vec3 color=mix(vec3(.036,.073,.085),vec3(.002,.006,.02),smoothstep(.0,.63,d.y));
      color+=vec3(.47,.59,.56)*exp(-9.*dist)+vec3(.8)*(1.-smoothstep(.038,.041,dist));
      color+=vec3(.006,.009,.011)*sin(d.x*14.+sin(d.y*33.))*sin(d.y*56.+cos(d.z*14.));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`
  })
  const dome=mesh(root,new T.SphereGeometry(195,40,26),sky)
  const moon=new T.DirectionalLight(0xbad6ff,1.28)
  moon.position.set(-13,15,-42)
  root.add(moon,new T.HemisphereLight(0xc3ebee,0x51483e,1.08))
  const fog=new T.FogExp2(0x293f47,.036)
  w.scene.background=new T.Color(fog.color)
  w.scene.fog=fog
  const drifts=Array.from({length:w.high?73:29},()=>{
    const s=halo(root,map,0x92acbf,(rand()-.5)*95,.08+rand()*1.8,(rand()-.5)*120,14,.12)
    s.scale.x=12+rand()*26;s.scale.y=1.5+rand()*4
    return s
  })
  const drops=new Float32Array((w.high?800:270)*6)
  for(let i=0;i<drops.length;i+=6){
    drops[i]=(rand()-.5)*24;drops[i+1]=rand()*12;drops[i+2]=(rand()-.5)*24
    drops[i+3]=drops[i]-.04;drops[i+4]=drops[i+1]-.21*rand();drops[i+5]=drops[i+2]
  }
  const lines=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(drops,3))
  const rain=new T.LineSegments(lines,new T.LineBasicMaterial({transparent:true,opacity:.23,color:0x9caea9,depthWrite:false}))
  rain.visible=!w.reduced
  root.add(rain)
  return (f:Frame,road:boolean,threat:number)=>{
    const p=w.cinematic?w.camera.position:w.pos
    dome.position.copy(p)
    rain.position.set(p.x,p.y-4,p.z)
    rain.visible=!w.reduced
    if(!w.reduced){
      for(let j=1;j<drops.length;j+=6){
        const d=drops[j]<0?12:-9*f.dt
        drops[j]+=d;drops[j+3]+=d
      }
      lines.getAttribute('position').needsUpdate=true
      drifts.forEach((v,i)=>{
        v.position.x+=f.dt*.36
        if(v.position.x>48)v.position.x=-48
        v.material.opacity=.08+.054*Math.sin(.28*f.time+i)
      })
    }
    fog.density=(road?.025:.033)+.006*threat
  }
}

// A fixed grid is reused for tracking through the farm and the shelter. For an open line we skip BFS.
function navigator(field:Terrain){
  const n=119,id=(x:number,z:number)=>Math.round(x)+59+(Math.round(z)+59)*n
  const xOf=(i:number)=>i%n-59,zOf=(i:number)=>Math.floor(i/n)-59
  const allowed=new Uint8Array(n*n),q=new Int32Array(n*n),prev=new Int32Array(n*n)
  for(let i=0;i<allowed.length;i++)allowed[i]=Number(field.open(xOf(i),zOf(i)))
  function cell(x:number,z:number){
    const c=id(x,z)
    if(allowed[c])return c
    let best=-1,min=8
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const b=c+i+n*j,d=hypot(x-xOf(b),z-zOf(b))
      if(allowed[b]&&d<min&&field.clear(x,z,xOf(b),zOf(b))){best=b;min=d}
    }
    return best
  }
  return (x:number,z:number,X:number,Z:number)=>{
    const goal=[X,Z]
    if(field.clear(x,z,X,Z))return goal
    const a=cell(x,z),b=cell(X,Z)
    if(a<0||b<0)return goal
    let end=1
    prev.fill(-1);prev[a]=a;q[0]=a
    for(let k=0;k<end;k++){
      const u=q[k]
      if(u===b)break
      for(const v of [u-1,u+1,u-n,u+n]){
        if(!allowed[v]||prev[v]!==-1)continue
        prev[v]=u;q[end++]=v
      }
    }
    if(prev[b]===-1)return goal
    for(let c=b;c!==a;c=prev[c]){
      if(field.clear(x,z,xOf(c),zOf(c)))return [xOf(c),zOf(c)]
    }
    return goal
  }
}

export const create:Factory=(w,resume)=>{
  const it=w.it,text=localize(w.lang,it)
  const root=group(w.scene),woods=group(root),road=group(root),atmosphere=group(root)
  const map=glowMap(),weather=haze(w,atmosphere,map)
  const field=woodland(woods,w.high,map)
  const relays=[
    {x:4.25,z:39.66,angle:-1.08,site:0},
    {x:33.7,z:25.7,angle:-.98,site:2}
  ].map(station=>{
    const {x,z,angle}=station
    field.rect(x,z,.58,.58)
    return {...station,animate:receiver(woods,map,x,z,angle)}
  })
  const path=navigator(field)
  const vehicle=coupe(root,map),chassis=vehicle.body
  const monster=fibre(root,map,w.high,w.mild)
  const jaw=monster.body
  const stranger=stalker(road,map,w.mild)
  const quake=collapse(root,road,map)
  const red=new T.PointLight(0xe54427,2,7)
  const ember=new T.PointLight(0xff9b54,3.8,5)
  root.add(red,ember)
  let mask=Number(resume?.mask)&127
  let signal=Number(resume?.signal)&3,charge=0,tuning=-1,prompted=0
  const save=(data:Record<string,unknown>)=>w.checkpoint(signal?{...data,signal,mask}:{...data,mask})
  let stage:Stage='woods',elapsed=0,reading=-1,bookTime=0
  let roadReady=false,transitioned=false,count=0
  let attack=0,rest=0,alert=0,roar=0,pulse=0,pursuit=false,warn=0,boost=0
  let steer=0,brake=0,lastBarrier=-1,pathAt=-1,routeAt=-1,routeId=-1
  let waypoint=[0,0],guide=[0,0],initial=vec(),orbital=false,scored=false
  const written=new T.MeshBasicMaterial({color:0xff9d49})
  const letters=places.map(([x,z],i)=>{
    const base=group(i===7?road:woods,x,0,z)
    const sheet=paper(i,it)
    sheet.position.set(0,1.34,.04)
    base.add(sheet)
    mesh(base,new T.CylinderGeometry(.036,.049,1.88,7),ceramic(0x694839),0,.92,-.081)
    mesh(base,new T.BoxGeometry(.61,.74,.05),ceramic(0x865f3a),0,1.34,-.03)
    mesh(base,new T.BoxGeometry(.31,.065,.11),written,0,1.87,.01)
    const flame=halo(base,map,0xff963a,0,1.91,.083,3,.84)
    const veil=halo(base,map,0xffcf78,0,2.4,.05,1,.41)
    veil.scale.set(.55,4,1)
    if(i<7&&(mask&(1<<i))){base.visible=false;count++}
    return {base,sheet,flame}
  })
  const barriers:T.Group[]=[]
  function prepareRoad(){
    if(roadReady)return
    woodland(road,w.high,map,true)
    roadReady=true
    const worn=ceramic(0xbb8357),stripe=new T.MeshBasicMaterial({color:0xe7763f}),grey=ceramic(0x545353)
    detour.forEach((z,i)=>{
      const sign=group(road,-2*lanes[i],.09,z)
      barriers.push(sign)
      for(const s of [-1,1]){
        mesh(sign,new T.BoxGeometry(.25,1.3,.28),grey,s*1.97,.65)
        halo(sign,map,0xf76228,s*1.97,1.31,0,1.34,.82)
      }
      mesh(sign,new T.BoxGeometry(4.74,.81,.19),worn,0,.81)
      for(let k=-4;k<=4;k++)mesh(sign,new T.BoxGeometry(.23,.9,.03),stripe,.5*k,.81,.119).rotation.z=-.42*lanes[i]
    })
  }
  function stageTo(s:Stage){
    stage=s;elapsed=0;w.driving=s==='chase'
    road.visible=s!=='woods'
    woods.visible=s==='woods'
    if(road.visible)prepareRoad()
    stranger.body.visible=s==='turn'||s==='chase'
    jaw.visible=s==='woods'||s==='verge'||s==='rupture'
    w.cinematic=!['woods','verge'].includes(s)
    vehicle.beam.visible=s!=='woods'
    if(s==='woods'){
      w.music('forest')
      chassis.position.set(car[0],.035,car[1])
      w.pos.set(0,field.floor(0,51),51)
      if(signal&&(resume?.relay===0||resume?.relay===1)){
        const station=relays[resume.relay]
        w.pos.set(station.x-1.3,0,station.z+.41)
        w.yaw=-1.24
      }else if(resume&&Number.isInteger(resume.last)&&resume.last>=0&&resume.last<7){
        const [x,z]=places[resume.last]
        w.pos.set(x,0,z+1.16)
      }
      jaw.position.set(count?-3:8,0,count?14:22)
      if(jaw.position.distanceTo(w.pos)<13)jaw.position.set(9,0,-12)
      w.say(signal===3?text.frequency+' ✓':signal?nextSignal():text.wake,4)
    }
    if(s==='drive'){
      w.music('drive')
      save({stage:'drive'})
      chassis.position.set(0,.05,185)
      w.say(text.nav,5)
    }
    if(s==='turn'){
      w.music('chase')
      chassis.position.set(0,.05,94)
      w.sound('growl',-.65)
    }
    if(s==='chase'){
      w.music('chase')
      save({stage:'chase'})
      chassis.position.set(0,.05,94)
      w.say(text.run,3)
    }
    if(s==='verge'){
      w.music('chase')
      save({stage:'verge'})
      chassis.position.set(.13,.05,roadEnd)
      chassis.rotation.set(0,.18,0)
      w.pos.set(-1.59,0,roadEnd-1.6)
      w.yaw=-.14;w.pitch=-.04
      jaw.position.set(0,0,roadEnd+13)
      rest=attack=0;alert=1
      w.say(text.last,2.3)
    }
    if(s==='rupture'){
      w.music('rupture')
      w.sound('impact');w.say(text.split,3)
      initial=w.pos.clone()
      initial.y+=w.eye
      letters[7].base.visible=false
    }
  }
  w.yaw=0;w.pitch=-.022;w.eye=1.64
  stageTo(count===7&&['drive','chase','verge'].includes(resume?.stage)?resume.stage:'woods')
  const aim=vec()
  function facing(x:number,z:number){
    const a=Math.atan2(w.pos.x-x,w.pos.z-z)-w.yaw
    return Math.atan2(Math.sin(a),Math.cos(a))
  }
  function arrow(x:number,z:number){
    const a=facing(x,z)
    return ['↑','↖','←','↙','↓','↘','→','↗'][((Math.round(a*8/TAU)%8)+8)%8]
  }
  function collect(i:number){
    const entry=letters[i]
    reading=i;bookTime=0
    w.cinematic=true
    entry.base.visible=false
    root.add(entry.sheet)
    entry.sheet.material.fog=false
    entry.sheet.material.depthTest=false
    entry.sheet.renderOrder=999
    entry.sheet.material.needsUpdate=true
    count++
    if(i<7){
      mask|=1<<i
      save({last:i})
      rest=Math.max(1.7,rest)
      attack=0
      if(count===1)w.say(text.beam,3)
    }
    w.sound('chime')
  }
  function showPaper(f:Frame){
    const item=letters[reading].sheet
    bookTime+=f.dt
    const c=w.camera
    c.position.copy(w.pos);c.position.y+=w.eye
    c.rotation.set(w.pitch,w.yaw,0,'YXZ')
    const half=Math.tan(c.fov*Math.PI/360)
    const scale=Math.min(.57*half/.345,.8*half*c.aspect/.265)
    item.scale.setScalar(scale*(w.reduced?1:.1+.9*ease(bookTime,0,.27)))
    item.quaternion.copy(c.quaternion)
    item.rotateZ(.03)
    item.position.set(0,0,-1).applyQuaternion(c.quaternion).add(c.position)
    w.hud(text.memory+' 0'+count+' / 08',text.paused,text.away)
    if(bookTime>.35&&(f.pressed||f.skip||bookTime>11)){
      item.visible=false
      const final=reading===7
      reading=-1;w.cinematic=false
      if(final)stageTo('rupture')
    }
  }
  function hunt(f:Frame){
    const j=jaw.position,p=w.pos
    const d=hypot(p.x-j.x,p.z-j.z),h=3+count
    const end=stage==='verge'
    const clear=end||field.clear(j.x,j.z,p.x,p.z)
    const targetAngle=facing(j.x,j.z)
    const beam=f.light&&clear&&Math.abs(targetAngle)<.24&&d<16&&boost<2.8
    boost=clamp(boost+(beam?f.dt: -f.dt*.34),0,3.2)
    if(clear&&(d<15||d<33&&f.light)||d<22&&f.run||count||end)alert=1
    else alert=Math.max(0,alert-f.dt*.16)
    const moving=alert>0&&rest<=0&&elapsed>(end?.45:2.6)
    if(!end&&moving&&f.time>pathAt){waypoint=path(j.x,j.z,p.x,p.z);pathAt=f.time+.34}
    const dx=(end||clear?p.x:waypoint[0])-j.x,dz=(end||clear?p.z:waypoint[1])-j.z
    const l=hypot(dx,dz)||.01
    const v=(end?7.2:1.55+count*.48)*(w.mild?.73:1)*(beam?.32:1)*(signal===3?.76:1)
    const s=Math.min(l,v*f.dt)/l
    const r=1.08+.121*h
    if(moving&&d>r+.27){
      if(end||field.open(j.x+dx*s,j.z))j.x+=dx*s
      if(end||field.open(j.x,j.z+dz*s))j.z+=dz*s
    }
    j.y=end?0:field.floor(j.x,j.z)
    jaw.rotation.y=Math.atan2(p.x-j.x,p.z-j.z)
    if(d<r+1.08&&clear&&moving){
      if(attack===0)w.sound('rush',-.6)
      attack+=f.dt*(w.mild?1.2:1.65)
      if(attack>=1){
        const damage=(w.mild?63:137)+count*(w.mild?7:22)
        w.hurt(damage);w.sound('impact')
        rest=w.mild?2.45:1.6;attack=0
      }
    }else attack=0
    rest-=f.dt
    monster.pose(f.dt,h,moving,attack)
    red.position.copy(j);red.position.y+=Math.min(h*.49,3.5)
    red.intensity=2.1+attack*15
    const near=clamp(1-d/26,0,1)
    if(near>.36&&moving&&f.time>roar){
      roar=f.time+3.75
      w.sound('growl',-Math.sin(targetAngle))
    }
    if(near>.26&&f.time>pulse){
      pulse=f.time+1.6-near*1.1;w.sound('pulse',-Math.sin(targetAngle))
    }
    if(d<8&&!pursuit){pursuit=true;w.music('chase')}
    if(d>18&&pursuit&&!end){pursuit=false;w.music('forest')}
    return {near,beam,d}
  }
  function nextSignal(){
    const destination=relays[signal===1?1:0]
    return text.find+' · '+text.sites[destination.site]
  }
  function radio(f:Frame,busy:boolean,danger:string){
    let nearby=-1
    const p=w.pos
    for(const [k,s] of relays.entries()){
      const tuned=!!(signal&(1<<k))
      s.animate(f.time,tuned?1:tuning===k?charge:0,tuned,w.reduced)
      if(tuned||busy)continue
      const d=hypot(s.x-p.x,s.z-p.z)
      if(d>3.1)continue
      const r=Math.min(1,.86/Math.max(.01,d))
      if(!field.clear(p.x,p.z,s.x+(p.x-s.x)*r,s.z+(p.z-s.z)*r))continue
      if(!(prompted&(1<<k))){
        prompted|=1<<k
        w.say(text.mission,3.8)
        w.sound('click',-Math.sin(facing(s.x,s.z)))
      }
      if(d<2.1)nearby=k
    }
    if(tuning!==nearby||!f.use)charge=0
    tuning=nearby
    if(tuning<0)return false
    if(f.use){
      const step=Math.floor(charge*4)
      charge=Math.min(1,charge+f.dt/1.65)
      if(Math.floor(charge*4)>step&&charge<1)w.sound('click',charge-.5)
    }
    if(charge>=1){
      signal|=1<<tuning
      charge=0
      w.sound('chime',tuning===0?-.44:.44)
      if(signal===3){
        w.hurt(-300)
        rest=Math.max(3,rest);attack=0
        w.say(text.heard,5)
      }else w.say(nextSignal(),5)
      save({relay:tuning})
      tuning=-1
      return false
    }
    w.hud(text.frequency+(signal?'  1/2':'  0/2')+danger,'27.1 MHz   ·   '+Math.floor(100*charge)+'%',text.hold)
    return true
  }
  function explore(f:Frame){
    const end=stage==='verge',p=w.pos
    w.move(f,end?(x,z)=>Math.abs(x)<4.35&&z>=-156&&z<=roadEnd-1:field.open,3.55,7.15)
    p.y=end?.045:field.floor(p.x,p.z)
    const hit=hunt(f)
    if(w.hp<=0)return hit.near
    let i=-1,d=hypot(p.x-car[0],p.z-car[1])
    if(count<7||end){
      d=1e6
      for(let k=end?7:0;k<(end?8:7);k++)if(!(mask&(1<<k))){
        const [x,z]=places[k],r=hypot(x-p.x,z-p.z)
        if(r<d){i=k;d=r}
      }
    }
    const [x,z]=i===-1?car:places[i]
    const can=i===-1?d<3.36:d<2.46&&(end||field.clear(p.x,p.z,x,z))
    const target=i===-1?text.carLabel:text.sites[i]
    if(routeAt<f.time||routeId!==i){
      guide=end?[x,z]:path(p.x,p.z,x,i===-1?z+2.7:z)
      routeAt=f.time+.27;routeId=i
    }
    const clue=can?target:arrow(guide[0],guide[1])+'  '+target+' · '+Math.ceil(d)+' '+text.metre
    if(i>=0){
      const o=letters[i]
      o.base.rotation.y=Math.atan2(p.x-x,p.z-z)
      o.flame.material.opacity=.74+.08*Math.sin(f.time*3)
    }
    ember.position.set(x,2,z+.34)
    const prompt=can?(i===-1?text.start:text.read):''
    const danger=hit.near>.44?'   ◈ '+Math.ceil(hit.d)+' '+text.metre+(hit.beam?' ❄':''):''
    if(!end&&radio(f,can,danger))return hit.near
    let extra=''
    if(!end&&!can&&signal&&signal<3){
      const s=relays[signal===1?1:0]
      extra='\n27.1  '+arrow(s.x,s.z)+'  '+text.sites[s.site]+' · '+Math.ceil(hypot(p.x-s.x,p.z-s.z))+' '+text.metre
    }
    w.hud(text.pages+' 0'+count+' / 08'+danger,clue+extra,prompt)
    if(can&&f.pressed){
      if(i===-1)stageTo('drive')
      else collect(i)
    }
    return hit.near
  }
  function drive(f:Frame){
    const c=w.camera,b=chassis.position,stalker=stranger.body
    const skip=text.skip
    red.intensity=0;ember.intensity=0
    if(stage==='drive'){
      const u=ease(elapsed,0,9.5)
      b.z=185-u*91
      b.x=.53*Math.sin(Math.PI*u*2)
      const close=ease(elapsed,.5,5.7)
      c.position.set(b.x+(w.reduced?-2.4:-5.2+.67*close),w.reduced?3:2.1+3.1*close,b.z+7.61)
      c.lookAt(aim.set(b.x,1,b.z-5.3))
      w.hud(text.salt,'07 / 08',skip)
      if(elapsed>=9.5||f.skip||f.pressed)stageTo('turn')
    }else if(stage==='turn'){
      const p=ease(elapsed,.57,2.4)
      c.position.set(-1.28,1.61,b.z-.86)
      const turn=p*Math.PI
      c.lookAt(aim.set(-1.1-9*Math.sin(turn),1.4+2.42*p,b.z-9*Math.cos(turn)))
      stalker.position.set(-1.51,0,b.z+21-17.8*ease(elapsed,.8,4.72))
      stalker.rotation.y=Math.PI
      stranger.pose(f.time*1.76)
      red.position.set(-1.51,3.8,stalker.position.z-1.6);red.intensity=w.mild?4:11
      if(elapsed>=2.62&&!warn){warn=1;w.sound('growl',.2)}
      w.hud(text.shadow,'',skip)
      if(elapsed>=4.77||f.skip||f.pressed)stageTo('chase')
    }else if(stage==='chase'){
      const input=clamp(f.right,-1,1)
      steer=T.MathUtils.damp(steer,input,11,f.dt)
      b.x=clamp(b.x+steer*f.dt*6.66,-3.39,3.39)
      brake=Math.max(0,brake-f.dt)
      const speed=(w.mild?10.7:14.1)+(f.forward>.4?1.64:0)
      b.z-=f.dt*speed*(brake>0?.59:1)
      w.pos.copy(b)
      chassis.rotation.y=-steer*.083
      vehicle.wheel.rotation.z=-steer*.71
      // It overtakes the driver on the shoulder and falls back when the next barrier approaches.
      const surge=Math.sin(elapsed*.97-.98)
      const side=Math.cos(elapsed*.5)>.15?-1:1
      const rush=Math.max(ease(surge,-.76,.98),ease(brake,0,.81))
      stalker.position.set(side*(5.63-rush*.33),0,b.z+8.64-19.32*rush)
      stalker.rotation.y=Math.PI+side*.37
      red.position.set(side*4.3,3.8,stalker.position.z+.7)
      red.intensity=(w.mild?1.5:6.7)*rush
      stranger.pose(f.time*2.7)
      const index=lastBarrier+1
      if(index<detour.length){
        if(b.z-detour[index]<=1.5){
          if(b.x*lanes[index]<1.24){
            w.hurt(w.mild?114:263)
            brake=.83
            w.sound('impact',-lanes[index])
            barriers[index].visible=false
          }else w.sound('rush',-lanes[index])
          lastBarrier=index
        }
      }
      const next=lastBarrier+1
      const info=next<detour.length?(lanes[next]===1?'→ ':'← ')+Math.max(1,Math.ceil(b.z-detour[next]))+' '+text.metre:text.brakes
      w.hud(text.steer+'  ·  A / D  ⇆',info)
      const shake=w.reduced?0:brake*.047*Math.sin(48*f.time)
      c.position.set(b.x-.382,1.315+shake,b.z-.074)
      c.lookAt(aim.set(b.x+input*.69,1.57,b.z-18))
      if(b.z<=roadEnd)stageTo('verge')
    }
  }
  function breakWorld(f:Frame){
    const c=w.camera
    const t=elapsed
    w.hud(text.fault,'08 / 08',text.skip)
    if(t<4.2){
      quake.split(t)
      const phase=ease(t,0,4.1)
      const k=w.reduced?phase:phase*(.14+.86*phase**2)
      const shake=w.reduced?0:(1-ease(t,1.35,2.7))*.066*Math.sin(39*t)
      c.position.copy(initial).lerp(aim.set(1.4,w.reduced?57:82,-139),k)
      if(!w.reduced){
        c.position.x+=Math.sin(Math.PI*phase)*3.1
        c.position.z+=Math.sin(Math.PI*phase)*4.7
      }
      c.position.y+=shake
      c.lookAt(aim.set(0,.1,-145))
      if(w.scene.fog instanceof T.FogExp2)w.scene.fog.density=.028*(1-.79*k)
      red.position.set(0,1.5,-145);red.intensity=13
      monster.pose(f.dt,11,true,.73)
    }else{
      if(!orbital){
        road.visible=chassis.visible=jaw.visible=atmosphere.visible=false
        red.intensity=0;w.scene.fog=null;w.scene.background=new T.Color(0x02030a)
        orbital=true
        w.sound('rush')
      }
      const u=t-4.2
      const dist=quake.orbit(u)
      const wide=Math.max(1,Math.min(2.5,1.08/c.aspect))
      const pull=ease(u,0,2.1)*(1-ease(u,7.37,8.75))
      const pan=w.reduced?0:Math.sin(Math.PI*pull)
      c.position.set(.66*pan,.39*pan,dist*(1+(wide-1)*pull))
      c.lookAt(aim.set(0,0,0))
      if(!scored&&u>3.1){w.sound('impact');scored=true}
    }
    if(!transitioned&&(t>12.95||f.skip||f.pressed)){transitioned=true;w.done()}
  }
  let lastMild:boolean|undefined
  return {
    tick(f){
      if(lastMild!==w.mild){
        lastMild=w.mild
        monster.comfort(w.mild);stranger.comfort(w.mild)
        red.color.setHex(w.mild?0xf38352:0xe54427)
      }
      if(transitioned)return
      elapsed+=f.dt
      let close=0
      if(reading>=0){showPaper(f);return}
      if(stage==='woods'||stage==='verge')close=explore(f)
      else if(stage==='rupture')breakWorld(f)
      else drive(f)
      if(!orbital&&stage!=='rupture')weather(f,road.visible,close)
    }
  }
}
