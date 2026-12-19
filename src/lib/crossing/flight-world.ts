// The drowned boroughs. Original skyline and river, their distances compressed for an arcade chase.
import * as T from 'three'
import {embankment} from './flight-monument.ts'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const TAU=Math.PI*2
export function dice(seed:number){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
export function attach<G extends T.Object3D>(owner:T.Object3D,g:G,x=0,y=0,z=0){
  owner.add(g);g.position.set(x,y,z);return g
}
export function block(owner:T.Object3D,x=0,y=0,z=0){return attach(owner,new T.Group(),x,y,z)}
export function piece(owner:T.Object3D,g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0){
  return attach(owner,new T.Mesh(g,m),x,y,z)
}
export function lamp(color:number){return new T.MeshBasicMaterial({color})}
export function haze(){
  const data=new Uint8Array(64*64*4)
  for(let i=0;i<64*64;i++){
    const d=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32
    data[i*4]=data[i*4+1]=data[i*4+2]=255
    data[i*4+3]=255*Math.max(0,1-d)**2.4
  }
  const t=new T.DataTexture(data,64,64)
  t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
  return t
}
export function glow(owner:T.Object3D,map:T.Texture,c:number,x:number,y:number,z:number,r:number,a:number){
  const m=new T.SpriteMaterial({map,color:c,depthWrite:false,transparent:true,opacity:a,blending:T.AdditiveBlending})
  const s=attach(owner,new T.Sprite(m),x,y,z)
  s.scale.setScalar(r);return s
}
const flow=`
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1057,.096));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);u*=u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),u.x),u.y);
}
float fBm(vec2 p){
  mat2 m=mat2(1.75,1.04,-1.04,1.75);
  float h=.517*noise(p);
  p=m*p;h+=.253*noise(p);
  p=m*p;h+=.129*noise(p);
  p=m*p;h+=.067*noise(p);
  p=m*p;return h+.034*noise(p);
}
`
// Recover the world ray at the four corners. A translation of the jet
// leaves the sky still, while yaw, pitch, roll and lens changes move it
// with the skyline. The final orbital composition keeps its own framing.
const skyVert=`
varying vec2 viewPlane;
varying vec3 skyRay;
void main(){
  viewPlane=position.xy;
  vec2 focal=vec2(projectionMatrix[0].x,projectionMatrix[1].y);
  vec2 slope=(position.xy+projectionMatrix[2].xy)/focal;
  skyRay=vec3(slope,-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,.999,1.);
}`
const skyFrag=`
uniform float weather, night, escape, lens, ending, aspect;
uniform vec3 sunDirection;
varying vec2 viewPlane;
varying vec3 skyRay;
${flow}
vec3 sky(){
  float daylight=1.-night*.78;
  vec3 ray=normalize(skyRay);
  float y=smoothstep(-.16,.45,ray.y);
  vec3 dawn=mix(vec3(.81,.344,.165),vec3(.045,.126,.226),y);
  vec3 storms=mix(vec3(.236,.153,.208),vec3(.028,.03,.096),y);
  // Two wind speeds with denser strata towards the horizon. Keep both
  // fields in sky coordinates so the cumulus stays put through a bank.
  vec2 cloudUV=ray.xy*vec2(3.8,10.6)/(1.+.62*max(0.,ray.y))+vec2(weather*.013,0.);
  float veil=fBm(cloudUV);
  float layer=fBm(cloudUV*1.72+veil*.91+vec2(weather*.016,0.));
  float cloud=smoothstep(.35,.76,layer+.37*veil-.067)*smoothstep(-.035,.18,ray.y);
  vec3 smoke=mix(vec3(.233,.218,.268),vec3(.013,.027,.054),smoothstep(.15,.83,layer)*y);
  vec3 color=mix(mix(dawn,storms,night),smoke*daylight,cloud*.86);
  float sun=length(ray-sunDirection);
  float halo=exp(-4.9*sun);
  float lining=4.*cloud*(1.-cloud);
  float disk=(1.-smoothstep(.028,.033,sun))*(1.25-1.18*cloud);
  color+=vec3(1.,.51,.19)*daylight*(halo*(.76-.38*cloud+.29*lining)+disk);
  color+=vec3(.74,.49,.32)*exp(-13.*abs(ray.y-sunDirection.y)-2.5*sun)*daylight;
  return color;
}
vec3 starField(vec2 p){
  vec2 u=p*398.;
  float point=pow(hash(floor(u)),98.)*(1.-smoothstep(.014,.54,length(fract(u)-.5)));
  float dust=pow(fBm(vec2(1.8*p.x+weather*.003,4.*p.y-p.x)),3.);
  return vec3(.003,.004,.012)+point*vec3(.76,.87,1.)+vec3(.154,.108,.218)*dust;
}
vec3 space(vec2 st){
  // A thin blue limb and a closing curve of city lights pin the viewer over the Atlantic.
  float zoom=.05+smoothstep(.12,1.,lens);
  vec2 p=st-vec2(.09,.18);
  float R=(.055+.16*zoom+.65*ending)*min(1.,aspect+.28);
  float d=length(p);
  vec2 radial=p/max(d,.0001);
  vec2 bent=st-radial*min(.75,R*R*1.86/max(.003,d))*smoothstep(.01,.5,lens);
  vec3 color=starField(bent);
  float limb=bent.y+.265+.13*dot(bent,bent)+.73*lens;
  color+=vec3(.046,.37,.93)*exp(-abs(limb)*44.);
  if(limb<0.){
    vec2 sea=vec2(bent.x,limb*1.4);
    float h=fBm(sea*8.+weather*.013);
    color=mix(vec3(.002,.011,.036),vec3(.053,.133,.146),smoothstep(.39,.66,h));
    color+=vec3(.29,.43,.55)*smoothstep(.542,.78,fBm(sea*19.+vec2(h,.06*weather)));
    color+=vec3(1.,.55,.16)*pow(hash(floor(527.*sea)),9.)*smoothstep(.58,.8,h);
    color+=vec3(.14,.41,.69)*exp(limb*19.);
  }
  // Bent paths above and below an inclined accretion disc.
  float r=d/R;
  vec2 q=mat2(.972,.235,-.235,.972)*p/R;
  float warped=q.y-.69*exp(-q.x*q.x*.31);
  float radialDistance=length(vec2(q.x,warped*7.));
  float disk=exp(-abs(warped)*11.)*(1.-smoothstep(2.5,6.2,radialDistance));
  float bend=exp(-10.*abs(length(vec2(q.x,q.y*1.16))-1.61));
  float swirl=fBm(vec2(24.*r+sin(7.*q.x),2.2*radial.y+weather*.34));
  float fire=(disk*.81+bend*.84+exp(-12.*abs(r-1.071)))*(.24+1.25*swirl);
  fire+=.48*exp(-1.9*abs(r-1.));
  vec3 accretion=mix(vec3(1.,.213,.045),vec3(.81,.78,.62),smoothstep(.4,1.25,fire));
  vec3 behind=(color+fire*accretion)*smoothstep(.962,1.021,r);
  behind+=vec3(.9,.69,.36)*exp(-88.*abs(r-1.02));
  return mix(color,behind,smoothstep(.012,.47,lens));
}
void main(){
  vec2 p=viewPlane*vec2(aspect,1.);
  vec3 color=escape>.999?space(p):sky();
  if(escape>.001&&escape<=.999)color=mix(color,space(p),escape);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`
// A cell smaller than two pixels contributes its mean, not a moving
// outlier. Use the same swell where mirrored facades cross the surface.
const waves=`
float band(vec2 p,vec2 span,vec2 rate,vec2 drift){
  vec2 size=span*rate;
  float weight=1.-smoothstep(.22,.5,max(size.x,size.y));
  return (noise(p*rate+drift*weather)-.5)*weight;
}
float swell(vec2 p,vec2 span){
  return band(p,span,vec2(.073,.19),vec2(.063,.13));
}
`
const waterFrag=`
varying vec3 world;
uniform float weather,night;
uniform vec3 sunDirection;
${flow}
${waves}
void main(){
  vec2 p=world.xz,span=fwidth(p);
  float roll=swell(p,span);
  float chop=band(p,span,vec2(.21,.56),vec2(.17,.37));
  float ripple=band(p,span,vec2(.42,1.71),vec2(.44,.82));
  float crest=band(p,span,vec2(1.35,4.7),vec2(-.41,.63));
  float wave=.5+roll*.41+chop*.3+ripple*.19+crest*.1;
  float ridge=.5+roll*.12+chop*.17+ripple*.35+crest*.36;
  vec3 ray=world-cameraPosition;
  float dist=length(ray);
  float elevation=cameraPosition.y/max(dist,.01);
  float offset=dot(ray.xz,vec2(-sunDirection.z,sunDirection.x));
  float sun=exp(-.11*abs(offset+(wave-.5)*18.))*(1.-.77*smoothstep(.04,.67,abs(elevation-sunDirection.y)));
  vec3 water=mix(vec3(.008,.028,.05),vec3(.052,.126,.147),wave);
  water+=vec3(.47,.185,.054)*sun*(.23+2.*smoothstep(.37,.84,ridge))*(1.-night*.64);
  water+=vec3(.08,.14,.21)*smoothstep(.68,.91,ridge);
  float fog=smoothstep(40.,295.,dist);
  float grazing=1.-smoothstep(.05,.69,elevation);
  // The river is less transparent directly beneath the aircraft. A
  // shallow viewing angle reveals the inverted skyline below the plane.
  float opacity=mix(.89,.59,grazing)+.115*(ridge-.5);
  #ifdef SHALLOW
    opacity=max(opacity,.83);
  #endif
  gl_FragColor=vec4(mix(water,mix(vec3(.38,.22,.17),vec3(.1,.085,.134),night),fog),opacity);
  #include <colorspace_fragment>
}`
const towerVert=`
varying vec3 world,norm;
varying vec2 pane;
varying float id;
void main(){
  vec4 p=instanceMatrix*vec4(position,1.);
  vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vec2 span=vec2(abs(normal.x)>.5?size.z:size.x,size.y);
  // Instance numbers change as distant blocks leave the visible strip.
  // Key the facade to its fixed address, including each setback.
  id=dot(instanceMatrix[3].xyz,vec3(.713,.491,.347));
  float type=fract(id*.618034);
  pane=uv*max(vec2(1.),floor(span*vec2(.53+.45*type,.48+.14*type)+.5));
  world=(modelMatrix*p).xyz;
  norm=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
  #ifdef MIRROR
    world.y*=-1.;
    norm.y*=-1.;
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const towerFrag=`
varying vec3 world,norm;
varying vec2 pane;
varying float id;
uniform float night,weather;
uniform vec3 sunDirection;
${flow}
#ifdef MIRROR
  ${waves}
#endif
void main(){
  float individuality=hash(vec2(id,.56));
  float height=clamp(abs(world.y)/78.,0.,1.);
  vec2 grid=pane;
  #ifdef MIRROR
    // Distort where the reflected ray crosses the river, not at a
    // tower vertex. Both reflected and real windows use the same seed.
    float ratio=cameraPosition.y/max(.001,cameraPosition.y-world.y);
    vec2 hit=mix(cameraPosition.xz,world.xz,ratio);
    float ripple=swell(hit,fwidth(hit));
    grid+=vec2(.81,1.83)*ripple*smoothstep(.05,19.,-world.y);
  #endif
  vec3 wall=mix(vec3(.042,.039,.043),vec3(.056,.136,.181),individuality);
  wall*=.39+height*.42;
  vec2 cell=fract(grid),room=floor(grid);
  vec2 footprint=fwidth(grid);
  float distant=smoothstep(.36,1.4,max(footprint.x,footprint.y));
  vec2 aa=clamp(footprint,.001,.48);
  float office=smoothstep(.35,.67,individuality);
  vec2 border=mix(vec2(.19,.21),vec2(.052,.09),office);
  vec2 edge=min(cell,1.-cell);
  vec2 paneMask=smoothstep(border-aa*.5,border+aa*.5,edge);
  float rib=paneMask.x*paneMask.y;
  float light=hash(room+vec2(id,3.54*id));
  float storey=hash(vec2(room.y,id+4.3));
  float power=smoothstep(.55,.65,mix(light,storey,.36*office));
  float plant=1.-step(1.,mod(room.y+floor(13.*individuality),14.));
  power=mix(power*(1.-plant),.29,distant);
  power*=smoothstep(.8,2.8,abs(world.y))*(.62+.38*night);
  vec3 v=normalize(cameraPosition-world);
  vec3 ray=reflect(-v,norm);
  #ifdef MIRROR
    // The virtual window looks up at the real sky above the river.
    ray.y=-ray.y;
  #endif
  float sunset=pow(max(0.,dot(ray,sunDirection)),12.);
  float facing=abs(dot(v,norm));
  float interior=cell.x+.135*dot(v,cross(norm,vec3(0,1,0)))/max(.26,facing);
  float curtain=mix(.18,1.,smoothstep(.65*fract(17.*light)-.08,.65*fract(17.*light)+.05,interior));
  float shade=mix((.35+.65*cell.y)*mix(curtain,1.,office*.45),.58,distant);
  float ledge=1.-smoothstep(.02,.04+aa.y,edge.y);
  float fin=1.-smoothstep(.015,.05+aa.x,edge.x);
  wall*=.64+.44*abs(norm.x)+.31*storey;
  wall+=vec3(.027,.031,.04)*(ledge+.63*fin)*(1.-distant);
  vec3 tint=mix(vec3(1.,.45,.115),vec3(.36,.65,.95),smoothstep(.64,.84,.71*individuality+.29*storey));
  vec3 glass=vec3(.083,.136,.208)*(.19+.58*office+.29*height)*(.8+ray.y-.5*facing);
  glass+=vec3(.49,.24,.12)*sunset*(1.-.7*night);
  float horizon=1.-smoothstep(.01,.115,abs(ray.y-.046));
  glass+=mix(vec3(.13,.065,.037),vec3(.036,.076,.125),night)*horizon;
  vec3 windows=power*tint*shade*(.19+.78*mix(light,.76,distant))+wall*.23+max(glass,vec3(.002));
  float coverage=(1.-2.*border.x)*(1.-2.*border.y);
  vec3 color=mix(wall,windows,mix(rib,coverage,smoothstep(.23,.48,max(aa.x,aa.y))));
  float seam=1.-smoothstep(.008,.053+aa.x*.19,abs(fract(grid.x*.25)-.5));
  color=mix(color,wall*1.6,seam*(1.-distant)*(.64-.46*office));
  float salt=1.-smoothstep(.5,2.2,abs(world.y)+.18*light);
  color=mix(color,vec3(.021,.032,.033),salt*.78);
  if(abs(norm.y)>.5)color=vec3(.085,.091,.115);
  float haze=smoothstep(54.,320.,distance(world,cameraPosition));
  color=mix(color,mix(vec3(.52,.26,.177),vec3(.126,.095,.15),night),haze);
  #ifdef MIRROR
    color*=.53+.22*ripple;
  #endif
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`
// Rain-darkened quay slabs with expansion joints and a wet waterline.
const quayFrag=`
varying vec3 world,norm;
uniform float night;
${flow}
void main(){
  vec2 p=abs(norm.y)>.5?world.xz:vec2(world.x+world.z,world.y*2.);
  p*=vec2(.32,.54);
  vec2 gap=abs(fract(p)-.5);
  float joint=smoothstep(.456,.49,max(gap.x,gap.y));
  float pool=noise(p*.57+4.*noise(p*.23));
  vec3 wet=mix(vec3(.032,.025,.027),vec3(.085,.108,.142),smoothstep(.45,.7,pool));
  float grain=hash(floor(p+.5));
  vec3 color=wet*(.66+.36*grain+.17*noise(p*7.))*(1.-.65*joint);
  color*=.34+.66*smoothstep(.17,1.3,world.y);
  color+=vec3(.075,.035,.01)*pool*(1.-night);
  gl_FragColor=vec4(mix(color,vec3(.12,.098,.133),smoothstep(70.,290.,distance(world,cameraPosition))),1.);
  #include <colorspace_fragment>
}`
// One additive batch of reflections for the actual lamps on the quays.
// The glints stay on the water even when the aircraft banks or climbs.
const glintVert=`
varying vec2 st;
varying vec2 surface;
varying float strength;
void main(){
  vec3 bulb=instanceMatrix[3].xyz;
  vec2 ray=bulb.xz-cameraPosition.xz;
  float dist=max(.01,length(ray));
  float ratio=cameraPosition.y/max(.01,cameraPosition.y+bulb.y);
  vec2 along=ray/dist,across=vec2(-along.y,along.x);
  surface=cameraPosition.xz+ratio*ray;
  surface+=along*position.y*min(4.8,1.05+dist*.063)+across*position.x*(.52+.004*dist);
  st=position.xy*2.;
  strength=1.-smoothstep(68.,148.,dist);
  gl_Position=projectionMatrix*viewMatrix*vec4(surface.x,.012,surface.y,1.);
}`
const glintFrag=`
uniform float weather,night;
varying vec2 st;
varying vec2 surface;
varying float strength;
${flow}
${waves}
void main(){
  float crest=.5+band(surface,fwidth(surface),vec2(1.35,4.7),vec2(-.41,.63));
  float profile=1.-smoothstep(.0,.99,length(st+vec2(.57*(crest-.5),0.)));
  profile*=1.-smoothstep(.78,1.,abs(st.x));
  float glow=profile*strength*(.12+.55*night)*smoothstep(.19,.7,crest);
  gl_FragColor=vec4(1.,.47,.125,glow);
  #include <colorspace_fragment>
}`

type WindowUpdate=(z:number)=>void
const stretch=64,ahead=392,behind=128
class Strip{
  private update:WindowUpdate[]
  constructor(update:WindowUpdate[]){this.update=update}
  list:T.Matrix4[]=[]
  add(x:number,y:number,z:number,w:number,h:number,d:number,rot=0){
    this.list.push(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),rot),V(w,h,d)))
  }
  connect(a:T.Vector3,b:T.Vector3,r:number){
    const u=b.clone().sub(a),h=u.length()
    this.list.push(new T.Matrix4().compose(a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),u.normalize()),V(r,h,r)))
  }
  flush(p:T.Object3D,m:T.Material,shape:T.BufferGeometry=new T.BoxGeometry()){
    // The flight camera looks down -Z with a 350 m far plane. Copy only
    // the current section, leaving a margin for the camera offset, bridge
    // cables and tilted frustum. No uploads between 64 m boundaries.
    const n=this.list.length
    const data=new Float32Array(n*16)
    this.list.sort((a,b)=>a.elements[14]-b.elements[14])
    this.list.forEach((v,i)=>v.toArray(data,i*16))
    let capacity=0,start=0
    for(let i=0;i<n;i++){
      while(data[16*i+14]-data[16*start+14]>=ahead+behind)start++
      capacity=Math.max(capacity,i-start+1)
    }
    const a=attach(p,new T.InstancedMesh(shape,m,capacity))
    a.count=0
    a.frustumCulled=false
    a.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.update.push(z=>{
      let first=0
      while(first<n&&data[16*first+14]<z-ahead)first++
      let end=first
      while(end<n&&data[16*end+14]<z+behind)end++
      a.count=end-first
      if(!a.count)return
      a.instanceMatrix.array.set(data.subarray(16*first,16*end))
      a.instanceMatrix.clearUpdateRanges()
      a.instanceMatrix.addUpdateRange(0,16*a.count)
      a.instanceMatrix.needsUpdate=true
    })
    return a
  }
}

export function harbour(scene:T.Scene,high:boolean,map:T.Texture,monument:T.Group,view:{touch?:boolean;reduced?:boolean;mild?:boolean}={}){
  const deep=high&&!view.touch
  const weather={value:0}
  const sunDirection={value:V(-.46,.16,-1).normalize()}
  const u={sunDirection,weather,night:{value:0},escape:{value:0},lens:{value:0},ending:{value:0},aspect:{value:1}}
  const sky=piece(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,
    vertexShader:skyVert,
    fragmentShader:skyFrag
  }))
  sky.frustumCulled=false;sky.renderOrder=-500
  const city=block(scene)
  const steel=new T.MeshStandardMaterial({color:0x565466,metalness:.25,roughness:.65})
  const stone=new T.MeshStandardMaterial({color:0x827062})
  const sea=piece(city,new T.PlaneGeometry(800,840),new T.ShaderMaterial({
    uniforms:u,defines:deep?{}:{SHALLOW:1},transparent:true,depthWrite:false,fragmentShader:waterFrag,
    vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`
  }))
  sea.rotation.x=-Math.PI*.5;sea.renderOrder=-5
  const skyLit=attach(scene,new T.HemisphereLight(0xffebdb,0x354465,1.53))
  // Keep the broad warm key elevated for the aircraft and landmarks,
  // but align its bearing with the sunset and the path on the river.
  const keyX=-50*sunDirection.value.x/sunDirection.value.z
  const sun=attach(scene,new T.DirectionalLight(0xffad63,2.77),keyX,55,-50)
  const rand=dice(9537),low=lamp(0xff994d)
  const sections:WindowUpdate[]=[],strip=()=>new Strip(sections)
  const towers=strip(),wharves=strip(),quays=strip(),struts=strip(),bulbs=strip(),glints=strip(),tanks=strip()
  const landmarks=[[-43,-153,true],[44,-487,false],[38,-803,true]] as const
  for(let z=70;z> -1480;z-=15){
    for(const side of [-1,1]){
      const bay=9*Math.sin(z*.038+side*2)+7*Math.cos(z*.051)
      const x0=38+bay
      const island=Math.sin(z*.058+side*.8)+.5*Math.sin(z*.12)
      if(island>-.36){
        const edge=side*(x0-5)
        quays.add(side*(x0+42),.59,z,94,1.29,15)
        struts.add(edge,1.32,z,.3,.2,15)
        if(high)struts.add(edge,1.94,z,.056,.067,15)
        for(let l=0;l<6;l++){
          if(high)struts.add(edge,1.65,z+l*2.52-6.6,.114,.64,.114)
          const height=high?2.03:1.47,along=z+l*2.52-6.6
          bulbs.add(edge,height,along,.16,.17,.24)
          glints.add(edge,height,along,1,1,1)
        }
      }
      for(let j=0;j<(high?8:5);j++){
        if(j<3&&island<=-.36||j===0&&rand()<.37)continue
        const x=side*(x0+16*j)
        const width=7+rand()*7,depth=7+rand()*6.7,h=7+rand()**1.8*(j<2?63:101)
        const mast=rand()<.38
        // Reserve the entire crown, including the corners of the twisted
        // glass spire. The seeded sequence is unchanged beyond the gap.
        if(landmarks.some(([sx,sz])=>Math.abs(x-sx)<12.5+width*.5&&Math.abs(z-sz)<11.5+depth*.5))continue
        // Extend the foundation through the surface without moving the roof.
        towers.add(x,h*.5-.05,z,width,h+.4,depth)
        if(h>30){
          towers.add(x,h+1.64,z,width*.69,3.3,depth*.69)
          bulbs.add(x+width*.29,h+3.41,z+.2,.32,.19,.32)
        }
        if(mast)struts.add(x,h+4.4,z,.15,9,.15)
        else if(deep&&h<29&&j<4&&Math.cos(x*7+z)>.28){
          const a=x+width*.19,b=z-depth*.12
          tanks.add(a,h+1.6,b,1.43,1.46,1.43)
          for(const s of [-1,1])for(const k of [-1,1])struts.add(a+s*.78,h+.9,b+k*.78,.139,1.58,.139)
        }
      }
    }
  }
  // Manhattan's terraced crown and the faceted glass obelisk stand above the flooded grid.
  function spire(x:number,z:number,empire:boolean){
    let h=0
    const levels=empire?[18,16,34,11,8,7,5,4]:[10,12,12,12,12,12,12,12]
    for(const [j,l] of levels.entries()){
      const w=empire?[24,19,15,12,9,7,4,2][j]:18-j*.88
      towers.add(x,h+l*.5,z,w,l,w*.85,empire?0:j*.099)
      if(empire||j===7)bulbs.add(x,h+l,z,w,.16,w*.85)
      h+=l
    }
    struts.add(x,h+7.5,z,.46,15,.46)
    bulbs.add(x,h+15,z,.52,.76,.52)
    glow(city,map,0xff8844,x,h+15,z,4,.81)
  }
  for(const [x,z,empire] of landmarks)spire(x,z,empire)
  const arches=[-126,-361,-595,-838,-1095]
  for(const z of arches){
    struts.add(0,26,z,208,1.31,7.55)
    for(const side of [-1,1]){
      const x=side*22
      for(const s of [-1,1]){
        wharves.add(x+s*3.1,25,z,2.53,50,5.1)
        bulbs.add(x+s*3.1,50.2,z,.79,.43,.89)
        for(let j=0;j<20;j++)struts.add(x+s*3.1,j*2.52,z,2.64,.18,5.3)
      }
      for(const h of [26,41,48])wharves.add(x,h,z,9,2,5.27)
      for(const s of [-1,1]){
        const v=(t:number)=>V(x+side*t*59,28+20*(t-1)**2,z+s*2.8)
        const arc=(t:number)=>V(Math.sign(x)*t*22,31+17*t*t,z+s*2.8)
        for(let j=0;j<26;j++){
          for(const [a,f] of [v,arc].entries()){
            const p=f(j/26),q=f((j+1)/26)
            struts.connect(p,q,.32)
            struts.connect(p,V(p.x,26,p.z),.094)
            if(!a||j%3===0)bulbs.add(q.x,q.y,q.z,.23,.21,.23)
          }
        }
      }
    }
  }
  attach(city,monument,21,0,-49)
  // Soft blue light from the river separates the face from the sunset.
  const fill=attach(scene,new T.DirectionalLight(0xb9e8ff,1.58),24,24,46)
  embankment(monument,deep,u.night)
  towers.flush(city,new T.ShaderMaterial({uniforms:u,vertexShader:towerVert,fragmentShader:towerFrag})).name='Manhattan'
  if(deep)towers.flush(city,new T.ShaderMaterial({uniforms:u,defines:{MIRROR:1},side:T.BackSide,vertexShader:towerVert,fragmentShader:towerFrag})).name='Manhattan · riflesso'
  struts.flush(city,steel);wharves.flush(city,stone);bulbs.flush(city,low)
  quays.flush(city,new T.ShaderMaterial({uniforms:u,vertexShader:towerVert,fragmentShader:quayFrag})).name='Banchine'
  const shimmer=glints.flush(city,new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    vertexShader:glintVert,fragmentShader:glintFrag
  }),new T.PlaneGeometry())
  shimmer.material.forceSinglePass=true
  shimmer.name='Luci sul fiume'
  shimmer.renderOrder=-4
  if(deep){
    const tank=new T.LatheGeometry([[.001,0],[1,.03],[1,1.72],[1.12,1.77],[.02,2.52]].map(([r,y])=>new T.Vector2(r,y)),10)
    tanks.flush(city,new T.MeshStandardMaterial({color:0x544341,roughness:.72}),tank)
  }
  let sector=Infinity,previous=0
  return (z:number,clock:number,aspect:number,night:number,escape:number,lens:number,ending:number)=>{
    const next=Math.floor(z/stretch)*stretch
    if(sector!==next){
      sector=next
      for(const update of sections)update(sector)
    }
    if(!view.reduced)weather.value+=Math.max(0,clock-previous)*(view.mild?.42:1)
    previous=clock
    u.aspect.value=aspect;u.night.value=night
    u.escape.value=escape;u.lens.value=lens;u.ending.value=ending
    sea.position.z=z
    fill.intensity=1.53+night*.61
    // Keep her torch inside the narrower portrait frustum on approach.
    monument.position.x=aspect<.82?Math.max(14.5,26*aspect):21
    monument.position.z=aspect<.82?-64:-49
    monument.visible=z>monument.position.z-22
    city.visible=escape<1
    skyLit.intensity=1.53+escape*.58
    sun.intensity=2.77-night*1.23
  }
}
