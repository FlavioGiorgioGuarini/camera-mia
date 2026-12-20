import{n as e}from"./scene-fetch.B0OXAw9x.js";import{$ as t,B as n,D as r,Gn as i,H as a,J as o,K as s,M as c,Nr as l,Ot as u,Pr as d,Q as f,Qt as p,Tt as m,X as h,Xt as g,Yt as _,Zt as v,_t as y,b,cr as x,d as S,en as C,er as ee,fr as te,hr as w,ht as T,kt as E,qt as D,r as O,tr as k,u as A,v as j,wr as M}from"./three.core.BdVQHfVD.js";import{t as N}from"./GLTFLoader.Bdf3x5vw.js";import{Q as P,tt as ne}from"./shared.ChthhPP9.js";import{t as F}from"./scene-glb.KR9SVSHT.js";import{r as re}from"./three.module.B7zPHYpL.js";import{t as ie}from"./abyss-words.mdN_eUPg.js";function ae(e){for(let t of e.tracks){let{times:n,values:r}=t;if(n[0]<=0||n.length<3||n[n.length-1]!==e.duration)continue;let i=t.getValueSize();t.times=new Float32Array(n.length+1),t.times.set(n,1),t.values=new Float32Array(r.length+i),t.values.set(r.subarray(r.length-i)),t.values.set(r,i)}}async function I(t,n=!1){let r=await e(P+`abyss/reaper.glb`,{signal:t});if(!r.ok)throw Error(`Reaper GLB · `+r.status);let i=await F(r,t);t.throwIfAborted();let{scene:a,animations:o}=await new N().parseAsync(i,``),s=new O(a),c=!1;function l(){c||(c=!0,t.removeEventListener(`abort`,l),a.removeFromParent(),s.stopAllAction(),s.uncacheRoot(a),a.traverse(e=>{if(e instanceof u){e instanceof x&&e.skeleton.dispose(),e.geometry.dispose();for(let t of[e.material].flat()){for(let e of new Set(Object.values(t)))e instanceof w&&(e.dispose(),e.image?.close?.());t.dispose()}}}))}try{t.throwIfAborted();let e=a.getObjectByName(`ReaperAnchor`),r=a.getObjectByName(`Reaper_Leviathan_geo`);if(!(r instanceof x)||!e||!o[0]||!Number.isInteger(e.userData.nose))throw Error(`Reaper · rig`);let i=e.userData.nose,u=new d;a.name=`Reaper Leviathan`,r.castShadow=r.receiveShadow=!0,r.frustumCulled=!1;let f=r.material;f.map&&(f.map.anisotropy=4),ae(o[0]),s.clipAction(o[0]).play(),s.setTime(0),a.updateMatrixWorld(!0);let p=new C,h=[],g=e=>{let t=r.skeleton.getBoneByName(e);if(!t?.parent)throw Error(`Reaper · `+e);let n=t.parent.getWorldQuaternion(new C).invert(),i=new d(1,0,0).applyQuaternion(n),a=new d(0,1,0).applyQuaternion(n),o=new d(0,0,1).applyQuaternion(n);return h.push({bone:t,rest:t.quaternion.clone()}),(e,n,r=0)=>{e&&t.quaternion.premultiply(p.setFromAxisAngle(i,e)),n&&t.quaternion.premultiply(p.setFromAxisAngle(a,n)),r&&t.quaternion.premultiply(p.setFromAxisAngle(o,r))}},_=[`spine1`,`spline1p5`,`Spine2`,`spine3`,`tail_midBase`,`tail_midMid`,`tail_midEnd`],v=_.map(e=>{let t=r.skeleton.getBoneByName(e);if(!t)throw Error(`Reaper · `+e);return t.getWorldPosition(new d)}),y=0,b=v.map((e,t)=>y+=t?e.distanceTo(v[t-1]):0),S=_.map((e,t)=>({turn:g(e),u:b[t]/y})),ee=g(`neck`),te=g(`head`),w=g(`jaw`),T=g(`throat`),E=[`Left`,`Right`].map((e,t)=>{let n=e.toLowerCase(),r=`fing`+e+`_mid`;return{sign:t?-1:1,shoulder:g(`shoulder_`+n),hand:g(`hand`+e+`_mid`),base:g(r+`Base`),end:g(r+`Mid`),fin:g(`fin_`+n+`Anal`),fluke:g(`tail_`+n+`End`)}}),D=[{sign:1,up:1,base:g(`LT_mandable`),end:g(`LT_mandable1`)},{sign:-1,up:1,base:g(`RT_mandable`),end:g(`RT_mandable1`)},{sign:1,up:-1,base:g(`LB_mandable`),end:g(`LB_mandable1`)},{sign:-1,up:-1,base:g(`LB_mandable6`),end:g(`LB_mandable1_1`)}],{clamp:O,smoothstep:k}=m,A=-1/0,j=(t,o,l,d=0,p=0)=>{if(c)return;let m=p>=2.4;if(m&&Math.abs(t-p-A)<1e-8)return;A=m?t-p:-1/0;let g=O(p/2.4,0,1),_=(t-p+2.4*g*(1-g*g*(1-.5*g)))*(n?.48:1),v=1-k(p,0,1.8),y=v*(n?.24:1),b=O(o,0,1)*v,x=O(l,0,1)*v;for(let{bone:e,rest:t}of h)e.quaternion.copy(t);s.setTime(_);for(let{bone:e,rest:t}of h)t.copy(e.quaternion);let C=2.35*_,j=Math.sin(2.8*_)*y,M=n?0:Math.sin(13*_)*b,N=n?0:2*Math.PI,P=C;for(let{turn:e,u:t}of S){let r=(1-k(p,.6*t,1.8+.6*t))*(n?.24:1);P=C+N*k(d-.44*t,4.2,7.76)-5.65*t;let i=(1+.55*b)*Math.sin(P)*r;e((.012+.036*t)*Math.sin(P+.6)*r,(.042+.135*t)*i,.022*i)}for(let e of E){let t=e.sign,n=C+.35*t,r=Math.sin(n)*y,i=b*y;e.shoulder(.075*r,t*.32*i,t*(.08*r-.12*i)),e.hand(0,t*.29*i,t*.115*Math.sin(n-.48)*y),e.base(0,t*.18*i,t*.14*Math.sin(n-.91)*y),e.end(0,t*.09*i,t*.19*Math.sin(n-1.42)*y),e.fin(.15*Math.sin(P+2)*y,t*.18*r,t*.09*j),e.fluke(.13*r,.14*Math.sin(P+.6)*y,t*.13*Math.cos(P)*y)}ee(-.12*x,.044*Math.sin(C)*(1-b)*y,.03*Math.sin(_)*y),te(-.11*x+.014*j,.019*M,.07*b*Math.sin(3*_)*y),T(.12*Math.sin(2.8*_-.62)*y+.26*x,0),w(.046*(1+j)+.57*x+.076*(1-v),0);for(let e of D){let t=(.5+.5*j)*.085+(.04+.11*x)*b+.8*x,n=e.sign*e.up*t;e.base(-e.up*.095*x,e.sign*(.22*t+.014*M),n*.43),e.end(-e.up*.19*x,e.sign*(.91*t+.027*M),-n*.74)}f.emissiveIntensity=.2+v*(2.9+j*.35)+b*3.2+x*4.6,a.updateMatrixWorld(!0),r.getVertexPosition(i,u).applyMatrix4(r.matrixWorld),e.position.sub(a.worldToLocal(u))};return j(0,0,0),t.addEventListener(`abort`,l,{once:!0}),{root:a,tick:j,dispose:l}}catch(e){throw l(),e}}async function L(t,n=!1){let r=await e(P+`abyss/rifle.glb`,{signal:t});if(!r.ok)throw Error(`Rifle `+r.status);let i=await F(r,t);t.throwIfAborted();let a=new N;n&&a.register(e=>(e.textureLoader instanceof h&&e.textureLoader.setOptions({premultiplyAlpha:`none`,resizeWidth:768,resizeHeight:768,resizeQuality:`high`}),{name:`CM_rifle_texture_budget`}));let{scene:o}=await a.parseAsync(i,``),c=new s;c.name=`AbyssRifle`,c.add(o),o.rotation.y=Math.PI;let l=new Set,d=new Set;o.traverse(e=>{if(e instanceof u){d.add(e.geometry);for(let t of Array.isArray(e.material)?e.material:[e.material])l.add(t)}});let f=[...l].filter(e=>e.emissiveMap||e.name===`Emitter`).map(e=>({material:e,power:e.emissiveIntensity})),p=!1;function g(){if(p)return;p=!0,t.removeEventListener(`abort`,g),c.removeFromParent();let e=new Set;for(let t of l){for(let n of Object.values(t))n instanceof w&&e.add(n);t.dispose()}for(let t of e)t.dispose(),typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap&&t.image.close();for(let e of d)e.dispose();c.clear()}t.aborted&&(g(),t.throwIfAborted()),t.addEventListener(`abort`,g,{once:!0});function _(e,t,n){if(p)return;let r=c.parent instanceof D?c.parent.aspect:16/9,i=m.clamp((1-r)*2,0,1),a=m.clamp((r-1)*9/7,0,1),o=Math.sin(e*1.94)*(1-.8*n),s=Math.sin(e*1.21)*(1-.8*n);c.scale.setScalar(.058-.014*i+.01*a),c.position.set(.066-.034*i+.067*a+.002*s-.005*n,-.139+.011*i-.011*a+.0028*o+.005*t+.007*n,-.385+.015*i-.035*a+.027*t-.008*n),c.rotation.set(.091+.013*i-.014*a+.003*o+.061*t+.012*n,.106-.054*i+.084*a+.002*s-.012*t-.009*n,-.06+.01*i-.006*a-.006*s+.046*t+.024*n,`YXZ`);for(let{material:e,power:r}of f)e.emissiveIntensity=r*(1+.7*n+.38*t)}return _(0,0,0),{root:c,tick:_,dispose:g}}function R(e,t,n){let r=[];for(let i=0;i<e.length;i+=4){let a=e[i+1],o=Math.sign(t[i+2]);r.length=0;for(let a=i-12;a>=0;a-=12){let s=.5*o*(e[i]-e[a])/n,c=Math.abs(Math.sin(s)),l=(e[i+2]-e[a+2])*Math.cos(s),u=(1.39*n+o*(e[i+2]+e[a+2]))*c,d=Math.sqrt(l*l+u*u)-.61*n*c,f=.37*(t[i]+t[a]);if(d>=f)continue;let p=1.5*Math.abs(Math.sin(1.78*s))+.24*Math.abs(Math.sin(2.7*s+.5*(e[i+3]-e[a+3]))),m=Math.sqrt(f*f-d*d)+p;r.push(e[a+1]-m,e[a+1]+m)}let s=a,c=a;for(let e=0;e<r.length;e+=2)for(let e=0;e<r.length;e+=2)s>r[e]&&s<r[e+1]&&(s=r[e]),c>r[e]&&c<r[e+1]&&(c=r[e+1]);e[i+1]=a-s<c-a?s:c}}function z(e,t){let n=e?128:256,a=new Uint8Array(n*n*4),o=Array.from({length:36},()=>[.12+.76*t(),.12+.76*t()]),{sin:s,cos:c,PI:l}=Math;for(let e=0;e<n;e++)for(let r=0;r<n;r++){let i=r/n*l*2,u=e/n*l*2,d=(e*n+r)*4,f=s(2*i+u+.7*s(4*u)),p=c(3*u-i+.9*c(3*i));a[d]=128+64*f+36*s(4*i-3*u+p)+25*c(6*u+5*i),a[d+1]=128+66*p+37*c(2*i+5*u+f)+22*s(7*i-6*u),a[d+2]=128+47*s(3*i+2*u+2*p)+32*c(4*u-5*i+f)+18*s(12*i+9*u)+28*(t()-.5);let m=r/n*6,h=e/n*6,g=8,_=8;for(let e=Math.floor(h)-1;e<=Math.floor(h)+1;e++)for(let t=Math.floor(m)-1;t<=Math.floor(m)+1;t++){let[n,r]=o[(e+6)%6*6+(t+6)%6],i=(m-t-n)**2+(h-e-r)**2;i<g?(_=g,g=i):i<_&&(_=i)}a[d+3]=255*Math.exp(-20*(Math.sqrt(_)-Math.sqrt(g)))}let u=new r(a,n,n);return u.wrapS=u.wrapT=i,u.minFilter=y,u.magFilter=T,u.generateMipmaps=!0,u.needsUpdate=!0,u}var B=Math.sqrt(1.333**2*122-25-16),V=new l(5/B,-4/B),oe=`
const vec2 slope=vec2(${V.x.toFixed(7)},${V.y.toFixed(7)});
vec2 entry(vec3 p){
 return p.xz-(13.-p.y)*slope;
}
`,se=`
uniform float dive,alarm;
vec3 deepTint(vec3 direction){
 vec2 p=(direction.xy-vec2(-.14,.24))*vec2(1.37,1.56);
 float beam=max(0.,1.-dot(p,p))*max(0.,-direction.z);
 float pool=beam*beam*(1.-.52*alarm);
 return mix(vec3(1.),vec3(.49,.53,.61)+vec3(.36,1.02,.92)*pool,dive);
}
`,ce=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
 #ifdef USE_FOG
  gl_FragColor.rgb+=fogColor*fogFactor*(deepTint(normalize(waterRay))-1.);
 #endif
}`,le=`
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
`;function H(){let e=[],t=[],r=[];function i(t,n,i,a,o,s){return r.push(a,o,s),e.push(t,n,i),e.length/3-1}function a(e,n,r,i){t.push(e,n,r,r,n,i)}function o(i){return i.setAttribute(`position`,new n(e,3)),i.setAttribute(`tone`,new n(r,3)),i.setIndex(t),i.computeVertexNormals(),i}return{vertex:i,quad:a,tri:t,finish:o}}function U(e,r,i=!1){let a=new s;a.name=`Pelagic rift`,e.add(a);let{sin:o,cos:c,PI:l}=Math,p=283034,h=()=>(p=Math.imul(p,1664525)+0x3c6ef35f>>>0)/4294967296,g=(e,t)=>e+(t-e)*h(),y=z(r,h),b={value:0},x={value:0},C={value:0},ee={value:0},te={value:new d},w=[y];function T(e,n,r,i,o=!1,s=!1){i.includes(`#include <fog_fragment>`)&&(r=`varying vec3 waterRay;
`+r.replace(`#include <fog_vertex>`,`#include <fog_vertex>
 waterRay=mvPosition.xyz*mat3(viewMatrix);`),i=se+`varying vec3 waterRay;
`+i);let c=new k({vertexShader:r,fragmentShader:i,uniforms:{...M.clone(re.fog),time:n instanceof t?x:b,dive:C,alarm:ee,mouth:te,field:{value:y}},fog:!o,side:2,transparent:o,depthWrite:!o,blending:o?2:1}),l=s?new v(n,c):new u(n,c);return l.name=e,l.frustumCulled=!1,c.forceSinglePass=!0,a.add(l),w.push(n,c),l}let E=T(`Surface`,new _(2,2),`
 varying vec3 waterRay;
 void main(){
  vec2 focal=vec2(projectionMatrix[0].x,projectionMatrix[1].y);
  waterRay=vec3((position.xy+projectionMatrix[2].xy)/focal,-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,.99999,1.);
 }`,`
 uniform vec3 fogColor;
 uniform float fogDensity;
 varying vec3 waterRay;
 ${se}
 ${le}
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
 }`);E.renderOrder=90,E.material.depthWrite=!1;let D=H(),O=H(),A=[],j=[],N=[];function P(e,t,n){j.push(e,t,n),N.push(h()*6.28,g(1.1,2.1),h())}let ne=(e,t)=>-10+.38*o(e*.52+t*.13)+.18*c(t*1.6)+.42*c(e*.21-t*.34),F=r?30:62,ie=r?30:60;for(let e=0;e<=ie;e++)for(let t=0;t<=F;t++){let n=(t/F-.5)*96,r=8-69*e/ie,i=D.vertex(n,ne(n,r),r,.82,.16,0);t&&e&&D.quad(i-F-2,i-F-1,i-1,i)}function ae(e,t,n,i,a,s=!1){let u=s?r?9:14:7,d=s?7:4,f=h()*4,p=g(-.36,.36)*i,m=g(-.18,.18),_=g(.43,.88),v=0;for(let r=0;r<=d;r++){let s=r/d,h=r===d?.016:(1-s*s)**.23*(.98+.08*o(s*19+f)),y=0;for(let r=0;r<u;r++){let d=2*l*r/u+f+.04*o(s*11),v=h*i*(1+.085*o(3*d+f)+.127*c(4*d+s*3)+g(-.057,.057)),b=v*c(d),x=v*o(d),S=D.vertex(e+b+s*p,t+s*a+b*m*s+g(-.034,.034)*a*h,n+x*.86,_*(.31+.69*s),.52+.44*s,0);r===0&&(y=S)}if(r)for(let e=0;e<u;e++){let t=(e+1)%u;D.quad(v+e,y+e,v+t,y+t)}v=y}for(let e=1;e<u-1;e++)D.tri.push(v,v+e+1,v+e)}function I(e,t,n,r,i){let a=h()*6.28,s=g(-.22,.22),u=i?.053:g(.052,.15),d=i?4:9,f=h(),p=0;for(let m=0;m<=d;m++){let h=m/d,g=a+h*3.4,_=e+r*(s*h+.068*o(h*6+a)*h),v=n+.063*r*c(g)*h,y=u*(.1+.9*o(h*l*.97)),b=c(g)*y,x=o(g)*y,S=O.vertex(_-b,t+r*h,v-x,h,f,+!!i);O.vertex(_+b,t+r*h,v+x,h,f,+!!i),A.push(r*h*h,r*h*h),m&&O.quad(p,p+1,S,S+1),p=S}}for(let e of[-1,1])for(let t=0;t<13;t++){let n=-8-t*4.25,i=e*(21.9+3.1*o(t*.7+e*.8)+h()*2),a=g(3.1,5.1),s=7.6+4.4*c(t*.81+e)+g(0,4);ae(i,-12,n,a,s,!0),ae(i+e*4,-12,n-2.5,a+1,s*1.27,!0);for(let t=0;t<(r?4:8);t++){let a=i-e*g(1.1,5.3),o=n+g(-2.9,2.9),s=g(.39,2.3),c=ne(a,o)-s*.48,l=s*g(.87,2.06);if(ae(a,c,o,s,l),t%2==0)for(let e=0;e<(r?5:12);e++){let e=a+g(-.58,.58),t=o+g(-.51,.51),n=c+l*.76;I(e,n,t,g(.43,1.52),!0),P(e,n+g(.45,1.04),t)}}let l=e*(t<3?g(9.8,12.7):g(15.8,18.3));for(let e=0;e<(r?9:22);e++){let e=l+g(-1.6,1.6),t=n+g(-2.7,2.7);I(e,ne(e,t)-.27,t,g(1.35,8.2),!1)}}for(let e=0;e<(r?85:245);e++){let e=g(-15,15),t=g(-55,2),n=.085+h()**3*.62;ae(e,ne(e,t)-.66*n,t,n,n*g(.85,1.64))}T(`Basalt shelves`,D.finish(new S),`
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
 ${le}
 ${oe}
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
  ${ce}`);let L=O.finish(new S);L.setAttribute(`flex`,new n(A,1)),T(`Laminaria and glass sponges`,L,`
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
  ${ce}`);function B(e,n){let r=e===`shark`,a=e===`bream`,s=a?.174:r?.078:.087,u=H(),d=r?12:6,p=r?[[.5,.04],[.46,.36],[.36,.71],[.21,.97],[.08,1],[-.13,.77],[-.26,.46],[-.37,.185],[-.44,.14]]:[[.5,.02],[.41,.57],[.21,.96],[-.06,.96],[-.31,.24],[-.39,.18]],m=0;for(let[e,t]of p){let n=0;for(let i=0;i<d;i++){let a=2*l*i/d,f=u.vertex(e,o(a)*t*s,c(a)*t*(r?.086:.056),.5-.5*o(a),0,0);i||(n=f)}if(e!==.5)for(let e=0;e<d;e++){let t=(e+1)%d;u.quad(m+e,n+e,m+t,n+t)}m=n}function _(e,t,n,r=.34){u.tri.push(u.vertex(...e,r,1,0),u.vertex(...t,r,1,0),u.vertex(...n,r,1,0))}_([.104,s*.8,0],[-.044,s*(r?2.45:1.43),0],[-.145,s*.58,0]),r&&_([-.24,.025,0],[-.312,.067,0],[-.331,.012,0]);for(let e of[-1,1])if(_([.27,-.015,.043*e],[r?-.012:.046,-s*.91,(r?.269:.112)*e],[.095,-.031,.04*e],.61),r){_([-.11,-.028,.04*e],[-.228,-.066,.099*e],[-.19,-.028,.026*e]);for(let t=0;t<5;t++){let n=.305-t*.014,r=(.072+t*.0022)*e;_([n,.015,r],[n-.009,-.029,r],[n-.005,.014,r],-.7)}_([.395,.008,.055*e],[.377,.003,.055*e],[.384,.016,.055*e],-.86)}let v=[-.41,0,0],y=[-.506,.011,0];_([-.354,s*.2,0],[r?-.625:-.56,r?.185:.111,0],v),_(v,[r?-.625:-.56,r?.185:.111,0],y),_([-.354,-s*.2,0],[r?-.544:-.56,-.11,0],v),_(v,[r?-.544:-.56,-.11,0],y);let b=u.finish(new t),x=[],S=[],C=[];b.instanceCount=n;for(let e=0;e<n;e++){let t=e%3,n=t===1?-1:1,i=r?[-22,-29.5,-37.5,-40,-46][e]:-(19+10*t+(a?7:0)),o=r?[7.7,-3,3.2,9,3.6][e]:(a?[-5.46,7.8,-4.1]:[5,4.12,-6.1])[t];x.push((t-1)*(r?3.5:6),o,i,r?12:8.6);let s=h(),c=Math.sqrt(Math.max(.01,1-(2*s-1)**2));S.push(r?0:(s-.5)*8,r?0:g(-1.28,1.28)*c,r?0:g(-1.9,1.9)*c,h()*6.28),C.push(r?g(3.75,5.25):g(.29,a?.7:.55),r?e*2.71+.28:t*2.7+ +!!a,n*(r?.126:.208),r?1:g(.7,1.15))}r||R(S,C,x[3]);for(let[e,t]of Object.entries({route:x,offset:S,size:C}))b.setAttribute(e,new f(new Float32Array(t),4));T(e,b,`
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
   float clockTime=${i?`time*.32`:`time`};
   float dir=sign(size.z);
   float a=clockTime*size.z+size.y+dir*offset.x/route.w;
   float sa=sin(a),ca=cos(a),heave=2.7*a+offset.w;
   float rx=route.w+dir*offset.z,rz=.39*route.w+dir*offset.z;
   vec3 path=route.xyz+vec3(rx*sa,offset.y+.75*cos(1.78*a)+.12*sin(heave),rz*ca);
   vec3 tangent=vec3(rx*ca,-1.335*sin(1.78*a)+.324*cos(heave),-rz*sa)*dir;
   vec3 away=path-mouth;
   float flee=(1.-smoothstep(6.,17.,length(away)))*alarm*${i?`.06`:r?`.16`:`1.`};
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
   vec3 albedo=mix(${r?`vec3(.001,.008,.017),vec3(.024,.068,.084)`:a?`vec3(.005,.046,.069),vec3(.06,.274,.197)`:`vec3(.003,.051,.096),vec3(.17,.33,.41)`},tone.x);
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
   ${ce}`)}B(`mackerel`,r?62:141),B(`bream`,r?41:96),B(`shark`,r?3:5);let U=H();for(let e=0;e<(r?8:16);e++){let t=g(-44,-14),n=g(-14,2),r=e%4?g(.36,1.56):3.74,i=r*g(1.61,2.14),a=22.97*V.x,o=22.97*V.y,s=U.vertex(n-r,12.97,t,-1,1,e);U.vertex(n+r,12.97,t,1,1,e),U.vertex(n+a-i,-10,t+o,-1,0,e),U.vertex(n+a+i,-10,t+o,1,0,e),U.quad(s,s+1,s+2,s+3)}T(`Sun columns`,U.finish(new S),`
 attribute vec3 tone;
 varying vec3 uvw;
 varying float transmission;
 uniform float time;
 ${oe}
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
 }`,!0);let ue=r?720:1850;for(let e=0;e<ue;e++)j.push(g(-27,27),g(-10,13),g(-55,1)),N.push(h()*6.28,h()*.72,h());let W=j.length/3,G=i?0:r?72:168;for(let e=0;e<G;e++){let e=h()*6.28,t=g(.43,2.4);j.push(Math.sin(e)*t,g(1.7,6.8),-2.95+t*Math.cos(e)),N.push(e,-g(.21,1),h())}let de=new S;return de.setAttribute(`position`,new n(j,3)),de.setAttribute(`spark`,new n(N,3)),T(`Marine snow and bioluminescence`,de,`
 attribute vec3 spark;
 uniform float time;
 uniform float alarm;
 uniform vec3 mouth;
 varying vec4 tint;
 varying float bubble;
 ${oe}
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
   float pull=${i?`0.`:`alarm*(1.-smoothstep(3.,16.,length(toMouth)))`};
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
 }`,!0,!0),{tick(e,t,n,r){b.value=i?0:e,x.value=e,de.setDrawRange(0,W+(e<2.65?G:0)),C.value=m.clamp(t,0,1),ee.value=m.clamp(n,0,1),te.value.copy(r)},dispose(){a.removeFromParent();for(let e of w)e.dispose();w.length=0,a.clear()}}}var ue=e=>Math.min(1,Math.max(0,e)),W=e=>{let t=ue(e);return t*t*(3-2*t)};function G(e=!1){let t=0,n=0,r=0,i=0,a=!1,o=!1,s=100,c=100,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_={x:0,y:0,z:0,yaw:0,bite:0,danger:0,injury:0},v=()=>s<=0?`win`:c<=0?`loss`:t<8?`intro`:`fight`;function y(){return v()!==`fight`||l>0?!1:(l=.49,u++,!0)}function b(e){return v()===`fight`&&(s=Math.max(0,s-(e?8:4)),_.injury=1,!0)}function x(e){return v()!==`fight`||p>0?!1:(m=Math.sign(e)*4.7,p=.78,!0)}function S(u){t+=u,l=Math.max(0,l-u),p=Math.max(0,p-u),_.injury=Math.max(0,_.injury-u*3),g=Math.max(0,g-u*1.65);let y=v();if(y===`win`||y===`loss`){d+=u;return}if(y===`intro`){let e=W(t/8),n=Math.sin(Math.PI*W((t-3.1)/4.85));_.x=-9+9*e+3*n,_.y=-6+8*e,_.z=-56+40*e+11*n,_.yaw=-.57+.57*e+.96*n,_.bite=W((t-5.3)/1.2)*(1-W((t-6.7)/1.3));return}h=s<40?1:s<72?.5:0,f+=m*(1-Math.exp(-11*u)),m*=Math.exp(-11*u),p===0&&(f*=Math.exp(-.69*u)),f=Math.max(-6,Math.min(6,f));let b=n;n+=Math.min(u,t-8)*(1+.25*h),n>=8.75-1e-10&&(n=Math.max(0,n-8.75),r++,a=o=!1);let x=r%2==0?1:-1;if(n<4.2){let e=n/4.2;_.x=x*9*Math.sin(e*Math.PI),_.y=2+1.9*Math.sin(e*Math.PI*2),_.z=-16-6*Math.sin(e*Math.PI);let t=e<.25?W(4*e):e>.75?-W(4*(1-e)):Math.sin(e*Math.PI*2);_.yaw=x*.98*t,_.bite=.18*Math.sin(e*Math.PI),_.danger=0}else if(n<6.55){a||(a=!0,i=f);let t=W((n-4.2)/1.25),r=W((n-5.45)/1.1);_.x=i*t,_.y=2-.65*t,_.z=-16+13.8*r,_.yaw=e||t===1?0:W(2*t)*Math.atan2(i-_.x,-_.z),_.danger=t,_.bite=t*(1-W((n-6.19)/.36))}else{let e=W((n-6.55)/2.2);_.x=i*(1-e)-x*8*Math.sin(e*Math.PI),_.y=1.35+.65*e-1.6*Math.sin(e*Math.PI),_.z=-2.2-13.8*e,_.yaw=-x*1.15*Math.sin(Math.PI*e),_.bite=0,_.danger=1-W(e*3)}if(n>=6.38&&!o)return o=!0,Math.abs(f-i)>2.35?`clear`:(c=Math.max(0,c-26),g=1,`bite`);if(b<4.2&&n>=4.2)return`roar`}return{boss:_,step:S,shoot:y,dodge:x,strike:b,status:v,skip(){t<8&&(t=8)},get data(){return{age:t,health:s,hull:c,charge:l,fired:u,over:d,player:f,red:g,dash:p,phase:n,locked:a&&!o,stress:h}}}}function de(e,t,n,r,i){let a,o=()=>a?.(!0);return t.addEventListener(`abort`,o,{once:!0}),e.addEventListener(`pointermove`,e=>{!a&&e.pointerType===`mouse`&&n()&&r(e)},{signal:t}),e.addEventListener(`pointerdown`,t=>{if(t.button!==0||a||!n()||t.target.closest(`button`))return;t.preventDefault();let s=t.pointerId,c=t.target,l=new AbortController,u={signal:l.signal,capture:!0};try{e.setPointerCapture(s)}catch{}a=t=>{a=void 0,l.abort(),t&&i(0),e.hasPointerCapture?.(s)&&e.releasePointerCapture(s)};let d=e=>{e.pointerId===s&&a?.(e.type!==`pointerup`)};if(window.addEventListener(`pointerup`,d,u),window.addEventListener(`pointercancel`,d,u),e.addEventListener(`lostpointercapture`,d,u),window.addEventListener(`pointermove`,e=>{e.pointerId===s&&(e.pointerType===`mouse`&&!(e.buttons&1)?o():r(e))},u),window.addEventListener(`pointerout`,t=>{t.pointerId===s&&!t.relatedTarget&&!e.hasPointerCapture?.(s)&&o()},u),t.pointerType===`touch`){let e=e=>{Array.from(e.touches).some(e=>e.target===c)||a?.(e.type===`touchcancel`)};window.addEventListener(`touchend`,e,u),window.addEventListener(`touchcancel`,e,u)}window.addEventListener(`orientationchange`,o,u),r(t),i(.12)},{signal:t}),{held:()=>!!a,cancel:o}}var{smoothstep:K,clamp:fe,damp:pe}=m,q=(e=0,t=0,n=0)=>new d(e,t,n);async function me(t){let n=await e(P+`abyss/bullet.glb`,{signal:t});if(!n.ok)throw Error(`Bullet `+n.status);let r=await n.arrayBuffer();t.throwIfAborted();let{scene:i}=await new N().parseAsync(r,``),a=()=>i.traverse(e=>{e instanceof u&&(e.geometry.dispose(),(Array.isArray(e.material)?e.material:[e.material]).forEach(e=>{e.map?.dispose(),(e.map?.image)?.close?.(),e.dispose()}))});return t.aborted&&(a(),t.throwIfAborted()),t.addEventListener(`abort`,a,{once:!0}),i}async function he(e,t,n,r){let[i,s,d]=await Promise.all([I(e,n),L(e,t),me(e)]);e.throwIfAborted();let f=new ee,m=new D(64,1,.035,104),h=new a(5937,.044),_=h.color.clone(),y=new j(68371);f.fog=h,f.background=h.color;let x=U(f,t,n),C=new c(0x9fcddd,2.1),w=new c(4297644,3.8);C.position.set(-5,9,4),w.position.set(2,4,-8);let T=new g(0xf8ecab,0,9),O=new g(0xff4821,0,10),k=new te(0xc8faff,480,42,.42,.8,1.48);f.add(C,w,k,k.target,O,m,i.root,new o(9026252,1254201,.41)),m.add(s.root,T),T.position.set(.13,-.09,-.95);let M=new u(new b(.075,1.4,8),new E({color:0x9dfff3,transparent:!0,opacity:.8,depthWrite:!1})),N=d.clone();N.getObjectByName(`fire`).visible=!1,m.add(N),M.rotation.x=Math.PI/2,M.position.z=-.97,d.add(M);let P=[d,d.clone()].map(e=>(e.visible=!1,f.add(e),{model:e,velocity:q(),flight:0})),F=new S,re=new Float32Array(180),ae=Array.from({length:60},()=>q(Math.random()-.5,Math.random()-.27,Math.random()-.5).multiplyScalar(5));F.setAttribute(`position`,new A(re,3));let R=new v(F,new p({color:0xb1ffff,size:.064,transparent:!0,depthWrite:!1,blending:2}));R.frustumCulled=!1,f.add(R),e.addEventListener(`abort`,()=>{x.dispose(),M.geometry.dispose(),M.material.dispose(),F.dispose(),R.material.dispose(),f.clear()},{once:!0});let z=ie(document.documentElement.lang),B=document.createElement(`section`);B.id=`abyss`,B.tabIndex=-1,B.dir=`ltr`;function V(e,t,n,r=``){let i=document.createElement(e);return i.className=n,i.textContent=r,t.append(i),i}let oe=V(`div`,B,`ab-scope`);V(`span`,oe,``,`REAPER LEVIATHAN`);let se=V(`i`,oe,`ab-bar`),ce=V(`i`,V(`div`,B,`ab-vitals`,`HP`),`ab-bar`),le=V(`output`,B,`ab-depth`),H=V(`div`,B,`ab-focus`),ue=V(`strong`,H,``),W=V(`div`,B,`ab-hint`),he=V(`div`,B,`ab-aim`),ge=V(`div`,B,`ab-damage`),_e=V(`div`,B,`ab-controls`);function ve(e,t,n){let r=V(`button`,e,``,t);return r.type=`button`,r.onclick=()=>{n(),B.isConnected&&B.focus({preventScroll:!0})},r}let ye=ve(_e,`‹  A`,()=>He(-1)),be=ve(_e,`D  ›`,()=>He(1));ye.setAttribute(`aria-label`,z.move+` A`),be.setAttribute(`aria-label`,z.move+` D`);let xe=V(`div`,B,`ab-status`),Se=ve(xe,z.skip,()=>J.skip()),Ce=ve(xe,`Ⅱ`,()=>Be(!0));Ce.setAttribute(`aria-label`,z.pause);let we=ve(H,z.resume,()=>{Y?Be(!1):ze()});ve(H,z.back,()=>Te());let J=G(n),Y=!1,Te=()=>{},Ee=``,De=0,Oe=0,X=1,ke=!1,Ae=0,Z=0,Q=new l,je=q(),$=q(),Me=q(),Ne=q(),Pe=q(),Fe=q(),Ie=q(.045,-.11,-.94),Le=()=>Ie;function Re(e){let t=e.clone(),n=q();return()=>n.copy(t).applyMatrix4(m.matrixWorldInverse)}function ze(){We.cancel(),J=G(n),J.skip(),Ae=0,ke=!1,X=1,Z=0,De=0,Ee=``,Q.set(0,0),H.hidden=!0;for(let e of P)e.flight=0,e.model.visible=!1}function Be(e){J.status()!==`win`&&J.status()!==`loss`&&Y!==e&&(Y=e,We.cancel(),Z=0,r.pause(e),Ee=``,Ve())}function Ve(){let e=Y?`pause`:J.status();if(e===Ee)return;Ee=e,B.dataset.phase=e;let t=e===`intro`,n=e===`loss`,r=e===`win`;H.hidden=e===`fight`||t,Se.hidden=!t,Ce.hidden=r||n||Y,oe.hidden=ce.parentElement.hidden=he.hidden=_e.hidden=e!==`fight`,H.hidden||(ue.textContent=Y?z.pause:r?z.win:z.loss,we.textContent=Y?z.resume:z.retry,we.hidden=r),W.hidden=!H.hidden,t&&(W.textContent=z.enter)}function He(e){!Y&&J.dodge(e)&&r.sound(`evade`,e)}function Ue(e){let t=B.getBoundingClientRect();t.width&&t.height&&Q.set(fe(2*(e.clientX-t.left)/t.width-1,-1,1),fe(1-2*(e.clientY-t.top)/t.height,-1,1))}let We=de(B,e,()=>!Y&&J.status()===`fight`,Ue,e=>{Z=e});B.onkeydown=e=>{if(e.code===`KeyP`)e.preventDefault(),e.repeat||Be(!Y);else if(!(e.target!==B||e.altKey||e.ctrlKey||e.metaKey)&&[`KeyA`,`KeyD`,`Space`,`KeyE`,`Enter`].includes(e.code)){if(e.preventDefault(),e.stopPropagation(),e.repeat)return;e.code===`KeyA`||e.code===`KeyD`?He(e.code===`KeyA`?-1:1):Ge()}};function Ge(){Y?Be(!1):J.status()===`intro`?J.skip():J.status()===`fight`?Z=.14:J.status()===`loss`?ze():Te()}function Ke(e,t){Y||(Q.x=fe(Q.x+e*1.6,-1,1),Q.y=fe(Q.y+t*1.6,-1,1))}function qe(e,t,a,o){if(t!==m.aspect&&(m.aspect=t,m.fov=64+16*(1-K(t,.44,1)),m.updateProjectionMatrix()),Y){e.render(f,m);return}let c=J.step(a),{age:l,over:u,hull:d,health:p,charge:g,player:v,locked:b,red:S,dash:ee,phase:te}=J.data,E=J.boss,D=J.status(),A=D===`fight`,j=D===`win`;(j||D===`loss`)&&Ae===0&&(Ae=1,We.cancel(),Z=0,j&&(r.sound(`sink`),ne(`abyss.win`),d===100&&ne(`abyss.clean`)));let M=j?K(u,.1,3):0,ie=1-K(l,0,8),I=K(l,.2,4.4),L=(D===`intro`?E.bite:E.danger)*(1-M);h.color.lerpColors(_,y,I),h.density=.044+.004*I+.004*L,C.intensity=2.1-I*1.52-.31*L,w.intensity=3.8-I*1.1+1.4*L,i.root.position.set(E.x,E.y-8*M,E.z-6*M);let B=n?0:(-.15*E.yaw+.026*Math.sin(l*2.35)+.13*Math.sin(Math.PI*E.injury))*(1-M);i.root.rotation.set(.16*ie,E.yaw,B+(n?.26:1.62)*M,`YXZ`);let V=D===`loss`?1-K(u,.05,1.4):1;i.tick(l,E.danger*V,E.bite*V,te,j?u:0);let H=n?0:S*.12;m.position.set(v+H*Math.sin(l*87),ie*6+(n?0:.08*Math.sin(l*1.6))+H*Math.cos(l*64),0),$.copy(i.root.position),--$.y,$.z-=1.4,x.tick(l,I,L,$);let U=.33+.53*(1-K(t,.6,1.1));De=pe(De,Math.atan2($.x-v,-$.z)*U,5.4,a),m.rotation.set(-.26*ie-.15*M,-De,(n?0:.016*Math.sin(l*.9))+H*.36,`YXZ`),m.updateMatrixWorld(),je.copy($).applyMatrix4(m.matrixWorldInverse),r.follow(je.x,je.z,A||D===`intro`?L:0,l),c&&r.sound(c),!ke&&l>=5.2&&(l<8&&r.sound(`roar`),ke=!0),k.position.copy(m.position),k.position.z-=1.12,k.intensity=fe(3.35*m.position.distanceToSquared($),23,545)*K(l,3.25,5.25),k.target.position.copy($);let ue=Math.max(0,1-(.49-g)*5),G=!n&&D===`intro`&&l>6.32;if(s.root.visible=A||G,s.tick(l,ue,1-g/.49),N.visible=G,G){let e=K(l,6.32,6.79),n=K(l,7.32,7.92),r=Math.min(1,t*1.35);s.root.position.y-=.4*(1-e),N.position.set(-.205*r*(1-n)+n*.055,-.104-.47*(1-e)-.107*n,-.58+.14*n),N.scale.setScalar((.159-.104*n)*r),N.rotation.set(-.08,1.3+1.93*n,.08*(1-n),`YXZ`),N.visible=n<.985}if(G?(T.position.set(-.12,.025,-.22),T.intensity=.33*K(l,6.32,6.78)*(1-K(l,7.32,7.92))):(T.position.set(.13,-.09,-.95),T.intensity=ue*ue*.57),O.position.copy($),O.position.z+=2,O.intensity=E.injury*21+L*6.4,A){if(Ke((+o.has(`arrowright`)-o.has(`arrowleft`))*a,(+o.has(`arrowup`)-o.has(`arrowdown`))*a),(We.held()||Z>0)&&J.shoot()){r.sound(`fire`,Le),Fe.copy(Ie).applyMatrix4(m.matrixWorld),Ne.set(Q.x,Q.y,.8).unproject(m).sub(m.position).normalize(),Oe=Math.max(2.4,m.position.distanceTo($)),Pe.copy(m.position).addScaledVector(Ne,Oe);let e=P.find(e=>e.flight<=0);e.velocity.subVectors(Pe,Fe).normalize(),e.model.position.copy(Fe),e.model.lookAt(Pe),e.flight=.65}Z=Math.max(0,Z-a)}for(let e of P){if(e.flight<=0)continue;let{model:t,velocity:n}=e,i=t.position,o=a*43;je.subVectors($,i),Me.copy(i).addScaledVector(n,fe(je.dot(n),0,o));let s=1.77+E.bite*.56,c=Me.distanceTo($);A&&c<s&&J.strike(c<1.14||E.bite>.55)?(r.sound(`hit`,Re(Me)),ne(`abyss.hit`),e.flight=0,X=0,R.position.copy(Me)):(e.flight-=a,i.addScaledVector(n,o),t.scale.setScalar(Math.min(1,.19+(.65-e.flight)*3))),t.visible=e.flight>0}if(R.visible=X<.55,R.visible&&(X+=a,R.material.opacity=1-K(X,.1,.55),ae.forEach((e,t)=>{re[t*3]=e.x*X,re[t*3+1]=e.y*X,re[t*3+2]=e.z*X}),F.attributes.position.needsUpdate=!0),!j||u>2.65?Ve():Ee!==`sink`&&(Ee=`sink`,he.hidden=_e.hidden=W.hidden=oe.hidden=Ce.hidden=!0),A){se.style.setProperty(`--v`,String(p/100)),ce.style.setProperty(`--v`,String(d/100)),ce.parentElement.firstChild.nodeValue!==`HP `+d&&(ce.parentElement.firstChild.nodeValue=`HP `+d),he.style.left=(Q.x+1)*50+`%`,he.style.top=(1-Q.y)*50+`%`,he.classList.toggle(`ab-contact`,E.injury>.4),he.style.setProperty(`--charge`,String(1-g/.49));let e=b?`⚠  `+z.evade:E.injury>.56?z.hit:z.shoot+`   /   A · D   `+z.move;W.textContent!==e&&(W.textContent=e),W.classList.toggle(`ab-alert`,b),ye.disabled!==ee>0&&(ye.disabled=be.disabled=ee>0)}ge.style.opacity=String(S*.74);let de=`↓  `+Math.round(15+92*K(l,0,5))+` M`;le.textContent!==de&&(le.textContent=de),e.render(f,m)}return{ui:B,render:qe,confirm:Ge,steer:Ke,open(t,n=!1){_.setHex(n?139315:478049),Te=t,Ve(),B.focus({preventScroll:!0});let r=()=>Be(!0);document.addEventListener(`visibilitychange`,()=>{document.hidden&&r()},{signal:e}),window.addEventListener(`blur`,r,{signal:e}),window.addEventListener(`pagehide`,r,{signal:e})},cancel(){Y||J.status()===`win`||J.status()===`loss`?Te():Be(!0)}}}export{he as dive};