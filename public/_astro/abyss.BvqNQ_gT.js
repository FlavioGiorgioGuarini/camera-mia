import{n as e}from"./scene-fetch.DHtxpTOM.js";import{$ as t,$n as n,B as r,Cr as i,D as a,H as o,J as s,K as c,M as l,Mr as u,Nr as d,Ot as f,Q as p,Qt as m,Tt as h,Wn as g,X as _,Xt as v,Yt as y,Zt as b,_t as x,b as S,d as C,dr as ee,en as w,er as te,ht as T,kt as E,mr as D,qt as O,r as k,sr as A,u as j,v as M}from"./three.core.BP33ekZj.js";import{t as N}from"./GLTFLoader.BsxRBdak.js";import{Q as P,Y as F}from"./shared.DKTIx1_k.js";import{r as ne}from"./three.module.Bv8fTVBs.js";import{t as I}from"./abyss-words.mdN_eUPg.js";function re(e){for(let t of e.tracks){let{times:n,values:r}=t;if(n[0]<=0||n.length<3||n[n.length-1]!==e.duration)continue;let i=t.getValueSize();t.times=new Float32Array(n.length+1),t.times.set(n,1),t.values=new Float32Array(r.length+i),t.values.set(r.subarray(r.length-i)),t.values.set(r,i)}}async function L(t,n=!1){let r=await e(F+`abyss/reaper.glb`,{signal:t});if(!r.ok)throw Error(`Reaper GLB · `+r.status);let i=await r.arrayBuffer();t.throwIfAborted();let{scene:a,animations:o}=await new N().parseAsync(i,``),s=new k(a),c=!1;function l(){c||(c=!0,t.removeEventListener(`abort`,l),a.removeFromParent(),s.stopAllAction(),s.uncacheRoot(a),a.traverse(e=>{if(e instanceof f){e instanceof A&&e.skeleton.dispose(),e.geometry.dispose();for(let t of[e.material].flat()){for(let e of new Set(Object.values(t)))e instanceof D&&(e.dispose(),e.image?.close?.());t.dispose()}}}))}try{t.throwIfAborted();let e=a.getObjectByName(`ReaperAnchor`),r=a.getObjectByName(`Reaper_Leviathan_geo`);if(!(r instanceof A)||!e||!o[0]||!Number.isInteger(e.userData.nose))throw Error(`Reaper · rig`);let i=e.userData.nose,u=new d;a.name=`Reaper Leviathan`,r.castShadow=r.receiveShadow=!0,r.frustumCulled=!1;let f=r.material;f.map&&(f.map.anisotropy=4),re(o[0]),s.clipAction(o[0]).play(),s.setTime(0),a.updateMatrixWorld(!0);let p=new w,m=[],g=e=>{let t=r.skeleton.getBoneByName(e);if(!t?.parent)throw Error(`Reaper · `+e);let n=t.parent.getWorldQuaternion(new w).invert(),i=new d(1,0,0).applyQuaternion(n),a=new d(0,1,0).applyQuaternion(n),o=new d(0,0,1).applyQuaternion(n);return m.push({bone:t,rest:t.quaternion.clone()}),(e,n,r=0)=>{e&&t.quaternion.premultiply(p.setFromAxisAngle(i,e)),n&&t.quaternion.premultiply(p.setFromAxisAngle(a,n)),r&&t.quaternion.premultiply(p.setFromAxisAngle(o,r))}},_=[`spine1`,`spline1p5`,`Spine2`,`spine3`,`tail_midBase`,`tail_midMid`,`tail_midEnd`],v=_.map(e=>{let t=r.skeleton.getBoneByName(e);if(!t)throw Error(`Reaper · `+e);return t.getWorldPosition(new d)}),y=0,b=v.map((e,t)=>y+=t?e.distanceTo(v[t-1]):0),x=_.map((e,t)=>({turn:g(e),u:b[t]/y})),S=g(`neck`),C=g(`head`),ee=g(`jaw`),te=g(`throat`),T=[`Left`,`Right`].map((e,t)=>{let n=e.toLowerCase(),r=`fing`+e+`_mid`;return{sign:t?-1:1,shoulder:g(`shoulder_`+n),hand:g(`hand`+e+`_mid`),base:g(r+`Base`),end:g(r+`Mid`),fin:g(`fin_`+n+`Anal`),fluke:g(`tail_`+n+`End`)}}),E=[{sign:1,up:1,base:g(`LT_mandable`),end:g(`LT_mandable1`)},{sign:-1,up:1,base:g(`RT_mandable`),end:g(`RT_mandable1`)},{sign:1,up:-1,base:g(`LB_mandable`),end:g(`LB_mandable1`)},{sign:-1,up:-1,base:g(`LB_mandable6`),end:g(`LB_mandable1_1`)}],{clamp:D,smoothstep:O}=h,k=-1/0,j=(t,o,l,d=0,p=0)=>{if(c)return;let h=p>=2.4;if(h&&Math.abs(t-p-k)<1e-8)return;k=h?t-p:-1/0;let g=D(p/2.4,0,1),_=(t-p+2.4*g*(1-g*g*(1-.5*g)))*(n?.48:1),v=1-O(p,0,1.8),y=v*(n?.24:1),b=D(o,0,1)*v,w=D(l,0,1)*v;for(let{bone:e,rest:t}of m)e.quaternion.copy(t);s.setTime(_);for(let{bone:e,rest:t}of m)t.copy(e.quaternion);let A=2.35*_,j=Math.sin(2.8*_)*y,M=n?0:Math.sin(13*_)*b,N=n?0:2*Math.PI,P=A;for(let{turn:e,u:t}of x){let r=(1-O(p,.6*t,1.8+.6*t))*(n?.24:1);P=A+N*O(d-.44*t,4.2,7.76)-5.65*t;let i=(1+.55*b)*Math.sin(P)*r;e((.012+.036*t)*Math.sin(P+.6)*r,(.042+.135*t)*i,.022*i)}for(let e of T){let t=e.sign,n=A+.35*t,r=Math.sin(n)*y,i=b*y;e.shoulder(.075*r,t*.32*i,t*(.08*r-.12*i)),e.hand(0,t*.29*i,t*.115*Math.sin(n-.48)*y),e.base(0,t*.18*i,t*.14*Math.sin(n-.91)*y),e.end(0,t*.09*i,t*.19*Math.sin(n-1.42)*y),e.fin(.15*Math.sin(P+2)*y,t*.18*r,t*.09*j),e.fluke(.13*r,.14*Math.sin(P+.6)*y,t*.13*Math.cos(P)*y)}S(-.12*w,.044*Math.sin(A)*(1-b)*y,.03*Math.sin(_)*y),C(-.11*w+.014*j,.019*M,.07*b*Math.sin(3*_)*y),te(.12*Math.sin(2.8*_-.62)*y+.26*w,0),ee(.046*(1+j)+.57*w+.076*(1-v),0);for(let e of E){let t=(.5+.5*j)*.085+(.04+.11*w)*b+.8*w,n=e.sign*e.up*t;e.base(-e.up*.095*w,e.sign*(.22*t+.014*M),n*.43),e.end(-e.up*.19*w,e.sign*(.91*t+.027*M),-n*.74)}f.emissiveIntensity=.2+v*(2.9+j*.35)+b*3.2+w*4.6,a.updateMatrixWorld(!0),r.getVertexPosition(i,u).applyMatrix4(r.matrixWorld),e.position.sub(a.worldToLocal(u))};return j(0,0,0),t.addEventListener(`abort`,l,{once:!0}),{root:a,tick:j,dispose:l}}catch(e){throw l(),e}}async function R(t,n=!1){let r=await e(F+`abyss/rifle.glb`,{signal:t});if(!r.ok)throw Error(`Rifle `+r.status);let i=await r.arrayBuffer();t.throwIfAborted();let a=new N;n&&a.register(e=>(e.textureLoader instanceof _&&e.textureLoader.setOptions({premultiplyAlpha:`none`,resizeWidth:768,resizeHeight:768,resizeQuality:`high`}),{name:`CM_rifle_texture_budget`}));let{scene:o}=await a.parseAsync(i,``),s=new c;s.name=`AbyssRifle`,s.add(o),o.rotation.y=Math.PI;let l=new Set,u=new Set;o.traverse(e=>{if(e instanceof f){u.add(e.geometry);for(let t of Array.isArray(e.material)?e.material:[e.material])l.add(t)}});let d=[...l].filter(e=>e.emissiveMap||e.name===`Emitter`).map(e=>({material:e,power:e.emissiveIntensity})),p=!1;function m(){if(p)return;p=!0,t.removeEventListener(`abort`,m),s.removeFromParent();let e=new Set;for(let t of l){for(let n of Object.values(t))n instanceof D&&e.add(n);t.dispose()}for(let t of e)t.dispose(),typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap&&t.image.close();for(let e of u)e.dispose();s.clear()}t.aborted&&(m(),t.throwIfAborted()),t.addEventListener(`abort`,m,{once:!0});function g(e,t,n){if(p)return;let r=s.parent instanceof O?s.parent.aspect:16/9,i=h.clamp((1-r)*2,0,1),a=h.clamp((r-1)*9/7,0,1),o=Math.sin(e*1.94)*(1-.8*n),c=Math.sin(e*1.21)*(1-.8*n);s.scale.setScalar(.058-.014*i+.01*a),s.position.set(.066-.034*i+.067*a+.002*c-.005*n,-.139+.011*i-.011*a+.0028*o+.005*t+.007*n,-.385+.015*i-.035*a+.027*t-.008*n),s.rotation.set(.091+.013*i-.014*a+.003*o+.061*t+.012*n,.106-.054*i+.084*a+.002*c-.012*t-.009*n,-.06+.01*i-.006*a-.006*c+.046*t+.024*n,`YXZ`);for(let{material:e,power:r}of d)e.emissiveIntensity=r*(1+.7*n+.38*t)}return g(0,0,0),{root:s,tick:g,dispose:m}}function ie(e,t,n){let r=[];for(let i=0;i<e.length;i+=4){let a=e[i+1],o=Math.sign(t[i+2]);r.length=0;for(let a=i-12;a>=0;a-=12){let s=.5*o*(e[i]-e[a])/n,c=Math.abs(Math.sin(s)),l=(e[i+2]-e[a+2])*Math.cos(s),u=(1.39*n+o*(e[i+2]+e[a+2]))*c,d=Math.sqrt(l*l+u*u)-.61*n*c,f=.37*(t[i]+t[a]);if(d>=f)continue;let p=1.5*Math.abs(Math.sin(1.78*s))+.24*Math.abs(Math.sin(2.7*s+.5*(e[i+3]-e[a+3]))),m=Math.sqrt(f*f-d*d)+p;r.push(e[a+1]-m,e[a+1]+m)}let s=a,c=a;for(let e=0;e<r.length;e+=2)for(let e=0;e<r.length;e+=2)s>r[e]&&s<r[e+1]&&(s=r[e]),c>r[e]&&c<r[e+1]&&(c=r[e+1]);e[i+1]=a-s<c-a?s:c}}function z(e,t){let n=e?128:256,r=new Uint8Array(n*n*4),i=Array.from({length:36},()=>[.12+.76*t(),.12+.76*t()]),{sin:o,cos:s,PI:c}=Math;for(let e=0;e<n;e++)for(let a=0;a<n;a++){let l=a/n*c*2,u=e/n*c*2,d=(e*n+a)*4,f=o(2*l+u+.7*o(4*u)),p=s(3*u-l+.9*s(3*l));r[d]=128+64*f+36*o(4*l-3*u+p)+25*s(6*u+5*l),r[d+1]=128+66*p+37*s(2*l+5*u+f)+22*o(7*l-6*u),r[d+2]=128+47*o(3*l+2*u+2*p)+32*s(4*u-5*l+f)+18*o(12*l+9*u)+28*(t()-.5);let m=a/n*6,h=e/n*6,g=8,_=8;for(let e=Math.floor(h)-1;e<=Math.floor(h)+1;e++)for(let t=Math.floor(m)-1;t<=Math.floor(m)+1;t++){let[n,r]=i[(e+6)%6*6+(t+6)%6],a=(m-t-n)**2+(h-e-r)**2;a<g?(_=g,g=a):a<_&&(_=a)}r[d+3]=255*Math.exp(-20*(Math.sqrt(_)-Math.sqrt(g)))}let l=new a(r,n,n);return l.wrapS=l.wrapT=g,l.minFilter=x,l.magFilter=T,l.generateMipmaps=!0,l.needsUpdate=!0,l}var B=Math.sqrt(1.333**2*122-25-16),V=new u(5/B,-4/B),H=`
const vec2 slope=vec2(${V.x.toFixed(7)},${V.y.toFixed(7)});
vec2 entry(vec3 p){
 return p.xz-(13.-p.y)*slope;
}
`,ae=`
uniform float dive,alarm;
vec3 deepTint(vec3 direction){
 vec2 p=(direction.xy-vec2(-.14,.24))*vec2(1.37,1.56);
 float beam=max(0.,1.-dot(p,p))*max(0.,-direction.z);
 float pool=beam*beam*(1.-.52*alarm);
 return mix(vec3(1.),vec3(.49,.53,.61)+vec3(.36,1.02,.92)*pool,dive);
}
`,oe=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
 #ifdef USE_FOG
  gl_FragColor.rgb+=fogColor*fogFactor*(deepTint(normalize(waterRay))-1.);
 #endif
}`,se=`
uniform sampler2D field;
uniform float time;
float caustic(vec2 at){
 vec2 drift=vec2(.031,-.018)*time;
 vec2 bend=texture2D(field,at*.069+drift).rg-.5;
 vec2 uv=at*.128+.16*bend;
 float a=texture2D(field,uv+drift*.7).a;
 float b=texture2D(field,mat2(.8,.6,-.6,.8)*uv*1.27-drift).a;
 return (.46*a+.54*b)+a*b*1.14;
}
`;function ce(){let e=[],t=[],n=[];function i(t,r,i,a,o,s){return n.push(a,o,s),e.push(t,r,i),e.length/3-1}function a(e,n,r,i){t.push(e,n,r,r,n,i)}function o(i){return i.setAttribute(`position`,new r(e,3)),i.setAttribute(`tone`,new r(n,3)),i.setIndex(t),i.computeVertexNormals(),i}return{vertex:i,quad:a,tri:t,finish:o}}function le(e,n,a=!1){let o=new c;o.name=`Pelagic rift`,e.add(o);let{sin:s,cos:l,PI:u}=Math,m=283034,g=()=>(m=Math.imul(m,1664525)+0x3c6ef35f>>>0)/4294967296,_=(e,t)=>e+(t-e)*g(),v=z(n,g),x={value:0},S={value:0},ee={value:0},w={value:0},T={value:new d},E=[v];function D(e,n,r,a,s=!1,c=!1){a.includes(`#include <fog_fragment>`)&&(r=`varying vec3 waterRay;
`+r.replace(`#include <fog_vertex>`,`#include <fog_vertex>
 waterRay=mvPosition.xyz*mat3(viewMatrix);`),a=ae+`varying vec3 waterRay;
`+a);let l=new te({vertexShader:r,fragmentShader:a,uniforms:{...i.clone(ne.fog),time:n instanceof t?S:x,dive:ee,alarm:w,mouth:T,field:{value:v}},fog:!s,side:2,transparent:s,depthWrite:!s,blending:s?2:1}),u=c?new b(n,l):new f(n,l);return u.name=e,u.frustumCulled=!1,l.forceSinglePass=!0,o.add(u),E.push(n,l),u}let O=D(`Surface`,new y(2,2),`
 varying vec3 waterRay;
 void main(){
  vec2 focal=vec2(projectionMatrix[0].x,projectionMatrix[1].y);
  waterRay=vec3((position.xy+projectionMatrix[2].xy)/focal,-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,.99999,1.);
 }`,`
 uniform vec3 fogColor;
 uniform float fogDensity;
 varying vec3 waterRay;
 ${ae}
 ${se}
 vec3 ceiling(vec2 p){
  vec2 a=texture2D(field,p*.039+vec2(.011,-.022)*time).rg-.5;
  vec2 b=texture2D(field,p*.092+vec2(.009,.027)*time+a*.14).rg-.5;
  vec2 n=a*.8+b*.59;
  float sun=length((p+vec2(8.,23.)+n*4.)*vec2(.086,.042));
  float pool=exp(-sun*sun*(1.5+2.6*dive));
  float glint=smoothstep(.22,.6,n.y+.3*n.x);
  float shimmer=.3+.65*max(0.,n.y+.6)+.19*caustic(p);
  vec3 c=vec3(.001,.019,.044)+vec3(.012,.148,.209)*shimmer;
  c+=pool*vec3(.26,.64,.76)*(.22+glint+shimmer*.4);
  return c*mix(1.12,.105,dive)*(1.-.65*alarm);
 }
 void main(){
  vec3 ray=normalize(waterRay);
  float d=(13.-cameraPosition.y)/max(.001,ray.y);
  float pathLength=d*fogDensity;
  float transmittance=exp(-pathLength*pathLength);
  vec3 c=vec3(0.);
  if(pathLength<2.85)c=ceiling(cameraPosition.xz+d*ray.xz);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb=mix(fogColor*deepTint(ray),gl_FragColor.rgb,transmittance);
 }`);O.renderOrder=90,O.material.depthWrite=!1;let k=ce(),A=ce(),j=[],M=[],N=[];function P(e,t,n){M.push(e,t,n),N.push(g()*6.28,_(1.1,2.1),g())}let F=(e,t)=>-10+.38*s(e*.52+t*.13)+.18*l(t*1.6)+.42*l(e*.21-t*.34),I=n?30:62,re=n?30:60;for(let e=0;e<=re;e++)for(let t=0;t<=I;t++){let n=(t/I-.5)*96,r=8-69*e/re,i=k.vertex(n,F(n,r),r,.82,.16,0);t&&e&&k.quad(i-I-2,i-I-1,i-1,i)}function L(e,t,r,i,a,o=!1){let c=o?n?9:14:7,d=o?7:4,f=g()*4,p=_(-.36,.36)*i,m=_(-.18,.18),h=_(.43,.88),v=0;for(let n=0;n<=d;n++){let o=n/d,g=n===d?.016:(1-o*o)**.23*(.98+.08*s(o*19+f)),y=0;for(let n=0;n<c;n++){let d=2*u*n/c+f+.04*s(o*11),v=g*i*(1+.085*s(3*d+f)+.127*l(4*d+o*3)+_(-.057,.057)),b=v*l(d),x=v*s(d),S=k.vertex(e+b+o*p,t+o*a+b*m*o+_(-.034,.034)*a*g,r+x*.86,h*(.31+.69*o),.52+.44*o,0);n===0&&(y=S)}if(n)for(let e=0;e<c;e++){let t=(e+1)%c;k.quad(v+e,y+e,v+t,y+t)}v=y}for(let e=1;e<c-1;e++)k.tri.push(v,v+e+1,v+e)}function R(e,t,n,r,i){let a=g()*6.28,o=_(-.22,.22),c=i?.053:_(.052,.15),d=i?4:9,f=g(),p=0;for(let m=0;m<=d;m++){let h=m/d,g=a+h*3.4,_=e+r*(o*h+.068*s(h*6+a)*h),v=n+.063*r*l(g)*h,y=c*(.1+.9*s(h*u*.97)),b=l(g)*y,x=s(g)*y,S=A.vertex(_-b,t+r*h,v-x,h,f,+!!i);A.vertex(_+b,t+r*h,v+x,h,f,+!!i),j.push(r*h*h,r*h*h),m&&A.quad(p,p+1,S,S+1),p=S}}for(let e of[-1,1])for(let t=0;t<13;t++){let r=-8-t*4.25,i=e*(21.9+3.1*s(t*.7+e*.8)+g()*2),a=_(3.1,5.1),o=7.6+4.4*l(t*.81+e)+_(0,4);L(i,-12,r,a,o,!0),L(i+e*4,-12,r-2.5,a+1,o*1.27,!0);for(let t=0;t<(n?4:8);t++){let a=i-e*_(1.1,5.3),o=r+_(-2.9,2.9),s=_(.39,2.3),c=F(a,o)-s*.48,l=s*_(.87,2.06);if(L(a,c,o,s,l),t%2==0)for(let e=0;e<(n?5:12);e++){let e=a+_(-.58,.58),t=o+_(-.51,.51),n=c+l*.76;R(e,n,t,_(.43,1.52),!0),P(e,n+_(.45,1.04),t)}}let c=e*(t<3?_(9.8,12.7):_(15.8,18.3));for(let e=0;e<(n?9:22);e++){let e=c+_(-1.6,1.6),t=r+_(-2.7,2.7);R(e,F(e,t)-.27,t,_(1.35,8.2),!1)}}for(let e=0;e<(n?85:245);e++){let e=_(-15,15),t=_(-55,2),n=.085+g()**3*.62;L(e,F(e,t)-.66*n,t,n,n*_(.85,1.64))}D(`Basalt shelves`,k.finish(new C),`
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
 ${se}
 ${H}
 uniform vec3 mouth;
 varying vec3 world,rock,n;
 void main(){
  vec2 uv=world.xz+world.y*vec2(.31,.65);
  vec3 grit=texture2D(field,uv*.29).rgb-.5;
  float strata=texture2D(field,uv*vec2(.077,.64)).b;
  float speck=texture2D(field,uv*1.27).b;
  vec3 face=normalize(n+grit*.31);
  float top=max(0.,dot(face,normalize(vec3(-slope.x,1.,-slope.y))));
  vec2 origin=entry(world);
  float caustics=caustic(origin);
  vec2 delta=(origin+vec2(8.,23.))*vec2(.068,.036);
  float pool=.18+.82*exp(-dot(delta,delta));
  float wash=.64+.54*speck+.37*strata+.18*grit.y;
  vec3 base=mix(vec3(.029,.098,.147),vec3(.008,.048,.077),rock.y);
  vec3 c=(.19+top*.84)*base*rock.x*wash;
  c+=vec3(.017,.187,.219)*top*pool*caustics;
  // An elongated shadow traverses the seabed before the jaw reaches it.
  vec2 under=(origin-entry(mouth)+vec2(0.,6.))*vec2(.17,.082);
  float shadow=1.-.89*(1.-smoothstep(.0,1.8,dot(under,under)));
  c*=mix(1.24,.185,dive)*(1.-.47*alarm)*shadow;
  gl_FragColor=vec4(c,1.);
  ${oe}`);let B=A.finish(new C);B.setAttribute(`flex`,new r(j,1)),D(`Laminaria and glass sponges`,B,`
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
  gl_FragColor=vec4(c*(1.-.73*dive)*(1.-.67*alarm),1.);
  ${oe}`);function le(e,n){let r=e===`shark`,i=e===`bream`,o=i?.174:r?.078:.087,c=ce(),d=r?12:6,f=r?[[.5,.04],[.46,.36],[.36,.71],[.21,.97],[.08,1],[-.13,.77],[-.26,.46],[-.37,.185],[-.44,.14]]:[[.5,.02],[.41,.57],[.21,.96],[-.06,.96],[-.31,.24],[-.39,.18]],m=0;for(let[e,t]of f){let n=0;for(let i=0;i<d;i++){let a=2*u*i/d,f=c.vertex(e,s(a)*t*o,l(a)*t*(r?.086:.056),.5-.5*s(a),0,0);i||(n=f)}if(e!==.5)for(let e=0;e<d;e++){let t=(e+1)%d;c.quad(m+e,n+e,m+t,n+t)}m=n}function h(e,t,n,r=.34){c.tri.push(c.vertex(...e,r,1,0),c.vertex(...t,r,1,0),c.vertex(...n,r,1,0))}h([.104,o*.8,0],[-.044,o*(r?2.45:1.43),0],[-.145,o*.58,0]),r&&h([-.24,.025,0],[-.312,.067,0],[-.331,.012,0]);for(let e of[-1,1])if(h([.27,-.015,.043*e],[r?-.012:.046,-o*.91,(r?.269:.112)*e],[.095,-.031,.04*e],.61),r){h([-.11,-.028,.04*e],[-.228,-.066,.099*e],[-.19,-.028,.026*e]);for(let t=0;t<5;t++){let n=.305-t*.014,r=(.072+t*.0022)*e;h([n,.015,r],[n-.009,-.029,r],[n-.005,.014,r],-.7)}h([.395,.008,.055*e],[.377,.003,.055*e],[.384,.016,.055*e],-.86)}let v=[-.41,0,0],y=[-.506,.011,0];h([-.354,o*.2,0],[r?-.625:-.56,r?.185:.111,0],v),h(v,[r?-.625:-.56,r?.185:.111,0],y),h([-.354,-o*.2,0],[r?-.544:-.56,-.11,0],v),h(v,[r?-.544:-.56,-.11,0],y);let b=c.finish(new t),x=[],S=[],C=[];b.instanceCount=n;for(let e=0;e<n;e++){let t=e%3,n=t===1?-1:1,a=r?[-22,-29.5,-37.5,-40,-46][e]:-(19+10*t+(i?7:0)),o=r?[7.7,-3,3.2,9,3.6][e]:(i?[-5.46,7.8,-4.1]:[5,4.12,-6.1])[t];x.push((t-1)*(r?3.5:6),o,a,r?12:8.6);let s=g(),c=Math.sqrt(Math.max(.01,1-(2*s-1)**2));S.push(r?0:(s-.5)*8,r?0:_(-1.28,1.28)*c,r?0:_(-1.9,1.9)*c,g()*6.28),C.push(r?_(3.75,5.25):_(.29,i?.7:.55),r?e*2.71+.28:t*2.7+ +!!i,n*(r?.126:.208),r?1:_(.7,1.15))}r||ie(S,C,x[3]);for(let[e,t]of Object.entries({route:x,offset:S,size:C}))b.setAttribute(e,new p(new Float32Array(t),4));D(e,b,`
  #include <fog_pars_vertex>
  uniform float time;
  uniform float alarm;
  uniform vec3 mouth;
  attribute vec4 route,offset,size;
  attribute vec3 tone;
  varying vec3 colour;
  void main(){
   // Along-track spacing is a phase delay, not a rigid offset swung
   // around the leader. Each lane follows its own analytic tangent.
   float clockTime=${a?`time*.32`:`time`};
   float dir=sign(size.z);
   float a=clockTime*size.z+size.y+dir*offset.x/route.w;
   float sa=sin(a),ca=cos(a),heave=2.7*a+offset.w;
   float rx=route.w+dir*offset.z,rz=.39*route.w+dir*offset.z;
   vec3 path=route.xyz+vec3(rx*sa,offset.y+.75*cos(1.78*a)+.12*sin(heave),rz*ca);
   vec3 tangent=vec3(rx*ca,-1.335*sin(1.78*a)+.324*cos(heave),-rz*sa)*dir;
   vec3 away=path-mouth;
   float flee=(1.-smoothstep(6.,17.,length(away)))*alarm*${a?`.06`:r?`.16`:`1.`};
   away.y*=.38;
   path+=away*(.24*flee);
   vec3 forward=normalize(tangent+away*(.082*flee));
   vec3 lateral=normalize(cross(forward,vec3(0.,1.,0.)));
   vec3 up=cross(lateral,forward);
   vec3 p=position;
   // Smaller bodies beat faster. Roll the fins and tail into the bend
   // without shearing the cross section or tilting the entire shoal.
   float stroke=clockTime*(${r?`4.35-.21*size.x`:`10.8-3.1*size.x`})+offset.w+sa*ca+.65*flee;
   p.z+=smoothstep(.0,.63,-p.x)*(.14+.035*flee)*sin(stroke+p.x*4.);
   float lean=dir*(.045+.21*sa*sa)+.06*sin(heave);
   vec2 roll=normalize(vec2(1.,lean));
   p.yz=vec2(dot(p.yz,roll),p.z*roll.x-p.y*roll.y);
   vec3 point=path+size.x*(forward*p.x+up*p.y+lateral*p.z);
   vec3 albedo=mix(${r?`vec3(.001,.008,.017),vec3(.024,.068,.084)`:i?`vec3(.005,.046,.069),vec3(.06,.274,.197)`:`vec3(.003,.051,.096),vec3(.17,.33,.41)`},tone.x);
   // Silver reads broadside through the murk. No strobing with tailbeats.
   float facing=dot(forward,normalize(cameraPosition-path));
   float flank=1.-facing*facing;
   float glint=flank*flank*(.12+.18*sin(heave)*sin(heave))*(1.-tone.y);
   colour=max(vec3(.0005),albedo*size.w+glint*vec3(.24,.48,.58)*${r?`.021`:`.75`});
   vec4 mvPosition=modelViewMatrix*vec4(point,1.);
   gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`,`
  #include <fog_pars_fragment>
  varying vec3 colour;
  void main(){
   gl_FragColor=vec4(colour*.35,1.);
   ${oe}`)}le(`mackerel`,n?62:141),le(`bream`,n?41:96),le(`shark`,n?3:5);let U=ce();for(let e=0;e<(n?8:16);e++){let t=_(-44,-14),n=_(-14,2),r=e%4?_(.36,1.56):3.74,i=r*_(1.61,2.14),a=22.97*V.x,o=22.97*V.y,s=U.vertex(n-r,12.97,t,-1,1,e);U.vertex(n+r,12.97,t,1,1,e),U.vertex(n+a-i,-10,t+o,-1,0,e),U.vertex(n+a+i,-10,t+o,1,0,e),U.quad(s,s+1,s+2,s+3)}D(`Sun columns`,U.finish(new C),`
 attribute vec3 tone;
 varying vec3 uvw;
 varying float transmission;
 uniform float time;
 ${H}
 void main(){
  vec3 p=position;
  p.x+=.49*sin(time*.27+tone.z)+.24*cos(.63*time);
  vec2 opening=(entry(p)+vec2(8.,23.))*vec2(.079,.042);
  float pool=exp(-dot(opening,opening));
  float reach=length(cameraPosition-p);
  transmission=(.23+1.31*pool)*exp(-.036*(13.-p.y)-.029*max(0.,reach-14.));
  uvw=tone;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,`
 uniform float time;
 uniform float dive;
 uniform float alarm;
 uniform sampler2D field;
 varying vec3 uvw;
 varying float transmission;
 void main(){
  vec2 u=vec2(uvw.x*.19+uvw.z*.214+.016*time,uvw.y*.061+.014*time);
  vec2 v=texture2D(field,u).rg;
  float halo=1.-abs(uvw.x);
  float veil=halo*halo*smoothstep(.0,.56,uvw.y)*(.24+.76*v.r*v.g);
  float strength=transmission*veil*mix(.37,.089,dive)*(1.-.69*alarm);
  gl_FragColor=vec4(.09+.16*uvw.y,.68+.11*uvw.y,1.,strength);
 }`,!0);let W=n?720:1850;for(let e=0;e<W;e++)M.push(_(-27,27),_(-10,13),_(-55,1)),N.push(g()*6.28,g()*.72,g());let ue=M.length/3,G=a?0:n?72:168;for(let e=0;e<G;e++){let e=g()*6.28,t=_(.43,2.4);M.push(Math.sin(e)*t,_(1.7,6.8),-2.95+t*Math.cos(e)),N.push(e,-_(.21,1),g())}let K=new C;return K.setAttribute(`position`,new r(M,3)),K.setAttribute(`spark`,new r(N,3)),D(`Marine snow and bioluminescence`,K,`
 attribute vec3 spark;
 uniform float time;
 uniform float alarm;
 uniform vec3 mouth;
 varying vec4 tint;
 varying float bubble;
 ${H}
 void main(){
  vec3 p=position;
  bool reef=spark.y>1.;
  bubble=float(spark.y<0.);
  float phase=spark.x;
  if(bubble>0.){
   p.y+=time*(1.12+spark.z*1.39);
   p.x+=.115*sin(time*5.4+phase);
   p.z+=.08*cos(time*4.9+phase);
  }else if(!reef){
   p.y=mod(p.y+10.-time*(.065+.14*spark.z),23.)-10.;
   p.x+=.73*cos(time*.51+phase)+.42*sin(time*.19+position.z);
   p.z+=.52*sin(time*.37+phase);
   // Flecks spiral into the advancing pressure front. Anchored coral stays put.
   vec3 toMouth=mouth-p;
   float pull=${a?`0.`:`alarm*(1.-smoothstep(3.,16.,length(toMouth)))`};
   p+=pull*(toMouth*.46+vec3(-toMouth.y,toMouth.x,0.)*.29);
  }
  vec4 mv=modelViewMatrix*vec4(p,1.);
  float d=max(.3,-mv.z);
  float pulse=.68+.28*sin(time*1.7+phase);
  tint=reef?vec4(mix(vec3(.09,.58,1.),vec3(.11,1.,.68),spark.z),pulse):
   vec4(.58,.88,1.,.38*pulse*smoothstep(.4,3.,d));
  tint.w*=exp(-d*(reef?.057:.034))*(reef?.64-.54*alarm:1.+.36*alarm);
  if(!reef&&bubble==0.){
   // The same ray that reaches the floor lights suspended particles.
   // Fade sinking flecks on both sides of their vertical wrap.
   vec2 opening=(entry(p)+vec2(8.,23.))*vec2(.079,.042);
   float lit=exp(-dot(opening,opening));
   tint.rgb*=mix(vec3(.39,.68,.84),vec3(.85,1.,1.),lit);
   tint.w*=(.52+1.28*lit)*smoothstep(-10.,-8.6,p.y)*(1.-smoothstep(11.6,13.,p.y));
  }
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp((reef?96.:32.)*spark.y/d,reef?3.:1.3,reef?15.:5.);
  if(bubble>0.){
   tint=vec4(.55,.91,1.,.52*(1.-smoothstep(.72,2.65,time))*smoothstep(.4,1.3,d));
   gl_PointSize=clamp(-62.*spark.y/d,3.,26.);
  }
 }`,`
 varying vec4 tint;
 varying float bubble;
 void main(){
  vec2 p=gl_PointCoord-.5;
  float k=max(0.,1.-4.*dot(p,p));
  float glow=k*k*k;
  if(bubble>0.){
   float rim=1.-smoothstep(.025,.146,abs(length(p)-.33));
   float glint=1.-smoothstep(.035,.124,length(p+vec2(.17,.21)));
   glow=rim*(.48-.83*p.y)+glint*.56;
  }
  gl_FragColor=vec4(tint.rgb,tint.a*glow);
 }`,!0,!0),{tick(e,t,n,r){x.value=a?0:e,S.value=e,K.setDrawRange(0,ue+(e<2.65?G:0)),ee.value=h.clamp(t,0,1),w.value=h.clamp(n,0,1),T.value.copy(r)},dispose(){o.removeFromParent();for(let e of E)e.dispose();E.length=0,o.clear()}}}var U=e=>Math.min(1,Math.max(0,e)),W=e=>{let t=U(e);return t*t*(3-2*t)};function ue(){let e=0,t=0,n=0,r=0,i=!1,a=!1,o=100,s=100,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g={x:0,y:0,z:0,yaw:0,bite:0,danger:0,injury:0},_=()=>o<=0?`win`:s<=0?`loss`:e<8?`intro`:`fight`;function v(){return _()!==`fight`||c>0?!1:(c=.49,l++,!0)}function y(e){return _()===`fight`&&(o=Math.max(0,o-(e?8:4)),g.injury=1,!0)}function b(e){return _()!==`fight`||f>0?!1:(p=Math.sign(e)*4.7,f=.78,!0)}function x(l){e+=l,c=Math.max(0,c-l),f=Math.max(0,f-l),g.injury=Math.max(0,g.injury-l*3),h=Math.max(0,h-l*1.65);let v=_();if(v===`win`||v===`loss`){u+=l;return}if(v===`intro`){let t=W(e/8),n=Math.sin(Math.PI*W((e-3.1)/4.85));g.x=-9+9*t+3*n,g.y=-6+8*t,g.z=-56+40*t+11*n,g.yaw=-.57+.57*t+.96*n,g.bite=W((e-5.3)/1.2)*(1-W((e-6.7)/1.3));return}m=o<40?1:o<72?.5:0,d+=p*(1-Math.exp(-11*l)),p*=Math.exp(-11*l),f===0&&(d*=Math.exp(-.69*l)),d=Math.max(-6,Math.min(6,d));let y=t;t+=Math.min(l,e-8)*(1+.25*m),t>=8.75-1e-10&&(t=Math.max(0,t-8.75),n++,i=a=!1);let b=n%2==0?1:-1;if(t<4.2){let e=t/4.2;g.x=b*9*Math.sin(e*Math.PI),g.y=2+1.9*Math.sin(e*Math.PI*2),g.z=-16-6*Math.sin(e*Math.PI),g.yaw=b*.98*Math.sin(e*Math.PI*2),g.bite=.18*Math.sin(e*Math.PI),g.danger=0}else if(t<6.55){i||(i=!0,r=d);let e=W((t-4.2)/1.25),n=W((t-5.45)/1.1);g.x=r*e,g.y=2-.65*e,g.z=-16+13.8*n,g.yaw=0,g.danger=e,g.bite=e*(1-W((t-6.19)/.36))}else{let e=W((t-6.55)/2.2);g.x=r*(1-e)-b*8*Math.sin(e*Math.PI),g.y=1.35+.65*e-1.6*Math.sin(e*Math.PI),g.z=-2.2-13.8*e,g.yaw=-b*1.15*Math.sin(Math.PI*e),g.bite=0,g.danger=1-W(e*3)}if(t>=6.38&&!a)return a=!0,Math.abs(d-r)>2.35?`clear`:(s=Math.max(0,s-26),h=1,`bite`);if(y<4.2&&t>=4.2)return`roar`}return{boss:g,step:x,shoot:v,dodge:b,strike:y,status:_,skip(){e<8&&(e=8)},get data(){return{age:e,health:o,hull:s,charge:c,fired:l,over:u,player:d,red:h,dash:f,phase:t,locked:i&&!a,stress:m}}}}var{smoothstep:G,clamp:K,damp:de}=h,q=(e=0,t=0,n=0)=>new d(e,t,n);async function fe(t){let n=await e(F+`abyss/bullet.glb`,{signal:t});if(!n.ok)throw Error(`Bullet `+n.status);let r=await n.arrayBuffer();t.throwIfAborted();let{scene:i}=await new N().parseAsync(r,``),a=()=>i.traverse(e=>{e instanceof f&&(e.geometry.dispose(),(Array.isArray(e.material)?e.material:[e.material]).forEach(e=>{e.map?.dispose(),(e.map?.image)?.close?.(),e.dispose()}))});return t.aborted&&(a(),t.throwIfAborted()),t.addEventListener(`abort`,a,{once:!0}),i}async function pe(e,t,r,i){let[a,c,d]=await Promise.all([L(e,r),R(e,t),fe(e)]);e.throwIfAborted();let p=new n,h=new O(64,1,.035,104),g=new o(5937,.044),_=g.color.clone(),y=new M(68371);p.fog=g,p.background=g.color;let x=le(p,t,r),w=new l(0x9fcddd,2.1),te=new l(4297644,3.8);w.position.set(-5,9,4),te.position.set(2,4,-8);let T=new v(0xf8ecab,0,9),D=new v(0xff4821,0,10),k=new ee(0xc8faff,480,42,.42,.8,1.48);p.add(w,te,k,k.target,D,h,a.root,new s(9026252,1254201,.41)),h.add(c.root,T),T.position.set(.13,-.09,-.95);let A=new f(new S(.075,1.4,8),new E({color:0x9dfff3,transparent:!0,opacity:.8,depthWrite:!1})),N=d.clone();N.getObjectByName(`fire`).visible=!1,h.add(N),A.rotation.x=Math.PI/2,A.position.z=-.97,d.add(A);let F=[d,d.clone()].map(e=>(e.visible=!1,p.add(e),{model:e,velocity:q(),flight:0})),ne=new C,re=new Float32Array(180),ie=Array.from({length:60},()=>q(Math.random()-.5,Math.random()-.27,Math.random()-.5).multiplyScalar(5));ne.setAttribute(`position`,new j(re,3));let z=new b(ne,new m({color:0xb1ffff,size:.064,transparent:!0,depthWrite:!1,blending:2}));z.frustumCulled=!1,p.add(z),e.addEventListener(`abort`,()=>{x.dispose(),A.geometry.dispose(),A.material.dispose(),ne.dispose(),z.material.dispose(),p.clear()},{once:!0});let B=I(document.documentElement.lang),V=document.createElement(`section`);V.id=`abyss`,V.tabIndex=-1,V.dir=`ltr`;function H(e,t,n,r=``){let i=document.createElement(e);return i.className=n,i.textContent=r,t.append(i),i}let ae=H(`div`,V,`ab-scope`);H(`span`,ae,``,`REAPER LEVIATHAN`);let oe=H(`i`,ae,`ab-bar`),se=H(`i`,H(`div`,V,`ab-vitals`,`HP`),`ab-bar`),ce=H(`output`,V,`ab-depth`),U=H(`div`,V,`ab-focus`),W=H(`strong`,U,``),pe=H(`div`,V,`ab-hint`),me=H(`div`,V,`ab-aim`),he=H(`div`,V,`ab-damage`),ge=H(`div`,V,`ab-controls`);function _e(e,t,n){let r=H(`button`,e,``,t);return r.type=`button`,r.onclick=()=>{n(),V.isConnected&&V.focus({preventScroll:!0})},r}let ve=_e(ge,`‹  A`,()=>Ue(-1)),ye=_e(ge,`D  ›`,()=>Ue(1));ve.setAttribute(`aria-label`,B.move+` A`),ye.setAttribute(`aria-label`,B.move+` D`);let be=H(`div`,V,`ab-status`),xe=_e(be,B.skip,()=>J.skip()),Se=_e(be,`Ⅱ`,()=>Ve(!0));Se.setAttribute(`aria-label`,B.pause);let Ce=_e(U,B.resume,()=>{Y?Ve(!1):Be()});_e(U,B.back,()=>we());let J=ue(),Y=!1,we=()=>{},Te=!1,Ee=``,De=0,Oe=0,X=1,ke=!1,Ae=0,Z=-1,je=0,Q=new u,Me=q(),$=q(),Ne=q(),Pe=q(),Fe=q(),Ie=q(),Le=q(.045,-.11,-.94),Re=()=>Le;function ze(e){let t=e.clone(),n=q();return()=>n.copy(t).applyMatrix4(h.matrixWorldInverse)}function Be(){J=ue(),J.skip(),Te=!1,Ae=0,ke=!1,X=1,je=0,De=0,Ee=``,Q.set(0,0),U.hidden=!0;for(let e of F)e.flight=0,e.model.visible=!1}function Ve(e){J.status()!==`win`&&J.status()!==`loss`&&Y!==e&&(Y=e,Te=!1,je=0,Z>=0&&V.hasPointerCapture(Z)&&V.releasePointerCapture(Z),Z=-1,i.pause(e),Ee=``,He())}function He(){let e=Y?`pause`:J.status();if(e===Ee)return;Ee=e,V.dataset.phase=e;let t=e===`intro`,n=e===`loss`,r=e===`win`;U.hidden=e===`fight`||t,xe.hidden=!t,Se.hidden=r||n||Y,ae.hidden=se.parentElement.hidden=me.hidden=ge.hidden=e!==`fight`,U.hidden||(W.textContent=Y?B.pause:r?B.win:B.loss,Ce.textContent=Y?B.resume:B.retry,Ce.hidden=r),pe.hidden=!U.hidden,t&&(pe.textContent=B.enter)}function Ue(e){!Y&&J.dodge(e)&&i.sound(`evade`,e)}function We(e){let t=V.getBoundingClientRect();Q.set(2*(e.clientX-t.left)/t.width-1,1-2*(e.clientY-t.top)/t.height)}V.onpointermove=e=>{Y||e.pointerType!==`mouse`&&e.pointerId!==Z||We(e)},V.onpointerdown=e=>{e.target.closest(`button`)||e.button!==0||Y||J.status()!==`fight`||(e.preventDefault(),V.setPointerCapture(e.pointerId),Z=e.pointerId,We(e),Te=!0,je=.12)},V.onpointercancel=V.onlostpointercapture=V.onpointerup=e=>{e.pointerId===Z&&(Te=!1,Z=-1)},V.onkeydown=e=>{if(e.code===`KeyP`)e.preventDefault(),e.repeat||Ve(!Y);else if(!(e.target!==V||e.altKey||e.ctrlKey||e.metaKey)&&[`KeyA`,`KeyD`,`Space`,`KeyE`,`Enter`].includes(e.code)){if(e.preventDefault(),e.stopPropagation(),e.repeat)return;e.code===`KeyA`||e.code===`KeyD`?Ue(e.code===`KeyA`?-1:1):Ge()}};function Ge(){Y?Ve(!1):J.status()===`intro`?J.skip():J.status()===`fight`?je=.14:J.status()===`loss`?Be():we()}function Ke(e,t){Y||(Q.x=K(Q.x+e*1.6,-1,1),Q.y=K(Q.y+t*1.6,-1,1))}function qe(e,t,n,o){if(t!==h.aspect&&(h.aspect=t,h.fov=64+16*(1-G(t,.44,1)),h.updateProjectionMatrix()),Y){e.render(p,h);return}let s=J.step(n),{age:l,over:u,hull:d,health:f,charge:m,player:v,locked:b,red:S,dash:C,phase:ee}=J.data,E=J.boss,O=J.status(),A=O===`fight`,j=O===`win`;(j||O===`loss`)&&Ae===0&&(Ae=1,Te=!1,j&&(i.sound(`sink`),P(`abyss.win`),d===100&&P(`abyss.clean`)));let M=j?G(u,.1,3):0,I=1-G(l,0,8),L=G(l,.2,4.4),R=(O===`intro`?E.bite:E.danger)*(1-M);g.color.lerpColors(_,y,L),g.density=.044+.004*L+.004*R,w.intensity=2.1-L*1.52-.31*R,te.intensity=3.8-L*1.1+1.4*R,a.root.position.set(E.x,E.y-8*M,E.z-6*M);let V=r?0:(-.15*E.yaw+.026*Math.sin(l*2.35)+.13*Math.sin(Math.PI*E.injury))*(1-M);a.root.rotation.set(.16*I,E.yaw,V+(r?.26:1.62)*M,`YXZ`);let H=O===`loss`?1-G(u,.05,1.4):1;a.tick(l,E.danger*H,E.bite*H,ee,j?u:0);let le=r?0:S*.12;h.position.set(v+le*Math.sin(l*87),I*6+(r?0:.08*Math.sin(l*1.6))+le*Math.cos(l*64),0),$.copy(a.root.position),--$.y,$.z-=1.4,x.tick(l,L,R,$);let U=.33+.53*(1-G(t,.6,1.1));De=de(De,Math.atan2($.x-v,-$.z)*U,5.4,n),h.rotation.set(-.26*I-.15*M,-De,(r?0:.016*Math.sin(l*.9))+le*.36,`YXZ`),h.updateMatrixWorld(),Me.copy($).applyMatrix4(h.matrixWorldInverse),i.follow(Me.x,Me.z,A||O===`intro`?R:0,l),s&&i.sound(s),!ke&&l>=5.2&&(l<8&&i.sound(`roar`),ke=!0),k.position.copy(h.position),k.position.z-=1.12,k.intensity=K(3.35*h.position.distanceToSquared($),23,545)*G(l,3.25,5.25),k.target.position.copy($);let W=Math.max(0,1-(.49-m)*5),ue=!r&&O===`intro`&&l>6.32;if(c.root.visible=A||ue,c.tick(l,W,1-m/.49),N.visible=ue,ue){let e=G(l,6.32,6.79),n=G(l,7.32,7.92),r=Math.min(1,t*1.35);c.root.position.y-=.4*(1-e),N.position.set(-.205*r*(1-n)+n*.055,-.104-.47*(1-e)-.107*n,-.58+.14*n),N.scale.setScalar((.159-.104*n)*r),N.rotation.set(-.08,1.3+1.93*n,.08*(1-n),`YXZ`),N.visible=n<.985}if(ue?(T.position.set(-.12,.025,-.22),T.intensity=.33*G(l,6.32,6.78)*(1-G(l,7.32,7.92))):(T.position.set(.13,-.09,-.95),T.intensity=W*W*.57),D.position.copy($),D.position.z+=2,D.intensity=E.injury*21+R*6.4,A){if(Ke((+o.has(`arrowright`)-o.has(`arrowleft`))*n,(+o.has(`arrowup`)-o.has(`arrowdown`))*n),(Te||je>0)&&J.shoot()){i.sound(`fire`,Re),Ie.copy(Le).applyMatrix4(h.matrixWorld),Pe.set(Q.x,Q.y,.8).unproject(h).sub(h.position).normalize(),Oe=Math.max(2.4,h.position.distanceTo($)),Fe.copy(h.position).addScaledVector(Pe,Oe);let e=F.find(e=>e.flight<=0);e.velocity.subVectors(Fe,Ie).normalize(),e.model.position.copy(Ie),e.model.lookAt(Fe),e.flight=.65}je=Math.max(0,je-n)}for(let e of F){if(e.flight<=0)continue;let{model:t,velocity:r}=e,a=t.position,o=n*43;Me.subVectors($,a),Ne.copy(a).addScaledVector(r,K(Me.dot(r),0,o));let s=1.77+E.bite*.56,c=Ne.distanceTo($);A&&c<s&&J.strike(c<1.14||E.bite>.55)?(i.sound(`hit`,ze(Ne)),P(`abyss.hit`),e.flight=0,X=0,z.position.copy(Ne)):(e.flight-=n,a.addScaledVector(r,o),t.scale.setScalar(Math.min(1,.19+(.65-e.flight)*3))),t.visible=e.flight>0}if(z.visible=X<.55,z.visible&&(X+=n,z.material.opacity=1-G(X,.1,.55),ie.forEach((e,t)=>{re[t*3]=e.x*X,re[t*3+1]=e.y*X,re[t*3+2]=e.z*X}),ne.attributes.position.needsUpdate=!0),!j||u>2.65?He():Ee!==`sink`&&(Ee=`sink`,me.hidden=ge.hidden=pe.hidden=ae.hidden=Se.hidden=!0),A){oe.style.setProperty(`--v`,String(f/100)),se.style.setProperty(`--v`,String(d/100)),se.parentElement.firstChild.nodeValue!==`HP `+d&&(se.parentElement.firstChild.nodeValue=`HP `+d),me.style.left=(Q.x+1)*50+`%`,me.style.top=(1-Q.y)*50+`%`,me.classList.toggle(`ab-contact`,E.injury>.4),me.style.setProperty(`--charge`,String(1-m/.49));let e=b?`⚠  `+B.evade:E.injury>.56?B.hit:B.shoot+`   /   A · D   `+B.move;pe.textContent!==e&&(pe.textContent=e),pe.classList.toggle(`ab-alert`,b),ve.disabled!==C>0&&(ve.disabled=ye.disabled=C>0)}he.style.opacity=String(S*.74);let q=`↓  `+Math.round(15+92*G(l,0,5))+` M`;ce.textContent!==q&&(ce.textContent=q),e.render(p,h)}return{ui:V,render:qe,confirm:Ge,steer:Ke,open(t,n=!1){_.setHex(n?139315:478049),we=t,He(),V.focus({preventScroll:!0});let r=()=>Ve(!0);document.addEventListener(`visibilitychange`,()=>{document.hidden&&r()},{signal:e}),window.addEventListener(`blur`,r,{signal:e})},cancel(){Y||J.status()===`win`||J.status()===`loss`?we():Ve(!0)}}}export{pe as dive};