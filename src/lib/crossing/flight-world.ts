// The drowned boroughs. Original skyline and river, their distances compressed for an arcade chase.
import * as T from 'three'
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
const skyFrag=`
uniform float clock, night, escape, lens, ending, aspect;
varying vec2 viewPlane;
${flow}
vec3 sky(vec2 p){
  float daylight=1.-night*.78;
  float y=smoothstep(-.26,.68,p.y);
  vec3 dawn=mix(vec3(.81,.344,.165),vec3(.045,.126,.226),y);
  vec3 storms=mix(vec3(.236,.153,.208),vec3(.028,.03,.096),y);
  vec3 ray=normalize(vec3(p,1.));
  vec2 weather=ray.xy*vec2(3.1,7.8)+vec2(clock*.013,0.);
  float veil=fBm(weather);
  float layer=fBm(weather*1.72+veil*.91);
  float cloud=smoothstep(.35,.76,layer+.37*veil-.067);
  vec3 smoke=mix(vec3(.233,.218,.268),vec3(.013,.027,.054),smoothstep(.15,.83,layer)*smoothstep(-.26,.77,p.y));
  vec3 color=mix(mix(dawn,storms,night),smoke*daylight,cloud*.86);
  vec2 shift=p-vec2(-.39,.128);
  float sun=length(shift);
  color+=vec3(1.,.51,.19)*daylight*(exp(-3.2*sun)*.68+(1.-smoothstep(.076,.081,sun))*(1.3-cloud));
  color+=vec3(.74,.49,.32)*exp(-9.*abs(shift.y))*exp(-1.6*sun)*daylight;
  return color;
}
vec3 starField(vec2 p){
  vec2 u=p*398.;
  float point=pow(hash(floor(u)),98.)*(1.-smoothstep(.014,.54,length(fract(u)-.5)));
  float dust=pow(fBm(vec2(1.8*p.x+clock*.003,4.*p.y-p.x)),3.);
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
    float h=fBm(sea*8.+clock*.013);
    color=mix(vec3(.002,.011,.036),vec3(.053,.133,.146),smoothstep(.39,.66,h));
    color+=vec3(.29,.43,.55)*smoothstep(.542,.78,fBm(sea*19.+vec2(h,.06*clock)));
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
  float swirl=fBm(vec2(24.*r+sin(7.*q.x),2.2*radial.y+clock*.34));
  float fire=(disk*.81+bend*.84+exp(-12.*abs(r-1.071)))*(.24+1.25*swirl);
  fire+=.48*exp(-1.9*abs(r-1.));
  vec3 accretion=mix(vec3(1.,.213,.045),vec3(.81,.78,.62),smoothstep(.4,1.25,fire));
  vec3 behind=(color+fire*accretion)*smoothstep(.962,1.021,r);
  behind+=vec3(.9,.69,.36)*exp(-88.*abs(r-1.02));
  return mix(color,behind,smoothstep(.012,.47,lens));
}
void main(){
  vec2 p=viewPlane*vec2(aspect,1.);
  vec3 color=escape>.999?space(p):sky(p);
  if(escape>.001&&escape<=.999)color=mix(color,space(p),escape);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`
const waterFrag=`
varying vec3 world;
uniform float clock,night;
${flow}
void main(){
  vec2 p=world.xz*.87;
  float wave=fBm(p*vec2(.51,4.)+vec2(clock*.44,clock*.82));
  float ridge=noise(p*vec2(1.35,25.)-clock*.41)*.46+wave*.54;
  float sun=exp(-.10*abs(world.x+max(0.,cameraPosition.z-world.z)*.46+(wave-.5)*18.));
  vec3 water=mix(vec3(.008,.028,.05),vec3(.052,.126,.147),wave);
  water+=vec3(.47,.185,.054)*sun*(.23+2.*smoothstep(.37,.84,ridge))*(1.-night*.64);
  water+=vec3(.08,.14,.21)*smoothstep(.68,.91,ridge);
  float fog=smoothstep(40.,295.,distance(world,cameraPosition));
  gl_FragColor=vec4(mix(water,mix(vec3(.38,.22,.17),vec3(.1,.085,.134),night),fog),.68+.21*ridge);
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
  float type=fract(float(gl_InstanceID)*.618034);
  pane=uv*max(vec2(1.),floor(span*vec2(.53+.45*type,.48+.14*type)+.5));
  world=(modelMatrix*p).xyz;
  norm=normal;
  id=float(gl_InstanceID);
  #ifdef MIRROR
    world.y*=-1.;
    world.x+=.52*sin(world.y*3.)+.09*cos(world.z*11.);
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const towerFrag=`
varying vec3 world,norm;
varying vec2 pane;
varying float id;
uniform float night;
${flow}
void main(){
  float individuality=hash(vec2(id,.56));
  float height=clamp(world.y/78.,0.,1.);
  vec3 wall=mix(vec3(.042,.039,.043),vec3(.056,.136,.181),individuality);
  wall*=.39+height*.42;
  vec2 cell=fract(pane),room=floor(pane);
  vec2 aa=clamp(fwidth(pane),.001,.48);
  float office=smoothstep(.35,.67,individuality);
  vec2 border=mix(vec2(.19,.21),vec2(.052,.09),office);
  vec2 edge=min(cell,1.-cell);
  vec2 paneMask=smoothstep(border-aa*.5,border+aa*.5,edge);
  float rib=paneMask.x*paneMask.y;
  float light=hash(room+vec2(id,3.54*id));
  float storey=hash(vec2(room.y,id+4.3));
  float power=smoothstep(.55,.65,mix(light,storey,.36*office));
  vec3 v=normalize(cameraPosition-world);
  vec3 ray=reflect(-v,norm);
  float sunset=pow(max(0.,dot(ray,normalize(vec3(-.6,.24,-1.)))),12.);
  float facing=abs(dot(v,norm));
  float interior=cell.x+.135*dot(v,cross(norm,vec3(0,1,0)))/max(.26,facing);
  float curtain=mix(.18,1.,smoothstep(.65*fract(17.*light)-.08,.65*fract(17.*light)+.05,interior));
  float shade=(.35+.65*cell.y)*mix(curtain,1.,office*.45);
  float ledge=1.-smoothstep(.02,.04+aa.y,edge.y);
  float fin=1.-smoothstep(.015,.05+aa.x,edge.x);
  wall*=.64+.44*abs(norm.x)+.31*storey;
  wall+=vec3(.027,.031,.04)*(ledge+.63*fin);
  vec3 tint=mix(vec3(1.,.45,.115),vec3(.36,.65,.95),smoothstep(.64,.84,.71*individuality+.29*storey));
  vec3 glass=vec3(.083,.136,.208)*(.19+.58*office+.29*height)*(.8+ray.y-.5*facing);
  glass+=vec3(.49,.24,.12)*sunset*(1.-.7*night);
  vec3 windows=power*tint*shade*(.19+.78*light)+wall*.23+max(glass,vec3(.002));
  float coverage=(1.-2.*border.x)*(1.-2.*border.y);
  vec3 color=mix(wall,windows,mix(rib,coverage,smoothstep(.23,.48,max(aa.x,aa.y))));
  if(norm.y>.5)color=vec3(.085,.091,.115);
  float haze=smoothstep(54.,320.,distance(world,cameraPosition));
  color=mix(color,mix(vec3(.52,.26,.177),vec3(.126,.095,.15),night),haze);
  #ifdef MIRROR
    color*=.54;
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
class Strip{
  list:T.Matrix4[]=[]
  add(x:number,y:number,z:number,w:number,h:number,d:number,rot=0){
    this.list.push(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),rot),V(w,h,d)))
  }
  connect(a:T.Vector3,b:T.Vector3,r:number){
    const u=b.clone().sub(a),h=u.length()
    this.list.push(new T.Matrix4().compose(a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),u.normalize()),V(r,h,r)))
  }
  flush(p:T.Object3D,m:T.Material){
    const a=attach(p,new T.InstancedMesh(new T.BoxGeometry(),m,this.list.length))
    this.list.forEach((v,i)=>a.setMatrixAt(i,v))
    a.computeBoundingSphere()
    return a
  }
}

export function harbour(scene:T.Scene,high:boolean,map:T.Texture){
  const u={clock:{value:0},night:{value:0},escape:{value:0},lens:{value:0},ending:{value:0},aspect:{value:1}}
  const sky=piece(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 viewPlane;void main(){viewPlane=position.xy;gl_Position=vec4(position.xy,.999,1.);}`,
    fragmentShader:skyFrag
  }))
  sky.frustumCulled=false;sky.renderOrder=-500
  const city=block(scene)
  const steel=new T.MeshStandardMaterial({color:0x565466,metalness:.25,roughness:.65})
  const stone=new T.MeshStandardMaterial({color:0x827062})
  const sea=piece(city,new T.PlaneGeometry(800,840),new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,fragmentShader:waterFrag,
    vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`
  }))
  sea.rotation.x=-Math.PI*.5;sea.renderOrder=-5
  const skyLit=attach(scene,new T.HemisphereLight(0xffebdb,0x354465,1.53))
  const sun=attach(scene,new T.DirectionalLight(0xffad63,2.77),-30,55,-50)
  const rand=dice(9537),low=lamp(0xff994d)
  const towers=new Strip(),wharves=new Strip(),quays=new Strip(),struts=new Strip(),bulbs=new Strip()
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
          bulbs.add(edge,high?2.03:1.47,z+l*2.52-6.6,.16,.17,.24)
        }
      }
      for(let j=0;j<(high?8:5);j++){
        if(j<3&&island<=-.36||j===0&&rand()<.37)continue
        const x=side*(x0+16*j)
        const width=7+rand()*7,depth=7+rand()*6.7,h=7+rand()**1.8*(j<2?63:101)
        towers.add(x,h*.5+.15,z,width,h,depth)
        if(h>30){
          towers.add(x,h+1.64,z,width*.69,3.3,depth*.69)
          bulbs.add(x+width*.29,h+3.41,z+.2,.32,.19,.32)
        }
        if(rand()<.38)struts.add(x,h+4.4,z,.15,9,.15)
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
  spire(-43,-153,true);spire(44,-487,false);spire(38,-803,true)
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
  const copper=new T.MeshStandardMaterial({color:0x5da28c,roughness:.82})
  const monument=block(city,23,0,-46)
  piece(monument,new T.CylinderGeometry(11,15,2,11),stone,0,.9)
  piece(monument,new T.CylinderGeometry(4,6,6,4),stone,0,4)
  piece(monument,new T.CylinderGeometry(1.57,3.36,12,15),copper,0,13)
  piece(monument,new T.SphereGeometry(1.28,12,10),copper,0,20)
  for(let j=-3;j<=3;j++)piece(monument,new T.ConeGeometry(.19,2.7,6),copper,1.6*Math.sin(j*.47),20+.98*Math.cos(j*.47)).rotation.z=-j*.47
  piece(monument,new T.CylinderGeometry(.63,1.09,7.6,12),copper,-2.14,21).rotation.z=.34
  piece(monument,new T.BoxGeometry(1.82,3.4,1.4),copper,1.96,17,1.4).rotation.z=-.42
  piece(monument,new T.SphereGeometry(.97,12,12),low,-3.45,25)
  glow(monument,map,0xff9f40,-3.45,25.3,0,7,.89)
  towers.flush(city,new T.ShaderMaterial({uniforms:u,vertexShader:towerVert,fragmentShader:towerFrag}))
  if(high)towers.flush(city,new T.ShaderMaterial({uniforms:u,defines:{MIRROR:1},side:T.BackSide,vertexShader:towerVert,fragmentShader:towerFrag}))
  struts.flush(city,steel);wharves.flush(city,stone);bulbs.flush(city,low)
  quays.flush(city,new T.ShaderMaterial({uniforms:u,vertexShader:towerVert,fragmentShader:quayFrag}))
  return (z:number,clock:number,aspect:number,night:number,escape:number,lens:number,ending:number)=>{
    u.clock.value=clock;u.aspect.value=aspect;u.night.value=night
    u.escape.value=escape;u.lens.value=lens;u.ending.value=ending
    sea.position.z=z
    city.visible=escape<1
    skyLit.intensity=1.53+escape*.58
    sun.intensity=2.77-night*1.23
  }
}
