import{B as e,J as t,U as n}from"./_...lang_.astro_astro_type_script_index_0_lang.BRs1S-U5.js";import{At as r,Et as i,Lt as a,N as o,O as s,Ot as c,Pr as l,T as u,V as d,Wt as f,X as p,Xt as m,Y as h,Zt as g,b as _,d as v,dr as y,fr as b,gr as x,gt as S,hr as C,kt as w,l as T,lr as E,mr as D,n as O,nn as k,nr as A,q as j,r as M,tt as N,v as P,yr as F}from"./three.core.BVXvRJJn.js";import{n as I}from"./scene-fetch.AHa47Yxi.js";import{t as L}from"./GLTFLoader.Cnat6FdN.js";var R=(e=0,t=0,n=0)=>new l(e,t,n),z=Math.PI*2;function B(e){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}function V(e,t,n=0,r=0,i=0){return e.add(t),t.position.set(n,r,i),t}function H(e,t=0,n=0,r=0){return V(e,new j,t,n,r)}function U(e,t,n,r=0,i=0,a=0){return V(e,new w(t,n),r,i,a)}function W(e){return new r({color:e})}function G(){let e=new Uint8Array(16384);for(let t=0;t<4096;t++){let n=Math.hypot(t%64-31.5,Math.floor(t/64)-31.5)/32;e[t*4]=e[t*4+1]=e[t*4+2]=255,e[t*4+3]=255*Math.max(0,1-n)**2.4}let t=new s(e,64,64);return t.magFilter=t.minFilter=S,t.needsUpdate=!0,t}function K(e,t,n,r,i,a,o,s){let c=new C({map:t,color:n,depthWrite:!1,transparent:!0,opacity:s,blending:2}),l=V(e,new D(c),r,i,a);return l.scale.setScalar(o),l}var q=`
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
`,J=`
uniform float clock, night, escape, lens, ending, aspect;
varying vec2 viewPlane;
${q}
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
}`,ee=`
varying vec3 world;
uniform float clock,night;
${q}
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
}`,Y=`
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
}`,te=`
varying vec3 world,norm;
varying vec2 pane;
varying float id;
uniform float night;
${q}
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
}`,ne=`
varying vec3 world,norm;
uniform float night;
${q}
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
}`,X=class{list=[];add(e,t,n,r,i,a,o=0){this.list.push(new c().compose(R(e,t,n),new k().setFromAxisAngle(R(0,1,0),o),R(r,i,a)))}connect(e,t,n){let r=t.clone().sub(e),i=r.length();this.list.push(new c().compose(e.clone().lerp(t,.5),new k().setFromUnitVectors(R(0,1,0),r.normalize()),R(n,i,n)))}flush(e,t){let n=V(e,new N(new T,t,this.list.length));return this.list.forEach((e,t)=>n.setMatrixAt(t,e)),n.computeBoundingSphere(),n}};function re(e,t,n,r){let i={clock:{value:0},night:{value:0},escape:{value:0},lens:{value:0},ending:{value:0},aspect:{value:1}},s=U(e,new m(2,2),new A({uniforms:i,depthWrite:!1,depthTest:!1,vertexShader:`varying vec2 viewPlane;void main(){viewPlane=position.xy;gl_Position=vec4(position.xy,.999,1.);}`,fragmentShader:J}));s.frustumCulled=!1,s.renderOrder=-500;let c=H(e),l=new a({color:5657702,metalness:.25,roughness:.65}),d=new a({color:8548450}),f=U(c,new m(800,840),new A({uniforms:i,transparent:!0,depthWrite:!1,fragmentShader:ee,vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`}));f.rotation.x=-Math.PI*.5,f.renderOrder=-5;let p=V(e,new h(0xffebdb,3490917,1.53)),g=V(e,new o(0xffad63,2.77),-30,55,-50),_=B(9537),v=W(0xff994d),y=new X,b=new X,x=new X,S=new X,C=new X;for(let e=70;e>-1480;e-=15)for(let n of[-1,1]){let r=38+(9*Math.sin(e*.038+n*2)+7*Math.cos(e*.051)),i=Math.sin(e*.058+n*.8)+.5*Math.sin(e*.12);if(i>-.36){let i=n*(r-5);x.add(n*(r+42),.59,e,94,1.29,15),S.add(i,1.32,e,.3,.2,15),t&&S.add(i,1.94,e,.056,.067,15);for(let n=0;n<6;n++)t&&S.add(i,1.65,e+n*2.52-6.6,.114,.64,.114),C.add(i,t?2.03:1.47,e+n*2.52-6.6,.16,.17,.24)}for(let a=0;a<(t?8:5);a++){if(a<3&&i<=-.36||a===0&&_()<.37)continue;let t=n*(r+16*a),o=7+_()*7,s=7+_()*6.7,c=7+_()**1.8*(a<2?63:101);y.add(t,c*.5+.15,e,o,c,s),c>30&&(y.add(t,c+1.64,e,o*.69,3.3,s*.69),C.add(t+o*.29,c+3.41,e+.2,.32,.19,.32)),_()<.38&&S.add(t,c+4.4,e,.15,9,.15)}}function w(e,t,r){let i=0,a=r?[18,16,34,11,8,7,5,4]:[10,12,12,12,12,12,12,12];for(let[n,o]of a.entries()){let a=r?[24,19,15,12,9,7,4,2][n]:18-n*.88;y.add(e,i+o*.5,t,a,o,a*.85,r?0:n*.099),(r||n===7)&&C.add(e,i+o,t,a,.16,a*.85),i+=o}S.add(e,i+7.5,t,.46,15,.46),C.add(e,i+15,t,.52,.76,.52),K(c,n,0xff8844,e,i+15,t,4,.81)}w(-43,-153,!0),w(44,-487,!1),w(38,-803,!0);for(let e of[-126,-361,-595,-838,-1095]){S.add(0,26,e,208,1.31,7.55);for(let t of[-1,1]){let n=t*22;for(let t of[-1,1]){b.add(n+t*3.1,25,e,2.53,50,5.1),C.add(n+t*3.1,50.2,e,.79,.43,.89);for(let r=0;r<20;r++)S.add(n+t*3.1,r*2.52,e,2.64,.18,5.3)}for(let t of[26,41,48])b.add(n,t,e,9,2,5.27);for(let r of[-1,1]){let i=i=>R(n+t*i*59,28+20*(i-1)**2,e+r*2.8),a=t=>R(Math.sign(n)*t*22,31+17*t*t,e+r*2.8);for(let e=0;e<26;e++)for(let[t,n]of[i,a].entries()){let r=n(e/26),i=n((e+1)/26);S.connect(r,i,.32),S.connect(r,R(r.x,26,r.z),.094),t&&e%3!=0||C.add(i.x,i.y,i.z,.23,.21,.23)}}}}V(c,r,21,0,-49);let T=V(e,new o(0xb9e8ff,1.58),24,24,46);return U(r,new u(11,15,2,11),d,0,.9),U(r,new u(4,6,6,4),d,0,4),U(r,new u(4.44,4.7,.54,8),l,0,6.73),y.flush(c,new A({uniforms:i,vertexShader:Y,fragmentShader:te})),t&&y.flush(c,new A({uniforms:i,defines:{MIRROR:1},side:1,vertexShader:Y,fragmentShader:te})),S.flush(c,l),b.flush(c,d),C.flush(c,v),x.flush(c,new A({uniforms:i,vertexShader:Y,fragmentShader:ne})),(e,t,n,a,o,s,l)=>{i.clock.value=t,i.aspect.value=n,i.night.value=a,i.escape.value=o,i.lens.value=s,i.ending.value=l,f.position.z=e,T.intensity=1.53+a*.61,r.position.x=n<.82?Math.max(14.5,26*n):21,r.position.z=n<.82?-64:-49,r.visible=e>r.position.z-22,c.visible=o<1,p.intensity=1.53+o*.58,g.intensity=2.77-a*1.23}}function ie(e,t){let n=O.findByName(t,`Liberty_Chica--Idle`);if(!n)throw Error(`Missing Liberty Chica idle animation`);let r=new j;r.name=`Liberty Chica`;let i=new j;r.add(i),i.scale.setScalar(1/1.82),i.add(e),e.position.set(-.009,.916,2.035);let o=new M(e);o.clipAction(n).play();let s;e.traverse(e=>{if(!(e instanceof E))return;e.boundingSphere=new y(new l(.05,0,-1.87),1.52);let t=e.material;t instanceof a&&t.name===`Liberty_Chica_Body`&&(s=t,t.metalness=.79,t.aoMapIntensity=.76,t.normalScale.set(.78,.78))});function c(e,t){let r=Math.max(0,e)*(t?.62:1);o.setTime((3.22+r)%n.duration),s&&(s.emissiveIntensity=1.56+(t?0:.18*Math.sin(r*7.9)+.09*Math.sin(r*13.4)))}return c(0,!1),{root:r,pose:c}}function ae(e,t){let n=O.findByName(t,`All Animations_root`),r=e.getObjectByName(`Object_7`);if(!n||!(r instanceof E)||!(r.material instanceof a))throw Error(`Missing Gojira rig or animation`);let o=e=>{let t=r.skeleton.getBoneByName(e);if(!t)throw Error(`Missing Gojira joint `+e);return t},s=o(`jawJA_JNT_1`),c=o(`headJA_JNT_4`),u=o(`neckJA_JNT_6`),d=o(`neckJB_JNT_5`),f=new j,p=new j;f.name=`Gojira`,p.scale.setScalar(1/2.274),p.position.y=.034/2.274,f.add(p),p.add(e),r.boundingSphere=new y(new l(0,90,-64),285);let m=r.material,h=new M(e);h.clipAction(n).play(),h.setTime(.75);let g=s.quaternion.clone();h.setTime(3);let _=s.quaternion.clone(),v=[u,d,c,s],b=v.map(e=>e.quaternion.clone()),x=new l,S=new k,C=new k,w=n.duration;function T(e,t,n){for(let e=0;e<v.length;e++)v[e].quaternion.copy(b[e]);h.setTime(Math.max(0,e)*(t?.68:1)%w);for(let e=0;e<v.length;e++)b[e].copy(v[e].quaternion);let r=i.clamp(n,0,1);if(s.quaternion.slerp(g,.88).slerp(_,r),r>0){f.getWorldQuaternion(S).invert(),c.getWorldQuaternion(C).premultiply(S),x.set(0,1,0).applyQuaternion(C);let e=Math.atan2(x.y,Math.hypot(x.x,x.z)),n=Math.min(1.34,.34-e)*r*(t?.65:1);u.rotateX(-n*.27),d.rotateX(-n*.34),c.rotateX(-n*.39)}m.emissiveIntensity=1.18+r*(t?.45:1.75)}return T(0,!1,0),{root:f,pose:T}}var oe=4.015;async function se(e,t){if(!e.audio)return;let{ctx:n,fx:r,musicBus:i}=e.audio,a=typeof OfflineAudioContext==`function`?new OfflineAudioContext(2,1,e.high&&!e.touch?44100:32e3):n,[o,s]=await Promise.all([t(`prison-song.mp3`).then(e=>a.decodeAudioData(e)),t(`roar.wav`).then(e=>n.decodeAudioData(e))]);return ce(n,i,r,o,s)}function ce(e,t,n,r,i){let a=e.createGain(),o=e.createGain();a.connect(t),o.connect(n);let s=1.5,c=Math.min(200.5,r.duration),l=i.getChannelData(0),u=i.sampleRate,d,f,p=0,m=0,h=0,g=0,_=0,v=!1;function y(e){e&&(e.stop(),e.disconnect())}function b(){let t=g-h;if(t<=.03||!d)return;let n=e.currentTime;_=n,f=e.createBufferSource(),f.buffer=i,f.connect(o),o.gain.cancelScheduledValues(n),o.gain.setValueAtTime(0,n),o.gain.linearRampToValueAtTime(1,n+.012),o.gain.setTargetAtTime(0,n+t-.03,.006),a.gain.cancelScheduledValues(n),a.gain.setTargetAtTime(.57,n,.046),a.gain.setTargetAtTime(1,n+Math.max(.03,t-.94),.34),f.start(n,h,t)}function x(e){v||(y(f),f=void 0,h=e?oe:0,g=e?i.duration:oe,b())}function S(){v||d||(m=e.currentTime,d=e.createBufferSource(),d.buffer=r,d.loop=!0,d.connect(a),d.loopStart=s,d.loopEnd=c,a.gain.setValueAtTime(0,m),a.gain.setTargetAtTime(1,m,.016),d.start(m,p),b())}function C(){if(!d)return;let t=e.currentTime;p+=t-m,p>=c&&(p=s+(p-s)%(c-s)),f&&(h=Math.min(g,h+t-_)),y(d),y(f),d=f=void 0,a.gain.cancelScheduledValues(t),o.gain.cancelScheduledValues(t)}function w(){if(!f)return 0;let t=h+e.currentTime-_;if(t>=g)return 0;let n=0,r=0,i=Math.min(l.length,Math.floor(Math.min(g,t+.075)*u));for(let e=Math.max(0,Math.floor((t-.043)*u));e<i;e+=7)n+=l[e]*l[e],r++;return Math.min(1,Math.sqrt(n/Math.max(1,r))*5.7)}function T(){C(),v=!0,a.disconnect(),o.disconnect()}return{roar:x,power:w,pause:C,resume:S,dispose:T}}function le(e){let t=e.image;typeof ImageBitmap<`u`&&t instanceof ImageBitmap&&t.close()}function ue(t,n,r,i){let a=new AbortController,{signal:o}=a,s=new Set,c=new L,l,u,d;async function f(t){let n=e+`crossing/flight/`+t;for(let e=0;;e++)try{let r=await I(n,{signal:o,priority:`high`,cache:e?`reload`:`default`});if(!r.ok)throw Error(`New York `+r.status+` `+t);return await r.arrayBuffer()}catch(t){if(o.aborted||e===1)throw t}}async function p(e,t){let n=await f(e);if(o.aborted)return;let r=await c.parseAsync(n,``);r.scene.traverse(e=>{if(e instanceof w)for(let t of Array.isArray(e.material)?e.material:[e.material])for(let e of Object.values(t))e instanceof x&&(o.aborted?le(e):s.add(e))}),o.aborted||t(r.scene,r.animations)}let m=Promise.all([p(`godzilla.glb`,(e,t)=>{l=ae(e,t),n.add(l.root)}),p(`liberty.glb`,(e,t)=>{u=ie(e,t),r.add(u.root),u.root.position.y=7,u.root.scale.setScalar(17.6),u.root.rotation.y=-.56;let n=u.root.getObjectByName(`Cupcake_Flame_Bn`);n&&K(n,i,0xffbc53,0,0,0,.42,.71)}),se(t,f).then(e=>{o.aborted?e?.dispose():d=e})]).then(()=>[...s]).catch(e=>{if(o.aborted)return[];throw h(),e});function h(){a.abort(),d?.dispose(),d=void 0;for(let e of s)le(e);s.clear()}function g(e){let n=d?.power()??0;return l?.pose(e,t.reduced,n),r.visible&&u?.pose(e,t.reduced),n}return{ready:m,pose:g,dispose:h,roar:e=>d?.roar(e),pause:()=>d?.pause(),resume:()=>d?.resume()}}function de(e,t=.5){return new A({uniforms:{tint:{value:new P(e)},finish:{value:t}},vertexShader:`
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
        vec3 n=normalize(normalView),v=normalize(eye),r=reflect(-v,n);
        float horizon=r.y+.14*r.x;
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
      }`})}function fe(e,t){let n=H(e),r=de(0xb9c9d4),i=de(4540756),a=de(4282478,.9),o=W(4779420),s=W(0xb7f9ff),c=W(2480633),l=new T,f=new b(1,16,14),p=(e,t,r,i,a,o,s)=>{let c=U(n,l,s,e,t,r);return c.scale.set(i,a,o),c};function m(e,t,r){let i=[],a=[];for(let n of[0,-.077])for(let[r,a,o]of t)i.push(e*r,a+n,o);let o=t.length;for(let e=1;e<o-1;e++)a.push(0,e,e+1,o,o+e+1,o+e);for(let e=0;e<o;e++){let t=(e+1)%o;a.push(e,o+e,o+t,e,o+t,t)}let s=new v;s.setAttribute(`position`,new d(i,3)),s.setIndex(a),s.computeVertexNormals(),r.side=2,U(n,s,r)}let h=[];for(let e of[-1,1]){m(e,[[.15,.095,-2.16],[2.43,.04,1.14],[2.31,.04,1.37],[.33,.16,.9]],r),m(e,[[.58,.13,-1.15],[2.21,.09,1.02],[2.04,.11,1.11],[.65,.21,.76]],i),m(e,[[.71,.16,.49],[1.84,.115,1.07],[1.67,.124,1.1],[.8,.18,.84]],o),m(e,[[.56,.19,-.17],[.97,1.04,1.07],[1.11,.96,1.42],[.61,.12,1.04]],i),m(e,[[.95,.99,1.08],[1.09,.93,1.4],[1.05,.86,1.37],[.89,.87,.96]],o),p(2.26*e,.062,1.21,.21,.058,.081,e>0?c:o),U(n,f,i,.53*e,.07,.29).scale.set(.254,.245,1.1);for(let t=0;t<4;t++){let a=.23-.01*t;U(n,new u(a,a+.01,.116,14),t%2?r:i,.535*e,.052,.99+.083*t).rotation.x=Math.PI/2}U(n,f,s,.535*e,.05,1.32).scale.set(.155,.155,.16);let a=U(n,new _(.139,.87,13),c,.535*e,.05,1.82);a.rotation.x=Math.PI/2,h.push(a),K(n,t,5431295,.535*e,.056,1.61,1.39,.93)}return U(n,f,r,0,.1,-.38).scale.set(.46,.29,2.1),U(n,f,a,0,.29,-.73).scale.set(.314,.289,.91),p(0,.35,.72,.125,.061,.67,i),p(0,.382,.84,.061,.023,.34,c),{root:n,jet:(e,t)=>{for(let[n,r]of h.entries())r.scale.y=.8+.24*Math.cos(n+e*15)+.85*t,r.position.z=1.36+r.scale.y*.435}}}var pe={it:[`New York sommersa`,`L’ora immobile`,`Il lamento`,`Segui la freccia con i tasti direzionali o lo stick. Passa nell’anello azzurro.`,`Tempo fermo · puoi ancora virare`,`Onda in arrivo`,`Sfiorato`,`Oltre l’atmosfera`,`Orizzonte degli eventi`],en:[`Drowned New York`,`The still hour`,`The keening`,`Follow the arrow with the arrow keys or stick. Fly through the blue ring.`,`Time stopped · you can still turn`,`Wave incoming`,`Close call`,`Beyond the atmosphere`,`Event horizon`],fr:[`New York engloutie`,`L’heure immobile`,`La plainte`,`Suis la flèche avec les touches de direction ou le stick. Traverse l’anneau bleu.`,`Temps figé · tu peux encore virer`,`Vague imminente`,`De justesse`,`Au-delà de l’atmosphère`,`Horizon des événements`],es:[`Nueva York sumergida`,`La hora inmóvil`,`El lamento`,`Sigue la flecha con las teclas de dirección o la palanca. Cruza el aro azul.`,`Tiempo detenido · aún puedes girar`,`Se acerca la onda`,`Por poco`,`Más allá de la atmósfera`,`Horizonte de sucesos`],ja:[`水没したニューヨーク`,`止まった時`,`慟哭`,`矢印キーかスティックで矢印に従い、青い輪をくぐれ。`,`時が止まった。まだ旋回できる`,`衝撃波接近`,`間一髪`,`大気圏の彼方`,`事象の地平面`],uk:[`Затоплений Нью-Йорк`,`Нерухома година`,`Голосіння`,`Рухайся за стрілкою за допомогою клавіш зі стрілками або стіка. Пролети крізь синє кільце.`,`Час зупинився · ще можна повертати`,`Хвиля наближається`,`Ледь розминулися`,`За межами атмосфери`,`Горизонт подій`],ru:[`Затопленный Нью-Йорк`,`Застывший час`,`Плач`,`Следуй за стрелкой с помощью клавиш со стрелками или стика. Пролети сквозь синее кольцо.`,`Время застыло · ещё можно свернуть`,`Волна приближается`,`Едва разминулись`,`За пределами атмосферы`,`Горизонт событий`],pl:[`Zatopiony Nowy Jork`,`Nieruchoma godzina`,`Lament`,`Podążaj za strzałką klawiszami kierunku lub drążkiem. Przeleć przez błękitną obręcz.`,`Czas stanął · wciąż możesz skręcać`,`Fala nadciąga`,`O włos`,`Poza atmosferą`,`Horyzont zdarzeń`],"pt-BR":[`Nova York submersa`,`A hora imóvel`,`O lamento`,`Siga a seta com as teclas de direção ou o analógico. Atravesse o anel azul.`,`Tempo parado · você ainda pode virar`,`Onda se aproximando`,`Por pouco`,`Além da atmosfera`,`Horizonte de eventos`],ar:[`نيويورك الغارقة`,`الساعة الساكنة`,`النحيب`,`اتبع السهم بمفاتيح الاتجاه أو عصا التحكم. حلّق عبر الحلقة الزرقاء.`,`توقف الزمن · لا يزال بإمكانك الانعطاف`,`موجة تقترب`,`نجوت بصعوبة`,`خارج الغلاف الجوي`,`أفق الحدث`],he:[`ניו יורק השקועה`,`השעה שקפאה`,`הקינה`,`עקוב אחרי החץ בעזרת מקשי החצים או המוט. טוס דרך הטבעת הכחולה.`,`הזמן עצר · עדיין אפשר לפנות`,`הגל מתקרב`,`כמעט נפגעת`,`מעבר לאטמוספרה`,`אופק האירועים`],"zh-Hans":[`沉没的纽约`,`凝固的时刻`,`哀鸣`,`用方向键或摇杆跟随箭头，穿过蓝色圆环。`,`时间静止了，你仍能转向`,`冲击波来袭`,`擦身而过`,`飞出大气层`,`事件视界`],ko:[`물에 잠긴 뉴욕`,`멈춘 시간`,`통곡`,`방향키나 스틱으로 화살표를 따라 파란 고리를 통과하세요.`,`시간이 멈췄지만 아직 방향을 바꿀 수 있어요`,`충격파 접근 중`,`아슬아슬한 회피`,`대기권 너머`,`사건의 지평선`],sw:[`New York iliyozama`,`Saa iliyoganda`,`Kilio`,`Fuata mshale kwa vitufe vya mwelekeo au kijiti. Pita ndani ya pete ya buluu.`,`Muda umesimama · bado unaweza kugeuka`,`Wimbi linakaribia`,`Umenusurika`,`Nje ya angahewa`,`Upeo wa matukio`]};function me(e,t){let[n,r,i,a,o,s,c,l,u]=e&&Object.hasOwn(pe,e)?pe[e]:pe[t?`it`:`en`];return{phase:[n,r,i],help:a,stopped:o,incoming:s,skim:c,orbit:l,horizon:u}}var{smoothstep:Z,damp:Q,clamp:$}=i,he={"←":[-1,0],"→":[1,0],"↖":[-1,1],"↗":[1,1],"↘":[1,-1],"↙":[-1,-1]},ge=[`→←↗↙→`,`↖↘↗←↙↘`,`←↗↖↘↙→↗`],_e=[3.78,3.37,2.96],ve=8.72,ye=4.25,be=11.6;function xe(e){let t=H(e),n={time:{value:0},safe:{value:0},weight:{value:1}},r=new A({uniforms:n,depthWrite:!1,transparent:!0,side:2,vertexShader:`varying vec2 p;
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
    }`}),i=U(t,new m(16,16),r);i.renderOrder=1;let o=W(4841983);U(t,new F(1,.018,6,64),o);let s=V(t,new N(new p(1),new a({color:4532777,emissive:5313033}),84));s.frustumCulled=!1;let c=B(881),l=new f,u=-1,d=Array.from({length:s.count},()=>[c()*z,1.21+c()**1.68*3.91,.042+c()*.16]);function h(e,r,i,a,c,f,p,m){if(t.visible=!0,t.position.set(r,i,a),t.scale.set(c,f,1),n.time.value=e,n.safe.value=+!!p,n.weight.value=m,o.color.setHex(p?4718562:5555711),u!==e){u=e;for(let[t,[n,r,i]]of d.entries()){let a=n+e*.12;l.position.set(Math.cos(a)*r,Math.sin(a)*r,1.26*Math.sin(a*4)),l.scale.set(i*.35,i,i*4.8),l.rotation.set(e*.46,e*.14,a),l.updateMatrix(),s.setMatrixAt(t,l.matrix)}s.instanceMatrix.needsUpdate=!0}}return{rig:t,draw:h}}var Se=(e,r)=>{let i=me(e.lang,e.it),a=G(),o=H(e.scene),s=fe(o,a),c=H(o),l=new j,u=xe(o),d=re(e.scene,e.high,a,l),f=s.root,p=e.camera,m=ue(e,c,l,a),h=Number.isInteger(r?.phase)?$(r.phase,0,3):0,_=h,v=0,y=0,b=0,x=h*407,S=0,C=0,w=0,T=0,E=0,D=!1,O=!1,k=!1,A=!1,M=!1,N=0,P=0,F=0,I=R();R();let L=p.fov,z=V(o,new g(0xff4b19,0,46),0,15,0);function B(t){_=t,v=y=N=0,M=D=O=!1,u.rig.visible=!1,e.cinematic=!0,e.driving=t<3,A=!1,t===3&&e.sound(`rush`),t!==h&&e.checkpoint({phase:t})}B(h);function U(){!A&&y>=(_===0?.34:.12)&&(A=!0,m.roar(_%2==1))}function W(t,n,r,i,a){let o=p.aspect<.95,l=o?.78:1,u=+!e.reduced,h=15.76+C*.59+r*21.6,g=o?20.2:15.74,v=i*2.35;p.position.set(S*.77,h,n+g+v),p.lookAt(I.set(S*.44+r*4.8,h+1.26+.54*C+3*r,n-34)),p.rotateZ(-.055*w*u),f.position.set(S,be+C+r*21.64+a*4.55,n-a*41),f.scale.setScalar((o?.93:1.04)*(1-a*.97)),f.rotation.set(E*.21+r*.27,-T*.14,-w*(e.reduced?.14:.57)),s.jet(b,P+r);let x=_===3?2:Math.min(2,Math.max(0,_-1+Z(N,0,3.66))),D=_===3?Math.max(0,1-r):Z(y/_e[_],.13,.56)*(1-Z(y/_e[_],.7,.98)),O=_===3?0:D*(x+1)*(e.reduced?2:6),k=(75+x*16+D*3)*l,A=146+x*14-O+r*34;c.position.set(Math.sin(b*.41)*5+r*5.7,-k*(.32+.045*x)+r*12,n-A),c.rotation.set(.017*D,.19*Math.sin(b*.43+.65),.012*Math.sin(b*.25)),c.scale.setScalar(k*(1-.997*i)),c.visible=i<.992,m.pose(b),z.position.set(S,be+C,n-4),z.intensity=F*34,F=Math.max(0,F-t*3),P=Math.max(0,P-t*1.73),d(n,b,p.aspect,Math.min(1,.16+x*.39+r*.14),r,i,a),e.pos.copy(f.position)}function K(n,r){let a=Z(y,.76,5.63),o=Z(y,5.49,11.69),s=Z(y,11.16,14.52);b+=n*(e.reduced?.31:1),x+=n*14*(1-a),S=Q(S,0,2,n),C=Q(C,0,2,n),T=E=0,w=Q(w,0,5,n),e.hud(a<.92?i.orbit:i.horizon,``),y>6.04&&!M&&(M=!0,e.sound(`rush`,-.19),h!==3&&e.hp>0&&t(8)),W(n,-x,a,o,s),!k&&(y>14.55||r)&&(k=!0,e.done())}return{ready:m.ready.then(e=>(e.length&&W(0,-x,0,0,0),e)),resume:m.resume,pause:m.pause,tick(t){if(k)return;let r=t.dt;if(y+=r,N+=r,U(),_===3){K(r,t.skip);return}let a=ge[_],o=a[v],[s,c]=he[o],l=_e[_]+(e.mild?.42:0),d=$(y/l,0,1),f=s*ve,p=c*ye,m=e.mild?6.6:5.38,h=e.mild?3.74:2.96,g=e=>Math.abs(e)<.21?0:$(e*1.54,-1,1),A=S,j=C;S=Q(S,g(t.right)*ve,3.84,r),C=Q(C,g(t.forward)*ye,4.49,r),T=(S-A)/Math.max(.001,41*r),E=(C-j)/Math.max(.001,34*r),w=Q(w,$(.17*g(t.right)+T,-1,1),12,r);let I=Math.hypot((f-S)/m,(p-C)/h),L=I<1,R=_>0&&v%2==0,z=R&&d>=.19&&d<.44;D!==z&&(D=z,e.sound(z?`pulse`:`rush`,s*.49));let V=R?(d<.19?d:d<.44?.19:d-.25)/.75:d;z||(b+=r);let H=(v+V)/a.length;x=(_+H)*407;let G=-x,q=(1-V)*102;O||(O=!0,e.sound(`click`,s*.75)),!M&&d>.65&&(M=!0,e.sound(L?`chime`:`pulse`,s*.61));let J=z?i.stopped:L?`✓`:i.incoming;if(P>.21&&(J=i.skim),_===0&&v===0&&!L&&d<.55&&!e.touch&&(J=i.help),e.hud(i.phase[_]+`   `+(v+1)+` / `+a.length,o+`   `+Math.max(.1,Math.ceil((l-y)*10)/10).toFixed(1)+` s   ·   `+J),u.draw(e.reduced?0:b,f,be+p,G-q,m,h,L,e.mild?.52:.83),W(r,G,0,0,0),d===1){if(L)I>.68?(P=1,e.sound(`rush`,s*.4)):e.sound(`click`,-s*.52);else if(e.hurt(e.mild?143:318+_*32),e.sound(`impact`,s*.57),F=1,e.hp<=0)return;O=M=!1,y=0,++v===a.length&&(e.hp>0&&n(`flight`,_+1),B(_+1))}},dispose(){m.dispose(),e.driving=e.cinematic=!1,p.fov=L}}};export{Se as create};