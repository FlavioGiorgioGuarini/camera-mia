import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {sceneAsset} from './scene-fetch'
import {base} from '../catalog'
import {group,mesh,flare,neon,V} from './orbit'
import {Raid,core,radius,hz,recharge} from './raid'
import type {World,Frame} from './api'
import type {interceptor} from './mars-art'

const tips:Record<string,string[]>={
 it:['Spostati','Schiva','Respingi','Respinto','Colpito'],
 en:['Move','Dodge','Deflect','Deflected','Hit'],
 es:['Muévete','Esquiva','Repele','Repelido','Impacto'],
 fr:['Décale-toi','Esquive','Parer','Paré','Touché'],
 ja:['移動','回避','反射','反射成功','被弾'],
 'pt-BR':['Mova-se','Desvie','Rebater','Rebatido','Atingido'],
 ru:['Двигайся','Уклонись','Отразить','Отражено','Попадание'],
 uk:['Рухайся','Ухились','Відбити','Відбито','Влучання'],
 'zh-Hans':['移动','闪避','反弹','已反弹','被击中'],
 ko:['이동','회피','반사','반사 성공','피격'],
 he:['תנועה','התחמקות','הדיפה','נהדף','פגיעה'],
 ar:['تحرّك','راوغ','صدّ','تم الصدّ','إصابة'],
 sw:['Sogea','Kwepa','Zuia','Imezuiwa','Umegongwa'],
 pl:['Ruszaj','Unik','Odbij','Odbito','Trafienie']
}

export async function pilot(signal?:AbortSignal){
 try{return (await sceneAsset(new GLTFLoader(),base+'orbit/skiff.glb',signal)).scene}
 catch{
  const fallback=new T.Group()
  mesh(fallback,new T.OctahedronGeometry(core),neon(0xbafff6))
  return fallback
 }
}

export function arena(court:T.Group,w:World,ship:ReturnType<typeof interceptor>,craft:T.Group,objective:string){
 const root=group(court,0,0,1.5),c=w.camera
 const [move,dodge,block,deflected,hit]=tips[w.lang??'en']??tips.en
 const axes=Array.from({length:4},()=>new T.Vector4())
 const widths=new T.Vector4()
 const u={
  path:{value:axes},widths:{value:widths},clock:{value:0},heat:{value:0},state:{value:0},
  rim:{value:radius},core:{value:core},pilot:{value:new T.Vector2()},cool:{value:0}
 }
 // Analytic floor decals. The opaque centre and its perimeter stay legible
 // against the calendar relief even when the camera is foreshortened.
 const floor=mesh(root,new T.PlaneGeometry(9.4,9.4),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:u,
  vertexShader:`varying vec2 p;
   void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;
   uniform vec4 path[4],widths;
   uniform vec2 pilot;
   uniform float heat,clock,rim,core,state,cool;
   float ring(float d,float w,float aa){return 1.-smoothstep(w,w+aa,abs(d));}
   void main(){
    float r=length(p);
    if(r>rim+.13)discard;
    float aa=max(.006,fwidth(r)),d=20.;
    for(int i=0;i<4;i++){
     vec2 b=path[i].zw-path[i].xy,v=p-path[i].xy;
     float k=clamp(dot(v,b)/max(dot(b,b),.00001),0.,1.);
     d=min(d,length(v-b*k)-widths[i]);
    }
    vec3 cyan=vec3(.11,.94,.87);
    float tick=step(.73,cos(atan(p.y,p.x)*64.));
    float edge=ring(r-rim,.018,aa)+ring(r-rim+.1,.036,aa)*tick;
    vec3 col=vec3(.005,.022,.035)+cyan*edge;
    float alpha=.65+edge*.32;
    if(r<=rim && state<1.5){
     float band=ring(d,.025,aa);
     float shape=1.-smoothstep(-aa,aa,d);
     float hatching=smoothstep(.15,.55,cos((p.x+p.y)*18.-clock*4.));
     vec3 tone=mix(vec3(1.,.52,.083),vec3(1.,.073,.04),state);
     float ink=shape*(.15+.18*hatching+.30*heat)+band*.9;
     col+=tone*ink+band*.16+tone*.18*exp(-abs(d)*9.);
     alpha+=min(.34,ink);
    }
    vec2 v=p-pilot;
    float l=length(v);
    float ready=step(cool,atan(v.x,-v.y)/6.283185+.5);
    float border=ring(l-core,.024,aa)+ring(l-core-.22,.026,aa)*(.2+.8*ready);
    col=mix(col,vec3(.006,.025,.04),.85*(1.-smoothstep(core,core+.14,l)));
    col+=cyan*border+vec3(.33)*border;
    gl_FragColor=vec4(col,clamp(alpha+border,0.,1.));
    #include <colorspace_fragment>
   }`
 }),0,.025,0)
 floor.rotation.x=-Math.PI/2
 root.add(craft)
 const halo=flare(root,0x24ffee,0,0,0,1.6)
 const shield=mesh(root,new T.IcosahedronGeometry(.55,2),new T.MeshBasicMaterial({
  transparent:true,opacity:.22,depthWrite:false,color:0x42ffef,wireframe:true
 }))
 const rays=axes.map(()=>{
  const g=group(root),glow=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  mesh(g,new T.CylinderGeometry(.018,.04,1,8),glow)
  const sheath=glow.clone()
  mesh(g,new T.CylinderGeometry(.04,.137,1,10),sheath)
  const end=flare(root,0xff8844,0,0,0,1.35)
  return {g,glow,sheath,end}
 })
 const source=V(),up=V(0,1,0),point=V(),direction=V()
 let sim=new Raid(w.mild),echo=0
 function tick(f:Frame){
  const before=sim.round,hits=sim.hits,blocks=sim.parries,ready=!sim.cooldown
  sim.advance(f.dt,f.right,f.forward,f.pressed)
  if(sim.done)return true
  const pan=sim.x/radius
  if(before!==sim.round)w.sound('rush',pan)
  if(ready&&sim.cooldown)w.sound('click',pan)
  if(sim.hits>hits){w.hurt(w.mild?90:165);w.sound('impact',pan)}
  if(sim.parries>blocks){w.sound('chime',pan);echo=.29}
  const cameraRange=Math.max(12.05,5.75/(Math.tan(c.fov*Math.PI/360)*Math.max(.25,c.aspect)))
  c.position.set(0,1.1+cameraRange*.688,1.5+cameraRange*.726)
  c.lookAt(0,1.1,1.5)
  ship.fly(f.time,sim.phase,w.reduced)
  source.copy(ship.hull.position).sub(root.position)
  const warn=sim.tick<sim.warn,hot=sim.live
  const seconds=(warn?sim.warn-sim.tick:sim.span-sim.tick)/hz
  const time=w.reduced?0:f.time
  const heat=Math.min(1,sim.tick/sim.warn)
  u.state.value=warn?0:hot?1:2;u.heat.value=heat;u.clock.value=time
  u.pilot.value.set(sim.x,sim.z);u.cool.value=sim.cooldown/recharge
  craft.position.set(sim.x,.25+.019*Math.sin(time*5),sim.z)
  craft.rotation.set(w.reduced?0:-sim.vz*.025,-sim.vx*.085,w.reduced?0:-sim.vx*.054)
  halo.position.set(sim.x,.076,sim.z);halo.material.opacity=sim.shield?.84:.43
  shield.visible=sim.shield>0;shield.position.copy(craft.position);shield.rotation.y=time*2
  echo=Math.max(0,echo-f.dt)
  for(let i=0;i<4;i++){
   const j=i*5,a=axes[i],present=j<sim.segments.length
   widths.setComponent(i,present?sim.segments[j+4]:-20)
   if(present)a.fromArray(sim.segments,j)
   const {g,glow,sheath,end}=rays[i]
   const bounce=echo>0&&i===0
   g.visible=end.visible=bounce||present&&(warn||hot)
   if(!g.visible)continue
   if(bounce)point.copy(craft.position)
   else point.set((a.x+a.z)/2,.057,(a.y+a.w)/2)
   end.position.copy(point)
   g.position.lerpVectors(point,source,.5)
   direction.subVectors(source,point)
   const size=bounce?1.6:hot?1:.28+.25*heat
   g.scale.set(size,direction.length(),size);g.quaternion.setFromUnitVectors(up,direction.normalize())
   glow.color.setHex(bounce?0xbfffff:hot?0xffe6d3:0xffae3e)
   glow.opacity=bounce||hot?.94:.26+.27*heat
   end.material.color.setHex(bounce?0x37ffe9:hot?0xff3925:0xffae3e)
   sheath.color.copy(end.material.color);sheath.opacity=glow.opacity*.18
   end.material.opacity=glow.opacity*(w.mild?.42:.82)
  }
  const cue=sim.impact>0?deflected:sim.impact<0?hit:warn?move:dodge
  const hint=sim.round===0&&!w.touch&&warn?'↑ ↓ ← →   ':''
  w.hud(objective+'  '+(sim.round+1)+' / 8',hint+cue+'  ·  '+seconds.toFixed(1)+' s',
   block+(sim.cooldown?'  '+(sim.cooldown/hz).toFixed(1):''))
  return false
 }
 return {root,start(){sim=new Raid(w.mild);echo=0;root.visible=true},tick,round:()=>sim.round}
}
