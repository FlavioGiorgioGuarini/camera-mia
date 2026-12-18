import{n as e}from"./scene-fetch.AHa47Yxi.js";import{$ as t,$n as n,$t as r,Ar as i,B as a,D as o,Dt as s,H as c,J as l,Jt as u,K as d,Kt as f,M as p,Ot as m,Q as h,Qn as g,Un as _,X as v,Xt as y,Yt as b,Zt as x,b as S,d as C,gt as w,jr as T,mt as E,or as D,pr as O,r as k,u as A,ur as j,v as ee,wt as M,xr as te}from"./three.core.BRLmwZql.js";import{t as N}from"./GLTFLoader.CE7VAssT.js";import{B as ne,U as re}from"./_...lang_.astro_astro_type_script_index_0_lang.BZ5TuIqC.js";import{n as P}from"./three.module.DsT5PV1u.js";import{n as F}from"./room.T40EavWe.js";async function I(t){let n=await e(ne+`abyss/reaper.glb`,{signal:t});if(!n.ok)throw Error(`Reaper GLB · `+n.status);let i=await n.arrayBuffer();t.throwIfAborted();let{scene:a,animations:o}=await new N().parseAsync(i,``),c=new k(a),l=!1;function u(){l||(l=!0,t.removeEventListener(`abort`,u),a.removeFromParent(),c.stopAllAction(),c.uncacheRoot(a),a.traverse(e=>{if(e instanceof s){e instanceof D&&e.skeleton.dispose(),e.geometry.dispose();for(let t of[e.material].flat()){for(let e of new Set(Object.values(t)))e instanceof O&&(e.dispose(),e.image?.close?.());t.dispose()}}}))}try{t.throwIfAborted();let e=a.getObjectByName(`ReaperAnchor`),n=a.getObjectByName(`Reaper_Leviathan_geo`);if(!(n instanceof D)||!e||!o[0]||!Number.isInteger(e.userData.nose))throw Error(`Reaper · rig`);let i=e.userData.nose,s=new T;a.name=`Reaper Leviathan`,n.castShadow=n.receiveShadow=!0,n.frustumCulled=!1;let d=n.material;d.map&&(d.map.anisotropy=4),c.clipAction(o[0]).play(),c.setTime(0),a.updateMatrixWorld(!0);let f=new r,p=[],m=e=>{let t=n.skeleton.getBoneByName(e);if(!t?.parent)throw Error(`Reaper · `+e);let i=t.parent.getWorldQuaternion(new r).invert(),a=new T(1,0,0).applyQuaternion(i),o=new T(0,1,0).applyQuaternion(i),s=new T(0,0,1).applyQuaternion(i);return p.push({bone:t,rest:t.quaternion.clone()}),(e,n,r=0)=>{e&&t.quaternion.premultiply(f.setFromAxisAngle(a,e)),n&&t.quaternion.premultiply(f.setFromAxisAngle(o,n)),r&&t.quaternion.premultiply(f.setFromAxisAngle(s,r))}},h=[`spine1`,`spline1p5`,`Spine2`,`spine3`,`tail_midBase`,`tail_midMid`,`tail_midEnd`].map(m),g=m(`neck`),_=m(`head`),v=m(`jaw`),y=[`left`,`right`].map((e,t)=>({sign:t?-1:1,shoulder:m(`shoulder_`+e),fin:m(`fin_`+e+`Anal`),fluke:m(`tail_`+e+`End`)})),b=[{sign:1,up:1,base:m(`LT_mandable`),end:m(`LT_mandable1`)},{sign:-1,up:1,base:m(`RT_mandable`),end:m(`RT_mandable1`)},{sign:1,up:-1,base:m(`LB_mandable`),end:m(`LB_mandable1`)},{sign:-1,up:-1,base:m(`LB_mandable6`),end:m(`LB_mandable1_1`)}],x=(t,r,o)=>{if(l)return;let u=M.clamp(r,0,1),f=M.clamp(o,0,1);for(let{bone:e,rest:t}of p)e.quaternion.copy(t);c.setTime(t);for(let{bone:e,rest:t}of p)t.copy(e.quaternion);let m=2.35*t,x=5.1*t,S=Math.sin(2.8*t),C=Math.sin(13*t)*u;for(let e=0;e<h.length;e++){let t=e/(h.length-1),n=(1-u)*Math.sin(m-e*.91)+1.55*u*Math.sin(x-e*1.03);h[e]((.012+.036*t)*Math.sin(m-e*.78+.6),(.042+.135*t)*n,.022*n)}for(let e of y){let t=Math.sin(m+.35*e.sign);e.shoulder(.075*t,e.sign*.11*u,e.sign*(.08*t-.12*u)),e.fin(.15*Math.sin(m+2),e.sign*.18*t,e.sign*.09*S),e.fluke(.13*t,.14*Math.sin(m+.6),e.sign*.13*Math.cos(m))}g(-.12*f,.044*Math.sin(m)*(1-u),.03*Math.sin(t)),_(-.11*f+.014*S,.019*C,.07*u*Math.sin(3*t)),v(.046*(1+S)+.57*f,0);for(let e of b){let t=(.5+.5*S)*.085+.15*u+.8*f,n=e.sign*e.up*t;e.base(-e.up*.095*f,e.sign*(.22*t+.014*C),n*.43),e.end(-e.up*.19*f,e.sign*(.91*t+.027*C),-n*.74)}d.emissiveIntensity=3.1+u*3.2+f*4.6+S*.35,a.updateMatrixWorld(!0),n.getVertexPosition(i,s).applyMatrix4(n.matrixWorld),e.position.sub(a.worldToLocal(s))};return x(0,0,0),t.addEventListener(`abort`,u,{once:!0}),{root:a,tick:x,dispose:u}}catch(e){throw u(),e}}async function ie(t,n=!1){let r=await e(ne+`abyss/rifle.glb`,{signal:t});if(!r.ok)throw Error(`Rifle `+r.status);let i=await r.arrayBuffer();t.throwIfAborted();let a=new N;n&&a.register(e=>(e.textureLoader instanceof v&&e.textureLoader.setOptions({premultiplyAlpha:`none`,resizeWidth:768,resizeHeight:768,resizeQuality:`high`}),{name:`CM_rifle_texture_budget`}));let{scene:o}=await a.parseAsync(i,``),c=new d;c.name=`AbyssRifle`,c.add(o),o.rotation.y=Math.PI;let l=new Set,u=new Set;o.traverse(e=>{if(e instanceof s){u.add(e.geometry);for(let t of Array.isArray(e.material)?e.material:[e.material])l.add(t)}});let p=[...l].filter(e=>e.emissiveMap||e.name===`Emitter`).map(e=>({material:e,power:e.emissiveIntensity})),m=!1;function h(){if(m)return;m=!0,t.removeEventListener(`abort`,h),c.removeFromParent();let e=new Set;for(let t of l){for(let n of Object.values(t))n instanceof O&&e.add(n);t.dispose()}for(let t of e)t.dispose(),typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap&&t.image.close();for(let e of u)e.dispose();c.clear()}t.aborted&&(h(),t.throwIfAborted()),t.addEventListener(`abort`,h,{once:!0});function g(e,t,n){if(m)return;let r=c.parent instanceof f?c.parent.aspect:16/9,i=M.clamp((1-r)*2,0,1),a=M.clamp((r-1)*9/7,0,1),o=Math.sin(e*1.94)*(1-.8*n),s=Math.sin(e*1.21)*(1-.8*n);c.scale.setScalar(.058-.014*i+.01*a),c.position.set(.066-.034*i+.067*a+.002*s-.005*n,-.139+.011*i-.011*a+.0028*o+.005*t+.007*n,-.385+.015*i-.035*a+.027*t-.008*n),c.rotation.set(.091+.013*i-.014*a+.003*o+.061*t+.012*n,.106-.054*i+.084*a+.002*s-.012*t-.009*n,-.06+.01*i-.006*a-.006*s+.046*t+.024*n,`YXZ`);for(let{material:e,power:r}of p)e.emissiveIntensity=r*(1+.7*n+.38*t)}return g(0,0,0),{root:c,tick:g,dispose:h}}function L(e,t){let n=e?128:256,r=new Uint8Array(n*n*4),i=Array.from({length:36},()=>[.12+.76*t(),.12+.76*t()]),{sin:a,cos:s,PI:c}=Math;for(let e=0;e<n;e++)for(let o=0;o<n;o++){let l=o/n*c*2,u=e/n*c*2,d=(e*n+o)*4,f=a(2*l+u+.7*a(4*u)),p=s(3*u-l+.9*s(3*l));r[d]=128+64*f+36*a(4*l-3*u+p)+25*s(6*u+5*l),r[d+1]=128+66*p+37*s(2*l+5*u+f)+22*a(7*l-6*u),r[d+2]=128+47*a(3*l+2*u+2*p)+32*s(4*u-5*l+f)+18*a(12*l+9*u)+28*(t()-.5);let m=o/n*6,h=e/n*6,g=8,_=8;for(let e=Math.floor(h)-1;e<=Math.floor(h)+1;e++)for(let t=Math.floor(m)-1;t<=Math.floor(m)+1;t++){let[n,r]=i[(e+6)%6*6+(t+6)%6],a=(m-t-n)**2+(h-e-r)**2;a<g?(_=g,g=a):a<_&&(_=a)}r[d+3]=255*Math.exp(-20*(Math.sqrt(_)-Math.sqrt(g)))}let l=new o(r,n,n);return l.wrapS=l.wrapT=_,l.minFilter=w,l.magFilter=E,l.generateMipmaps=!0,l.needsUpdate=!0,l}var R=`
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
`;function B(){let e=[],t=[],n=[];function r(t,r,i,a,o,s){return n.push(a,o,s),e.push(t,r,i),e.length/3-1}function i(e,n,r,i){t.push(e,n,r,r,n,i)}function o(r){return r.setAttribute(`position`,new a(e,3)),r.setAttribute(`tone`,new a(n,3)),r.setIndex(t),r.computeVertexNormals(),r}return{vertex:r,quad:i,tri:t,finish:o}}function ae(e,r){let i=new d;i.name=`Pelagic rift`,e.add(i);let{sin:o,cos:c,PI:l}=Math,f=283034,p=()=>(f=Math.imul(f,1664525)+0x3c6ef35f>>>0)/4294967296,m=(e,t)=>e+(t-e)*p(),g=L(r,p),_={value:0},v={value:0},b={value:0},x=[g];function S(e,t,r,a,o=!1,c=!1){let l=new n({vertexShader:r,fragmentShader:a,uniforms:{...te.clone(P.fog),time:_,dive:v,alarm:b,field:{value:g}},fog:!o,side:2,transparent:o,depthWrite:!o,blending:o?2:1}),u=c?new y(t,l):new s(t,l);u.name=e,u.frustumCulled=!1,l.forceSinglePass=!0,i.add(u),x.push(t,l)}S(`Surface`,new u(220,158).rotateX(l/2).translate(0,13,-48),`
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
  float pool=exp(-sun*sun*1.5);
  float glint=smoothstep(.22,.6,n.y+.3*n.x);
  float shimmer=.3+.65*max(0.,n.y+.6)+.19*caustic(p);
  vec3 c=vec3(.001,.019,.044)+vec3(.012,.148,.209)*shimmer;
  c+=pool*vec3(.26,.64,.76)*(.22+glint+shimmer*.4);
  gl_FragColor=vec4(c*(1.12-.33*dive-.19*alarm),1.);
  ${R}`);let w=B(),T=B(),E=[],D=[],O=[];function k(e,t,n){D.push(e,t,n),O.push(p()*6.28,m(1.1,2.1),p())}let A=(e,t)=>-10+.38*o(e*.52+t*.13)+.18*c(t*1.6)+.42*c(e*.21-t*.34),j=r?30:62,ee=r?48:96;for(let e=0;e<=ee;e++)for(let t=0;t<=j;t++){let n=(t/j-.5)*96,r=8-111*e/ee,i=w.vertex(n,A(n,r),r,.82,.16,0);t&&e&&w.quad(i-j-2,i-j-1,i-1,i)}function N(e,t,n,i,a,s=!1){let u=s?r?9:14:7,d=s?7:4,f=p()*4,h=m(-.36,.36)*i,g=m(-.18,.18),_=m(.43,.88),v=0;for(let r=0;r<=d;r++){let s=r/d,p=r===d?.016:(1-s*s)**.23*(.98+.08*o(s*19+f)),y=0;for(let r=0;r<u;r++){let d=2*l*r/u+f+.04*o(s*11),v=p*i*(1+.085*o(3*d+f)+.127*c(4*d+s*3)+m(-.057,.057)),b=v*c(d),x=v*o(d),S=w.vertex(e+b+s*h,t+s*a+b*g*s+m(-.034,.034)*a*p,n+x*.86,_*(.31+.69*s),.52+.44*s,0);r===0&&(y=S)}if(r)for(let e=0;e<u;e++){let t=(e+1)%u;w.quad(v+e,y+e,v+t,y+t)}v=y}for(let e=1;e<u-1;e++)w.tri.push(v,v+e+1,v+e)}function ne(e,t,n,r,i){let a=p()*6.28,s=m(-.22,.22),u=i?.053:m(.052,.15),d=i?4:9,f=p(),h=0;for(let p=0;p<=d;p++){let m=p/d,g=a+m*3.4,_=e+r*(s*m+.068*o(m*6+a)*m),v=n+.063*r*c(g)*m,y=u*(.1+.9*o(m*l*.97)),b=c(g)*y,x=o(g)*y,S=T.vertex(_-b,t+r*m,v-x,m,f,+!!i);T.vertex(_+b,t+r*m,v+x,m,f,+!!i),E.push(r*m*m,r*m*m),p&&T.quad(h,h+1,S,S+1),h=S}}for(let e of[-1,1])for(let t=0;t<21;t++){let n=-8-t*4.25,i=e*(21.9+3.1*o(t*.7+e*.8)+p()*2),a=m(3.1,5.1),s=7.6+4.4*c(t*.81+e)+m(0,4);N(i,-12,n,a,s,!0),N(i+e*4,-12,n-2.5,a+1,s*1.27,!0);for(let t=0;t<(r?4:8);t++){let a=i-e*m(1.1,5.3),o=n+m(-2.9,2.9),s=m(.39,2.3),c=A(a,o)-s*.48,l=s*m(.87,2.06);if(N(a,c,o,s,l),t%2==0)for(let e=0;e<(r?5:12);e++){let e=a+m(-.58,.58),t=o+m(-.51,.51),n=c+l*.76;ne(e,n,t,m(.43,1.52),!0),k(e,n+m(.45,1.04),t)}}let l=e*(t<3?m(9.8,12.7):m(15.8,18.3));for(let e=0;e<(r?9:22);e++){let e=l+m(-1.6,1.6),t=n+m(-2.7,2.7);ne(e,A(e,t)-.27,t,m(1.35,8.2),!1)}}for(let e=0;e<(r?100:290);e++){let e=m(-15,15),t=m(-65,2),n=.085+p()**3*.62;N(e,A(e,t)-.66*n,t,n,n*m(.85,1.64))}S(`Basalt shelves`,w.finish(new C),`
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
  c*=1.24-.48*dive-.22*alarm;
  gl_FragColor=vec4(c,1.);
  ${R}`);let re=T.finish(new C);re.setAttribute(`flex`,new a(E,1)),S(`Laminaria and glass sponges`,re,`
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
 void main(){
  vec3 c=mix(vec3(.001,.012,.014),vec3(.006,.091,.072),tint.y*tint.x);
  c+=tint.z*pow(tint.x,3.)*vec3(.029,.38,.52)*(.65+.25*sin(time*1.7+tint.y*7.));
  gl_FragColor=vec4(c,1.);
  ${R}`);function F(e,n){let r=e===`shark`,i=e===`bream`,a=i?.174:r?.078:.087,s=B(),u=r?12:6,d=r?[[.5,.04],[.46,.36],[.36,.71],[.21,.97],[.08,1],[-.13,.77],[-.26,.46],[-.37,.185],[-.44,.14]]:[[.5,.02],[.41,.57],[.21,.96],[-.06,.96],[-.31,.24],[-.39,.18]],f=0;for(let[e,t]of d){let n=0;for(let i=0;i<u;i++){let d=2*l*i/u,f=s.vertex(e,o(d)*t*a,c(d)*t*(r?.086:.056),.5-.5*o(d),0,0);i||(n=f)}if(e!==.5)for(let e=0;e<u;e++){let t=(e+1)%u;s.quad(f+e,n+e,f+t,n+t)}f=n}function g(e,t,n,r=.34){s.tri.push(s.vertex(...e,r,1,0),s.vertex(...t,r,1,0),s.vertex(...n,r,1,0))}g([.104,a*.8,0],[-.044,a*(r?2.45:1.43),0],[-.145,a*.58,0]),r&&g([-.24,.025,0],[-.312,.067,0],[-.331,.012,0]);for(let e of[-1,1])if(g([.27,-.015,.043*e],[r?-.012:.046,-a*.91,(r?.269:.112)*e],[.095,-.031,.04*e],.61),r){g([-.11,-.028,.04*e],[-.228,-.066,.099*e],[-.19,-.028,.026*e]);for(let t=0;t<5;t++){let n=.305-t*.014,r=(.072+t*.0022)*e;g([n,.015,r],[n-.009,-.029,r],[n-.005,.014,r],-.7)}g([.395,.008,.055*e],[.377,.003,.055*e],[.384,.016,.055*e],-.86)}let _=[-.41,0,0],v=[-.506,.011,0];g([-.354,a*.2,0],[r?-.625:-.56,r?.185:.111,0],_),g(_,[r?-.625:-.56,r?.185:.111,0],v),g([-.354,-a*.2,0],[r?-.544:-.56,-.11,0],_),g(_,[r?-.544:-.56,-.11,0],v);let y=s.finish(new t),b=[],x=[],C=[];y.instanceCount=n;for(let e=0;e<n;e++){let t=e%3,n=t===1?-1:1,a=r?[-24,-37,-59,-46,-70][e]:-(19+17*t+(i?11:0)),o=r?[6.9,-4.65,4.36,8.2,-4.38][e]:(i?[-5.46,7.8,-4.1]:[5,4.12,-6.1])[t];b.push((t-1)*(r?3.5:6),o,a,r?12:8.6);let s=p(),c=Math.sqrt(Math.max(.01,1-(2*s-1)**2));x.push(r?0:(s-.5)*8,r?0:m(-1.28,1.28)*c,r?0:m(-1.9,1.9)*c,p()*6.28),C.push(r?m(3.75,5.25):m(.29,i?.7:.55),r?e*2.71+.28:t*2.7+ +!!i,n*(r?.126:.208),r?1:m(.7,1.15))}for(let[e,t]of Object.entries({route:b,offset:x,size:C}))y.setAttribute(e,new h(new Float32Array(t),4));S(e,y,`
  #include <fog_pars_vertex>
  uniform float time;
  uniform float alarm;
  attribute vec4 route,offset,size;
  attribute vec3 tone;
  varying vec3 colour;
  void main(){
   float a=time*size.z+size.y;
   float stroke=time*${r?`3.4`:`9.4`}+offset.w;
   float lean=offset.y*.14+.25*sin(.47*time+offset.w);
   vec3 path=route.xyz+vec3(route.w*sin(a),.75*cos(a*1.78),route.w*.39*cos(a));
   vec3 forward=normalize(vec3(cos(a),-.096*sin(1.78*a),-.39*sin(a)))*sign(size.z);
   vec3 lateral=normalize(cross(forward,vec3(0.,1.,0.)));
   vec3 up=cross(lateral,forward);
   vec3 p=position;
   p.z+=smoothstep(.0,.63,-p.x)*.14*sin(stroke+p.x*4.);
   p.y+=p.z*lean;
   p=offset.xyz+size.x*p;
   p.y+=.18*sin(stroke*.26)+sign(route.y)*alarm*${r?`.08`:`1.08`};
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
   gl_FragColor=vec4(colour,1.);
   ${R}`)}F(`mackerel`,r?62:141),F(`bream`,r?41:96),F(`shark`,r?3:5);let I=B();for(let e=0;e<(r?8:16);e++){let t=m(-44,-14),n=m(-14,2),r=e%4?m(.36,1.56):3.74,i=r*1.98,a=m(5.2,9.7),o=I.vertex(n-r,12.97,t,-1,1,e);I.vertex(n+r,12.97,t,1,1,e),I.vertex(n+a-i,-10,t+2,-1,0,e),I.vertex(n+a+i,-10,t+2,1,0,e),I.quad(o,o+1,o+2,o+3)}S(`Sun columns`,I.finish(new C),`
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
  float strength=veil*(.39-.16*dive-.07*alarm);
  gl_FragColor=vec4(.25,.79,1.,strength);
 }`,!0);let ie=r?720:1850;for(let e=0;e<ie;e++)D.push(m(-27,27),m(-10,13),m(-55,1)),O.push(p()*6.28,p()*.72,p());let ae=new C;return ae.setAttribute(`position`,new a(D,3)),ae.setAttribute(`spark`,new a(O,3)),S(`Marine snow and bioluminescence`,ae,`
 attribute vec3 spark;
 uniform float time;
 uniform float alarm;
 varying vec4 tint;
 void main(){
  vec3 p=position;
  bool reef=spark.y>1.;
  float phase=spark.x;
  if(!reef){
   p.y=mod(p.y+10.-time*(.065+.14*spark.z),23.)-10.;
   p.x+=.73*cos(time*.51+phase)+.42*sin(time*.19+position.z)+.29*alarm;
   p.z+=.52*sin(time*.37+phase);
  }
  vec4 mv=modelViewMatrix*vec4(p,1.);
  float d=max(.3,-mv.z);
  float pulse=.68+.28*sin(time*1.7+phase);
  tint=reef?vec4(mix(vec3(.09,.58,1.),vec3(.11,1.,.68),spark.z),pulse):
   vec4(.58,.88,1.,.38*pulse*smoothstep(.4,3.,d));
  tint.w*=exp(-d*(reef?.013:.025));
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp((reef?96.:32.)*spark.y/d,reef?3.:1.3,reef?15.:5.);
 }`,`
 varying vec4 tint;
 void main(){
  vec2 p=gl_PointCoord-.5;
  float k=max(0.,1.-4.*dot(p,p));
  gl_FragColor=vec4(tint.rgb,tint.a*k*k*k);
 }`,!0,!0),{tick(e,t,n){_.value=e,v.value=M.clamp(t,0,1),b.value=M.clamp(n,0,1)},dispose(){i.removeFromParent();for(let e of x)e.dispose();x.length=0,i.clear()}}}var oe=e=>Math.min(1,Math.max(0,e)),V=e=>{let t=oe(e);return t*t*(3-2*t)};function se(){let e=0,t=0,n=0,r=0,i=!1,a=!1,o=100,s=100,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g={x:0,y:0,z:0,yaw:0,bite:0,danger:0,injury:0},_=()=>o<=0?`win`:s<=0?`loss`:e<8?`intro`:`fight`;function v(){return _()!==`fight`||c>0?!1:(c=.49,l++,!0)}function y(e){return _()===`fight`&&(o=Math.max(0,o-(e?8:4)),g.injury=1,!0)}function b(e){return _()!==`fight`||f>0?!1:(p=Math.sign(e)*4.7,f=.78,!0)}function x(l){e+=l,c=Math.max(0,c-l),f=Math.max(0,f-l),g.injury=Math.max(0,g.injury-l*3),h=Math.max(0,h-l*1.65);let v=_();if(v===`win`||v===`loss`){u+=l;return}if(v===`intro`){let t=V(e/8),n=Math.sin(Math.PI*V((e-3.1)/4.85));g.x=-9+9*t+3*n,g.y=-6+8*t,g.z=-56+40*t+11*n,g.yaw=-.57+.57*t+.96*n,g.bite=V((e-5.3)/1.2)*(1-V((e-6.7)/1.3));return}m=o<40?1:o<72?.5:0,d+=p*(1-Math.exp(-11*l)),p*=Math.exp(-11*l),f===0&&(d*=Math.exp(-.69*l)),d=Math.max(-6,Math.min(6,d));let y=t;t+=l*(1+.25*m);let b=n%2==0?1:-1;if(t<4.2){let e=t/4.2;g.x=b*9*Math.sin(e*Math.PI),g.y=2+1.9*Math.sin(e*Math.PI*2),g.z=-16-6*Math.sin(e*Math.PI),g.yaw=b*.98*Math.sin(e*Math.PI*2),g.bite=.18*Math.sin(e*Math.PI),g.danger=0}else if(t<6.55){i||(i=!0,r=d);let e=V((t-4.2)/1.25),n=V((t-5.45)/1.1);g.x=r*e,g.y=2-.65*e,g.z=-16+13.8*n,g.yaw=0,g.danger=e,g.bite=e*(1-V((t-6.19)/.36))}else{let e=V((t-6.55)/2.2);g.x=r*(1-e)-b*8*Math.sin(e*Math.PI),g.y=1.35+.65*e-1.6*Math.sin(e*Math.PI),g.z=-2.2-13.8*e,g.yaw=-b*1.15*Math.sin(Math.PI*e),g.bite=0,g.danger=1-V(e*3)}if(t>=8.75&&(t=0,n++,i=a=!1),t>=6.38&&!a)return a=!0,Math.abs(d-r)>2.35?`clear`:(s=Math.max(0,s-26),h=1,`bite`);if(y<4.2&&t>=4.2)return`roar`}return{boss:g,step:x,shoot:v,dodge:b,strike:y,status:_,skip(){e<8&&(e=8)},get data(){return{age:e,health:o,hull:s,charge:c,fired:l,over:u,player:d,red:h,dash:f,phase:t,locked:i&&!a,stress:m}}}}var{smoothstep:H,clamp:ce,damp:le}=M,U=(e=0,t=0,n=0)=>new T(e,t,n);async function ue(t){let n=await e(ne+`abyss/bullet.glb`,{signal:t});if(!n.ok)throw Error(`Bullet `+n.status);let r=await n.arrayBuffer();t.throwIfAborted();let{scene:i}=await new N().parseAsync(r,``),a=()=>i.traverse(e=>{e instanceof s&&(e.geometry.dispose(),(Array.isArray(e.material)?e.material:[e.material]).forEach(e=>{e.map?.dispose(),(e.map?.image)?.close?.(),e.dispose()}))});return t.aborted&&(a(),t.throwIfAborted()),t.addEventListener(`abort`,a,{once:!0}),i}async function de(e,t,n,r){let[a,o,u]=await Promise.all([I(e),ie(e,t),ue(e)]);e.throwIfAborted();let d=new g,h=new f(64,1,.035,104);d.background=new ee(5937),d.fog=new c(5937,.042);let _=ae(d,t),v=new p(0xbde9ff,2.1),w=new p(2132730,3.8);v.position.set(-5,9,4),w.position.set(1,6,-6);let T=new b(0xf8ecab,0,9),E=new b(0xff4821,0,10),D=new j(0xabf8ff,480,42,.53,.85,1.48);d.add(v,w,D,D.target,E,h,a.root,new l(0x98dfff,2244708,.95)),h.add(o.root,T),T.position.set(.13,-.09,-.95);let O=new s(new S(.075,1.4,8),new m({color:0x9dfff3,transparent:!0,opacity:.8,depthWrite:!1})),k=u.clone();k.getObjectByName(`fire`).visible=!1,h.add(k),O.rotation.x=Math.PI/2,O.position.z=-.97,u.add(O);let M=[u,u.clone()].map(e=>(e.visible=!1,d.add(e),{model:e,velocity:U(),flight:0})),te=new C,N=new Float32Array(180),ne=Array.from({length:60},()=>U(Math.random()-.5,Math.random()-.27,Math.random()-.5).multiplyScalar(5));te.setAttribute(`position`,new A(N,3));let P=new y(te,new x({color:0xb1ffff,size:.064,transparent:!0,depthWrite:!1,blending:2}));P.frustumCulled=!1,d.add(P),e.addEventListener(`abort`,()=>{_.dispose(),O.geometry.dispose(),O.material.dispose(),te.dispose(),P.material.dispose(),d.clear()},{once:!0});let L=F(document.documentElement.lang),R=document.createElement(`section`);R.id=`abyss`,R.tabIndex=-1,R.dir=`ltr`;function z(e,t,n,r=``){let i=document.createElement(e);return i.className=n,i.textContent=r,t.append(i),i}let B=z(`div`,R,`ab-scope`);z(`span`,B,``,`REAPER LEVIATHAN`);let oe=z(`i`,B,`ab-bar`),V=z(`i`,z(`div`,R,`ab-vitals`,`HP`),`ab-bar`),de=z(`output`,R,`ab-depth`),W=z(`div`,R,`ab-focus`),fe=z(`strong`,W,``),G=z(`div`,R,`ab-hint`),K=z(`div`,R,`ab-aim`),pe=z(`div`,R,`ab-damage`),me=z(`div`,R,`ab-controls`);function q(e,t,n){let r=z(`button`,e,``,t);return r.type=`button`,r.onclick=()=>{n(),R.isConnected&&R.focus({preventScroll:!0})},r}let he=q(me,`‹  A`,()=>Le(-1)),ge=q(me,`D  ›`,()=>Le(1));he.setAttribute(`aria-label`,L.move+` A`),ge.setAttribute(`aria-label`,L.move+` D`);let _e=z(`div`,R,`ab-status`),ve=q(_e,L.skip,()=>J.skip()),ye=q(_e,`Ⅱ`,()=>Fe(!0));ye.setAttribute(`aria-label`,L.pause);let be=q(W,L.resume,()=>{Y?Fe(!1):Pe()});q(W,L.back,()=>xe());let J=se(),Y=!1,xe=()=>{},Se=!1,Ce=``,we=0,Te=0,X=1,Ee=!1,De=0,Oe=-1,Z=0,Q=new i,ke=U(),$=U(),Ae=U(),je=U(),Me=U(),Ne=U();function Pe(){J=se(),J.skip(),Se=!1,De=0,Ee=!1,X=1,Z=0,we=0,Ce=``,Q.set(0,0),W.hidden=!0;for(let e of M)e.flight=0,e.model.visible=!1}function Fe(e){J.status()!==`win`&&J.status()!==`loss`&&(Y=e,Se=!1,Z=0,r.pause(e),Ce=``,Ie())}function Ie(){let e=Y?`pause`:J.status();if(e===Ce)return;Ce=e,R.dataset.phase=e;let t=e===`intro`,n=e===`loss`,r=e===`win`;W.hidden=e===`fight`||t,ve.hidden=!t,ye.hidden=r||n||Y,B.hidden=V.parentElement.hidden=K.hidden=me.hidden=e!==`fight`,W.hidden||(fe.textContent=Y?L.pause:r?L.win:L.loss,be.textContent=Y?L.resume:L.retry,be.hidden=r),G.hidden=!W.hidden,t&&(G.textContent=L.enter)}function Le(e){!Y&&J.dodge(e)&&r.sound(`evade`)}function Re(e){let t=R.getBoundingClientRect();Q.set(2*(e.clientX-t.left)/t.width-1,1-2*(e.clientY-t.top)/t.height)}R.onpointermove=e=>{(e.pointerType===`mouse`||e.pointerId===Oe)&&Re(e)},R.onpointerdown=e=>{e.target.closest(`button`)||e.button!==0||Y||J.status()!==`fight`||(e.preventDefault(),R.setPointerCapture(e.pointerId),Oe=e.pointerId,Re(e),Se=!0,Z=.12)},R.onpointercancel=R.onlostpointercapture=R.onpointerup=e=>{e.pointerId===Oe&&(Se=!1,Oe=-1)},R.onkeydown=e=>{if(e.code===`KeyP`)e.preventDefault(),e.repeat||Fe(!Y);else if(!(e.target!==R||e.altKey||e.ctrlKey||e.metaKey)&&[`KeyA`,`KeyD`,`Space`,`KeyE`,`Enter`].includes(e.code)){if(e.preventDefault(),e.stopPropagation(),e.repeat)return;e.code===`KeyA`||e.code===`KeyD`?Le(e.code===`KeyA`?-1:1):ze()}};function ze(){Y?Fe(!1):J.status()===`intro`?J.skip():J.status()===`fight`?Z=.14:J.status()===`loss`?Pe():xe()}function Be(e,t){Q.x=ce(Q.x+e*1.6,-1,1),Q.y=ce(Q.y+t*1.6,-1,1)}function Ve(e,t,i,s){if(Y){e.render(d,h);return}t!==h.aspect&&(h.aspect=t,h.fov=64+16*(1-H(t,.44,1)),h.updateProjectionMatrix());let c=J.step(i);c&&c!==`clear`&&r.sound(c);let{age:l,over:u,hull:f,health:p,charge:m,player:g,locked:v,red:y,dash:b}=J.data,x=J.boss,S=J.status(),C=S===`fight`,w=S===`win`;!Ee&&l>=5.2&&(l<8&&r.sound(`roar`),Ee=!0),(w||S===`loss`)&&De===0&&(De=1,Se=!1,w&&(r.sound(`sink`),re(`abyss.win`),f===100&&re(`abyss.clean`)));let O=w?H(u,.1,3):0;_.tick(l,H(l,0,2),x.danger);let A=1-H(l,0,8);a.root.position.set(x.x,x.y-8*O,x.z-6*O),a.root.rotation.set(.16*A,x.yaw,1.62*O,`YXZ`),a.tick(l,x.danger,x.bite);let j=n?0:y*.12;h.position.set(g+j*Math.sin(l*87),A*6+.08*Math.sin(l*1.6)+j*Math.cos(l*64),0),$.copy(a.root.position),--$.y,$.z-=1.4;let ee=.33+.53*(1-H(t,.6,1.1));we=le(we,Math.atan2($.x-g,-$.z)*ee,5.4,i),h.rotation.set(-.26*A-.15*O,-we,(n?0:.016*Math.sin(l*.9))+j*.36,`YXZ`),h.updateMatrixWorld(),D.position.copy(h.position),D.position.z-=1.12,D.intensity=ce(4.5*h.position.distanceToSquared($),24,620),D.target.position.copy($);let F=Math.max(0,1-(.49-m)*5),I=!n&&S===`intro`&&l>6.32;if(o.root.visible=C||I,o.tick(l,F,1-m/.49),k.visible=I,I){let e=H(l,6.32,6.79),n=H(l,7.32,7.92),r=Math.min(1,t*1.35);o.root.position.y-=.4*(1-e),k.position.set(-.205*r*(1-n)+n*.055,-.104-.47*(1-e)-.107*n,-.58+.14*n),k.scale.setScalar((.159-.104*n)*r),k.rotation.set(-.08,1.3+1.93*n,.08*(1-n),`YXZ`),k.visible=n<.985}if(I?(T.position.set(-.12,.025,-.22),T.intensity=.33*H(l,6.32,6.78)*(1-H(l,7.32,7.92))):(T.position.set(.13,-.09,-.95),T.intensity=F*F*.57),E.position.copy($),E.position.z+=2,E.intensity=x.injury*21,C){if(Be((+s.has(`arrowright`)-s.has(`arrowleft`))*i,(+s.has(`arrowup`)-s.has(`arrowdown`))*i),(Se||Z>0)&&J.shoot()){r.sound(`fire`),Ne.set(.045,-.11,-.94).applyMatrix4(h.matrixWorld),je.set(Q.x,Q.y,.8).unproject(h).sub(h.position).normalize(),Te=Math.max(2.4,h.position.distanceTo($)),Me.copy(h.position).addScaledVector(je,Te);let e=M.find(e=>e.flight<=0);e.velocity.subVectors(Me,Ne).normalize(),e.model.position.copy(Ne),e.model.lookAt(Me),e.flight=.65}Z=Math.max(0,Z-i)}for(let e of M){if(e.flight<=0)continue;let{model:t,velocity:n}=e,a=t.position,o=i*43;ke.subVectors($,a),Ae.copy(a).addScaledVector(n,ce(ke.dot(n),0,o));let s=1.77+x.bite*.56,c=Ae.distanceTo($);C&&c<s&&J.strike(c<1.14||x.bite>.55)?(r.sound(`hit`),re(`abyss.hit`),e.flight=0,X=0,P.position.copy(Ae)):(e.flight-=i,a.addScaledVector(n,o),t.scale.setScalar(Math.min(1,.19+(.65-e.flight)*3))),t.visible=e.flight>0}if(P.visible=X<.55,P.visible&&(X+=i,P.material.opacity=1-H(X,.1,.55),ne.forEach((e,t)=>{N[t*3]=e.x*X,N[t*3+1]=e.y*X,N[t*3+2]=e.z*X}),te.attributes.position.needsUpdate=!0),!w||u>2.65?Ie():Ce!==`sink`&&(Ce=`sink`,K.hidden=me.hidden=G.hidden=B.hidden=ye.hidden=!0),C){oe.style.setProperty(`--v`,String(p/100)),V.style.setProperty(`--v`,String(f/100)),V.parentElement.firstChild.nodeValue!==`HP `+f&&(V.parentElement.firstChild.nodeValue=`HP `+f),K.style.left=(Q.x+1)*50+`%`,K.style.top=(1-Q.y)*50+`%`,K.classList.toggle(`ab-contact`,x.injury>.4),K.style.setProperty(`--charge`,String(1-m/.49));let e=v?`⚠  `+L.evade:x.injury>.56?L.hit:L.shoot+`   /   A · D   `+L.move;G.textContent!==e&&(G.textContent=e),G.classList.toggle(`ab-alert`,v),he.disabled!==b>0&&(he.disabled=ge.disabled=b>0)}pe.style.opacity=String(y*.74);let ie=`↓  `+Math.round(15+92*H(l,0,5))+` M`;de.textContent!==ie&&(de.textContent=ie),e.render(d,h)}return{ui:R,render:Ve,confirm:ze,steer:Be,open(e){xe=e,Ie(),R.focus({preventScroll:!0})},cancel(){Y||J.status()===`win`||J.status()===`loss`?xe():Fe(!0)}}}export{de as dive};