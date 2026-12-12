import {hunter,pursuit as roadChase} from './forest-hunt'
import {forestSound} from './forest-sound'
import * as T from 'three'
import type {World,Frame,Factory} from './api'
import {glowMap,vec,seed,places,car,woodland,group,mesh,halo,ceramic,TAU} from './forest-land'
import {base as siteBase} from '../catalog'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {surfaces} from './forest-surfaces'
import {coupe} from './forest-car'
import {Terrain} from './forest-land'
import {paper,fibre,stalker,receiver} from './forest-entities'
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
    float hash(vec2 p){
      vec3 r=fract(p.xyx*vec3(.1031,.1030,.0973));
      r+=dot(r,r.yzx+33.33);
      return fract((r.x+r.y)*r.z);
    }
    float cloud(vec2 p){
      vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
    }
    void main(){
      vec3 d=normalize(dir),l=normalize(vec3(-.26,.39,-1.));
      float dist=length(d-l);
      vec3 color=mix(vec3(.036,.073,.085),vec3(.002,.006,.02),smoothstep(.0,.63,d.y));
      color+=vec3(.47,.59,.56)*exp(-9.*dist)+vec3(.8)*(1.-smoothstep(.038,.041,dist));
      vec2 p=d.xz*vec2(3.2,6.6)/max(.15,d.y+.13);
      float vapour=cloud(p)*.5+cloud(p*2.7)*.29+cloud(p*6.9)*.14+cloud(p*15.3)*.07;
      float cover=smoothstep(.35,.8,vapour);
      color*=1.-cover*.82;
      color+=cover*vec3(.036,.054,.062)*(.31+exp(-2.2*dist));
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
  let mask=Number(resume?.mask)&127
  const roadStart=mask===127&&['drive','chase','verge'].includes(resume?.stage)
  const maps=surfaces(w.high,siteBase)
  const field=roadStart?new Terrain():woodland(woods,w.high,map,maps)
  const relays=(roadStart?[]:[
    {x:4.25,z:39.66,angle:-1.08,site:0},
    {x:33.7,z:25.7,angle:-.98,site:2}
  ]).map(station=>{
    const {x,z,angle}=station
    field.rect(x,z,.58,.58)
    return {...station,animate:receiver(woods,map,x,z,angle)}
  })
  const path=roadStart?((_x:number,_z:number,x:number,z:number)=>[x,z]):navigator(field)
  const vehicle=coupe(root,map,w.high),chassis=vehicle.body,beam=vehicle.beam.intensity
  const monster=fibre(root,map,w.high,w.mild)
  const jaw=monster.body
  const stranger=stalker(road,map,w.mild)
  const quake=collapse(root,road,map)
  const red=new T.PointLight(0xe54427,2,7)
  const ember=new T.PointLight(0xff9b54,3.8,5)
  root.add(red,ember)
  let signal=Number(resume?.signal)&3,charge=0,tuning=-1,prompted=0
  const save=(data:Record<string,unknown>)=>w.checkpoint(signal?{...data,signal,mask}:{...data,mask})
  let stage:Stage='woods',elapsed=0,reading=-1,bookTime=0
  let transitioned=false,count=0
  const brain=hunter(),overtake=roadChase(),layers=forestSound(w.audio)
  let rest=0,pulse=0,pursuit=false,warn=0
  let steer=0,brake=0,lastBarrier=-1,pathAt=-1,routeAt=-1,routeId=-1
  let waypoint=[0,0],guide=[0,0],initial=vec(),orbital=false,scored=false
  const written=new T.MeshBasicMaterial({color:0xff9d49})
  const letters=places.map(([x,z],i)=>{
    if(i<7&&(mask&(1<<i))){count++;return null}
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
    return {base,sheet,flame}
  })
  const barriers:T.Group[]=[]
  function prepareRoad(){
    woodland(road,w.high,map,maps,true)
    function join(parts:T.BufferGeometry[]){
      const geo=mergeGeometries(parts)
      parts.forEach(p=>p.dispose())
      return geo
    }
    const legs=join([-1,1].map(s=>new T.BoxGeometry(.25,1.3,.28).translate(s*1.97,.65,0)))
    const board=new T.BoxGeometry(4.74,.81,.19)
    const bands=[-1,1].map(side=>join(Array.from({length:9},(_,k)=>
      new T.BoxGeometry(.23,.9,.03).rotateZ(-.42*side).translate(.5*(k-4),.81,.119))))
    const worn=ceramic(0xbb8357),stripe=new T.MeshBasicMaterial({color:0xe7763f}),grey=ceramic(0x545353)
    detour.forEach((z,i)=>{
      const sign=group(road,-2*lanes[i],.09,z)
      barriers.push(sign)
      mesh(sign,legs,grey)
      for(const s of [-1,1]){
        halo(sign,map,0xf76228,s*1.97,1.31,0,1.34,.82)
      }
      mesh(sign,board,worn,0,.81)
      mesh(sign,bands[lanes[i]>0?1:0],stripe)
    })
  }
  prepareRoad()
  function followCar(close:number){
    const c=w.camera,b=chassis.position
    const narrow=1-ease(c.aspect,.5,1.22)
    const offset=w.reduced?-2.4:-5.2+.67*close
    c.position.set(b.x+offset*(1-.56*narrow),w.reduced?3:2.1+3.1*close,b.z+7.61+1.6*narrow)
    c.lookAt(b.x,1,b.z-5.3)
  }
  function stageTo(s:Stage){
    if(s!=='woods'&&s!=='verge')layers?.silence()
    stage=s;elapsed=0;w.driving=s==='chase'
    road.visible=s!=='woods'
    woods.visible=s==='woods'
    stranger.body.visible=s==='turn'||s==='chase'
    jaw.visible=s==='woods'||s==='verge'||s==='rupture'
    w.cinematic=!['woods','verge'].includes(s)
    vehicle.beam.intensity=s==='woods'?0:beam
    vehicle.update(s==='verge'?185-roadEnd:s==='chase'||s==='turn'?91:0,0,s==='turn'||s==='verge')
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
      if(count)brain.signal(w.pos.x,w.pos.z)
      w.say(signal===3?text.frequency+' ✓':signal?nextSignal():text.wake,4)
    }
    if(s==='drive'){
      w.music('drive')
      save({stage:'drive'})
      chassis.position.set(0,.05,185)
      followCar(0)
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
      ember.color.setHex(0xff9b54);ember.intensity=3.8
      w.music('chase')
      save({stage:'verge'})
      chassis.position.set(.13,.05,roadEnd)
      chassis.rotation.set(0,.18,0)
      w.pos.set(-1.59,0,roadEnd-1.6)
      w.yaw=-.14;w.pitch=-.04
      jaw.position.set(0,0,roadEnd+13)
      rest=0;brain.signal(w.pos.x,w.pos.z)
      w.say(text.last,2.3)
    }
    if(s==='rupture'){
      w.music('rupture')
      w.sound('impact');w.say(text.split,3)
      initial=w.pos.clone()
      initial.y+=w.eye
      letters[7]!.base.visible=false
    }
  }
  w.yaw=0;w.pitch=-.022;w.eye=1.64
  stageTo(roadStart?resume.stage:'woods')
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
    const entry=letters[i]!
    layers?.silence()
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
      brain.signal(w.pos.x,w.pos.z)
      if(count===1)w.say(text.beam,3)
    }
    w.sound('chime')
  }
  function showPaper(f:Frame){
    const item=letters[reading]!.sheet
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
  function hunt(f:Frame,walking:boolean){
    const j=jaw.position,p=w.pos
    const d=hypot(p.x-j.x,p.z-j.z),h=3+count
    const end=stage==='verge',clear=end||field.clear(j.x,j.z,p.x,p.z)
    const targetAngle=facing(j.x,j.z),pan=-Math.sin(targetAngle)
    const active=rest<=0&&elapsed>(end?.45:1.75)
    const r=1.08+.121*h,trail=brain.trail()
    const result=brain.step({
      dt:active?f.dt:0,distance:d,clear,walking,running:f.run,lit:f.light,angle:targetAngle,pitch:w.pitch,
      pages:count,mild:w.mild,road:end,x:p.x,z:p.z,atTrail:hypot(trail.x-j.x,trail.z-j.z)<.79,contact:d<r+1.08
    })
    const {phase,x,z,entry,speed,beam,spent,blind}=result
    const search=phase==='search'||phase==='listen'||phase==='still'
    const moving=active&&speed>0
    const attack=active?result.strike:0,tension=active?result.wind:0
    if(!end&&moving&&(f.time>pathAt||entry)){
      waypoint=path(j.x,j.z,x,z);pathAt=f.time+.27
    }
    const dx=(end||clear&&blind===0?x:waypoint[0])-j.x,dz=(end||clear&&blind===0?z:waypoint[1])-j.z
    const l=hypot(dx,dz)||.01
    const s=Math.min(l,speed*(signal===3?.76:1)*f.dt)/l
    if(moving&&(!clear||d>r+.27)){
      if(end||field.open(j.x+dx*s,j.z))j.x+=dx*s
      if(end||field.open(j.x,j.z+dz*s))j.z+=dz*s
    }
    j.y=end?0:field.floor(j.x,j.z)
    const yaw=phase==='still'?jaw.rotation.y:Math.atan2(x-j.x,z-j.z)+(phase==='search'?Math.sin(f.time*1.41)*.81:0)
    const delta=yaw-jaw.rotation.y
    jaw.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-f.dt*(search?2.45:9)))
    if(active&&entry){
      if(phase==='coil'||phase==='strike')w.sound('rush',pan)
      if(phase==='surge'||phase==='listen'&&d<19)w.sound('growl',pan)
    }
    if(result.hit&&active){
      const damage=(w.mild?63:137)+count*(w.mild?7:22)
      w.hurt(damage);w.sound('impact',pan)
    }
    rest-=f.dt
    monster.pose(f.dt,h,moving,attack,tension,phase==='surge',phase==='listen'||phase==='still',d,field.floor,end,p)
    red.position.copy(j);red.position.y+=Math.min(h*.49,3.5)
    red.intensity=(1.03+result.breath+attack*11+tension*6)*(w.mild?.54:1)
    const near=clamp(1-d/26,0,1)
    layers?.update(f.time,phase,targetAngle,result.breath,clear,tension,w.mild)
    if(near>.26&&f.time>pulse){
      pulse=f.time+1.7-near*1.08;w.sound('pulse',pan)
    }
    if(d<9&&!pursuit&&!search){pursuit=true;w.music('chase')}
    if((d>18||blind>3.1)&&pursuit&&!end){pursuit=false;w.music('forest')}
    const caption=phase==='surge'||phase==='strike'?3:phase==='coil'?2:spent?4:phase==='listen'?0:phase==='search'?1:-1
    const warning=active&&caption>=0&&d<24?text.warnings[Math.max(0,caption)]:''
    return {near,beam,d,warning}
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
        rest=Math.max(3,rest);brain.signal(w.pos.x,w.pos.z)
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
    const walking=w.move(f,end?(x,z)=>Math.abs(x)<4.35&&z>=-156&&z<=roadEnd-1:field.open,3.55,7.15)
    p.y=end?.045:field.floor(p.x,p.z)
    const hit=hunt(f,walking)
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
      const o=letters[i]!
      o.base.rotation.y=Math.atan2(p.x-x,p.z-z)
      o.flame.material.opacity=.74+.08*Math.sin(f.time*3)
    }
    ember.position.set(x,2,z+.34)
    const prompt=can?(i===-1?text.start:text.read):''
    const danger=hit.warning?'   ◈ '+hit.warning:hit.near>.44?'   ◈ '+Math.ceil(hit.d)+' '+text.metre+(hit.beam?' ❄':''):''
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
    red.intensity=0;ember.intensity=0
    if(stage==='drive'){
      const u=ease(elapsed,0,9.5)
      b.z=185-u*91
      const t=Math.min(1,elapsed/9.5)
      vehicle.update(185-b.z,6*91/9.5*t*(1-t),elapsed>6.8)
      b.x=.53*Math.sin(Math.PI*u*2)
      followCar(ease(elapsed,.5,5.7))
      w.hud(text.salt,'07 / 08')
      if(elapsed>=9.5||f.skip||f.pressed)stageTo('turn')
    }else if(stage==='turn'){
      const p=ease(elapsed,.57,2.4)
      c.position.set(-1.28,1.61,b.z-.86)
      const turn=p*Math.PI
      c.lookAt(aim.set(-1.1-9*Math.sin(turn),1.4+2.42*p,b.z-9*Math.cos(turn)))
      stalker.position.set(-1.51,0,b.z+21-17.8*ease(elapsed,.8,4.72))
      stalker.rotation.y=Math.PI
      const stare=ease(elapsed,2.4,4.24)
      stranger.pose(elapsed*1.46,stare,-.045)
      ember.color.setHex(0x9bd9dd)
      ember.position.set(-2.51,5.63,stalker.position.z+.61)
      ember.intensity=7.8*stare
      if(!w.reduced){
        c.lookAt(aim.set(-1.1-9*Math.sin(turn),1.4+2.42*p+.8*stare,b.z-9*Math.cos(turn)-5.8*stare))
      }
      red.position.set(-1.51,3.8,stalker.position.z-1.6);red.intensity=w.mild?4:11
      if(elapsed>=2.62&&!warn){warn=1;w.sound('growl',.2)}
      w.hud(text.shadow)
      if(elapsed>=4.77||f.skip||f.pressed)stageTo('chase')
    }else if(stage==='chase'){
      const input=clamp(f.right,-1,1)
      steer=T.MathUtils.damp(steer,input,11,f.dt)
      b.x=clamp(b.x+steer*f.dt*6.66,-3.39,3.39)
      brake=Math.max(0,brake-f.dt)
      const speed=(w.mild?10.7:14.1)+(f.forward>.4?1.64:0)
      const rolling=speed*(brake>0?.59:1)
      b.z-=f.dt*rolling
      vehicle.update(185-b.z,rolling,brake>0)
      w.pos.copy(b)
      chassis.rotation.y=-steer*.083
      vehicle.wheel.rotation.z=-steer*.71
      // It overtakes the driver on the shoulder and falls back when the next barrier approaches.
      const {x,z,rush,turn}=overtake(elapsed,f.dt,brake>0)
      stalker.position.set(x,0,b.z+z)
      stalker.rotation.y=turn
      red.position.set(x*.78,3.8,stalker.position.z+.7)
      red.intensity=(w.mild?1.5:6.7)*rush
      stranger.pose(4.77*1.46+elapsed*2.17,rush,-x*.072)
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
      w.hud(text.steer+(w.touch?'  ⇆':'  ·  A / D  ⇆'),info)
      const shake=w.reduced?0:brake*.047*Math.sin(48*f.time)
      c.position.set(b.x-.382,1.315+shake,b.z-.074)
      c.lookAt(aim.set(b.x+input*.69,1.57,b.z-18))
      if(b.z<=roadEnd)stageTo('verge')
    }
  }
  function breakWorld(f:Frame){
    const c=w.camera
    const t=elapsed
    w.hud(text.fault,'08 / 08')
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
        red.intensity=0
        if(w.scene.fog instanceof T.FogExp2)w.scene.fog.density=0
        w.scene.background=new T.Color(0x02030a)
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
    ready:maps.ready,
    dispose:()=>layers?.dispose(),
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
