import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {imprints,memories} from './forest-memories'
import {texts} from '../catalog'
import {manuscript} from './forest-ink'
import {group,mesh,halo,TAU,seed} from './forest-land'
import {paperSound} from './forest-paper-sound'
import type {World} from './api'

function deckle(i:number){
 const g=new T.PlaneGeometry(.53,.69,36,48),pos=g.attributes.position
 const rand=seed(523+i*77)
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j),y=pos.getY(j),u=g.attributes.uv.getX(j),v=g.attributes.uv.getY(j)
  const hole=v===0&&Math.abs(.84-u)<.08
  pos.setXYZ(j,x+(u===0||u===1?(rand()-.5)*.009:0),
   y+(v===0||v===1?(rand()-.5)*.012:0)+(hole?.02:0),
   -.013*Math.abs(x)*2.5+.003*Math.cos(21*x+4*y)+.002*Math.sin(y*18+x*5)+.002*rand())
 }
 g.computeVertexNormals()
 return g
}

// All timber, clamps, hanging wire, bulb guard and enamel trim share one draw per stand.
function casting(){
 const pieces:T.BufferGeometry[]=[]
 const add=(g:T.BufferGeometry,color:number)=>{
  const rgb=new T.Color(color),colors=[]
  for(let j=0;j<g.attributes.position.count;j++)colors.push(rgb.r,rgb.g,rgb.b)
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));pieces.push(g)
 }
 const timber=0x5c3524,rust=0x984a21,iron=0x302a27,gold=0xe6a24d
 const box=(x:number,y:number,z:number,a:number,b:number,c:number,ink:number)=>add(new T.BoxGeometry(a,b,c).translate(x,y,z),ink)
 const rim=(y:number,r:number,d:number,ink:number)=>add(new T.CylinderGeometry(r*.93,r,d,16).translate(0,y,0),ink)
 const rng=seed(5)
 box(0,.92,0,.082,1.91,.083,timber)
 for(let j=0;j<6;j++)box(rng()*.06-.03,.46,.042,.004,.4+rng()*.49,.004,0x331b0e)
 for(const y of [.07,.15,.96,1.74,1.83])rim(y,.073,.043,iron)
 for(let j=0;j<5;j++)box(.125*(j-2),1.344,0,.123,.794+rng()*.022,.064,j%2?0x704132:0x814c31)
 for(const y of [.961,1.727])box(0,y,0,.68,.032,.108,iron)
 for(const x of [-.297,.297]){
  box(x,1.34,0,.036,.8,.082,iron)
  for(const z of [-1,1]){
   for(const y of [1.01,1.675])add(new T.SphereGeometry(.014,6,5).translate(x,y,z*.044),gold)
   box(x*.53,1.707,z*.064,.04,.079,.014,rust)
   box(x*.53,1.68,z*.074,.047,.013,.012,gold)
  }
 }
 for(const y of [1.855,1.885,2.073])rim(y,.105,.023,iron)
 for(let j=0;j<6;j++)box(.085*Math.sin(j*TAU/6),1.98,.085*Math.cos(j*TAU/6),.007,.214,.007,rust)
 add(new T.CylinderGeometry(.034,.136,.07,12).translate(0,2.112,0),rust)
 rim(2.15,.036,.03,gold)
 const result=mergeGeometries(pieces)
 pieces.forEach(g=>g.dispose())
 return result
}

export function markers(w:World,glow:T.Texture){
 const iron=casting(),casework=new T.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.72})
 const lens=new T.CylinderGeometry(.068,.076,.177,16)
 const light=new T.MeshBasicMaterial({color:0xffe6a1})
 const views=[.05,1.37,0,0,-.7,.58,0,0]
 return (parent:T.Group,i:number,x:number,z:number)=>{
  const base=group(parent,x,0,z)
  base.rotation.y=views[i]
  mesh(base,iron,casework).castShadow=true
  mesh(base,lens,light,0,1.981,0)
  const page=manuscript(w.high)
  page.write(i,w.lang??'en',false)
  const sheet=new T.MeshBasicMaterial({map:page.texture,color:0xe9d9c3})
  const geo=deckle(i)
  for(const side of [-1,1]){
   const leaf=mesh(base,geo,sheet,0,1.346,side*.057)
   if(side<0)leaf.rotation.y=Math.PI
  }
  const flame=halo(base,glow,0xff8828,0,1.98,.006,2.48,.68)
  const veil=halo(base,glow,0xffbf5b,0,2.54,.01,1,.41)
  veil.scale.set(.42,3.8,1)
  return {base,flame,texture:page.texture}
 }
}

// Crease, curl and changing reflected light belong to the paper itself. The
// mirrored UV on the reverse keeps the letter forms legible through a full turn.
function stock(){
 const turn={value:0},tm={value:0},lamp={value:1}
 const recto={value:null as T.Texture|null},verso={value:null as T.Texture|null}
 const mat=new T.ShaderMaterial({
  uniforms:{turn,tm,lamp,recto,verso},side:T.DoubleSide,depthTest:false,depthWrite:false,
  vertexShader:`
   varying vec2 st;
   varying vec3 vView;
   uniform float turn,tm;
   void main(){
    st=uv;
    vec3 p=position;
    float fold=abs(uv.x-.49)*.063-abs(uv.y-.44)*.046;
    p.z+=fold+.005*sin(5.*p.x+tm)*(.5-p.y);
    float bend=turn*1.35;
    float a=bend*p.x*3.;
    p.x*=1.-.16*a*a;
    p.z+=a*p.x*.48+bend*.028*sin(p.y*8.+1.);
    vec4 view=modelViewMatrix*vec4(p,1.);
    vView=view.xyz;
    gl_Position=projectionMatrix*view;
   }`,
  fragmentShader:`
   varying vec2 st;
   varying vec3 vView;
   uniform sampler2D recto,verso;
   uniform float turn,tm,lamp;
   float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
   }
   void main(){
    vec2 uv=gl_FrontFacing?st:vec2(1.-st.x,st.y);
    vec3 n=normalize(cross(dFdx(vView),dFdy(vView)));
    float fuzz=hash(floor(st*vec2(540.,694.)));
    float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
    float burn=length((st-vec2(.085,.956))*vec2(.79,1.))+fuzz*.002;
    if(burn<.007||edge<fuzz*.004)discard;
    vec2 q=uv-.5;
    float dial=length(q*vec2(1.,1.24));
    float leak=.038+.06*turn;
    vec3 day=texture2D(recto,uv).rgb;
    vec3 night=texture2D(verso,uv).rgb;
    vec3 col=gl_FrontFacing?day:night;
    vec3 bleed=gl_FrontFacing?texture2D(verso,vec2(1.-uv.x,uv.y)).rgb:texture2D(recto,vec2(1.-uv.x,uv.y)).rgb;
    col*=mix(vec3(1.),bleed,leak);
    vec3 direction=normalize(vec3(-.44+.09*sin(tm),.65,.85));
    float r=dot(n,direction);
    float fold=min(abs(st.x-.49),abs(st.y-.44));
    float crease=1.-.18*exp(-fold*169.)+.08*exp(-abs(fold-.008)*245.);
    float oil=1.-.25*exp(-burn*50.)-.32*exp(-edge*78.);
    vec3 key=mix(vec3(.64,.72,.77),vec3(1.04,.98,.90),lamp);
    col*=key*(.47+.79*max(.0,r))*(.96+.12*fuzz)*crease*oil;
    col*=1.24-.6*dial;
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
 return {turn,tm,lamp,recto,verso,mat}
}

export function readLeaf(w:World){
 const ink=stock(),back=manuscript(w.high),sfx=paperSound(w)
 const card=mesh(w.camera,deckle(8),ink.mat)
 const vignette=mesh(w.camera,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x040808,transparent:true,opacity:.6,depthWrite:false,depthTest:false}))
 card.visible=vignette.visible=false
 card.renderOrder=1020;vignette.renderOrder=1010
 // Three draws the transparent pass after the opaque pass, regardless of renderOrder.
 ink.mat.transparent=true;ink.mat.forceSinglePass=true
 ink.verso.value=back.texture
 const lang=w.lang??'en',notes=memories[lang]??memories.en
 let index=-1,u=0,goal=0,age=0
 function flip(){
  if(index<0||age<.28||u!==goal)return
  goal=1-goal;sfx.turn(index,!!goal)
 }
 function open(i:number,face:T.Texture){
  index=i;age=u=goal=0
  back.write(i,lang,true)
  ink.recto.value=face
  card.visible=vignette.visible=true
  w.actions=[{label:'↻  '+notes.turn,run:flip}]
  sfx.lift(i)
 }
 function tick(dt:number,lit:boolean){
  age+=dt
  const side=Math.sign(goal-u)
  u=w.reduced?goal:u+side*Math.min(dt/.61,Math.abs(goal-u))
  if(Math.abs(u-goal)<.0001)u=goal
  const angle=Math.PI*T.MathUtils.smoothstep(u,0,1)
  const lift=w.reduced?1:T.MathUtils.smoothstep(age,0,.39)
  const aspect=w.camera.aspect,wide=aspect>1.46&&innerHeight<=530
  const tan=Math.tan(w.camera.fov*Math.PI/360)
  const height=Math.min(wide?.77:innerHeight<680?.49:.6,(wide?.54: .84)*aspect*.69/.53)
  const t=w.reduced?0:age
  const s=.68*tan*height/.69
  ink.turn.value=Math.sin(angle)
  ink.tm.value=t;ink.lamp.value=lit?1:0
  card.scale.setScalar(s*(.29+.71*lift))
  card.position.set((wide?-.4:0)*.34*tan*aspect,((wide?0:.052)-.84*(1-lift))*.34*tan,-.34)
  card.rotation.set(.022*Math.cos(t*1.3)+.58*(1-lift),-angle+.022*Math.sin(t*.73),.018*Math.cos(t*1.64)-.14*(1-lift),'ZYX')
  vignette.position.z=-.42;vignette.scale.set(1.2*aspect*tan,1.2*tan,1)
  vignette.material.opacity=.67*lift
  const imprint=index===7?texts(lang).myRoom.toLocaleUpperCase():imprints[index]
  return {caption:u<.5?imprint+'  ·  '+notes.front[index]:notes.back[index],canClose:age>.35}
 }
 function close(){
  index=-1;card.visible=vignette.visible=false;w.actions=undefined;sfx.put()
 }
 return {open,tick,close,dispose:sfx.dispose}
}
