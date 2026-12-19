import{B as e,J as t,U as n}from"./_...lang_.astro_astro_type_script_index_0_lang.Av0obyGC.js";import{At as r,Et as i,F as a,Jn as o,Lt as s,N as c,Nr as l,O as u,Ot as d,Pr as f,T as p,V as m,Wt as h,X as g,Xt as _,Y as v,Zt as y,ct as b,d as x,dr as S,fr as C,gr as w,gt as T,hr as E,kt as D,l as O,lr as k,mr as A,n as j,nn as M,nr as N,q as P,r as F,tt as I,v as L,yr as R}from"./three.core.BVXvRJJn.js";import{n as z}from"./scene-fetch.AHa47Yxi.js";import{t as ee}from"./GLTFLoader.Cnat6FdN.js";import{t as B}from"./BufferGeometryUtils.CC2Y2vss.js";var V=(e=0,t=0,n=0)=>new f(e,t,n),te=Math.PI*2;function H(e){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}function U(e,t,n=0,r=0,i=0){return e.add(t),t.position.set(n,r,i),t}function W(e,t=0,n=0,r=0){return U(e,new P,t,n,r)}function G(e,t,n,r=0,i=0,a=0){return U(e,new D(t,n),r,i,a)}function K(e){return new r({color:e})}function ne(){let e=new Uint8Array(16384);for(let t=0;t<4096;t++){let n=Math.hypot(t%64-31.5,Math.floor(t/64)-31.5)/32;e[t*4]=e[t*4+1]=e[t*4+2]=255,e[t*4+3]=255*Math.max(0,1-n)**2.4}let t=new u(e,64,64);return t.magFilter=t.minFilter=T,t.needsUpdate=!0,t}function q(e,t,n,r,i,a,o,s){let c=new E({map:t,color:n,depthWrite:!1,transparent:!0,opacity:s,blending:2}),l=U(e,new A(c),r,i,a);return l.scale.setScalar(o),l}var J=`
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
`,re=`
uniform float clock, weather, night, escape, lens, ending, aspect;
varying vec2 viewPlane;
${J}
vec3 sky(vec2 p){
  float daylight=1.-night*.78;
  float y=smoothstep(-.26,.68,p.y);
  vec3 dawn=mix(vec3(.81,.344,.165),vec3(.045,.126,.226),y);
  vec3 storms=mix(vec3(.236,.153,.208),vec3(.028,.03,.096),y);
  vec3 ray=normalize(vec3(p,1.));
  vec2 cloudUV=ray.xy*vec2(3.1,7.8)+vec2(weather*.013,0.);
  float veil=fBm(cloudUV);
  float layer=fBm(cloudUV*1.72+veil*.91);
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
}`,ie=`
varying vec3 world;
uniform float weather,night;
${J}
void main(){
  vec2 p=world.xz*.87;
  float wave=fBm(p*vec2(.51,4.)+vec2(weather*.44,weather*.82));
  float ridge=noise(p*vec2(1.35,25.)-weather*.41)*.46+wave*.54;
  vec3 ray=world-cameraPosition;
  float sun=exp(-.10*abs(ray.x+max(0.,-ray.z)*.46+(wave-.5)*18.));
  vec3 water=mix(vec3(.008,.028,.05),vec3(.052,.126,.147),wave);
  water+=vec3(.47,.185,.054)*sun*(.23+2.*smoothstep(.37,.84,ridge))*(1.-night*.64);
  water+=vec3(.08,.14,.21)*smoothstep(.68,.91,ridge);
  float dist=length(ray);
  float fog=smoothstep(40.,295.,dist);
  float grazing=1.-smoothstep(.05,.69,cameraPosition.y/max(dist,.01));
  // The river is less transparent directly beneath the aircraft. A
  // shallow viewing angle reveals the inverted skyline below the plane.
  float opacity=mix(.89,.59,grazing)+.115*(ridge-.5);
  #ifdef SHALLOW
    opacity=max(opacity,.83);
  #endif
  gl_FragColor=vec4(mix(water,mix(vec3(.38,.22,.17),vec3(.1,.085,.134),night),fog),opacity);
  #include <colorspace_fragment>
}`,ae=`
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
}`,oe=`
varying vec3 world,norm;
varying vec2 pane;
varying float id;
uniform float night,weather;
${J}
void main(){
  float individuality=hash(vec2(id,.56));
  float height=clamp(abs(world.y)/78.,0.,1.);
  vec2 grid=pane;
  #ifdef MIRROR
    // Distort where the reflected ray crosses the river, not at a
    // tower vertex. Both reflected and real windows use the same seed.
    float ratio=cameraPosition.y/max(.001,cameraPosition.y-world.y);
    vec2 hit=mix(cameraPosition.xz,world.xz,ratio);
    float ripple=noise(hit*vec2(.44,3.48)+vec2(.44,.82)*weather)-.5;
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
  float sunset=pow(max(0.,dot(ray,normalize(vec3(-.6,.24,-1.)))),12.);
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
}`,se=`
varying vec3 world,norm;
uniform float night;
${J}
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
}`,ce=`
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
}`,le=`
uniform float weather,night;
varying vec2 st;
varying vec2 surface;
varying float strength;
${J}
void main(){
  float crest=noise(surface*vec2(2.1,9.)+weather*.77);
  float profile=1.-smoothstep(.0,.99,length(st+vec2(.57*(crest-.5),0.)));
  profile*=1.-smoothstep(.78,1.,abs(st.x));
  float glow=profile*strength*(.12+.55*night)*smoothstep(.19,.7,crest);
  gl_FragColor=vec4(1.,.47,.125,glow);
  #include <colorspace_fragment>
}`,ue=64,de=392,fe=128,pe=class{update;constructor(e){this.update=e}list=[];add(e,t,n,r,i,a,o=0){this.list.push(new d().compose(V(e,t,n),new M().setFromAxisAngle(V(0,1,0),o),V(r,i,a)))}connect(e,t,n){let r=t.clone().sub(e),i=r.length();this.list.push(new d().compose(e.clone().lerp(t,.5),new M().setFromUnitVectors(V(0,1,0),r.normalize()),V(n,i,n)))}flush(e,t,n=new O){let r=this.list.length,i=new Float32Array(r*16);this.list.sort((e,t)=>e.elements[14]-t.elements[14]),this.list.forEach((e,t)=>e.toArray(i,t*16));let o=0,s=0;for(let e=0;e<r;e++){for(;i[16*e+14]-i[16*s+14]>=520;)s++;o=Math.max(o,e-s+1)}let c=U(e,new I(n,t,o));return c.count=0,c.frustumCulled=!1,c.instanceMatrix.setUsage(a),this.update.push(e=>{let t=0;for(;t<r&&i[16*t+14]<e-de;)t++;let n=t;for(;n<r&&i[16*n+14]<e+fe;)n++;c.count=n-t,c.count&&(c.instanceMatrix.array.set(i.subarray(16*t,16*n)),c.instanceMatrix.clearUpdateRanges(),c.instanceMatrix.addUpdateRange(0,16*c.count),c.instanceMatrix.needsUpdate=!0)}),c}};function me(e,t,n,r,i={}){let a=t&&!i.touch,o={value:0},u={clock:{value:0},weather:o,night:{value:0},escape:{value:0},lens:{value:0},ending:{value:0},aspect:{value:1}},d=G(e,new _(2,2),new N({uniforms:u,depthWrite:!1,depthTest:!1,vertexShader:`varying vec2 viewPlane;void main(){viewPlane=position.xy;gl_Position=vec4(position.xy,.999,1.);}`,fragmentShader:re}));d.frustumCulled=!1,d.renderOrder=-500;let f=W(e),m=new s({color:5657702,metalness:.25,roughness:.65}),h=new s({color:8548450}),g=G(f,new _(800,840),new N({uniforms:u,defines:a?{}:{SHALLOW:1},transparent:!0,depthWrite:!1,fragmentShader:ie,vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`}));g.rotation.x=-Math.PI*.5,g.renderOrder=-5;let y=U(e,new v(0xffebdb,3490917,1.53)),x=U(e,new c(0xffad63,2.77),-30,55,-50),S=H(9537),C=K(0xff994d),w=[],T=()=>new pe(w),E=T(),D=T(),O=T(),k=T(),A=T(),j=T(),M=T(),P=[[-43,-153,!0],[44,-487,!1],[38,-803,!0]];for(let e=70;e>-1480;e-=15)for(let n of[-1,1]){let r=38+(9*Math.sin(e*.038+n*2)+7*Math.cos(e*.051)),i=Math.sin(e*.058+n*.8)+.5*Math.sin(e*.12);if(i>-.36){let i=n*(r-5);O.add(n*(r+42),.59,e,94,1.29,15),k.add(i,1.32,e,.3,.2,15),t&&k.add(i,1.94,e,.056,.067,15);for(let n=0;n<6;n++){t&&k.add(i,1.65,e+n*2.52-6.6,.114,.64,.114);let r=t?2.03:1.47,a=e+n*2.52-6.6;A.add(i,r,a,.16,.17,.24),j.add(i,r,a,1,1,1)}}for(let o=0;o<(t?8:5);o++){if(o<3&&i<=-.36||o===0&&S()<.37)continue;let t=n*(r+16*o),s=7+S()*7,c=7+S()*6.7,l=7+S()**1.8*(o<2?63:101),u=S()<.38;if(!P.some(([n,r])=>Math.abs(t-n)<12.5+s*.5&&Math.abs(e-r)<11.5+c*.5)){if(E.add(t,l*.5-.05,e,s,l+.4,c),l>30&&(E.add(t,l+1.64,e,s*.69,3.3,c*.69),A.add(t+s*.29,l+3.41,e+.2,.32,.19,.32)),u)k.add(t,l+4.4,e,.15,9,.15);else if(a&&l<29&&o<4&&Math.cos(t*7+e)>.28){let n=t+s*.19,r=e-c*.12;M.add(n,l+1.6,r,1.43,1.46,1.43);for(let e of[-1,1])for(let t of[-1,1])k.add(n+e*.78,l+.9,r+t*.78,.139,1.58,.139)}}}}function F(e,t,r){let i=0,a=r?[18,16,34,11,8,7,5,4]:[10,12,12,12,12,12,12,12];for(let[n,o]of a.entries()){let a=r?[24,19,15,12,9,7,4,2][n]:18-n*.88;E.add(e,i+o*.5,t,a,o,a*.85,r?0:n*.099),(r||n===7)&&A.add(e,i+o,t,a,.16,a*.85),i+=o}k.add(e,i+7.5,t,.46,15,.46),A.add(e,i+15,t,.52,.76,.52),q(f,n,0xff8844,e,i+15,t,4,.81)}for(let[e,t,n]of P)F(e,t,n);for(let e of[-126,-361,-595,-838,-1095]){k.add(0,26,e,208,1.31,7.55);for(let t of[-1,1]){let n=t*22;for(let t of[-1,1]){D.add(n+t*3.1,25,e,2.53,50,5.1),A.add(n+t*3.1,50.2,e,.79,.43,.89);for(let r=0;r<20;r++)k.add(n+t*3.1,r*2.52,e,2.64,.18,5.3)}for(let t of[26,41,48])D.add(n,t,e,9,2,5.27);for(let r of[-1,1]){let i=i=>V(n+t*i*59,28+20*(i-1)**2,e+r*2.8),a=t=>V(Math.sign(n)*t*22,31+17*t*t,e+r*2.8);for(let e=0;e<26;e++)for(let[t,n]of[i,a].entries()){let r=n(e/26),i=n((e+1)/26);k.connect(r,i,.32),k.connect(r,V(r.x,26,r.z),.094),t&&e%3!=0||A.add(i.x,i.y,i.z,.23,.21,.23)}}}}U(f,r,21,0,-49);let I=U(e,new c(0xb9e8ff,1.58),24,24,46);G(r,new p(11,15,2,11),h,0,.9),G(r,new p(4,6,6,4),h,0,4),G(r,new p(4.44,4.7,.54,8),m,0,6.73),E.flush(f,new N({uniforms:u,vertexShader:ae,fragmentShader:oe})).name=`Manhattan`,a&&(E.flush(f,new N({uniforms:u,defines:{MIRROR:1},side:1,vertexShader:ae,fragmentShader:oe})).name=`Manhattan · riflesso`),k.flush(f,m),D.flush(f,h),A.flush(f,C),O.flush(f,new N({uniforms:u,vertexShader:ae,fragmentShader:se})).name=`Banchine`;let L=j.flush(f,new N({uniforms:u,transparent:!0,depthWrite:!1,blending:2,side:2,vertexShader:ce,fragmentShader:le}),new _);if(L.material.forceSinglePass=!0,L.name=`Luci sul fiume`,L.renderOrder=-4,a){let e=new b([[.001,0],[1,.03],[1,1.72],[1.12,1.77],[.02,2.52]].map(([e,t])=>new l(e,t)),10);M.flush(f,new s({color:5522241,roughness:.72}),e)}let R=1/0,z=0;return(e,t,n,a,s,c,l)=>{let d=Math.floor(e/ue)*ue;if(R!==d){R=d;for(let e of w)e(R)}i.reduced||(o.value+=Math.max(0,t-z)*(i.mild?.42:1)),z=t,u.clock.value=t,u.aspect.value=n,u.night.value=a,u.escape.value=s,u.lens.value=c,u.ending.value=l,g.position.z=e,I.intensity=1.53+a*.61,r.position.x=n<.82?Math.max(14.5,26*n):21,r.position.z=n<.82?-64:-49,r.visible=e>r.position.z-22,f.visible=s<1,y.intensity=1.53+s*.58,x.intensity=2.77-a*1.23}}function he(e,t){let n=j.findByName(t,`Liberty_Chica--Idle`);if(!n)throw Error(`Missing Liberty Chica idle animation`);let r=new P;r.name=`Liberty Chica`;let i=new P;r.add(i),i.scale.setScalar(1/1.82),i.add(e),e.position.set(-.009,.916,2.035);let a=new F(e);a.clipAction(n).play();let o;e.traverse(e=>{if(!(e instanceof k))return;e.boundingSphere=new S(new f(.05,0,-1.87),1.52);let t=e.material;t instanceof s&&t.name===`Liberty_Chica_Body`&&(o=t,t.metalness=.79,t.aoMapIntensity=.76,t.normalScale.set(.78,.78))});function c(e,t){let r=Math.max(0,e)*(t?.62:1);a.setTime((3.22+r)%n.duration),o&&(o.emissiveIntensity=1.56+(t?0:.18*Math.sin(r*7.9)+.09*Math.sin(r*13.4)))}return c(0,!1),{root:r,pose:c}}function ge(e,t){let n=j.findByName(t,`All Animations_root`),r=e.getObjectByName(`Object_7`);if(!n||!(r instanceof k)||!(r.material instanceof s))throw Error(`Missing Gojira rig or animation`);let a=e=>{let t=r.skeleton.getBoneByName(e);if(!t)throw Error(`Missing Gojira joint `+e);return t},o=a(`jawJA_JNT_1`),c=a(`headJA_JNT_4`),l=a(`neckJA_JNT_6`),u=a(`neckJB_JNT_5`),d=new P,p=new P;d.name=`Gojira`,p.scale.setScalar(1/2.274),p.position.y=.034/2.274,d.add(p),p.add(e),r.boundingSphere=new S(new f(0,90,-64),285);let m=r.material,h=new F(e);h.clipAction(n).play(),h.setTime(.75);let g=o.quaternion.clone();h.setTime(3);let _=o.quaternion.clone(),v=[l,u,c,o],y=v.map(e=>e.quaternion.clone()),b=new f,x=new M,C=new M,w=n.duration;function T(e,t,n){for(let e=0;e<v.length;e++)v[e].quaternion.copy(y[e]);h.setTime(Math.max(0,e)*(t?.68:1)%w);for(let e=0;e<v.length;e++)y[e].copy(v[e].quaternion);let r=i.clamp(n,0,1);if(o.quaternion.slerp(g,.88).slerp(_,r),r>0){d.getWorldQuaternion(x).invert(),c.getWorldQuaternion(C).premultiply(x),b.set(0,1,0).applyQuaternion(C);let e=Math.atan2(b.y,Math.hypot(b.x,b.z)),n=Math.min(1.34,.34-e)*r*(t?.65:1);l.rotateX(-n*.27),u.rotateX(-n*.34),c.rotateX(-n*.39)}m.emissiveIntensity=1.18+r*(t?.45:1.75)}return T(0,!1,0),{root:d,pose:T}}var _e=4.015;async function ve(e,t){if(!e.audio)return;let{ctx:n,fx:r,musicBus:i}=e.audio,a=typeof OfflineAudioContext==`function`?new OfflineAudioContext(2,1,e.high&&!e.touch?44100:32e3):n,[o,s]=await Promise.all([t(`prison-song.mp3`).then(e=>a.decodeAudioData(e)),t(`roar.wav`).then(e=>n.decodeAudioData(e))]);return ye(n,i,r,o,s)}function ye(e,t,n,r,i){let a=e.createGain(),o=e.createGain();a.connect(t),o.connect(n);let s=1.5,c=Math.min(200.5,r.duration),l=i.getChannelData(0),u=i.sampleRate,d,f,p=0,m=0,h=0,g=0,_=0,v=!1;function y(e){e&&(e.stop(),e.disconnect())}function b(){let t=g-h;if(t<=.03||!d)return;let n=e.currentTime;_=n,f=e.createBufferSource(),f.buffer=i,f.connect(o),o.gain.cancelScheduledValues(n),o.gain.setValueAtTime(0,n),o.gain.linearRampToValueAtTime(1,n+.012),o.gain.setTargetAtTime(0,n+t-.03,.006),a.gain.cancelScheduledValues(n),a.gain.setTargetAtTime(.57,n,.046),a.gain.setTargetAtTime(1,n+Math.max(.03,t-.94),.34),f.start(n,h,t)}function x(e){v||(y(f),f=void 0,h=e?_e:0,g=e?i.duration:_e,b())}function S(){v||d||(m=e.currentTime,d=e.createBufferSource(),d.buffer=r,d.loop=!0,d.connect(a),d.loopStart=s,d.loopEnd=c,a.gain.setValueAtTime(0,m),a.gain.setTargetAtTime(1,m,.016),d.start(m,p),b())}function C(){if(!d)return;let t=e.currentTime;p+=t-m,p>=c&&(p=s+(p-s)%(c-s)),f&&(h=Math.min(g,h+t-_)),y(d),y(f),d=f=void 0,a.gain.cancelScheduledValues(t),o.gain.cancelScheduledValues(t)}function w(){if(!f)return 0;let t=h+e.currentTime-_;if(t>=g)return 0;let n=0,r=0,i=Math.min(l.length,Math.floor(Math.min(g,t+.075)*u));for(let e=Math.max(0,Math.floor((t-.043)*u));e<i;e+=7)n+=l[e]*l[e],r++;return Math.min(1,Math.sqrt(n/Math.max(1,r))*5.7)}function T(){C(),v=!0,a.disconnect(),o.disconnect()}return{roar:x,power:w,pause:C,resume:S,dispose:T}}function be(e){let t=e.image;typeof ImageBitmap<`u`&&t instanceof ImageBitmap&&t.close()}function xe(t,n,r,i){let a=new AbortController,{signal:o}=a,s=new Set,c=new ee,l,u,d;async function f(t){let n=e+`crossing/flight/`+t;for(let e=0;;e++)try{let r=await z(n,{signal:o,priority:`high`,cache:e?`reload`:`default`});if(!r.ok)throw Error(`New York `+r.status+` `+t);return await r.arrayBuffer()}catch(t){if(o.aborted||e===1)throw t}}async function p(e,t){let n=await f(e);if(o.aborted)return;let r=await c.parseAsync(n,``);r.scene.traverse(e=>{if(e instanceof D)for(let t of Array.isArray(e.material)?e.material:[e.material])for(let e of Object.values(t))e instanceof w&&(o.aborted?be(e):s.add(e))}),o.aborted||t(r.scene,r.animations)}let m=Promise.all([p(`godzilla.glb`,(e,t)=>{l=ge(e,t),n.add(l.root)}),p(`liberty.glb`,(e,t)=>{u=he(e,t),r.add(u.root),u.root.position.y=7,u.root.scale.setScalar(17.6),u.root.rotation.y=-.56;let n=u.root.getObjectByName(`Cupcake_Flame_Bn`);n&&q(n,i,0xffbc53,0,0,0,.42,.71)}),ve(t,f).then(e=>{o.aborted?e?.dispose():d=e})]).then(()=>[...s]).catch(e=>{if(o.aborted)return[];throw h(),e});function h(){a.abort(),d?.dispose(),d=void 0;for(let e of s)be(e);s.clear()}function g(e){let n=d?.power()??0;return l?.pose(e,t.reduced,n),r.visible&&u?.pose(e,t.reduced),n}return{ready:m,pose:g,dispose:h,roar:e=>d?.roar(e),pause:()=>d?.pause(),resume:()=>d?.resume()}}function Se(e,t=.5){return new N({uniforms:{tint:{value:new L(e)},finish:{value:t}},vertexShader:`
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
      }`})}function Y(e,t){let[n,r,i]=e;r.clone().sub(n).cross(i.clone().sub(n)).dot(t)>0&&e.reverse();let a=e.map(e=>e.clone().add(t)),o=[];function s(e,t,n){for(let r of[e,t,n])o.push(r.x,r.y,r.z)}for(let t=1;t<e.length-1;t++)s(e[0],e[t],e[t+1]),s(a[0],a[t+1],a[t]);for(let t=0;t<e.length;t++){let n=(t+1)%e.length;s(e[t],a[t],a[n]),s(e[t],a[n],e[n])}let c=new x;return c.setAttribute(`position`,new m(o,3)),c.computeVertexNormals(),c.setIndex(Array.from({length:o.length/3},(e,t)=>t)),c}function Ce(){let e=new Map;function t(t,n){t.deleteAttribute(`uv`);let r=e.get(n);r?r.push(t):e.set(n,[t])}function n(t){for(let[n,r]of e){G(t,B(r),n);for(let e of r)e.dispose()}e.clear()}return{add:t,finish:n}}function we(){return new N({transparent:!0,blending:2,depthWrite:!1,vertexShader:`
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
      }`})}function Te(e,t,n={}){let r=W(e),a=Ce(),s=n.high&&!n.touch,c=Se(0xb9c9d4),l=Se(4540756),u=Se(4282478,.9),d=K(4779420),f=K(0xb7f9ff),m=K(2480633),h=we(),g=s?16:10,_=new p(.012,.148,1,g,1,!0).rotateX(Math.PI/2).translate(0,0,.5);function v(e,t,n,r,i,o,s){a.add(new O(r,i,o).translate(e,t,n),s)}function y(e,t,n,r,i,o,c){a.add(new C(1,g,s?12:9).scale(r,i,o).translate(e,t,n),c)}let b=[-1,1].map(e=>{let n=(t,n,r=0)=>V(e*t,.146-.058*(t-.33)+.02*(n-.9)+r,n),i=e=>.9+.47*(e-.33)/1.98,s=e=>n(e,i(e)-.29),u=V(0,-.074,0);a.add(Y([n(.15,-2.16),s(2.38),s(.33)],u),c),a.add(Y([s(.33),s(.87),n(.87,i(.87)),n(.33,.9)],u),c),a.add(Y([s(2.2),s(2.38),n(2.43,1.14),n(2.31,1.37),n(2.2,i(2.2))],u),c);let b=s(.89).add(V(0,-.027,0)),x=s(2.18).sub(s(.89)).normalize().multiplyScalar(e),S=[n(.89,i(.89)-.269),n(2.18,i(2.18)-.269),n(2.18,i(2.18)),n(.89,i(.89))],C=G(r,Y(S.map(e=>e.sub(b)),V(0,-.054,0)),l);C.name=`Elevon `+(e===1?`R`:`L`),C.position.copy(b);let w=(e,t)=>n(e,t,.009);a.add(Y([w(.56,-1.31),w(2.09,.94),w(1.69,.84),w(.65,.5)],V(0,-.012,0)),l);let T=(e,t)=>n(e,t,.017);a.add(Y([T(.66,.27),T(1.72,.839),T(1.52,.796),T(.71,.55)],V(0,-.011,0)),d);let E=V(.56*e,.174,-.17),D=V(.61*e,.12,1.04),O=V(.97*e,1.04,1.07),k=V(1.11*e,.96,1.42),A=E.clone().lerp(O,.86),j=D.clone().lerp(k,.86),M=V(-e*.062,.031,0);a.add(Y([E,A,j,D],M),l),a.add(Y([A,O,k,j],M),d),v(2.29*e,.044,1.21,.17,.058,.081,e>0?m:d);let N=.535*e;y(N,.052,.29,.254,.245,1.1,l);for(let e=0;e<4;e++){let t=.23-.01*e,n=new p(t,t+.01,.092,g,1,!0).rotateX(Math.PI/2);a.add(n.translate(N,.052,1.026+.092*e),e%2?c:l)}return a.add(new o(.147,.2,g).translate(N,.052,1.348),l),y(N,.052,1.33,.17,.17,.104,f),{side:e,tab:C,axis:x,plume:G(r,_,h,N,.052,1.36),halo:q(r,t,5431295,N,.052,1.51,1.39,.93)}});y(0,.1,-.38,.46,.29,2.1,c),y(0,.29,-.73,.314,.289,.91,u),v(0,.35,.72,.125,.061,.67,l),v(0,.382,.84,.061,.023,.34,m),a.finish(r);let{clamp:x}=i;function S(e,t){let i=n.reduced,a=r.rotation.x,o=r.rotation.z,s=i?0:x(t+Math.max(0,a)*.52,0,1.25);for(let t=0;t<b.length;t++){let{tab:n,axis:r,side:c,plume:l,halo:u}=b[t],d=i?0:x(.61*o*c-1.13*a,-.39,.39);n.quaternion.setFromAxisAngle(r,d);let f=i?0:.036*Math.cos(t+e*15);l.scale.z=.76+f+.71*s,u.scale.setScalar(1.24+.32*s)}}return S(0,0),{root:r,jet:S}}var Ee={it:[`New York sommersa`,`L’ora immobile`,`Il lamento`,`Segui la freccia con i tasti direzionali o lo stick. Passa nell’anello azzurro.`,`Tempo fermo · puoi ancora virare`,`Onda in arrivo`,`Sfiorato`,`Oltre l’atmosfera`,`Orizzonte degli eventi`],en:[`Drowned New York`,`The still hour`,`The keening`,`Follow the arrow with the arrow keys or stick. Fly through the blue ring.`,`Time stopped · you can still turn`,`Wave incoming`,`Close call`,`Beyond the atmosphere`,`Event horizon`],fr:[`New York engloutie`,`L’heure immobile`,`La plainte`,`Suis la flèche avec les touches de direction ou le stick. Traverse l’anneau bleu.`,`Temps figé · tu peux encore virer`,`Vague imminente`,`De justesse`,`Au-delà de l’atmosphère`,`Horizon des événements`],es:[`Nueva York sumergida`,`La hora inmóvil`,`El lamento`,`Sigue la flecha con las teclas de dirección o la palanca. Cruza el aro azul.`,`Tiempo detenido · aún puedes girar`,`Se acerca la onda`,`Por poco`,`Más allá de la atmósfera`,`Horizonte de sucesos`],ja:[`水没したニューヨーク`,`止まった時`,`慟哭`,`矢印キーかスティックで矢印に従い、青い輪をくぐれ。`,`時が止まった。まだ旋回できる`,`衝撃波接近`,`間一髪`,`大気圏の彼方`,`事象の地平面`],uk:[`Затоплений Нью-Йорк`,`Нерухома година`,`Голосіння`,`Рухайся за стрілкою за допомогою клавіш зі стрілками або стіка. Пролети крізь синє кільце.`,`Час зупинився · ще можна повертати`,`Хвиля наближається`,`Ледь розминулися`,`За межами атмосфери`,`Горизонт подій`],ru:[`Затопленный Нью-Йорк`,`Застывший час`,`Плач`,`Следуй за стрелкой с помощью клавиш со стрелками или стика. Пролети сквозь синее кольцо.`,`Время застыло · ещё можно свернуть`,`Волна приближается`,`Едва разминулись`,`За пределами атмосферы`,`Горизонт событий`],pl:[`Zatopiony Nowy Jork`,`Nieruchoma godzina`,`Lament`,`Podążaj za strzałką klawiszami kierunku lub drążkiem. Przeleć przez błękitną obręcz.`,`Czas stanął · wciąż możesz skręcać`,`Fala nadciąga`,`O włos`,`Poza atmosferą`,`Horyzont zdarzeń`],"pt-BR":[`Nova York submersa`,`A hora imóvel`,`O lamento`,`Siga a seta com as teclas de direção ou o analógico. Atravesse o anel azul.`,`Tempo parado · você ainda pode virar`,`Onda se aproximando`,`Por pouco`,`Além da atmosfera`,`Horizonte de eventos`],ar:[`نيويورك الغارقة`,`الساعة الساكنة`,`النحيب`,`اتبع السهم بمفاتيح الاتجاه أو عصا التحكم. حلّق عبر الحلقة الزرقاء.`,`توقف الزمن · لا يزال بإمكانك الانعطاف`,`موجة تقترب`,`نجوت بصعوبة`,`خارج الغلاف الجوي`,`أفق الحدث`],he:[`ניו יורק השקועה`,`השעה שקפאה`,`הקינה`,`עקוב אחרי החץ בעזרת מקשי החצים או המוט. טוס דרך הטבעת הכחולה.`,`הזמן עצר · עדיין אפשר לפנות`,`הגל מתקרב`,`כמעט נפגעת`,`מעבר לאטמוספרה`,`אופק האירועים`],"zh-Hans":[`沉没的纽约`,`凝固的时刻`,`哀鸣`,`用方向键或摇杆跟随箭头，穿过蓝色圆环。`,`时间静止了，你仍能转向`,`冲击波来袭`,`擦身而过`,`飞出大气层`,`事件视界`],ko:[`물에 잠긴 뉴욕`,`멈춘 시간`,`통곡`,`방향키나 스틱으로 화살표를 따라 파란 고리를 통과하세요.`,`시간이 멈췄지만 아직 방향을 바꿀 수 있어요`,`충격파 접근 중`,`아슬아슬한 회피`,`대기권 너머`,`사건의 지평선`],sw:[`New York iliyozama`,`Saa iliyoganda`,`Kilio`,`Fuata mshale kwa vitufe vya mwelekeo au kijiti. Pita ndani ya pete ya buluu.`,`Muda umesimama · bado unaweza kugeuka`,`Wimbi linakaribia`,`Umenusurika`,`Nje ya angahewa`,`Upeo wa matukio`]};function De(e,t){let[n,r,i,a,o,s,c,l,u]=e&&Object.hasOwn(Ee,e)?Ee[e]:Ee[t?`it`:`en`];return{phase:[n,r,i],help:a,stopped:o,incoming:s,skim:c,orbit:l,horizon:u}}var{smoothstep:X,damp:Z,clamp:Q}=i,Oe={"←":[-1,0],"→":[1,0],"↖":[-1,1],"↗":[1,1],"↘":[1,-1],"↙":[-1,-1]},ke=[`→←↗↙→`,`↖↘↗←↙↘`,`←↗↖↘↙→↗`],Ae=[3.78,3.37,2.96],je=8.72,Me=4.25,$=11.6;function Ne(e){let t=W(e),n={time:{value:0},safe:{value:0},weight:{value:1}},r=new N({uniforms:n,depthWrite:!1,transparent:!0,side:2,vertexShader:`varying vec2 p;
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
    }`}),i=G(t,new _(16,16),r);i.renderOrder=1;let a=K(4841983);G(t,new R(1,.018,6,64),a);let o=U(t,new I(new g(1),new s({color:4532777,emissive:5313033}),84));o.frustumCulled=!1;let c=H(881),l=new h,u=-1,d=Array.from({length:o.count},()=>[c()*te,1.21+c()**1.68*3.91,.042+c()*.16]);function f(e,r,i,s,c,f,p,m){if(t.visible=!0,t.position.set(r,i,s),t.scale.set(c,f,1),n.time.value=e,n.safe.value=+!!p,n.weight.value=m,a.color.setHex(p?4718562:5555711),u!==e){u=e;for(let[t,[n,r,i]]of d.entries()){let a=n+e*.12;l.position.set(Math.cos(a)*r,Math.sin(a)*r,1.26*Math.sin(a*4)),l.scale.set(i*.35,i,i*4.8),l.rotation.set(e*.46,e*.14,a),l.updateMatrix(),o.setMatrixAt(t,l.matrix)}o.instanceMatrix.needsUpdate=!0}}return{rig:t,draw:f}}var Pe=(e,r)=>{let i=De(e.lang,e.it),a=ne(),o=W(e.scene),s=Te(o,a,e),c=W(o),l=new P,u=Ne(o),d=me(e.scene,e.high,a,l,e),f=s.root,p=e.camera,m=xe(e,c,l,a),h=Number.isInteger(r?.phase)?Q(r.phase,0,3):0,g=h,_=0,v=0,b=0,x=h*407,S=0,C=0,w=0,T=0,E=0,D=!1,O=!1,k=!1,A=!1,j=!1,M=0,N=0,F=0,I=V();V();let L=p.fov,R=U(o,new y(0xff4b19,0,46),0,15,0);function z(t){g=t,_=v=M=0,j=D=O=!1,u.rig.visible=!1,e.cinematic=!0,e.driving=t<3,A=!1,t===3&&e.sound(`rush`),t!==h&&e.checkpoint({phase:t})}z(h);function ee(){!A&&v>=(g===0?.34:.12)&&(A=!0,m.roar(g%2==1))}function B(t,n,r,i,a){let o=p.aspect<.95,l=o?.78:1,u=+!e.reduced,h=15.76+C*.59+r*21.6,_=o?20.2:15.74,y=i*2.35;p.position.set(S*.77,h,n+_+y),p.lookAt(I.set(S*.44+r*4.8,h+1.26+.54*C+3*r,n-34)),p.rotateZ(-.055*w*u),f.position.set(S,$+C+r*21.64+a*4.55,n-a*41),f.scale.setScalar((o?.93:1.04)*(1-a*.97)),f.rotation.set(E*.21+r*.27,-T*.14,-w*(e.reduced?.14:.57)),s.jet(b,N+r);let x=g===3?2:Math.min(2,Math.max(0,g-1+X(M,0,3.66))),D=g===3?Math.max(0,1-r):X(v/Ae[g],.13,.56)*(1-X(v/Ae[g],.7,.98)),O=g===3?0:D*(x+1)*(e.reduced?2:6),k=(75+x*16+D*3)*l,A=146+x*14-O+r*34;c.position.set(Math.sin(b*.41)*5+r*5.7,-k*(.32+.045*x)+r*12,n-A),c.rotation.set(.017*D,.19*Math.sin(b*.43+.65),.012*Math.sin(b*.25)),c.scale.setScalar(k*(1-.997*i)),c.visible=i<.992,m.pose(b),R.position.set(S,$+C,n-4),R.intensity=F*34,F=Math.max(0,F-t*3),N=Math.max(0,N-t*1.73),d(n,b,p.aspect,Math.min(1,.16+x*.39+r*.14),r,i,a),e.pos.copy(f.position)}function te(n,r){let a=X(v,.76,5.63),o=X(v,5.49,11.69),s=X(v,11.16,14.52);b+=n*(e.reduced?.31:1),x+=n*14*(1-a),S=Z(S,0,2,n),C=Z(C,0,2,n),T=E=0,w=Z(w,0,5,n),e.hud(a<.92?i.orbit:i.horizon,``),v>6.04&&!j&&(j=!0,e.sound(`rush`,-.19),h!==3&&e.hp>0&&t(8)),B(n,-x,a,o,s),!k&&(v>14.55||r)&&(k=!0,e.done())}return{ready:m.ready.then(e=>(e.length&&B(0,-x,0,0,0),e)),resume:m.resume,pause:m.pause,tick(t){if(k)return;let r=t.dt;if(v+=r,M+=r,ee(),g===3){te(r,t.skip);return}let a=ke[g],o=a[_],[s,c]=Oe[o],l=Ae[g]+(e.mild?.42:0),d=Q(v/l,0,1),f=s*je,p=c*Me,m=e.mild?6.6:5.38,h=e.mild?3.74:2.96,y=e=>Math.abs(e)<.21?0:Q(e*1.54,-1,1),A=S,P=C;S=Z(S,y(t.right)*je,3.84,r),C=Z(C,y(t.forward)*Me,4.49,r),T=(S-A)/Math.max(.001,41*r),E=(C-P)/Math.max(.001,34*r),w=Z(w,Q(.17*y(t.right)+T,-1,1),12,r);let I=Math.hypot((f-S)/m,(p-C)/h),L=I<1,R=g>0&&_%2==0,V=R&&d>=.19&&d<.44;D!==V&&(D=V,e.sound(V?`pulse`:`rush`,s*.49));let H=R?(d<.19?d:d<.44?.19:d-.25)/.75:d;V||(b+=r);let U=(_+H)/a.length;x=(g+U)*407;let W=-x,G=(1-H)*102;O||(O=!0,e.sound(`click`,s*.75)),!j&&d>.65&&(j=!0,e.sound(L?`chime`:`pulse`,s*.61));let K=V?i.stopped:L?`✓`:i.incoming;if(N>.21&&(K=i.skim),g===0&&_===0&&!L&&d<.55&&!e.touch&&(K=i.help),e.hud(i.phase[g]+`   `+(_+1)+` / `+a.length,o+`   `+Math.max(.1,Math.ceil((l-v)*10)/10).toFixed(1)+` s   ·   `+K),u.draw(e.reduced?0:b,f,$+p,W-G,m,h,L,e.mild?.52:.83),B(r,W,0,0,0),d===1){if(L)I>.68?(N=1,e.sound(`rush`,s*.4)):e.sound(`click`,-s*.52);else if(e.hurt(e.mild?143:318+g*32),e.sound(`impact`,s*.57),F=1,e.hp<=0)return;O=j=!1,v=0,++_===a.length&&(e.hp>0&&n(`flight`,g+1),z(g+1))}},dispose(){m.dispose(),e.driving=e.cinematic=!1,p.fov=L}}};export{Pe as create};