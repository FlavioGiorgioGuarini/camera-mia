import{Q as e,lt as t,tt as n}from"./shared.CYNRS3Dv.js";import{B as r,D as i,Dt as a,It as o,J as s,K as c,M as l,Nr as u,Ot as d,P as f,Pr as p,Tt as m,Ut as h,Xt as g,Y as _,Yt as v,cr as y,ct as b,d as x,dr as S,en as C,et as w,hr as T,ht as E,kt as D,l as O,mr as k,n as A,pr as j,qn as M,r as N,tr as P,ur as F,v as I,vr as L,w as R}from"./three.core.BdVQHfVD.js";import{r as z}from"./scene-fetch.C2RRKgeV.js";import{t as B}from"./scene-glb.KR9SVSHT.js";import{t as V}from"./GLTFLoader.Bdf3x5vw.js";import{t as ee}from"./BufferGeometryUtils.Cfxe5GQ3.js";function H(e,t,n){let i=[],a=[],o=[],s=[],c=[],l=new I;function u(e,t,n,r,s,u,d){i.push(e,t,n),a.push(r,s),c.push(d),o.push(l.r*u,l.g*u,l.b*u)}function f(e,t,n,r){let a=Math.PI*2/e;for(let o=0;o<e;o++){let e=t+a*o,c=e+a,d=Math.sin(e)*(o%2?n:1),f=Math.cos(e)*(o%2?n:1),p=Math.sin(c)*(o%2?1:n),m=Math.cos(c)*(o%2?1:n),h=Math.hypot(p-d,m-f);for(let e=1;e<r.length;e++){let[t,n]=r[e-1],[a,o,c,g,_,v=0]=r[e],y=i.length/3,b=h*(n+o)*.5;l.setHex(c),u(d*n,t,f*n,0,0,g,v),u(p*n,t,m*n,b,0,g,v),s.push(y,y+1,y+2),o?(u(p*o,a,m*o,b,1,_,v),u(d*o,a,f*o,0,1,_,v),s.push(y,y+2,y+3)):u(0,a,0,b*.5,1,_,v)}}}f(22,.085,.77,[[0,10.5],[1.24,10.16,9010803,.17,.64,1],[1.32,10.35,5590345,.27,.68],[1.57,10.35,0xcebb9c,.8,1],[1.57,9.94,0xaea390,1,.65],[1.86,9.94,5260350,.76,.62,3],[1.96,10.08,0xb7ac94,.7,.95],[1.96,9.32,0xc0ad95,.94,.86],[1.96,0,8484198,.92,.16]]),f(4,-.56-Math.PI/4,1,[[1.96,6.32],[2.25,6.32,8616044,.26,.9],[2.37,5.92,0xbfae91,1,.65],[2.67,5.92,7826020,.58,.47],[2.8,6.03,0xe5cfad,.75,.91],[2.91,5.22,0xcbb692,1,.64],[5.02,4.52,0xc6ad94,.77,.48,1],[5.15,4.92,6575187,.32,.6],[5.35,4.92,0xe9dab7,.85,1],[5.39,4.5,0xd4c0a0,.8,.44],[6.26,4.5,0xb0957f,.86,.54,2],[6.36,4.93,6444365,.25,.58],[6.58,4.93,0xf5dfbd,.84,1],[6.7,4.4,0xe5c9ab,1,.71],[6.92,4.4,3752263,.55,.77],[7,4.2,9600108,.72,.95],[7,0,5590090,.76,.14]]);let p=new x;for(let[e,t,n]of[[`position`,i,3],[`uv`,a,2],[`color`,o,3],[`finish`,c,1]])p.setAttribute(e,new r(t,n));p.setIndex(s),p.computeVertexNormals();let m=new P({uniforms:{night:n},vertexColors:!0,vertexShader:`
   attribute float finish;
   varying vec3 stone;
   varying vec4 panel;
   void main(){
    float key=max(0.,dot(normal,vec3(-.374,.687,-.623)));
    float fill=max(0.,dot(normal,vec3(.42,.42,.8)));
    stone=color*(vec3(.27,.247,.24)+vec3(1.,.51,.24)*key+vec3(.32,.43,.57)*fill);
    panel=vec4(uv,finish,position.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:`
   varying vec3 stone;
   varying vec4 panel;
   uniform float night;
   void main(){
    vec3 surface=stone;
    if(panel.z>.5&&panel.z<1.5){
     vec2 grid=vec2(panel.x*.9,panel.w*2.7);
     vec2 px=fwidth(grid);
     grid.x+=.5*mod(floor(grid.y),2.);
     vec2 d=min(fract(grid),1.-fract(grid));
     float joints=min(smoothstep(.018,.035+px.x,d.x),smoothstep(.032,.06+px.y,d.y));
     float fleck=fract(dot(floor(grid),vec2(.427,.741)));
     float fade=1.-smoothstep(.25,1.3,max(px.x,px.y));
     surface*=mix(.9,(.86+.25*fleck)*(.57+.43*joints),fade);
     surface*=mix(vec3(.29,.43,.49),vec3(1.),smoothstep(.18,.62,panel.w+.09*fleck));
    }else if(panel.z>1.5){
     float gallery=step(panel.z,2.5);
     float pos=panel.x*mix(.94,1.10,gallery);
     float dx=fwidth(pos);
     float arch=abs(fract(pos)-.5);
     float opening=1.-smoothstep(.21,.25+dx*.6,arch);
     opening*=smoothstep(.08,.19,panel.y)*(1.-smoothstep(.72,.93,panel.y+arch*arch*1.6));
     surface=mix(surface,vec3(.021,.017,.024),opening);
     surface+=opening*(.36+.64*gallery)*vec3(1.7,.74,.19)*(.65+.4*night);
    }
    gl_FragColor=vec4(surface,1.);
    #include <colorspace_fragment>
   }`}),h=new d(p,m);if(h.name=`Bastione`,e.add(h),t){let t=new d(p,m);t.scale.y=-1,t.name=`Bastione · riflesso`,e.add(t)}}var U=(e=0,t=0,n=0)=>new p(e,t,n),te=Math.PI*2;function W(e){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}function G(e,t,n=0,r=0,i=0){return e.add(t),t.position.set(n,r,i),t}function K(e,t=0,n=0,r=0){return G(e,new c,t,n,r)}function q(e,t,n,r=0,i=0,a=0){return G(e,new d(t,n),r,i,a)}function J(e){return new D({color:e})}function ne(){let e=new Uint8Array(16384);for(let t=0;t<4096;t++){let n=Math.hypot(t%64-31.5,Math.floor(t/64)-31.5)/32;e[t*4]=e[t*4+1]=e[t*4+2]=255,e[t*4+3]=255*Math.max(0,1-n)**2.4}let t=new i(e,64,64);return t.magFilter=t.minFilter=E,t.needsUpdate=!0,t}function re(e,t,n,r,i,a,o,s){let c=new k({map:t,color:n,depthWrite:!1,transparent:!0,opacity:s,blending:2}),l=G(e,new j(c),r,i,a);return l.scale.setScalar(o),l}var Y=`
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
`,ie=`
varying vec2 viewPlane;
varying vec3 skyRay;
void main(){
  viewPlane=position.xy;
  vec2 focal=vec2(projectionMatrix[0].x,projectionMatrix[1].y);
  vec2 slope=(position.xy+projectionMatrix[2].xy)/focal;
  skyRay=vec3(slope,-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,.999,1.);
}`,ae=`
uniform float weather, night, escape, lens, ending, aspect;
uniform vec3 sunDirection;
varying vec2 viewPlane;
varying vec3 skyRay;
${Y}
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
}`,oe=`
float band(vec2 p,vec2 span,vec2 rate,vec2 drift){
  vec2 size=span*rate;
  float weight=1.-smoothstep(.22,.5,max(size.x,size.y));
  return (noise(p*rate+drift*weather)-.5)*weight;
}
float swell(vec2 p,vec2 span){
  return band(p,span,vec2(.073,.19),vec2(.063,.13));
}
`,se=`
varying vec3 world;
uniform float weather,night;
uniform vec3 sunDirection;
${Y}
${oe}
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
}`,ce=`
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
}`,le=`
varying vec3 world,norm;
varying vec2 pane;
varying float id;
uniform float night,weather;
uniform vec3 sunDirection;
${Y}
#ifdef MIRROR
  ${oe}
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
}`,ue=`
varying vec3 world,norm;
uniform float night;
${Y}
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
}`,de=`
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
}`,fe=`
uniform float weather,night;
varying vec2 st;
varying vec2 surface;
varying float strength;
${Y}
${oe}
void main(){
  float crest=.5+band(surface,fwidth(surface),vec2(1.35,4.7),vec2(-.41,.63));
  float profile=1.-smoothstep(.0,.99,length(st+vec2(.57*(crest-.5),0.)));
  profile*=1.-smoothstep(.78,1.,abs(st.x));
  float glow=profile*strength*(.12+.55*night)*smoothstep(.19,.7,crest);
  gl_FragColor=vec4(1.,.47,.125,glow);
  #include <colorspace_fragment>
}`,pe=64,me=392,he=128,ge=class{update;constructor(e){this.update=e}list=[];add(e,t,n,r,i,o,s=0){this.list.push(new a().compose(U(e,t,n),new C().setFromAxisAngle(U(0,1,0),s),U(r,i,o)))}connect(e,t,n){let r=t.clone().sub(e),i=r.length();this.list.push(new a().compose(e.clone().lerp(t,.5),new C().setFromUnitVectors(U(0,1,0),r.normalize()),U(n,i,n)))}flush(e,t,n=new O){let r=this.list.length,i=new Float32Array(r*16);this.list.sort((e,t)=>e.elements[14]-t.elements[14]),this.list.forEach((e,t)=>e.toArray(i,t*16));let a=0,o=0;for(let e=0;e<r;e++){for(;i[16*e+14]-i[16*o+14]>=520;)o++;a=Math.max(a,e-o+1)}let s=G(e,new w(n,t,a));return s.count=0,s.frustumCulled=!1,s.instanceMatrix.setUsage(f),this.update.push(e=>{let t=0;for(;t<r&&i[16*t+14]<e-me;)t++;let n=t;for(;n<r&&i[16*n+14]<e+he;)n++;s.count=n-t,s.count&&(s.instanceMatrix.array.set(i.subarray(16*t,16*n)),s.instanceMatrix.clearUpdateRanges(),s.instanceMatrix.addUpdateRange(0,16*s.count),s.instanceMatrix.needsUpdate=!0)}),s}};function _e(e,t,n,r,i={}){let a=t&&!i.touch,c={value:0},d={value:U(-.46,.16,-1).normalize()},f={sunDirection:d,weather:c,night:{value:0},escape:{value:0},lens:{value:0},ending:{value:0},aspect:{value:1}},p=q(e,new v(2,2),new P({uniforms:f,depthWrite:!1,depthTest:!1,vertexShader:ie,fragmentShader:ae}));p.frustumCulled=!1,p.renderOrder=-500;let m=K(e),h=new o({color:5657702,metalness:.25,roughness:.65}),g=new o({color:8548450}),_=q(m,new v(800,840),new P({uniforms:f,defines:a?{}:{SHALLOW:1},transparent:!0,depthWrite:!1,fragmentShader:se,vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`}));_.rotation.x=-Math.PI*.5,_.renderOrder=-5;let y=G(e,new s(0xffebdb,3490917,1.53)),x=-50*d.value.x/d.value.z,S=G(e,new l(0xffad63,2.77),x,55,-50),C=W(9537),w=J(0xff994d),T=[],E=()=>new ge(T),D=E(),O=E(),k=E(),A=E(),j=E(),M=E(),N=E(),F=[[-43,-153,!0],[44,-487,!1],[38,-803,!0]];for(let e=70;e>-1480;e-=15)for(let n of[-1,1]){let r=38+(9*Math.sin(e*.038+n*2)+7*Math.cos(e*.051)),i=Math.sin(e*.058+n*.8)+.5*Math.sin(e*.12);if(i>-.36){let i=n*(r-5);k.add(n*(r+42),.59,e,94,1.29,15),A.add(i,1.32,e,.3,.2,15),t&&A.add(i,1.94,e,.056,.067,15);for(let n=0;n<6;n++){t&&A.add(i,1.65,e+n*2.52-6.6,.114,.64,.114);let r=t?2.03:1.47,a=e+n*2.52-6.6;j.add(i,r,a,.16,.17,.24),M.add(i,r,a,1,1,1)}}for(let o=0;o<(t?8:5);o++){if(o<3&&i<=-.36||o===0&&C()<.37)continue;let t=n*(r+16*o),s=7+C()*7,c=7+C()*6.7,l=7+C()**1.8*(o<2?63:101),u=C()<.38;if(!F.some(([n,r])=>Math.abs(t-n)<12.5+s*.5&&Math.abs(e-r)<11.5+c*.5)){if(D.add(t,l*.5-.05,e,s,l+.4,c),l>30&&(D.add(t,l+1.64,e,s*.69,3.3,c*.69),j.add(t+s*.29,l+3.41,e+.2,.32,.19,.32)),u)A.add(t,l+4.4,e,.15,9,.15);else if(a&&l<29&&o<4&&Math.cos(t*7+e)>.28){let n=t+s*.19,r=e-c*.12;N.add(n,l+1.6,r,1.43,1.46,1.43);for(let e of[-1,1])for(let t of[-1,1])A.add(n+e*.78,l+.9,r+t*.78,.139,1.58,.139)}}}}function I(e,t,r){let i=0,a=r?[18,16,34,11,8,7,5,4]:[10,12,12,12,12,12,12,12];for(let[n,o]of a.entries()){let a=r?[24,19,15,12,9,7,4,2][n]:18-n*.88;D.add(e,i+o*.5,t,a,o,a*.85,r?0:n*.099),(r||n===7)&&j.add(e,i+o,t,a,.16,a*.85),i+=o}A.add(e,i+7.5,t,.46,15,.46),j.add(e,i+15,t,.52,.76,.52),re(m,n,0xff8844,e,i+15,t,4,.81)}for(let[e,t,n]of F)I(e,t,n);for(let e of[-126,-361,-595,-838,-1095]){A.add(0,26,e,208,1.31,7.55);for(let t of[-1,1]){let n=t*22;for(let t of[-1,1]){O.add(n+t*3.1,25,e,2.53,50,5.1),j.add(n+t*3.1,50.2,e,.79,.43,.89);for(let r=0;r<20;r++)A.add(n+t*3.1,r*2.52,e,2.64,.18,5.3)}for(let t of[26,41,48])O.add(n,t,e,9,2,5.27);for(let r of[-1,1]){let i=i=>U(n+t*i*59,28+20*(i-1)**2,e+r*2.8),a=t=>U(Math.sign(n)*t*22,31+17*t*t,e+r*2.8);for(let e=0;e<26;e++)for(let[t,n]of[i,a].entries()){let r=n(e/26),i=n((e+1)/26);A.connect(r,i,.32),A.connect(r,U(r.x,26,r.z),.094),t&&e%3!=0||j.add(i.x,i.y,i.z,.23,.21,.23)}}}}G(m,r,21,0,-49);let L=G(e,new l(0xb9e8ff,1.58),24,24,46);H(r,a,f.night),D.flush(m,new P({uniforms:f,vertexShader:ce,fragmentShader:le})).name=`Manhattan`,a&&(D.flush(m,new P({uniforms:f,defines:{MIRROR:1},side:1,vertexShader:ce,fragmentShader:le})).name=`Manhattan · riflesso`),A.flush(m,h),O.flush(m,g),j.flush(m,w),k.flush(m,new P({uniforms:f,vertexShader:ce,fragmentShader:ue})).name=`Banchine`;let R=M.flush(m,new P({uniforms:f,transparent:!0,depthWrite:!1,blending:2,side:2,vertexShader:de,fragmentShader:fe}),new v);if(R.material.forceSinglePass=!0,R.name=`Luci sul fiume`,R.renderOrder=-4,a){let e=new b([[.001,0],[1,.03],[1,1.72],[1.12,1.77],[.02,2.52]].map(([e,t])=>new u(e,t)),10);N.flush(m,new o({color:5522241,roughness:.72}),e)}let z=1/0,B=0;return(e,t,n,a,o,s,l)=>{let u=Math.floor(e/pe)*pe;if(z!==u){z=u;for(let e of T)e(z)}i.reduced||(c.value+=Math.max(0,t-B)*(i.mild?.42:1)),B=t,f.aspect.value=n,f.night.value=a,f.escape.value=o,f.lens.value=s,f.ending.value=l,_.position.z=e,L.intensity=1.53+a*.61,r.position.x=n<.82?Math.max(14.5,26*n):21,r.position.z=n<.82?-64:-49,r.visible=e>r.position.z-22,m.visible=o<1,y.intensity=1.53+o*.58,S.intensity=2.77-a*1.23}}function ve(e,t){let n=A.findByName(t,`Liberty_Chica--Idle`);if(!n)throw Error(`Missing Liberty Chica idle animation`);let r=new c;r.name=`Liberty Chica`;let i=new c;r.add(i),i.scale.setScalar(1/1.82),i.add(e),e.position.set(-.009,.916,2.035);let a=new N(e);a.clipAction(n).play();let s;e.traverse(e=>{if(!(e instanceof y))return;e.boundingSphere=new F(new p(.05,0,-1.87),1.52);let t=e.material;t instanceof o&&t.name===`Liberty_Chica_Body`&&(s=t,t.metalness=.79,t.aoMapIntensity=.76,t.normalScale.set(.78,.78))});function l(e,t){let r=Math.max(0,e)*(t?.62:1);a.setTime((3.22+r)%n.duration),s&&(s.emissiveIntensity=1.56+(t?0:.18*Math.sin(r*7.9)+.09*Math.sin(r*13.4)))}return l(0,!1),{root:r,pose:l}}function ye(e,t){let n=A.findByName(t,`All Animations_root`),r=e.getObjectByName(`Object_7`);if(!n||!(r instanceof y)||!(r.material instanceof o))throw Error(`Missing Gojira rig or animation`);let i=e=>{let t=r.skeleton.getBoneByName(e);if(!t)throw Error(`Missing Gojira joint `+e);return t},a=i(`jawJA_JNT_1`),s=i(`headJA_JNT_4`),l=i(`neckJA_JNT_6`),u=i(`neckJB_JNT_5`),d=new c,f=new c;d.name=`Gojira`,f.scale.setScalar(1/2.274),f.position.y=.034/2.274,d.add(f),f.add(e),r.boundingSphere=new F(new p(0,90,-64),285);let h=r.material,g=new N(e);g.clipAction(n).play(),g.setTime(.75);let _=a.quaternion.clone();g.setTime(3);let v=a.quaternion.clone(),b=[l,u,s,a],x=b.map(e=>e.quaternion.clone()),S=new p,w=new C,T=new C,E=n.duration;function D(e,t,n){for(let e=0;e<b.length;e++)b[e].quaternion.copy(x[e]);g.setTime(Math.max(0,e)*(t?.68:1)%E);for(let e=0;e<b.length;e++)x[e].copy(b[e].quaternion);let r=m.clamp(n,0,1);if(a.quaternion.slerp(_,.88).slerp(v,r),r>0){d.getWorldQuaternion(w).invert(),s.getWorldQuaternion(T).premultiply(w),S.set(0,1,0).applyQuaternion(T);let e=Math.atan2(S.y,Math.hypot(S.x,S.z)),n=Math.min(1.34,.34-e)*r*(t?.65:1);l.rotateX(-n*.27),u.rotateX(-n*.34),s.rotateX(-n*.39)}h.emissiveIntensity=1.18+r*(t?.45:1.75)}return D(0,!1,0),{root:d,pose:D}}var be=4.015;async function xe(e,t){if(!e.audio)return;let{ctx:n,fx:r,musicBus:i}=e.audio,a=typeof OfflineAudioContext==`function`?new OfflineAudioContext(2,1,e.high&&!e.touch?44100:32e3):n,[o,s]=await Promise.all([t(`prison-song.mp3`).then(e=>a.decodeAudioData(e)),t(`roar.wav`).then(e=>n.decodeAudioData(e))]);return Se(n,i,r,o,s)}function Se(e,t,n,r,i){let a=e.createGain(),o=e.createGain();a.connect(t),o.connect(n);let s=1.5,c=Math.min(200.5,r.duration),l=i.getChannelData(0),u=i.sampleRate,d,f,p=0,m=0,h=0,g=0,_=0,v=!1;function y(e){e&&(e.stop(),e.disconnect())}function b(){let t=g-h;if(t<=.03||!d)return;let n=e.currentTime;_=n,f=e.createBufferSource(),f.buffer=i,f.connect(o),o.gain.cancelScheduledValues(n),o.gain.setValueAtTime(0,n),o.gain.linearRampToValueAtTime(1,n+.012),o.gain.setTargetAtTime(0,n+t-.03,.006),a.gain.cancelScheduledValues(n),a.gain.setTargetAtTime(.57,n,.046),a.gain.setTargetAtTime(1,n+Math.max(.03,t-.94),.34),f.start(n,h,t)}function x(e){v||(y(f),f=void 0,h=e?be:0,g=e?i.duration:be,b())}function S(){v||d||(m=e.currentTime,d=e.createBufferSource(),d.buffer=r,d.loop=!0,d.connect(a),d.loopStart=s,d.loopEnd=c,a.gain.setValueAtTime(0,m),a.gain.setTargetAtTime(1,m,.016),d.start(m,p),b())}function C(){if(!d)return;let t=e.currentTime;p+=t-m,p>=c&&(p=s+(p-s)%(c-s)),f&&(h=Math.min(g,h+t-_)),y(d),y(f),d=f=void 0,a.gain.cancelScheduledValues(t),o.gain.cancelScheduledValues(t)}function w(){if(!f)return 0;let t=h+e.currentTime-_;if(t>=g)return 0;let n=0,r=0,i=Math.min(l.length,Math.floor(Math.min(g,t+.075)*u));for(let e=Math.max(0,Math.floor((t-.043)*u));e<i;e+=7)n+=l[e]*l[e],r++;return Math.min(1,Math.sqrt(n/Math.max(1,r))*5.7)}function T(){C(),v=!0,a.disconnect(),o.disconnect()}return{roar:x,power:w,pause:C,resume:S,dispose:T}}function Ce(e){let t=e.image;typeof ImageBitmap<`u`&&t instanceof ImageBitmap&&t.close()}function we(t,n,r,i){let a=new AbortController,{signal:o}=a,s=new Set,c=new V,l,u,f;async function p(t){let n=e+`crossing/flight/`+t;for(let e=0;;e++){o.throwIfAborted();let r=new AbortController,i=()=>r.abort();o.addEventListener(`abort`,i,{once:!0});let a=setTimeout(i,18e3),s=!0;function c(){clearTimeout(a),a=setTimeout(i,18e3)}try{let i=await z(n,{signal:r.signal,priority:`high`,cache:e?`reload`:`default`});if(!i.ok)throw s=[408,500,502,503,504].includes(i.status)&&!i.headers.has(`Retry-After`),i.body?.cancel().catch(()=>{}),Error(`New York `+i.status+` `+t);if(t.endsWith(`.glb`))return await B(i,r.signal,c);if(!i.body)throw Error(`Empty New York audio `+t);let a=i.body.pipeThrough(new TransformStream({transform(e,t){e.byteLength&&c(),t.enqueue(e)}}),{signal:r.signal});return await new Response(a).arrayBuffer()}catch(t){if(o.aborted||e||!s)throw t}finally{clearTimeout(a),o.removeEventListener(`abort`,i)}}}async function m(e,t){let n=await p(e);if(o.aborted)return;let r=await c.parseAsync(n,``);r.scene.traverse(e=>{if(e instanceof d)for(let t of Array.isArray(e.material)?e.material:[e.material])for(let e of Object.values(t))e instanceof T&&(o.aborted?Ce(e):s.add(e))}),o.aborted||t(r.scene,r.animations)}let h=Promise.all([m(`godzilla.glb`,(e,t)=>{l=ye(e,t),n.add(l.root)}),m(`liberty.glb`,(e,t)=>{u=ve(e,t),r.add(u.root),u.root.position.y=7,u.root.scale.setScalar(17.6),u.root.rotation.y=-.56;let n=u.root.getObjectByName(`Cupcake_Flame_Bn`);n&&re(n,i,0xffbc53,0,0,0,.42,.71)}),xe(t,p).then(e=>{o.aborted?e?.dispose():f=e})]).then(()=>[...s]).catch(e=>{if(o.aborted)return[];throw g(),e});function g(){a.abort(),f?.dispose(),f=void 0;for(let e of s)Ce(e);s.clear()}function _(e){let n=f?.power()??0;return l?.pose(e,t.reduced,n),r.visible&&u?.pose(e,t.reduced),n}return{ready:h,pose:_,dispose:g,roar:e=>f?.roar(e),pause:()=>f?.pause(),resume:()=>f?.resume()}}function Te(e,t=.5){return new P({uniforms:{tint:{value:new I(e)},finish:{value:t}},vertexShader:`
      varying vec3 normalView,eye;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        normalView=normalMatrix*normal;
        eye=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,fragmentShader:`
      varying vec3 normalView,eye;
      uniform vec3 tint;
      uniform float finish;
      void main(){
        // Inverse camera rotation keeps reflections level as the chase camera banks.
        vec3 n=normalize(normalView),v=normalize(eye),r=reflect(-v,n)*mat3(viewMatrix);
        float horizon=r.y;
        vec3 env=mix(vec3(.009,.021,.043),vec3(.39,.66,.84),smoothstep(.0,.79,horizon));
        float tower=.075+.22*fract(sin(floor(r.x*19.+r.z*11.))*134.771);
        env*=mix(.19,1.,smoothstep(tower-.05,tower+.05,horizon));
        env+=vec3(.98,.695,.38)*exp(-14.*abs(horizon-.31));
        env+=vec3(.39,.52,.71)*exp(-10.*abs(horizon+.47));
        float gloss=pow(max(0.,dot(r,normalize(vec3(-.84,.49,.5)))),24.+finish*44.);
        float edge=pow(1.-clamp(dot(n,v),0.,1.),2.9);
        vec3 c=tint*(env*(.76+finish*.41)+.016)+gloss*vec3(1.,.89,.63)+edge*vec3(.22,.31,.41);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`})}function X(e,t){let[n,i,a]=e;i.clone().sub(n).cross(a.clone().sub(n)).dot(t)>0&&e.reverse();let o=e.map(e=>e.clone().add(t)),s=[];function c(e,t,n){for(let r of[e,t,n])s.push(r.x,r.y,r.z)}for(let t=1;t<e.length-1;t++)c(e[0],e[t],e[t+1]),c(o[0],o[t+1],o[t]);for(let t=0;t<e.length;t++){let n=(t+1)%e.length;c(e[t],o[t],o[n]),c(e[t],o[n],e[n])}let l=new x;return l.setAttribute(`position`,new r(s,3)),l.computeVertexNormals(),l.setIndex(Array.from({length:s.length/3},(e,t)=>t)),l}function Ee(){let e=new Map;function t(t,n){t.deleteAttribute(`uv`);let r=e.get(n);r?r.push(t):e.set(n,[t])}function n(t){for(let[n,r]of e){q(t,ee(r),n);for(let e of r)e.dispose()}e.clear()}return{add:t,finish:n}}function De(){return new P({transparent:!0,blending:2,depthWrite:!1,vertexShader:`
      varying float aft;
      void main(){
        aft=uv.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      varying float aft;
      void main(){
        float core=1.-smoothstep(.0,.47,aft);
        vec3 heat=mix(vec3(.026,.38,.84),vec3(.69,1.,1.),core);
        float rings=.81+.19*cos(35.*aft);
        gl_FragColor=vec4(heat,rings*(1.-smoothstep(.03,1.,aft)));
        #include <colorspace_fragment>
      }`})}function Oe(e,t,n={}){let r=K(e),i=Ee(),a=n.high&&!n.touch,o=Te(0xb9c9d4),s=Te(4540756),c=Te(4282478,.9),l=J(4779420),u=J(0xb7f9ff),d=J(2480633),f=De(),p=a?16:10,h=new R(.012,.148,1,p,1,!0).rotateX(Math.PI/2).translate(0,0,.5);function g(e,t,n,r,a,o,s){i.add(new O(r,a,o).translate(e,t,n),s)}function _(e,t,n,r,o,s,c){i.add(new S(1,p,a?12:9).scale(r,o,s).translate(e,t,n),c)}let v=[-1,1].map(e=>{let n=(t,n,r=0)=>U(e*t,.146-.058*(t-.33)+.02*(n-.9)+r,n),a=e=>.9+.47*(e-.33)/1.98,c=e=>n(e,a(e)-.29),m=U(0,-.074,0);i.add(X([n(.15,-2.16),c(2.38),c(.33)],m),o),i.add(X([c(.33),c(.87),n(.87,a(.87)),n(.33,.9)],m),o),i.add(X([c(2.2),c(2.38),n(2.43,1.14),n(2.31,1.37),n(2.2,a(2.2))],m),o);let v=c(.89).add(U(0,-.027,0)),y=c(2.18).sub(c(.89)).normalize().multiplyScalar(e),b=[n(.89,a(.89)-.269),n(2.18,a(2.18)-.269),n(2.18,a(2.18)),n(.89,a(.89))],x=q(r,X(b.map(e=>e.sub(v)),U(0,-.054,0)),s);x.name=`Elevon `+(e===1?`R`:`L`),x.position.copy(v);let S=(e,t)=>n(e,t,.009);i.add(X([S(.56,-1.31),S(2.09,.94),S(1.69,.84),S(.65,.5)],U(0,-.012,0)),s);let C=(e,t)=>n(e,t,.017);i.add(X([C(.66,.27),C(1.72,.839),C(1.52,.796),C(.71,.55)],U(0,-.011,0)),l);let w=U(.56*e,.174,-.17),T=U(.61*e,.12,1.04),E=U(.97*e,1.04,1.07),D=U(1.11*e,.96,1.42),O=w.clone().lerp(E,.86),k=T.clone().lerp(D,.86),A=U(-e*.062,.031,0);i.add(X([w,O,k,T],A),s),i.add(X([O,E,D,k],A),l),g(2.29*e,.044,1.21,.17,.058,.081,e>0?d:l);let j=.535*e;_(j,.052,.29,.254,.245,1.1,s);for(let e=0;e<4;e++){let t=.23-.01*e,n=new R(t,t+.01,.092,p,1,!0).rotateX(Math.PI/2);i.add(n.translate(j,.052,1.026+.092*e),e%2?o:s)}return i.add(new M(.147,.2,p).translate(j,.052,1.348),s),_(j,.052,1.33,.17,.17,.104,u),{side:e,tab:x,axis:y,plume:q(r,h,f,j,.052,1.36),halo:re(r,t,5431295,j,.052,1.51,1.39,.93)}});_(0,.1,-.38,.46,.29,2.1,o),_(0,.29,-.73,.314,.289,.91,c),g(0,.35,.72,.125,.061,.67,s),g(0,.382,.84,.061,.023,.34,d),i.finish(r);let{clamp:y}=m;function b(e,t){let i=n.reduced,a=r.rotation.x,o=r.rotation.z,s=i?0:y(t+Math.max(0,a)*.52,0,1.25);for(let t=0;t<v.length;t++){let{tab:n,axis:r,side:c,plume:l,halo:u}=v[t],d=i?0:y(.61*o*c-1.13*a,-.39,.39);n.quaternion.setFromAxisAngle(r,d);let f=i?0:.036*Math.cos(t+e*15);l.scale.z=.76+f+.71*s,u.scale.setScalar(1.24+.32*s)}}return b(0,0),{root:r,jet:b}}var ke={it:[`New York sommersa`,`L’ora immobile`,`Il lamento`,`Segui la freccia con i tasti direzionali o lo stick. Passa nell’anello azzurro.`,`Tempo fermo · puoi ancora virare`,`Onda in arrivo`,`Sfiorato`,`Oltre l’atmosfera`,`Orizzonte degli eventi`],en:[`Drowned New York`,`The still hour`,`The keening`,`Follow the arrow with the arrow keys or stick. Fly through the blue ring.`,`Time stopped · you can still turn`,`Wave incoming`,`Close call`,`Beyond the atmosphere`,`Event horizon`],fr:[`New York engloutie`,`L’heure immobile`,`La plainte`,`Suis la flèche avec les touches de direction ou le stick. Traverse l’anneau bleu.`,`Temps figé · tu peux encore virer`,`Vague imminente`,`De justesse`,`Au-delà de l’atmosphère`,`Horizon des événements`],es:[`Nueva York sumergida`,`La hora inmóvil`,`El lamento`,`Sigue la flecha con las teclas de dirección o la palanca. Cruza el aro azul.`,`Tiempo detenido · aún puedes girar`,`Se acerca la onda`,`Por poco`,`Más allá de la atmósfera`,`Horizonte de sucesos`],ja:[`水没したニューヨーク`,`止まった時`,`慟哭`,`矢印キーかスティックで矢印に従い、青い輪をくぐれ。`,`時が止まった。まだ旋回できる`,`衝撃波接近`,`間一髪`,`大気圏の彼方`,`事象の地平面`],uk:[`Затоплений Нью-Йорк`,`Нерухома година`,`Голосіння`,`Рухайся за стрілкою за допомогою клавіш зі стрілками або стіка. Пролети крізь синє кільце.`,`Час зупинився · ще можна повертати`,`Хвиля наближається`,`Ледь розминулися`,`За межами атмосфери`,`Горизонт подій`],ru:[`Затопленный Нью-Йорк`,`Застывший час`,`Плач`,`Следуй за стрелкой с помощью клавиш со стрелками или стика. Пролети сквозь синее кольцо.`,`Время застыло · ещё можно свернуть`,`Волна приближается`,`Едва разминулись`,`За пределами атмосферы`,`Горизонт событий`],pl:[`Zatopiony Nowy Jork`,`Nieruchoma godzina`,`Lament`,`Podążaj za strzałką klawiszami kierunku lub drążkiem. Przeleć przez błękitną obręcz.`,`Czas stanął · wciąż możesz skręcać`,`Fala nadciąga`,`O włos`,`Poza atmosferą`,`Horyzont zdarzeń`],"pt-BR":[`Nova York submersa`,`A hora imóvel`,`O lamento`,`Siga a seta com as teclas de direção ou o analógico. Atravesse o anel azul.`,`Tempo parado · você ainda pode virar`,`Onda se aproximando`,`Por pouco`,`Além da atmosfera`,`Horizonte de eventos`],ar:[`نيويورك الغارقة`,`الساعة الساكنة`,`النحيب`,`اتبع السهم بمفاتيح الاتجاه أو عصا التحكم. حلّق عبر الحلقة الزرقاء.`,`توقف الزمن · لا يزال بإمكانك الانعطاف`,`موجة تقترب`,`نجوت بصعوبة`,`خارج الغلاف الجوي`,`أفق الحدث`],he:[`ניו יורק השקועה`,`השעה שקפאה`,`הקינה`,`עקוב אחרי החץ בעזרת מקשי החצים או המוט. טוס דרך הטבעת הכחולה.`,`הזמן עצר · עדיין אפשר לפנות`,`הגל מתקרב`,`כמעט נפגעת`,`מעבר לאטמוספרה`,`אופק האירועים`],"zh-Hans":[`沉没的纽约`,`凝固的时刻`,`哀鸣`,`用方向键或摇杆跟随箭头，穿过蓝色圆环。`,`时间静止了，你仍能转向`,`冲击波来袭`,`擦身而过`,`飞出大气层`,`事件视界`],ko:[`물에 잠긴 뉴욕`,`멈춘 시간`,`통곡`,`방향키나 스틱으로 화살표를 따라 파란 고리를 통과하세요.`,`시간이 멈췄지만 아직 방향을 바꿀 수 있어요`,`충격파 접근 중`,`아슬아슬한 회피`,`대기권 너머`,`사건의 지평선`],sw:[`New York iliyozama`,`Saa iliyoganda`,`Kilio`,`Fuata mshale kwa vitufe vya mwelekeo au kijiti. Pita ndani ya pete ya buluu.`,`Muda umesimama · bado unaweza kugeuka`,`Wimbi linakaribia`,`Umenusurika`,`Nje ya angahewa`,`Upeo wa matukio`]};function Ae(e,t){let[n,r,i,a,o,s,c,l,u]=e&&Object.hasOwn(ke,e)?ke[e]:ke[t?`it`:`en`];return{phase:[n,r,i],help:a,stopped:o,incoming:s,skim:c,orbit:l,horizon:u}}var{smoothstep:Z,damp:Q,clamp:$}=m,je={"←":[-1,0],"→":[1,0],"↖":[-1,1],"↗":[1,1],"↘":[1,-1],"↙":[-1,-1]},Me=[`→←↗↙→`,`↖↘↗←↙↘`,`←↗↖↘↙→↗`],Ne=[3.78,3.37,2.96],Pe=8.72,Fe=4.25,Ie=11.6;function Le(e){let t=K(e),n={time:{value:0},safe:{value:0},weight:{value:1}},r=new P({uniforms:n,depthWrite:!1,transparent:!0,side:2,vertexShader:`varying vec2 p;
    void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;
    uniform float time,safe,weight;
    void main(){
      float r=length(p),a=atan(p.y,p.x);
      float ripples=sin(a*14.+r*5.+time*2.)*cos(a*5.-r*17.);
      float fringe=exp(-19.*abs(1.-r+.028*ripples));
      float veins=pow(max(0.,cos(17.*r+2.6*ripples-time*3.)),6.);
      float tear=pow(max(0.,cos(a*21.+time*.5+r*.29)),26.);
      float outside=smoothstep(.991,1.061,r)*(1.-smoothstep(3.,7.,r));
      vec3 color=mix(vec3(.02,.39,.61),vec3(.08,.98,.85),safe)*fringe;
      color+=outside*vec3(.63,.08,.008)*(.24+.54*veins+.61*tear);
      gl_FragColor=vec4(color,weight*min(.98,fringe+.49*outside));
      #include <colorspace_fragment>
    }`}),i=q(t,new v(16,16),r);i.renderOrder=1;let a=J(4841983);q(t,new L(1,.018,6,64),a);let s=G(t,new w(new _(1),new o({color:4532777,emissive:5313033}),84));s.frustumCulled=!1;let c=W(881),l=new h,u=-1,d=Array.from({length:s.count},()=>[c()*te,1.21+c()**1.68*3.91,.042+c()*.16]);function f(e,r,i,o,c,f,p,m){if(t.visible=!0,t.position.set(r,i,o),t.scale.set(c,f,1),n.time.value=e,n.safe.value=+!!p,n.weight.value=m,a.color.setHex(p?4718562:5555711),u!==e){u=e;for(let[t,[n,r,i]]of d.entries()){let a=n+e*.12;l.position.set(Math.cos(a)*r,Math.sin(a)*r,1.26*Math.sin(a*4)),l.scale.set(i*.35,i,i*4.8),l.rotation.set(e*.46,e*.14,a),l.updateMatrix(),s.setMatrixAt(t,l.matrix)}s.instanceMatrix.needsUpdate=!0}}return{rig:t,draw:f}}var Re=(e,r)=>{let i=Ae(e.lang,e.it),a=ne(),o=K(e.scene),s=Oe(o,a,e),l=K(o),u=new c,d=Le(o),f=_e(e.scene,e.high,a,u,e),p=s.root,m=e.camera,h=we(e,l,u,a),_=Number.isInteger(r?.phase)?$(r.phase,0,3):0,v=_,y=0,b=0,x=0,S=_*407,C=0,w=0,T=0,E=0,D=0,O=!1,k=!1,A=!1,j=!1,M=!1,N=0,P=0,F=0,I=U();U();let L=m.fov,R=G(o,new g(0xff4b19,0,46),0,15,0);function z(t){v=t,y=b=N=0,M=O=k=!1,d.rig.visible=!1,e.cinematic=!0,e.driving=t<3,j=!1,t===3&&e.sound(`rush`),t!==_&&e.checkpoint({phase:t})}z(_);function B(){!j&&b>=(v===0?.34:.12)&&(j=!0,h.roar(v%2==1))}function V(t,n,r,i,a){let o=m.aspect<.95,c=o?.78:1,u=+!e.reduced,d=15.76+w*.59+r*21.6,g=o?20.2:15.74,_=i*2.35;m.position.set(C*.77,d,n+g+_),m.lookAt(I.set(C*.44+r*4.8,d+1.26+.54*w+3*r,n-34)),m.rotateZ(-.055*T*u),p.position.set(C,Ie+w+r*21.64+a*4.55,n-a*41),p.scale.setScalar((o?.93:1.04)*(1-a*.97)),p.rotation.set(D*.21+r*.27,-E*.14,-T*(e.reduced?.14:.57)),s.jet(x,P+r);let y=v===3?2:Math.min(2,Math.max(0,v-1+Z(N,0,3.66))),S=v===3?Math.max(0,1-r):Z(b/Ne[v],.13,.56)*(1-Z(b/Ne[v],.7,.98)),O=v===3?0:S*(y+1)*(e.reduced?2:6),k=(75+y*16+S*3)*c,A=146+y*14-O+r*34;l.position.set(Math.sin(x*.41)*5+r*5.7,-k*(.32+.045*y)+r*12,n-A),l.rotation.set(.017*S,.19*Math.sin(x*.43+.65),.012*Math.sin(x*.25)),l.scale.setScalar(k*(1-.997*i)),l.visible=i<.992,h.pose(x),R.position.set(C,Ie+w,n-4),R.intensity=F*34,F=Math.max(0,F-t*3),P=Math.max(0,P-t*1.73),f(n,x,m.aspect,Math.min(1,.16+y*.39+r*.14),r,i,a),e.pos.copy(p.position)}function ee(n,r){let a=Z(b,.76,5.63),o=Z(b,5.49,11.69),s=Z(b,11.16,14.52);x+=n*(e.reduced?.31:1),S+=n*14*(1-a),C=Q(C,0,2,n),w=Q(w,0,2,n),E=D=0,T=Q(T,0,5,n),e.hud(a<.92?i.orbit:i.horizon,``),b>6.04&&!M&&(M=!0,e.sound(`rush`,-.19),_!==3&&e.hp>0&&t(8)),V(n,-S,a,o,s),!A&&(b>14.55||r)&&(A=!0,e.done())}return{ready:h.ready.then(e=>(e.length&&V(0,-S,0,0,0),e)),resume:h.resume,pause:h.pause,tick(t){if(A)return;let r=t.dt;if(b+=r,N+=r,B(),v===3){ee(r,t.skip);return}let a=Me[v],o=a[y],[s,c]=je[o],l=Ne[v]+(e.mild?.42:0),u=$(b/l,0,1),f=s*Pe,p=c*Fe,m=e.mild?6.6:5.38,h=e.mild?3.74:2.96,g=e=>Math.abs(e)<.21?0:$(e*1.54,-1,1),_=C,j=w;C=Q(C,g(t.right)*Pe,3.84,r),w=Q(w,g(t.forward)*Fe,4.49,r),E=(C-_)/Math.max(.001,41*r),D=(w-j)/Math.max(.001,34*r),T=Q(T,$(.17*g(t.right)+E,-1,1),12,r);let I=Math.hypot((f-C)/m,(p-w)/h),L=I<1,R=v>0&&y%2==0,H=R&&u>=.19&&u<.44;O!==H&&(O=H,e.sound(H?`pulse`:`rush`,s*.49));let U=R?(u<.19?u:u<.44?.19:u-.25)/.75:u;H||(x+=r);let te=(y+U)/a.length;S=(v+te)*407;let W=-S,G=(1-U)*102;k||(k=!0,e.sound(`click`,s*.75)),!M&&u>.65&&(M=!0,e.sound(L?`chime`:`pulse`,s*.61));let K=H?i.stopped:L?`✓`:i.incoming;if(P>.21&&(K=i.skim),v===0&&y===0&&!L&&u<.55&&!e.touch&&(K=i.help),e.hud(i.phase[v]+`   `+(y+1)+` / `+a.length,o+`   `+Math.max(.1,Math.ceil((l-b)*10)/10).toFixed(1)+` s   ·   `+K),d.draw(e.reduced?0:x,f,Ie+p,W-G,m,h,L,e.mild?.52:.83),V(r,W,0,0,0),u===1){if(L)I>.68?(P=1,e.sound(`rush`,s*.4)):e.sound(`click`,-s*.52);else if(e.hurt(e.mild?143:318+v*32),e.sound(`impact`,s*.57),F=1,e.hp<=0)return;k=M=!1,b=0,++y===a.length&&(e.hp>0&&n(`flight`,v+1),z(v+1))}},dispose(){h.dispose(),e.driving=e.cinematic=!1,m.fov=L}}};export{Re as create};