import{n as e}from"./scene-fetch.AHa47Yxi.js";import{$ as t,$t as n,At as r,Et as i,Jt as a,Kn as o,N as s,Nr as c,O as l,Pr as u,Qt as d,U as f,V as p,Xt as m,Y as h,Z as g,Zt as _,b as v,d as y,et as b,gr as x,gt as S,kt as C,lr as w,nn as T,nr as ee,pr as E,q as D,r as O,tr as k,u as A,v as j,vt as M,wr as N}from"./three.core.BVXvRJJn.js";import{t as P}from"./GLTFLoader.Cnat6FdN.js";import{B as F,U as I}from"./_...lang_.astro_astro_type_script_index_0_lang.BGECaS4L.js";import{n as te}from"./three.module.CLgyxe7T.js";import{n as L}from"./room.DFJqQmyw.js";async function R(t){let n=await e(F+`abyss/reaper.glb`,{signal:t});if(!n.ok)throw Error(`Reaper GLB · `+n.status);let r=await n.arrayBuffer();t.throwIfAborted();let{scene:a,animations:o}=await new P().parseAsync(r,``),s=new O(a),c=!1;function l(){c||(c=!0,t.removeEventListener(`abort`,l),a.removeFromParent(),s.stopAllAction(),s.uncacheRoot(a),a.traverse(e=>{if(e instanceof C){e instanceof w&&e.skeleton.dispose(),e.geometry.dispose();for(let t of[e.material].flat()){for(let e of new Set(Object.values(t)))e instanceof x&&(e.dispose(),e.image?.close?.());t.dispose()}}}))}try{t.throwIfAborted();let e=a.getObjectByName(`ReaperAnchor`),n=a.getObjectByName(`Reaper_Leviathan_geo`);if(!(n instanceof w)||!e||!o[0]||!Number.isInteger(e.userData.nose))throw Error(`Reaper · rig`);let r=e.userData.nose,d=new u;a.name=`Reaper Leviathan`,n.castShadow=n.receiveShadow=!0,n.frustumCulled=!1;let f=n.material;f.map&&(f.map.anisotropy=4),s.clipAction(o[0]).play(),s.setTime(0),a.updateMatrixWorld(!0);let p=new T,m=[],h=e=>{let t=n.skeleton.getBoneByName(e);if(!t?.parent)throw Error(`Reaper · `+e);let r=t.parent.getWorldQuaternion(new T).invert(),i=new u(1,0,0).applyQuaternion(r),a=new u(0,1,0).applyQuaternion(r),o=new u(0,0,1).applyQuaternion(r);return m.push({bone:t,rest:t.quaternion.clone()}),(e,n,r=0)=>{e&&t.quaternion.premultiply(p.setFromAxisAngle(i,e)),n&&t.quaternion.premultiply(p.setFromAxisAngle(a,n)),r&&t.quaternion.premultiply(p.setFromAxisAngle(o,r))}},g=[`spine1`,`spline1p5`,`Spine2`,`spine3`,`tail_midBase`,`tail_midMid`,`tail_midEnd`].map(h),_=h(`neck`),v=h(`head`),y=h(`jaw`),b=[`left`,`right`].map((e,t)=>({sign:t?-1:1,shoulder:h(`shoulder_`+e),fin:h(`fin_`+e+`Anal`),fluke:h(`tail_`+e+`End`)})),x=[{sign:1,up:1,base:h(`LT_mandable`),end:h(`LT_mandable1`)},{sign:-1,up:1,base:h(`RT_mandable`),end:h(`RT_mandable1`)},{sign:1,up:-1,base:h(`LB_mandable`),end:h(`LB_mandable1`)},{sign:-1,up:-1,base:h(`LB_mandable6`),end:h(`LB_mandable1_1`)}],S=(t,o,l)=>{if(c)return;let u=i.clamp(o,0,1),p=i.clamp(l,0,1);for(let{bone:e,rest:t}of m)e.quaternion.copy(t);s.setTime(t);for(let{bone:e,rest:t}of m)t.copy(e.quaternion);let h=2.35*t,S=5.1*t,C=Math.sin(2.8*t),w=Math.sin(13*t)*u;for(let e=0;e<g.length;e++){let t=e/(g.length-1),n=(1-u)*Math.sin(h-e*.91)+1.55*u*Math.sin(S-e*1.03);g[e]((.012+.036*t)*Math.sin(h-e*.78+.6),(.042+.135*t)*n,.022*n)}for(let e of b){let t=Math.sin(h+.35*e.sign);e.shoulder(.075*t,e.sign*.11*u,e.sign*(.08*t-.12*u)),e.fin(.15*Math.sin(h+2),e.sign*.18*t,e.sign*.09*C),e.fluke(.13*t,.14*Math.sin(h+.6),e.sign*.13*Math.cos(h))}_(-.12*p,.044*Math.sin(h)*(1-u),.03*Math.sin(t)),v(-.11*p+.014*C,.019*w,.07*u*Math.sin(3*t)),y(.046*(1+C)+.57*p,0);for(let e of x){let t=(.5+.5*C)*.085+.15*u+.8*p,n=e.sign*e.up*t;e.base(-e.up*.095*p,e.sign*(.22*t+.014*w),n*.43),e.end(-e.up*.19*p,e.sign*(.91*t+.027*w),-n*.74)}f.emissiveIntensity=3.1+u*3.2+p*4.6+C*.35,a.updateMatrixWorld(!0),n.getVertexPosition(r,d).applyMatrix4(n.matrixWorld),e.position.sub(a.worldToLocal(d))};return S(0,0,0),t.addEventListener(`abort`,l,{once:!0}),{root:a,tick:S,dispose:l}}catch(e){throw l(),e}}async function ne(t,n=!1){let r=await e(F+`abyss/rifle.glb`,{signal:t});if(!r.ok)throw Error(`Rifle `+r.status);let o=await r.arrayBuffer();t.throwIfAborted();let s=new P;n&&s.register(e=>(e.textureLoader instanceof g&&e.textureLoader.setOptions({premultiplyAlpha:`none`,resizeWidth:768,resizeHeight:768,resizeQuality:`high`}),{name:`CM_rifle_texture_budget`}));let{scene:c}=await s.parseAsync(o,``),l=new D;l.name=`AbyssRifle`,l.add(c),c.rotation.y=Math.PI;let u=new Set,d=new Set;c.traverse(e=>{if(e instanceof C){d.add(e.geometry);for(let t of Array.isArray(e.material)?e.material:[e.material])u.add(t)}});let f=[...u].filter(e=>e.emissiveMap||e.name===`Emitter`).map(e=>({material:e,power:e.emissiveIntensity})),p=!1;function m(){if(p)return;p=!0,t.removeEventListener(`abort`,m),l.removeFromParent();let e=new Set;for(let t of u){for(let n of Object.values(t))n instanceof x&&e.add(n);t.dispose()}for(let t of e)t.dispose(),typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap&&t.image.close();for(let e of d)e.dispose();l.clear()}t.aborted&&(m(),t.throwIfAborted()),t.addEventListener(`abort`,m,{once:!0});function h(e,t,n){if(p)return;let r=l.parent instanceof a?l.parent.aspect:16/9,o=i.clamp((1-r)*2,0,1),s=i.clamp((r-1)*9/7,0,1),c=Math.sin(e*1.94)*(1-.8*n),u=Math.sin(e*1.21)*(1-.8*n);l.scale.setScalar(.058-.014*o+.01*s),l.position.set(.066-.034*o+.067*s+.002*u-.005*n,-.139+.011*o-.011*s+.0028*c+.005*t+.007*n,-.385+.015*o-.035*s+.027*t-.008*n),l.rotation.set(.091+.013*o-.014*s+.003*c+.061*t+.012*n,.106-.054*o+.084*s+.002*u-.012*t-.009*n,-.06+.01*o-.006*s-.006*u+.046*t+.024*n,`YXZ`);for(let{material:e,power:r}of f)e.emissiveIntensity=r*(1+.7*n+.38*t)}return h(0,0,0),{root:l,tick:h,dispose:m}}function re(e,t){let n=e?128:256,r=new Uint8Array(n*n*4),i=Array.from({length:36},()=>[.12+.76*t(),.12+.76*t()]),{sin:a,cos:s,PI:c}=Math;for(let e=0;e<n;e++)for(let o=0;o<n;o++){let l=o/n*c*2,u=e/n*c*2,d=(e*n+o)*4,f=a(2*l+u+.7*a(4*u)),p=s(3*u-l+.9*s(3*l));r[d]=128+64*f+36*a(4*l-3*u+p)+25*s(6*u+5*l),r[d+1]=128+66*p+37*s(2*l+5*u+f)+22*a(7*l-6*u),r[d+2]=128+47*a(3*l+2*u+2*p)+32*s(4*u-5*l+f)+18*a(12*l+9*u)+28*(t()-.5);let m=o/n*6,h=e/n*6,g=8,_=8;for(let e=Math.floor(h)-1;e<=Math.floor(h)+1;e++)for(let t=Math.floor(m)-1;t<=Math.floor(m)+1;t++){let[n,r]=i[(e+6)%6*6+(t+6)%6],a=(m-t-n)**2+(h-e-r)**2;a<g?(_=g,g=a):a<_&&(_=a)}r[d+3]=255*Math.exp(-20*(Math.sqrt(_)-Math.sqrt(g)))}let u=new l(r,n,n);return u.wrapS=u.wrapT=o,u.minFilter=M,u.magFilter=S,u.generateMipmaps=!0,u.needsUpdate=!0,u}var ie=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
}`,z=`
uniform sampler2D field;
uniform float time;
uniform float dive;
uniform float alarm;
varying vec3 world;
float caustic(vec2 at){
 vec2 drift=vec2(.031,-.018)*time;
 vec2 bend=texture2D(field,at*.069+drift).rg-.5;
 vec2 uv=at*.128+.16*bend;
 float a=texture2D(field,uv+drift*.7).a;
 float b=texture2D(field,mat2(.8,.6,-.6,.8)*uv*1.27-drift).a;
 return (.46*a+.54*b)+a*b*1.14;
}
`;function B(){let e=[],t=[],n=[];function r(t,r,i,a,o,s){return n.push(a,o,s),e.push(t,r,i),e.length/3-1}function i(e,n,r,i){t.push(e,n,r,r,n,i)}function a(r){return r.setAttribute(`position`,new p(e,3)),r.setAttribute(`tone`,new p(n,3)),r.setIndex(t),r.computeVertexNormals(),r}return{vertex:r,quad:i,tri:t,finish:a}}function V(e,n){let r=new D;r.name=`Pelagic rift`,e.add(r);let{sin:a,cos:o,PI:s}=Math,c=283034,l=()=>(c=Math.imul(c,1664525)+0x3c6ef35f>>>0)/4294967296,f=(e,t)=>e+(t-e)*l(),h=re(n,l),g={value:0},_={value:0},v={value:0},x={value:new u},S=[h];function w(e,t,n,i,a=!1,o=!1){let s=new ee({vertexShader:n,fragmentShader:i,uniforms:{...N.clone(te.fog),time:g,dive:_,alarm:v,mouth:x,field:{value:h}},fog:!a,side:2,transparent:a,depthWrite:!a,blending:a?2:1}),c=o?new d(t,s):new C(t,s);c.name=e,c.frustumCulled=!1,s.forceSinglePass=!0,r.add(c),S.push(t,s)}w(`Surface`,new m(220,158).rotateX(s/2).translate(0,13,-48),`
 #include <fog_pars_vertex>
 varying vec3 world;
 void main(){
  world=position;
  vec4 mvPosition=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,`
 #include <fog_pars_fragment>
 ${z}
 void main(){
  vec2 p=world.xz;
  vec2 a=texture2D(field,p*.039+vec2(.011,-.022)*time).rg-.5;
  vec2 b=texture2D(field,p*.092+vec2(.009,.027)*time+a*.14).rg-.5;
  vec2 n=a*.8+b*.59;
  float sun=length((p+vec2(8.,23.)+n*4.)*vec2(.086,.042));
  float pool=exp(-sun*sun*(1.5+2.6*dive));
  float glint=smoothstep(.22,.6,n.y+.3*n.x);
  float shimmer=.3+.65*max(0.,n.y+.6)+.19*caustic(p);
  vec3 c=vec3(.001,.019,.044)+vec3(.012,.148,.209)*shimmer;
  c+=pool*vec3(.26,.64,.76)*(.22+glint+shimmer*.4);
  gl_FragColor=vec4(c*mix(1.12,.105,dive)*(1.-.65*alarm),1.);
  ${ie}`);let T=B(),E=B(),O=[],k=[],A=[];function j(e,t,n){k.push(e,t,n),A.push(l()*6.28,f(1.1,2.1),l())}let M=(e,t)=>-10+.38*a(e*.52+t*.13)+.18*o(t*1.6)+.42*o(e*.21-t*.34),P=n?30:62,F=n?30:60;for(let e=0;e<=F;e++)for(let t=0;t<=P;t++){let n=(t/P-.5)*96,r=8-69*e/F,i=T.vertex(n,M(n,r),r,.82,.16,0);t&&e&&T.quad(i-P-2,i-P-1,i-1,i)}function I(e,t,r,i,c,u=!1){let d=u?n?9:14:7,p=u?7:4,m=l()*4,h=f(-.36,.36)*i,g=f(-.18,.18),_=f(.43,.88),v=0;for(let n=0;n<=p;n++){let l=n/p,u=n===p?.016:(1-l*l)**.23*(.98+.08*a(l*19+m)),y=0;for(let n=0;n<d;n++){let p=2*s*n/d+m+.04*a(l*11),v=u*i*(1+.085*a(3*p+m)+.127*o(4*p+l*3)+f(-.057,.057)),b=v*o(p),x=v*a(p),S=T.vertex(e+b+l*h,t+l*c+b*g*l+f(-.034,.034)*c*u,r+x*.86,_*(.31+.69*l),.52+.44*l,0);n===0&&(y=S)}if(n)for(let e=0;e<d;e++){let t=(e+1)%d;T.quad(v+e,y+e,v+t,y+t)}v=y}for(let e=1;e<d-1;e++)T.tri.push(v,v+e+1,v+e)}function L(e,t,n,r,i){let c=l()*6.28,u=f(-.22,.22),d=i?.053:f(.052,.15),p=i?4:9,m=l(),h=0;for(let l=0;l<=p;l++){let f=l/p,g=c+f*3.4,_=e+r*(u*f+.068*a(f*6+c)*f),v=n+.063*r*o(g)*f,y=d*(.1+.9*a(f*s*.97)),b=o(g)*y,x=a(g)*y,S=E.vertex(_-b,t+r*f,v-x,f,m,+!!i);E.vertex(_+b,t+r*f,v+x,f,m,+!!i),O.push(r*f*f,r*f*f),l&&E.quad(h,h+1,S,S+1),h=S}}for(let e of[-1,1])for(let t=0;t<13;t++){let r=-8-t*4.25,i=e*(21.9+3.1*a(t*.7+e*.8)+l()*2),s=f(3.1,5.1),c=7.6+4.4*o(t*.81+e)+f(0,4);I(i,-12,r,s,c,!0),I(i+e*4,-12,r-2.5,s+1,c*1.27,!0);for(let t=0;t<(n?4:8);t++){let a=i-e*f(1.1,5.3),o=r+f(-2.9,2.9),s=f(.39,2.3),c=M(a,o)-s*.48,l=s*f(.87,2.06);if(I(a,c,o,s,l),t%2==0)for(let e=0;e<(n?5:12);e++){let e=a+f(-.58,.58),t=o+f(-.51,.51),n=c+l*.76;L(e,n,t,f(.43,1.52),!0),j(e,n+f(.45,1.04),t)}}let u=e*(t<3?f(9.8,12.7):f(15.8,18.3));for(let e=0;e<(n?9:22);e++){let e=u+f(-1.6,1.6),t=r+f(-2.7,2.7);L(e,M(e,t)-.27,t,f(1.35,8.2),!1)}}for(let e=0;e<(n?85:245);e++){let e=f(-15,15),t=f(-55,2),n=.085+l()**3*.62;I(e,M(e,t)-.66*n,t,n,n*f(.85,1.64))}w(`Basalt shelves`,T.finish(new y),`
 #include <fog_pars_vertex>
 attribute vec3 tone;
 varying vec3 world,rock,n;
 void main(){
  world=position;rock=tone;n=normal;
  vec4 mvPosition=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,`
 #include <fog_pars_fragment>
 ${z}
 uniform vec3 mouth;
 varying vec3 rock,n;
 void main(){
  vec2 uv=world.xz+world.y*vec2(.31,.65);
  vec3 grit=texture2D(field,uv*.29).rgb-.5;
  float strata=texture2D(field,uv*vec2(.077,.64)).b;
  float speck=texture2D(field,uv*1.27).b;
  vec3 face=normalize(n+grit*.31);
  float top=max(0.,dot(face,normalize(vec3(-.34,.88,.19))));
  float caustics=caustic(uv+world.y*.34);
  float pool=exp(-abs(world.x+1.+sin(world.z*.23)*5.)*.096);
  float wash=.64+.54*speck+.37*strata+.18*grit.y;
  vec3 base=mix(vec3(.029,.098,.147),vec3(.008,.048,.077),rock.y);
  vec3 c=(.19+top*.84)*base*rock.x*wash;
  c+=vec3(.017,.187,.219)*top*pool*caustics;
  // An elongated shadow traverses the seabed before the jaw reaches it.
  vec2 under=(world.xz-mouth.xz+vec2(-1.5,6.))*vec2(.17,.082);
  float shadow=1.-.89*(1.-smoothstep(.0,1.8,dot(under,under)));
  c*=mix(1.24,.185,dive)*(1.-.47*alarm)*shadow;
  gl_FragColor=vec4(c,1.);
  ${ie}`);let R=E.finish(new y);R.setAttribute(`flex`,new p(O,1)),w(`Laminaria and glass sponges`,R,`
 #include <fog_pars_vertex>
 uniform float time;
 attribute float flex;
 attribute vec3 tone;
 varying vec3 tint;
 void main(){
  vec3 p=position;
  float k=p.z*.43+p.x*.2+time*.91;
  p.x+=flex*(.113*sin(k)+.067*cos(k*1.8+p.y*.44));
  p.z+=flex*.065*sin(k*.6+p.y*.61);
  tint=tone;
  vec4 mvPosition=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,`
 #include <fog_pars_fragment>
 varying vec3 tint;
 uniform float time;
 uniform float dive;
 uniform float alarm;
 void main(){
  vec3 c=mix(vec3(.001,.012,.014),vec3(.006,.091,.072),tint.y*tint.x);
  c+=tint.z*pow(tint.x,3.)*vec3(.029,.38,.52)*(.65+.25*sin(time*1.7+tint.y*7.));
  gl_FragColor=vec4(c*(1.-.73*dive)*(1.-.67*alarm),1.);
  ${ie}`);function ne(e,n){let r=e===`shark`,i=e===`bream`,c=i?.174:r?.078:.087,u=B(),d=r?12:6,p=r?[[.5,.04],[.46,.36],[.36,.71],[.21,.97],[.08,1],[-.13,.77],[-.26,.46],[-.37,.185],[-.44,.14]]:[[.5,.02],[.41,.57],[.21,.96],[-.06,.96],[-.31,.24],[-.39,.18]],m=0;for(let[e,t]of p){let n=0;for(let i=0;i<d;i++){let l=2*s*i/d,f=u.vertex(e,a(l)*t*c,o(l)*t*(r?.086:.056),.5-.5*a(l),0,0);i||(n=f)}if(e!==.5)for(let e=0;e<d;e++){let t=(e+1)%d;u.quad(m+e,n+e,m+t,n+t)}m=n}function h(e,t,n,r=.34){u.tri.push(u.vertex(...e,r,1,0),u.vertex(...t,r,1,0),u.vertex(...n,r,1,0))}h([.104,c*.8,0],[-.044,c*(r?2.45:1.43),0],[-.145,c*.58,0]),r&&h([-.24,.025,0],[-.312,.067,0],[-.331,.012,0]);for(let e of[-1,1])if(h([.27,-.015,.043*e],[r?-.012:.046,-c*.91,(r?.269:.112)*e],[.095,-.031,.04*e],.61),r){h([-.11,-.028,.04*e],[-.228,-.066,.099*e],[-.19,-.028,.026*e]);for(let t=0;t<5;t++){let n=.305-t*.014,r=(.072+t*.0022)*e;h([n,.015,r],[n-.009,-.029,r],[n-.005,.014,r],-.7)}h([.395,.008,.055*e],[.377,.003,.055*e],[.384,.016,.055*e],-.86)}let g=[-.41,0,0],_=[-.506,.011,0];h([-.354,c*.2,0],[r?-.625:-.56,r?.185:.111,0],g),h(g,[r?-.625:-.56,r?.185:.111,0],_),h([-.354,-c*.2,0],[r?-.544:-.56,-.11,0],g),h(g,[r?-.544:-.56,-.11,0],_);let v=u.finish(new b),y=[],x=[],S=[];v.instanceCount=n;for(let e=0;e<n;e++){let t=e%3,n=t===1?-1:1,a=r?[-24,-37,-59,-46,-70][e]:-(19+17*t+(i?11:0)),o=r?[6.9,-4.65,4.36,8.2,-4.38][e]:(i?[-5.46,7.8,-4.1]:[5,4.12,-6.1])[t];y.push((t-1)*(r?3.5:6),o,a,r?12:8.6);let s=l(),c=Math.sqrt(Math.max(.01,1-(2*s-1)**2));x.push(r?0:(s-.5)*8,r?0:f(-1.28,1.28)*c,r?0:f(-1.9,1.9)*c,l()*6.28),S.push(r?f(3.75,5.25):f(.29,i?.7:.55),r?e*2.71+.28:t*2.7+ +!!i,n*(r?.126:.208),r?1:f(.7,1.15))}for(let[e,n]of Object.entries({route:y,offset:x,size:S}))v.setAttribute(e,new t(new Float32Array(n),4));w(e,v,`
  #include <fog_pars_vertex>
  uniform float time;
  uniform float alarm;
  uniform vec3 mouth;
  attribute vec4 route,offset,size;
  attribute vec3 tone;
  varying vec3 colour;
  void main(){
   float a=time*size.z+size.y;
   vec3 path=route.xyz+vec3(route.w*sin(a),.75*cos(a*1.78),route.w*.39*cos(a));
   vec3 away=path+offset.xyz-mouth;
   float flee=(1.-smoothstep(6.,17.,length(away)))*alarm*${r?`.16`:`1.`};
   float stroke=time*${r?`3.4`:`9.4`}+offset.w+flee*4.;
   float lean=offset.y*.14+.25*sin(.47*time+offset.w);
   path+=away*flee*(.27+.11*sin(offset.w));
   vec3 forward=normalize(vec3(cos(a),-.096*sin(1.78*a),-.39*sin(a)))*sign(size.z);
   vec3 lateral=normalize(cross(forward,vec3(0.,1.,0.)));
   vec3 up=cross(lateral,forward);
   vec3 p=position;
   p.z+=smoothstep(.0,.63,-p.x)*.14*sin(stroke+p.x*4.);
   p.y+=p.z*lean;
   p=offset.xyz+size.x*p;
   p.y+=.18*sin(stroke*.26)+sign(route.y)*flee*1.4;
   vec3 point=path+forward*p.x+up*p.y+lateral*p.z;
   vec3 albedo=mix(${r?`vec3(.001,.008,.017),vec3(.024,.068,.084)`:i?`vec3(.005,.046,.069),vec3(.06,.274,.197)`:`vec3(.003,.051,.096),vec3(.17,.33,.41)`},tone.x);
   float glint=pow(.5+.5*cos(stroke*.74+offset.w),11.)*(1.-tone.y);
   colour=max(vec3(.0005),albedo*size.w+glint*vec3(.24,.48,.58)*${r?`.021`:`.75`});
   vec4 mvPosition=modelViewMatrix*vec4(point,1.);
   gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`,`
  #include <fog_pars_fragment>
  varying vec3 colour;
  void main(){
   gl_FragColor=vec4(colour*.35,1.);
   ${ie}`)}ne(`mackerel`,n?62:141),ne(`bream`,n?41:96),ne(`shark`,n?3:5);let V=B();for(let e=0;e<(n?8:16);e++){let t=f(-44,-14),n=f(-14,2),r=e%4?f(.36,1.56):3.74,i=r*1.98,a=f(5.2,9.7),o=V.vertex(n-r,12.97,t,-1,1,e);V.vertex(n+r,12.97,t,1,1,e),V.vertex(n+a-i,-10,t+2,-1,0,e),V.vertex(n+a+i,-10,t+2,1,0,e),V.quad(o,o+1,o+2,o+3)}w(`Sun columns`,V.finish(new y),`
 attribute vec3 tone;
 varying vec3 uvw;
 uniform float time;
 void main(){
  vec3 p=position;
  p.x+=.74*sin(time*.27+tone.z)+.31*tone.y*cos(.63*time);
  uvw=tone;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,`
 uniform float time;
 uniform float dive;
 uniform float alarm;
 uniform sampler2D field;
 varying vec3 uvw;
 void main(){
  vec2 u=vec2(uvw.x*.19+uvw.z*.214+.016*time,uvw.y*.061+.014*time);
  vec2 v=texture2D(field,u).rg;
  float halo=1.-abs(uvw.x);
  float veil=halo*halo*smoothstep(0.,.9,uvw.y)*(.24+.76*v.r*v.g);
  float strength=veil*mix(.39,.052,dive)*(1.-.78*alarm);
  gl_FragColor=vec4(.25,.79,1.,strength);
 }`,!0);let H=n?720:1850;for(let e=0;e<H;e++)k.push(f(-27,27),f(-10,13),f(-55,1)),A.push(l()*6.28,l()*.72,l());let U=new y;return U.setAttribute(`position`,new p(k,3)),U.setAttribute(`spark`,new p(A,3)),w(`Marine snow and bioluminescence`,U,`
 attribute vec3 spark;
 uniform float time;
 uniform float alarm;
 uniform vec3 mouth;
 varying vec4 tint;
 void main(){
  vec3 p=position;
  bool reef=spark.y>1.;
  float phase=spark.x;
  if(!reef){
   p.y=mod(p.y+10.-time*(.065+.14*spark.z),23.)-10.;
   p.x+=.73*cos(time*.51+phase)+.42*sin(time*.19+position.z);
   p.z+=.52*sin(time*.37+phase);
   // Flecks spiral into the advancing pressure front. Anchored coral stays put.
   vec3 toMouth=mouth-p;
   float pull=alarm*(1.-smoothstep(3.,16.,length(toMouth)));
   p+=pull*(toMouth*.46+vec3(-toMouth.y,toMouth.x,0.)*.29);
  }
  vec4 mv=modelViewMatrix*vec4(p,1.);
  float d=max(.3,-mv.z);
  float pulse=.68+.28*sin(time*1.7+phase);
  tint=reef?vec4(mix(vec3(.09,.58,1.),vec3(.11,1.,.68),spark.z),pulse):
   vec4(.58,.88,1.,.38*pulse*smoothstep(.4,3.,d));
  tint.w*=exp(-d*(reef?.057:.034))*(reef?.64-.54*alarm:1.+.36*alarm);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp((reef?96.:32.)*spark.y/d,reef?3.:1.3,reef?15.:5.);
 }`,`
 varying vec4 tint;
 void main(){
  vec2 p=gl_PointCoord-.5;
  float k=max(0.,1.-4.*dot(p,p));
  gl_FragColor=vec4(tint.rgb,tint.a*k*k*k);
 }`,!0,!0),{tick(e,t,n,r){g.value=e,_.value=i.clamp(t,0,1),v.value=i.clamp(n,0,1),x.value.copy(r)},dispose(){r.removeFromParent();for(let e of S)e.dispose();S.length=0,r.clear()}}}var H=e=>Math.min(1,Math.max(0,e)),U=e=>{let t=H(e);return t*t*(3-2*t)};function W(){let e=0,t=0,n=0,r=0,i=!1,a=!1,o=100,s=100,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g={x:0,y:0,z:0,yaw:0,bite:0,danger:0,injury:0},_=()=>o<=0?`win`:s<=0?`loss`:e<8?`intro`:`fight`;function v(){return _()!==`fight`||c>0?!1:(c=.49,l++,!0)}function y(e){return _()===`fight`&&(o=Math.max(0,o-(e?8:4)),g.injury=1,!0)}function b(e){return _()!==`fight`||f>0?!1:(p=Math.sign(e)*4.7,f=.78,!0)}function x(l){e+=l,c=Math.max(0,c-l),f=Math.max(0,f-l),g.injury=Math.max(0,g.injury-l*3),h=Math.max(0,h-l*1.65);let v=_();if(v===`win`||v===`loss`){u+=l;return}if(v===`intro`){let t=U(e/8),n=Math.sin(Math.PI*U((e-3.1)/4.85));g.x=-9+9*t+3*n,g.y=-6+8*t,g.z=-56+40*t+11*n,g.yaw=-.57+.57*t+.96*n,g.bite=U((e-5.3)/1.2)*(1-U((e-6.7)/1.3));return}m=o<40?1:o<72?.5:0,d+=p*(1-Math.exp(-11*l)),p*=Math.exp(-11*l),f===0&&(d*=Math.exp(-.69*l)),d=Math.max(-6,Math.min(6,d));let y=t;t+=l*(1+.25*m);let b=n%2==0?1:-1;if(t<4.2){let e=t/4.2;g.x=b*9*Math.sin(e*Math.PI),g.y=2+1.9*Math.sin(e*Math.PI*2),g.z=-16-6*Math.sin(e*Math.PI),g.yaw=b*.98*Math.sin(e*Math.PI*2),g.bite=.18*Math.sin(e*Math.PI),g.danger=0}else if(t<6.55){i||(i=!0,r=d);let e=U((t-4.2)/1.25),n=U((t-5.45)/1.1);g.x=r*e,g.y=2-.65*e,g.z=-16+13.8*n,g.yaw=0,g.danger=e,g.bite=e*(1-U((t-6.19)/.36))}else{let e=U((t-6.55)/2.2);g.x=r*(1-e)-b*8*Math.sin(e*Math.PI),g.y=1.35+.65*e-1.6*Math.sin(e*Math.PI),g.z=-2.2-13.8*e,g.yaw=-b*1.15*Math.sin(Math.PI*e),g.bite=0,g.danger=1-U(e*3)}if(t>=8.75&&(t=0,n++,i=a=!1),t>=6.38&&!a)return a=!0,Math.abs(d-r)>2.35?`clear`:(s=Math.max(0,s-26),h=1,`bite`);if(y<4.2&&t>=4.2)return`roar`}return{boss:g,step:x,shoot:v,dodge:b,strike:y,status:_,skip(){e<8&&(e=8)},get data(){return{age:e,health:o,hull:s,charge:c,fired:l,over:u,player:d,red:h,dash:f,phase:t,locked:i&&!a,stress:m}}}}var{smoothstep:G,clamp:ae,damp:oe}=i,K=(e=0,t=0,n=0)=>new u(e,t,n);async function se(t){let n=await e(F+`abyss/bullet.glb`,{signal:t});if(!n.ok)throw Error(`Bullet `+n.status);let r=await n.arrayBuffer();t.throwIfAborted();let{scene:i}=await new P().parseAsync(r,``),a=()=>i.traverse(e=>{e instanceof C&&(e.geometry.dispose(),(Array.isArray(e.material)?e.material:[e.material]).forEach(e=>{e.map?.dispose(),(e.map?.image)?.close?.(),e.dispose()}))});return t.aborted&&(a(),t.throwIfAborted()),t.addEventListener(`abort`,a,{once:!0}),i}async function ce(e,t,i,o){let[l,u,p]=await Promise.all([R(e),ne(e,t),se(e)]);e.throwIfAborted();let m=new k,g=new a(64,1,.035,104),b=new f(5937,.044),x=b.color.clone(),S=new j(68371);m.fog=b,m.background=b.color;let w=V(m,t),T=new s(0x9fcddd,2.1),ee=new s(4297644,3.8);T.position.set(-5,9,4),ee.position.set(2,4,-8);let D=new _(0xf8ecab,0,9),O=new _(0xff4821,0,10),M=new E(0xc8faff,480,42,.42,.8,1.48);m.add(T,ee,M,M.target,O,g,l.root,new h(9026252,1254201,.41)),g.add(u.root,D),D.position.set(.13,-.09,-.95);let N=new C(new v(.075,1.4,8),new r({color:0x9dfff3,transparent:!0,opacity:.8,depthWrite:!1})),P=p.clone();P.getObjectByName(`fire`).visible=!1,g.add(P),N.rotation.x=Math.PI/2,N.position.z=-.97,p.add(N);let F=[p,p.clone()].map(e=>(e.visible=!1,m.add(e),{model:e,velocity:K(),flight:0})),te=new y,re=new Float32Array(180),ie=Array.from({length:60},()=>K(Math.random()-.5,Math.random()-.27,Math.random()-.5).multiplyScalar(5));te.setAttribute(`position`,new A(re,3));let z=new d(te,new n({color:0xb1ffff,size:.064,transparent:!0,depthWrite:!1,blending:2}));z.frustumCulled=!1,m.add(z),e.addEventListener(`abort`,()=>{w.dispose(),N.geometry.dispose(),N.material.dispose(),te.dispose(),z.material.dispose(),m.clear()},{once:!0});let B=L(document.documentElement.lang),H=document.createElement(`section`);H.id=`abyss`,H.tabIndex=-1,H.dir=`ltr`;function U(e,t,n,r=``){let i=document.createElement(e);return i.className=n,i.textContent=r,t.append(i),i}let ce=U(`div`,H,`ab-scope`);U(`span`,ce,``,`REAPER LEVIATHAN`);let le=U(`i`,ce,`ab-bar`),ue=U(`i`,U(`div`,H,`ab-vitals`,`HP`),`ab-bar`),de=U(`output`,H,`ab-depth`),q=U(`div`,H,`ab-focus`),fe=U(`strong`,q,``),pe=U(`div`,H,`ab-hint`),me=U(`div`,H,`ab-aim`),he=U(`div`,H,`ab-damage`),ge=U(`div`,H,`ab-controls`);function _e(e,t,n){let r=U(`button`,e,``,t);return r.type=`button`,r.onclick=()=>{n(),H.isConnected&&H.focus({preventScroll:!0})},r}let ve=_e(ge,`‹  A`,()=>Be(-1)),ye=_e(ge,`D  ›`,()=>Be(1));ve.setAttribute(`aria-label`,B.move+` A`),ye.setAttribute(`aria-label`,B.move+` D`);let be=U(`div`,H,`ab-status`),xe=_e(be,B.skip,()=>J.skip()),Se=_e(be,`Ⅱ`,()=>Re(!0));Se.setAttribute(`aria-label`,B.pause);let Ce=_e(q,B.resume,()=>{Y?Re(!1):Le()});_e(q,B.back,()=>we());let J=W(),Y=!1,we=()=>{},Te=!1,Ee=``,De=0,Oe=0,X=1,ke=!1,Ae=0,je=-1,Z=0,Q=new c,Me=K(),$=K(),Ne=K(),Pe=K(),Fe=K(),Ie=K();function Le(){J=W(),J.skip(),Te=!1,Ae=0,ke=!1,X=1,Z=0,De=0,Ee=``,Q.set(0,0),q.hidden=!0;for(let e of F)e.flight=0,e.model.visible=!1}function Re(e){J.status()!==`win`&&J.status()!==`loss`&&(Y=e,Te=!1,Z=0,o.pause(e),Ee=``,ze())}function ze(){let e=Y?`pause`:J.status();if(e===Ee)return;Ee=e,H.dataset.phase=e;let t=e===`intro`,n=e===`loss`,r=e===`win`;q.hidden=e===`fight`||t,xe.hidden=!t,Se.hidden=r||n||Y,ce.hidden=ue.parentElement.hidden=me.hidden=ge.hidden=e!==`fight`,q.hidden||(fe.textContent=Y?B.pause:r?B.win:B.loss,Ce.textContent=Y?B.resume:B.retry,Ce.hidden=r),pe.hidden=!q.hidden,t&&(pe.textContent=B.enter)}function Be(e){!Y&&J.dodge(e)&&o.sound(`evade`,e)}function Ve(e){let t=H.getBoundingClientRect();Q.set(2*(e.clientX-t.left)/t.width-1,1-2*(e.clientY-t.top)/t.height)}H.onpointermove=e=>{(e.pointerType===`mouse`||e.pointerId===je)&&Ve(e)},H.onpointerdown=e=>{e.target.closest(`button`)||e.button!==0||Y||J.status()!==`fight`||(e.preventDefault(),H.setPointerCapture(e.pointerId),je=e.pointerId,Ve(e),Te=!0,Z=.12)},H.onpointercancel=H.onlostpointercapture=H.onpointerup=e=>{e.pointerId===je&&(Te=!1,je=-1)},H.onkeydown=e=>{if(e.code===`KeyP`)e.preventDefault(),e.repeat||Re(!Y);else if(!(e.target!==H||e.altKey||e.ctrlKey||e.metaKey)&&[`KeyA`,`KeyD`,`Space`,`KeyE`,`Enter`].includes(e.code)){if(e.preventDefault(),e.stopPropagation(),e.repeat)return;e.code===`KeyA`||e.code===`KeyD`?Be(e.code===`KeyA`?-1:1):He()}};function He(){Y?Re(!1):J.status()===`intro`?J.skip():J.status()===`fight`?Z=.14:J.status()===`loss`?Le():we()}function Ue(e,t){Q.x=ae(Q.x+e*1.6,-1,1),Q.y=ae(Q.y+t*1.6,-1,1)}function We(e,t,n,r){if(Y){e.render(m,g);return}t!==g.aspect&&(g.aspect=t,g.fov=64+16*(1-G(t,.44,1)),g.updateProjectionMatrix());let a=J.step(n),{age:s,over:c,hull:d,health:f,charge:p,player:h,locked:_,red:v,dash:y}=J.data,C=J.boss,E=J.status(),k=E===`fight`,A=E===`win`;(A||E===`loss`)&&Ae===0&&(Ae=1,Te=!1,A&&(o.sound(`sink`),I(`abyss.win`),d===100&&I(`abyss.clean`)));let j=A?G(c,.1,3):0,N=1-G(s,0,8),L=G(s,.2,4.4),R=(E===`intro`?C.bite:C.danger)*(1-j);b.color.lerpColors(x,S,L),b.density=.044+.004*L+.004*R,T.intensity=2.1-L*1.52-.31*R,ee.intensity=3.8-L*1.1+1.4*R,l.root.position.set(C.x,C.y-8*j,C.z-6*j);let ne=i?0:(-.15*C.yaw+.026*Math.sin(s*2.35)+.13*Math.sin(Math.PI*C.injury))*(1-j);l.root.rotation.set(.16*N,C.yaw,ne+1.62*j,`YXZ`),l.tick(s,C.danger,C.bite);let V=i?0:v*.12;g.position.set(h+V*Math.sin(s*87),N*6+.08*Math.sin(s*1.6)+V*Math.cos(s*64),0),$.copy(l.root.position),--$.y,$.z-=1.4,w.tick(s,L,R,$);let H=.33+.53*(1-G(t,.6,1.1));De=oe(De,Math.atan2($.x-h,-$.z)*H,5.4,n),g.rotation.set(-.26*N-.15*j,-De,(i?0:.016*Math.sin(s*.9))+V*.36,`YXZ`),g.updateMatrixWorld(),Me.copy($).applyMatrix4(g.matrixWorldInverse),o.follow(Me.x,Me.z,k||E===`intro`?R:0,s),a&&o.sound(a),!ke&&s>=5.2&&(s<8&&o.sound(`roar`),ke=!0),M.position.copy(g.position),M.position.z-=1.12,M.intensity=ae(3.35*g.position.distanceToSquared($),23,545)*G(s,3.25,5.25),M.target.position.copy($);let U=Math.max(0,1-(.49-p)*5),W=!i&&E===`intro`&&s>6.32;if(u.root.visible=k||W,u.tick(s,U,1-p/.49),P.visible=W,W){let e=G(s,6.32,6.79),n=G(s,7.32,7.92),r=Math.min(1,t*1.35);u.root.position.y-=.4*(1-e),P.position.set(-.205*r*(1-n)+n*.055,-.104-.47*(1-e)-.107*n,-.58+.14*n),P.scale.setScalar((.159-.104*n)*r),P.rotation.set(-.08,1.3+1.93*n,.08*(1-n),`YXZ`),P.visible=n<.985}if(W?(D.position.set(-.12,.025,-.22),D.intensity=.33*G(s,6.32,6.78)*(1-G(s,7.32,7.92))):(D.position.set(.13,-.09,-.95),D.intensity=U*U*.57),O.position.copy($),O.position.z+=2,O.intensity=C.injury*21+R*6.4,k){if(Ue((+r.has(`arrowright`)-r.has(`arrowleft`))*n,(+r.has(`arrowup`)-r.has(`arrowdown`))*n),(Te||Z>0)&&J.shoot()){o.sound(`fire`),Ie.set(.045,-.11,-.94).applyMatrix4(g.matrixWorld),Pe.set(Q.x,Q.y,.8).unproject(g).sub(g.position).normalize(),Oe=Math.max(2.4,g.position.distanceTo($)),Fe.copy(g.position).addScaledVector(Pe,Oe);let e=F.find(e=>e.flight<=0);e.velocity.subVectors(Fe,Ie).normalize(),e.model.position.copy(Ie),e.model.lookAt(Fe),e.flight=.65}Z=Math.max(0,Z-n)}for(let e of F){if(e.flight<=0)continue;let{model:t,velocity:r}=e,i=t.position,a=n*43;Me.subVectors($,i),Ne.copy(i).addScaledVector(r,ae(Me.dot(r),0,a));let s=1.77+C.bite*.56,c=Ne.distanceTo($);k&&c<s&&J.strike(c<1.14||C.bite>.55)?(o.sound(`hit`),I(`abyss.hit`),e.flight=0,X=0,z.position.copy(Ne)):(e.flight-=n,i.addScaledVector(r,a),t.scale.setScalar(Math.min(1,.19+(.65-e.flight)*3))),t.visible=e.flight>0}if(z.visible=X<.55,z.visible&&(X+=n,z.material.opacity=1-G(X,.1,.55),ie.forEach((e,t)=>{re[t*3]=e.x*X,re[t*3+1]=e.y*X,re[t*3+2]=e.z*X}),te.attributes.position.needsUpdate=!0),!A||c>2.65?ze():Ee!==`sink`&&(Ee=`sink`,me.hidden=ge.hidden=pe.hidden=ce.hidden=Se.hidden=!0),k){le.style.setProperty(`--v`,String(f/100)),ue.style.setProperty(`--v`,String(d/100)),ue.parentElement.firstChild.nodeValue!==`HP `+d&&(ue.parentElement.firstChild.nodeValue=`HP `+d),me.style.left=(Q.x+1)*50+`%`,me.style.top=(1-Q.y)*50+`%`,me.classList.toggle(`ab-contact`,C.injury>.4),me.style.setProperty(`--charge`,String(1-p/.49));let e=_?`⚠  `+B.evade:C.injury>.56?B.hit:B.shoot+`   /   A · D   `+B.move;pe.textContent!==e&&(pe.textContent=e),pe.classList.toggle(`ab-alert`,_),ve.disabled!==y>0&&(ve.disabled=ye.disabled=y>0)}he.style.opacity=String(v*.74);let K=`↓  `+Math.round(15+92*G(s,0,5))+` M`;de.textContent!==K&&(de.textContent=K),e.render(m,g)}return{ui:H,render:We,confirm:He,steer:Ue,open(e){we=e,ze(),H.focus({preventScroll:!0})},cancel(){Y||J.status()===`win`||J.status()===`loss`?we():Re(!0)}}}export{ce as dive};