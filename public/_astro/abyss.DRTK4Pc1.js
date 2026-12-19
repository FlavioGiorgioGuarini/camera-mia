import{n as e}from"./scene-fetch.AHa47Yxi.js";import{$ as t,$n as n,$t as r,Ar as i,B as a,D as o,Dt as s,H as c,J as l,Jt as u,K as d,Kt as f,M as p,Ot as m,Q as h,Qn as g,Un as _,X as v,Xt as y,Yt as b,Zt as x,b as S,d as C,gt as ee,jr as w,mt as T,or as E,pr as D,r as O,u as k,ur as A,v as j,wt as M,xr as N}from"./three.core.BRLmwZql.js";import{t as P}from"./GLTFLoader.CE7VAssT.js";import{B as F,U as te}from"./_...lang_.astro_astro_type_script_index_0_lang.CDjLbSbV.js";import{r as ne}from"./three.module.bbSZpdRO.js";import{n as I}from"./room.D6dCjuXf.js";function L(e){for(let t of e.tracks){let{times:n,values:r}=t;if(n[0]<=0||n.length<3||n[n.length-1]!==e.duration)continue;let i=t.getValueSize();t.times=new Float32Array(n.length+1),t.times.set(n,1),t.values=new Float32Array(r.length+i),t.values.set(r.subarray(r.length-i)),t.values.set(r,i)}}async function R(t,n=!1){let i=await e(F+`abyss/reaper.glb`,{signal:t});if(!i.ok)throw Error(`Reaper GLB · `+i.status);let a=await i.arrayBuffer();t.throwIfAborted();let{scene:o,animations:c}=await new P().parseAsync(a,``),l=new O(o),u=!1;function d(){u||(u=!0,t.removeEventListener(`abort`,d),o.removeFromParent(),l.stopAllAction(),l.uncacheRoot(o),o.traverse(e=>{if(e instanceof s){e instanceof E&&e.skeleton.dispose(),e.geometry.dispose();for(let t of[e.material].flat()){for(let e of new Set(Object.values(t)))e instanceof D&&(e.dispose(),e.image?.close?.());t.dispose()}}}))}try{t.throwIfAborted();let e=o.getObjectByName(`ReaperAnchor`),i=o.getObjectByName(`Reaper_Leviathan_geo`);if(!(i instanceof E)||!e||!c[0]||!Number.isInteger(e.userData.nose))throw Error(`Reaper · rig`);let a=e.userData.nose,s=new w;o.name=`Reaper Leviathan`,i.castShadow=i.receiveShadow=!0,i.frustumCulled=!1;let f=i.material;f.map&&(f.map.anisotropy=4),L(c[0]),l.clipAction(c[0]).play(),l.setTime(0),o.updateMatrixWorld(!0);let p=new r,m=[],h=e=>{let t=i.skeleton.getBoneByName(e);if(!t?.parent)throw Error(`Reaper · `+e);let n=t.parent.getWorldQuaternion(new r).invert(),a=new w(1,0,0).applyQuaternion(n),o=new w(0,1,0).applyQuaternion(n),s=new w(0,0,1).applyQuaternion(n);return m.push({bone:t,rest:t.quaternion.clone()}),(e,n,r=0)=>{e&&t.quaternion.premultiply(p.setFromAxisAngle(a,e)),n&&t.quaternion.premultiply(p.setFromAxisAngle(o,n)),r&&t.quaternion.premultiply(p.setFromAxisAngle(s,r))}},g=[`spine1`,`spline1p5`,`Spine2`,`spine3`,`tail_midBase`,`tail_midMid`,`tail_midEnd`],_=g.map(e=>{let t=i.skeleton.getBoneByName(e);if(!t)throw Error(`Reaper · `+e);return t.getWorldPosition(new w)}),v=0,y=_.map((e,t)=>v+=t?e.distanceTo(_[t-1]):0),b=g.map((e,t)=>({turn:h(e),u:y[t]/v})),x=h(`neck`),S=h(`head`),C=h(`jaw`),ee=h(`throat`),T=[`Left`,`Right`].map((e,t)=>{let n=e.toLowerCase(),r=`fing`+e+`_mid`;return{sign:t?-1:1,shoulder:h(`shoulder_`+n),hand:h(`hand`+e+`_mid`),base:h(r+`Base`),end:h(r+`Mid`),fin:h(`fin_`+n+`Anal`),fluke:h(`tail_`+n+`End`)}}),D=[{sign:1,up:1,base:h(`LT_mandable`),end:h(`LT_mandable1`)},{sign:-1,up:1,base:h(`RT_mandable`),end:h(`RT_mandable1`)},{sign:1,up:-1,base:h(`LB_mandable`),end:h(`LB_mandable1`)},{sign:-1,up:-1,base:h(`LB_mandable6`),end:h(`LB_mandable1_1`)}],{clamp:O,smoothstep:k}=M,A=-1/0,j=(t,r,c,d=0,p=0)=>{if(u)return;let h=p>=2.4;if(h&&Math.abs(t-p-A)<1e-8)return;A=h?t-p:-1/0;let g=O(p/2.4,0,1),_=(t-p+2.4*g*(1-g*g*(1-.5*g)))*(n?.48:1),v=1-k(p,0,1.8),y=v*(n?.24:1),w=O(r,0,1)*v,E=O(c,0,1)*v;for(let{bone:e,rest:t}of m)e.quaternion.copy(t);l.setTime(_);for(let{bone:e,rest:t}of m)t.copy(e.quaternion);let j=2.35*_,M=Math.sin(2.8*_)*y,N=n?0:Math.sin(13*_)*w,P=n?0:2*Math.PI,F=j;for(let{turn:e,u:t}of b){let r=(1-k(p,.6*t,1.8+.6*t))*(n?.24:1);F=j+P*k(d-.44*t,4.2,7.76)-5.65*t;let i=(1+.55*w)*Math.sin(F)*r;e((.012+.036*t)*Math.sin(F+.6)*r,(.042+.135*t)*i,.022*i)}for(let e of T){let t=e.sign,n=j+.35*t,r=Math.sin(n)*y,i=w*y;e.shoulder(.075*r,t*.32*i,t*(.08*r-.12*i)),e.hand(0,t*.29*i,t*.115*Math.sin(n-.48)*y),e.base(0,t*.18*i,t*.14*Math.sin(n-.91)*y),e.end(0,t*.09*i,t*.19*Math.sin(n-1.42)*y),e.fin(.15*Math.sin(F+2)*y,t*.18*r,t*.09*M),e.fluke(.13*r,.14*Math.sin(F+.6)*y,t*.13*Math.cos(F)*y)}x(-.12*E,.044*Math.sin(j)*(1-w)*y,.03*Math.sin(_)*y),S(-.11*E+.014*M,.019*N,.07*w*Math.sin(3*_)*y),ee(.12*Math.sin(2.8*_-.62)*y+.26*E,0),C(.046*(1+M)+.57*E+.076*(1-v),0);for(let e of D){let t=(.5+.5*M)*.085+(.04+.11*E)*w+.8*E,n=e.sign*e.up*t;e.base(-e.up*.095*E,e.sign*(.22*t+.014*N),n*.43),e.end(-e.up*.19*E,e.sign*(.91*t+.027*N),-n*.74)}f.emissiveIntensity=.2+v*(2.9+M*.35)+w*3.2+E*4.6,o.updateMatrixWorld(!0),i.getVertexPosition(a,s).applyMatrix4(i.matrixWorld),e.position.sub(o.worldToLocal(s))};return j(0,0,0),t.addEventListener(`abort`,d,{once:!0}),{root:o,tick:j,dispose:d}}catch(e){throw d(),e}}async function z(t,n=!1){let r=await e(F+`abyss/rifle.glb`,{signal:t});if(!r.ok)throw Error(`Rifle `+r.status);let i=await r.arrayBuffer();t.throwIfAborted();let a=new P;n&&a.register(e=>(e.textureLoader instanceof v&&e.textureLoader.setOptions({premultiplyAlpha:`none`,resizeWidth:768,resizeHeight:768,resizeQuality:`high`}),{name:`CM_rifle_texture_budget`}));let{scene:o}=await a.parseAsync(i,``),c=new d;c.name=`AbyssRifle`,c.add(o),o.rotation.y=Math.PI;let l=new Set,u=new Set;o.traverse(e=>{if(e instanceof s){u.add(e.geometry);for(let t of Array.isArray(e.material)?e.material:[e.material])l.add(t)}});let p=[...l].filter(e=>e.emissiveMap||e.name===`Emitter`).map(e=>({material:e,power:e.emissiveIntensity})),m=!1;function h(){if(m)return;m=!0,t.removeEventListener(`abort`,h),c.removeFromParent();let e=new Set;for(let t of l){for(let n of Object.values(t))n instanceof D&&e.add(n);t.dispose()}for(let t of e)t.dispose(),typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap&&t.image.close();for(let e of u)e.dispose();c.clear()}t.aborted&&(h(),t.throwIfAborted()),t.addEventListener(`abort`,h,{once:!0});function g(e,t,n){if(m)return;let r=c.parent instanceof f?c.parent.aspect:16/9,i=M.clamp((1-r)*2,0,1),a=M.clamp((r-1)*9/7,0,1),o=Math.sin(e*1.94)*(1-.8*n),s=Math.sin(e*1.21)*(1-.8*n);c.scale.setScalar(.058-.014*i+.01*a),c.position.set(.066-.034*i+.067*a+.002*s-.005*n,-.139+.011*i-.011*a+.0028*o+.005*t+.007*n,-.385+.015*i-.035*a+.027*t-.008*n),c.rotation.set(.091+.013*i-.014*a+.003*o+.061*t+.012*n,.106-.054*i+.084*a+.002*s-.012*t-.009*n,-.06+.01*i-.006*a-.006*s+.046*t+.024*n,`YXZ`);for(let{material:e,power:r}of p)e.emissiveIntensity=r*(1+.7*n+.38*t)}return g(0,0,0),{root:c,tick:g,dispose:h}}function re(e,t){let n=e?128:256,r=new Uint8Array(n*n*4),i=Array.from({length:36},()=>[.12+.76*t(),.12+.76*t()]),{sin:a,cos:s,PI:c}=Math;for(let e=0;e<n;e++)for(let o=0;o<n;o++){let l=o/n*c*2,u=e/n*c*2,d=(e*n+o)*4,f=a(2*l+u+.7*a(4*u)),p=s(3*u-l+.9*s(3*l));r[d]=128+64*f+36*a(4*l-3*u+p)+25*s(6*u+5*l),r[d+1]=128+66*p+37*s(2*l+5*u+f)+22*a(7*l-6*u),r[d+2]=128+47*a(3*l+2*u+2*p)+32*s(4*u-5*l+f)+18*a(12*l+9*u)+28*(t()-.5);let m=o/n*6,h=e/n*6,g=8,_=8;for(let e=Math.floor(h)-1;e<=Math.floor(h)+1;e++)for(let t=Math.floor(m)-1;t<=Math.floor(m)+1;t++){let[n,r]=i[(e+6)%6*6+(t+6)%6],a=(m-t-n)**2+(h-e-r)**2;a<g?(_=g,g=a):a<_&&(_=a)}r[d+3]=255*Math.exp(-20*(Math.sqrt(_)-Math.sqrt(g)))}let l=new o(r,n,n);return l.wrapS=l.wrapT=_,l.minFilter=ee,l.magFilter=T,l.generateMipmaps=!0,l.needsUpdate=!0,l}var B=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
}`,V=`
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
`;function H(){let e=[],t=[],n=[];function r(t,r,i,a,o,s){return n.push(a,o,s),e.push(t,r,i),e.length/3-1}function i(e,n,r,i){t.push(e,n,r,r,n,i)}function o(r){return r.setAttribute(`position`,new a(e,3)),r.setAttribute(`tone`,new a(n,3)),r.setIndex(t),r.computeVertexNormals(),r}return{vertex:r,quad:i,tri:t,finish:o}}function U(e,r,i=!1){let o=new d;o.name=`Pelagic rift`,e.add(o);let{sin:c,cos:l,PI:f}=Math,p=283034,m=()=>(p=Math.imul(p,1664525)+0x3c6ef35f>>>0)/4294967296,g=(e,t)=>e+(t-e)*m(),_=re(r,m),v={value:0},b={value:0},x={value:0},S={value:new w},ee=[_];function T(e,t,r,i,a=!1,c=!1){let l=new n({vertexShader:r,fragmentShader:i,uniforms:{...N.clone(ne.fog),time:v,dive:b,alarm:x,mouth:S,field:{value:_}},fog:!a,side:2,transparent:a,depthWrite:!a,blending:a?2:1}),u=c?new y(t,l):new s(t,l);u.name=e,u.frustumCulled=!1,l.forceSinglePass=!0,o.add(u),ee.push(t,l)}T(`Surface`,new u(220,158).rotateX(f/2).translate(0,13,-48),`
 #include <fog_pars_vertex>
 varying vec3 world;
 void main(){
  world=position;
  vec4 mvPosition=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,`
 #include <fog_pars_fragment>
 ${V}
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
  ${B}`);let E=H(),D=H(),O=[],k=[],A=[];function j(e,t,n){k.push(e,t,n),A.push(m()*6.28,g(1.1,2.1),m())}let P=(e,t)=>-10+.38*c(e*.52+t*.13)+.18*l(t*1.6)+.42*l(e*.21-t*.34),F=r?30:62,te=r?30:60;for(let e=0;e<=te;e++)for(let t=0;t<=F;t++){let n=(t/F-.5)*96,r=8-69*e/te,i=E.vertex(n,P(n,r),r,.82,.16,0);t&&e&&E.quad(i-F-2,i-F-1,i-1,i)}function I(e,t,n,i,a,o=!1){let s=o?r?9:14:7,u=o?7:4,d=m()*4,p=g(-.36,.36)*i,h=g(-.18,.18),_=g(.43,.88),v=0;for(let r=0;r<=u;r++){let o=r/u,m=r===u?.016:(1-o*o)**.23*(.98+.08*c(o*19+d)),y=0;for(let r=0;r<s;r++){let u=2*f*r/s+d+.04*c(o*11),v=m*i*(1+.085*c(3*u+d)+.127*l(4*u+o*3)+g(-.057,.057)),b=v*l(u),x=v*c(u),S=E.vertex(e+b+o*p,t+o*a+b*h*o+g(-.034,.034)*a*m,n+x*.86,_*(.31+.69*o),.52+.44*o,0);r===0&&(y=S)}if(r)for(let e=0;e<s;e++){let t=(e+1)%s;E.quad(v+e,y+e,v+t,y+t)}v=y}for(let e=1;e<s-1;e++)E.tri.push(v,v+e+1,v+e)}function L(e,t,n,r,i){let a=m()*6.28,o=g(-.22,.22),s=i?.053:g(.052,.15),u=i?4:9,d=m(),p=0;for(let m=0;m<=u;m++){let h=m/u,g=a+h*3.4,_=e+r*(o*h+.068*c(h*6+a)*h),v=n+.063*r*l(g)*h,y=s*(.1+.9*c(h*f*.97)),b=l(g)*y,x=c(g)*y,S=D.vertex(_-b,t+r*h,v-x,h,d,+!!i);D.vertex(_+b,t+r*h,v+x,h,d,+!!i),O.push(r*h*h,r*h*h),m&&D.quad(p,p+1,S,S+1),p=S}}for(let e of[-1,1])for(let t=0;t<13;t++){let n=-8-t*4.25,i=e*(21.9+3.1*c(t*.7+e*.8)+m()*2),a=g(3.1,5.1),o=7.6+4.4*l(t*.81+e)+g(0,4);I(i,-12,n,a,o,!0),I(i+e*4,-12,n-2.5,a+1,o*1.27,!0);for(let t=0;t<(r?4:8);t++){let a=i-e*g(1.1,5.3),o=n+g(-2.9,2.9),s=g(.39,2.3),c=P(a,o)-s*.48,l=s*g(.87,2.06);if(I(a,c,o,s,l),t%2==0)for(let e=0;e<(r?5:12);e++){let e=a+g(-.58,.58),t=o+g(-.51,.51),n=c+l*.76;L(e,n,t,g(.43,1.52),!0),j(e,n+g(.45,1.04),t)}}let s=e*(t<3?g(9.8,12.7):g(15.8,18.3));for(let e=0;e<(r?9:22);e++){let e=s+g(-1.6,1.6),t=n+g(-2.7,2.7);L(e,P(e,t)-.27,t,g(1.35,8.2),!1)}}for(let e=0;e<(r?85:245);e++){let e=g(-15,15),t=g(-55,2),n=.085+m()**3*.62;I(e,P(e,t)-.66*n,t,n,n*g(.85,1.64))}T(`Basalt shelves`,E.finish(new C),`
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
 ${V}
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
  ${B}`);let R=D.finish(new C);R.setAttribute(`flex`,new a(O,1)),T(`Laminaria and glass sponges`,R,`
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
  ${B}`);function z(e,n){let r=e===`shark`,i=e===`bream`,a=i?.174:r?.078:.087,o=H(),s=r?12:6,u=r?[[.5,.04],[.46,.36],[.36,.71],[.21,.97],[.08,1],[-.13,.77],[-.26,.46],[-.37,.185],[-.44,.14]]:[[.5,.02],[.41,.57],[.21,.96],[-.06,.96],[-.31,.24],[-.39,.18]],d=0;for(let[e,t]of u){let n=0;for(let i=0;i<s;i++){let u=2*f*i/s,d=o.vertex(e,c(u)*t*a,l(u)*t*(r?.086:.056),.5-.5*c(u),0,0);i||(n=d)}if(e!==.5)for(let e=0;e<s;e++){let t=(e+1)%s;o.quad(d+e,n+e,d+t,n+t)}d=n}function p(e,t,n,r=.34){o.tri.push(o.vertex(...e,r,1,0),o.vertex(...t,r,1,0),o.vertex(...n,r,1,0))}p([.104,a*.8,0],[-.044,a*(r?2.45:1.43),0],[-.145,a*.58,0]),r&&p([-.24,.025,0],[-.312,.067,0],[-.331,.012,0]);for(let e of[-1,1])if(p([.27,-.015,.043*e],[r?-.012:.046,-a*.91,(r?.269:.112)*e],[.095,-.031,.04*e],.61),r){p([-.11,-.028,.04*e],[-.228,-.066,.099*e],[-.19,-.028,.026*e]);for(let t=0;t<5;t++){let n=.305-t*.014,r=(.072+t*.0022)*e;p([n,.015,r],[n-.009,-.029,r],[n-.005,.014,r],-.7)}p([.395,.008,.055*e],[.377,.003,.055*e],[.384,.016,.055*e],-.86)}let _=[-.41,0,0],v=[-.506,.011,0];p([-.354,a*.2,0],[r?-.625:-.56,r?.185:.111,0],_),p(_,[r?-.625:-.56,r?.185:.111,0],v),p([-.354,-a*.2,0],[r?-.544:-.56,-.11,0],_),p(_,[r?-.544:-.56,-.11,0],v);let y=o.finish(new t),b=[],x=[],S=[];y.instanceCount=n;for(let e=0;e<n;e++){let t=e%3,n=t===1?-1:1,a=r?[-24,-37,-59,-46,-70][e]:-(19+17*t+(i?11:0)),o=r?[6.9,-4.65,4.36,8.2,-4.38][e]:(i?[-5.46,7.8,-4.1]:[5,4.12,-6.1])[t];b.push((t-1)*(r?3.5:6),o,a,r?12:8.6);let s=m(),c=Math.sqrt(Math.max(.01,1-(2*s-1)**2));x.push(r?0:(s-.5)*8,r?0:g(-1.28,1.28)*c,r?0:g(-1.9,1.9)*c,m()*6.28),S.push(r?g(3.75,5.25):g(.29,i?.7:.55),r?e*2.71+.28:t*2.7+ +!!i,n*(r?.126:.208),r?1:g(.7,1.15))}for(let[e,t]of Object.entries({route:b,offset:x,size:S}))y.setAttribute(e,new h(new Float32Array(t),4));T(e,y,`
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
   ${B}`)}z(`mackerel`,r?62:141),z(`bream`,r?41:96),z(`shark`,r?3:5);let U=H();for(let e=0;e<(r?8:16);e++){let t=g(-44,-14),n=g(-14,2),r=e%4?g(.36,1.56):3.74,i=r*1.98,a=g(5.2,9.7),o=U.vertex(n-r,12.97,t,-1,1,e);U.vertex(n+r,12.97,t,1,1,e),U.vertex(n+a-i,-10,t+2,-1,0,e),U.vertex(n+a+i,-10,t+2,1,0,e),U.quad(o,o+1,o+2,o+3)}T(`Sun columns`,U.finish(new C),`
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
 }`,!0);let W=r?720:1850;for(let e=0;e<W;e++)k.push(g(-27,27),g(-10,13),g(-55,1)),A.push(m()*6.28,m()*.72,m());let G=k.length/3,ie=i?0:r?72:168;for(let e=0;e<ie;e++){let e=m()*6.28,t=g(.43,2.4);k.push(Math.sin(e)*t,g(1.7,6.8),-2.95+t*Math.cos(e)),A.push(e,-g(.21,1),m())}let K=new C;return K.setAttribute(`position`,new a(k,3)),K.setAttribute(`spark`,new a(A,3)),T(`Marine snow and bioluminescence`,K,`
 attribute vec3 spark;
 uniform float time;
 uniform float alarm;
 uniform vec3 mouth;
 varying vec4 tint;
 varying float bubble;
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
 }`,!0,!0),{tick(e,t,n,r){v.value=e,K.setDrawRange(0,G+(e<2.65?ie:0)),b.value=M.clamp(t,0,1),x.value=M.clamp(n,0,1),S.value.copy(r)},dispose(){o.removeFromParent();for(let e of ee)e.dispose();ee.length=0,o.clear()}}}var W=e=>Math.min(1,Math.max(0,e)),G=e=>{let t=W(e);return t*t*(3-2*t)};function ie(){let e=0,t=0,n=0,r=0,i=!1,a=!1,o=100,s=100,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g={x:0,y:0,z:0,yaw:0,bite:0,danger:0,injury:0},_=()=>o<=0?`win`:s<=0?`loss`:e<8?`intro`:`fight`;function v(){return _()!==`fight`||c>0?!1:(c=.49,l++,!0)}function y(e){return _()===`fight`&&(o=Math.max(0,o-(e?8:4)),g.injury=1,!0)}function b(e){return _()!==`fight`||f>0?!1:(p=Math.sign(e)*4.7,f=.78,!0)}function x(l){e+=l,c=Math.max(0,c-l),f=Math.max(0,f-l),g.injury=Math.max(0,g.injury-l*3),h=Math.max(0,h-l*1.65);let v=_();if(v===`win`||v===`loss`){u+=l;return}if(v===`intro`){let t=G(e/8),n=Math.sin(Math.PI*G((e-3.1)/4.85));g.x=-9+9*t+3*n,g.y=-6+8*t,g.z=-56+40*t+11*n,g.yaw=-.57+.57*t+.96*n,g.bite=G((e-5.3)/1.2)*(1-G((e-6.7)/1.3));return}m=o<40?1:o<72?.5:0,d+=p*(1-Math.exp(-11*l)),p*=Math.exp(-11*l),f===0&&(d*=Math.exp(-.69*l)),d=Math.max(-6,Math.min(6,d));let y=t;t+=Math.min(l,e-8)*(1+.25*m),t>=8.75-1e-10&&(t=Math.max(0,t-8.75),n++,i=a=!1);let b=n%2==0?1:-1;if(t<4.2){let e=t/4.2;g.x=b*9*Math.sin(e*Math.PI),g.y=2+1.9*Math.sin(e*Math.PI*2),g.z=-16-6*Math.sin(e*Math.PI),g.yaw=b*.98*Math.sin(e*Math.PI*2),g.bite=.18*Math.sin(e*Math.PI),g.danger=0}else if(t<6.55){i||(i=!0,r=d);let e=G((t-4.2)/1.25),n=G((t-5.45)/1.1);g.x=r*e,g.y=2-.65*e,g.z=-16+13.8*n,g.yaw=0,g.danger=e,g.bite=e*(1-G((t-6.19)/.36))}else{let e=G((t-6.55)/2.2);g.x=r*(1-e)-b*8*Math.sin(e*Math.PI),g.y=1.35+.65*e-1.6*Math.sin(e*Math.PI),g.z=-2.2-13.8*e,g.yaw=-b*1.15*Math.sin(Math.PI*e),g.bite=0,g.danger=1-G(e*3)}if(t>=6.38&&!a)return a=!0,Math.abs(d-r)>2.35?`clear`:(s=Math.max(0,s-26),h=1,`bite`);if(y<4.2&&t>=4.2)return`roar`}return{boss:g,step:x,shoot:v,dodge:b,strike:y,status:_,skip(){e<8&&(e=8)},get data(){return{age:e,health:o,hull:s,charge:c,fired:l,over:u,player:d,red:h,dash:f,phase:t,locked:i&&!a,stress:m}}}}var{smoothstep:K,clamp:ae,damp:oe}=M,q=(e=0,t=0,n=0)=>new w(e,t,n);async function se(t){let n=await e(F+`abyss/bullet.glb`,{signal:t});if(!n.ok)throw Error(`Bullet `+n.status);let r=await n.arrayBuffer();t.throwIfAborted();let{scene:i}=await new P().parseAsync(r,``),a=()=>i.traverse(e=>{e instanceof s&&(e.geometry.dispose(),(Array.isArray(e.material)?e.material:[e.material]).forEach(e=>{e.map?.dispose(),(e.map?.image)?.close?.(),e.dispose()}))});return t.aborted&&(a(),t.throwIfAborted()),t.addEventListener(`abort`,a,{once:!0}),i}async function ce(e,t,n,r){let[a,o,u]=await Promise.all([R(e,n),z(e,t),se(e)]);e.throwIfAborted();let d=new g,h=new f(64,1,.035,104),_=new c(5937,.044),v=_.color.clone(),ee=new j(68371);d.fog=_,d.background=_.color;let w=U(d,t,n),T=new p(0x9fcddd,2.1),E=new p(4297644,3.8);T.position.set(-5,9,4),E.position.set(2,4,-8);let D=new b(0xf8ecab,0,9),O=new b(0xff4821,0,10),M=new A(0xc8faff,480,42,.42,.8,1.48);d.add(T,E,M,M.target,O,h,a.root,new l(9026252,1254201,.41)),h.add(o.root,D),D.position.set(.13,-.09,-.95);let N=new s(new S(.075,1.4,8),new m({color:0x9dfff3,transparent:!0,opacity:.8,depthWrite:!1})),P=u.clone();P.getObjectByName(`fire`).visible=!1,h.add(P),N.rotation.x=Math.PI/2,N.position.z=-.97,u.add(N);let F=[u,u.clone()].map(e=>(e.visible=!1,d.add(e),{model:e,velocity:q(),flight:0})),ne=new C,L=new Float32Array(180),re=Array.from({length:60},()=>q(Math.random()-.5,Math.random()-.27,Math.random()-.5).multiplyScalar(5));ne.setAttribute(`position`,new k(L,3));let B=new y(ne,new x({color:0xb1ffff,size:.064,transparent:!0,depthWrite:!1,blending:2}));B.frustumCulled=!1,d.add(B),e.addEventListener(`abort`,()=>{w.dispose(),N.geometry.dispose(),N.material.dispose(),ne.dispose(),B.material.dispose(),d.clear()},{once:!0});let V=I(document.documentElement.lang),H=document.createElement(`section`);H.id=`abyss`,H.tabIndex=-1,H.dir=`ltr`;function W(e,t,n,r=``){let i=document.createElement(e);return i.className=n,i.textContent=r,t.append(i),i}let G=W(`div`,H,`ab-scope`);W(`span`,G,``,`REAPER LEVIATHAN`);let ce=W(`i`,G,`ab-bar`),le=W(`i`,W(`div`,H,`ab-vitals`,`HP`),`ab-bar`),ue=W(`output`,H,`ab-depth`),J=W(`div`,H,`ab-focus`),de=W(`strong`,J,``),fe=W(`div`,H,`ab-hint`),pe=W(`div`,H,`ab-aim`),me=W(`div`,H,`ab-damage`),he=W(`div`,H,`ab-controls`);function ge(e,t,n){let r=W(`button`,e,``,t);return r.type=`button`,r.onclick=()=>{n(),H.isConnected&&H.focus({preventScroll:!0})},r}let _e=ge(he,`‹  A`,()=>Be(-1)),ve=ge(he,`D  ›`,()=>Be(1));_e.setAttribute(`aria-label`,V.move+` A`),ve.setAttribute(`aria-label`,V.move+` D`);let ye=W(`div`,H,`ab-status`),be=ge(ye,V.skip,()=>Y.skip()),xe=ge(ye,`Ⅱ`,()=>Re(!0));xe.setAttribute(`aria-label`,V.pause);let Se=ge(J,V.resume,()=>{X?Re(!1):Le()});ge(J,V.back,()=>Ce());let Y=ie(),X=!1,Ce=()=>{},we=!1,Te=``,Ee=0,De=0,Z=1,Oe=!1,ke=0,Ae=-1,je=0,Q=new i,Me=q(),$=q(),Ne=q(),Pe=q(),Fe=q(),Ie=q();function Le(){Y=ie(),Y.skip(),we=!1,ke=0,Oe=!1,Z=1,je=0,Ee=0,Te=``,Q.set(0,0),J.hidden=!0;for(let e of F)e.flight=0,e.model.visible=!1}function Re(e){Y.status()!==`win`&&Y.status()!==`loss`&&(X=e,we=!1,je=0,r.pause(e),Te=``,ze())}function ze(){let e=X?`pause`:Y.status();if(e===Te)return;Te=e,H.dataset.phase=e;let t=e===`intro`,n=e===`loss`,r=e===`win`;J.hidden=e===`fight`||t,be.hidden=!t,xe.hidden=r||n||X,G.hidden=le.parentElement.hidden=pe.hidden=he.hidden=e!==`fight`,J.hidden||(de.textContent=X?V.pause:r?V.win:V.loss,Se.textContent=X?V.resume:V.retry,Se.hidden=r),fe.hidden=!J.hidden,t&&(fe.textContent=V.enter)}function Be(e){!X&&Y.dodge(e)&&r.sound(`evade`,e)}function Ve(e){let t=H.getBoundingClientRect();Q.set(2*(e.clientX-t.left)/t.width-1,1-2*(e.clientY-t.top)/t.height)}H.onpointermove=e=>{(e.pointerType===`mouse`||e.pointerId===Ae)&&Ve(e)},H.onpointerdown=e=>{e.target.closest(`button`)||e.button!==0||X||Y.status()!==`fight`||(e.preventDefault(),H.setPointerCapture(e.pointerId),Ae=e.pointerId,Ve(e),we=!0,je=.12)},H.onpointercancel=H.onlostpointercapture=H.onpointerup=e=>{e.pointerId===Ae&&(we=!1,Ae=-1)},H.onkeydown=e=>{if(e.code===`KeyP`)e.preventDefault(),e.repeat||Re(!X);else if(!(e.target!==H||e.altKey||e.ctrlKey||e.metaKey)&&[`KeyA`,`KeyD`,`Space`,`KeyE`,`Enter`].includes(e.code)){if(e.preventDefault(),e.stopPropagation(),e.repeat)return;e.code===`KeyA`||e.code===`KeyD`?Be(e.code===`KeyA`?-1:1):He()}};function He(){X?Re(!1):Y.status()===`intro`?Y.skip():Y.status()===`fight`?je=.14:Y.status()===`loss`?Le():Ce()}function Ue(e,t){Q.x=ae(Q.x+e*1.6,-1,1),Q.y=ae(Q.y+t*1.6,-1,1)}function We(e,t,i,s){if(X){e.render(d,h);return}t!==h.aspect&&(h.aspect=t,h.fov=64+16*(1-K(t,.44,1)),h.updateProjectionMatrix());let c=Y.step(i),{age:l,over:u,hull:f,health:p,charge:m,player:g,locked:y,red:b,dash:x,phase:S}=Y.data,C=Y.boss,k=Y.status(),A=k===`fight`,j=k===`win`;(j||k===`loss`)&&ke===0&&(ke=1,we=!1,j&&(r.sound(`sink`),te(`abyss.win`),f===100&&te(`abyss.clean`)));let N=j?K(u,.1,3):0,I=1-K(l,0,8),R=K(l,.2,4.4),z=(k===`intro`?C.bite:C.danger)*(1-N);_.color.lerpColors(v,ee,R),_.density=.044+.004*R+.004*z,T.intensity=2.1-R*1.52-.31*z,E.intensity=3.8-R*1.1+1.4*z,a.root.position.set(C.x,C.y-8*N,C.z-6*N);let H=n?0:(-.15*C.yaw+.026*Math.sin(l*2.35)+.13*Math.sin(Math.PI*C.injury))*(1-N);a.root.rotation.set(.16*I,C.yaw,H+(n?.26:1.62)*N,`YXZ`);let U=k===`loss`?1-K(u,.05,1.4):1;a.tick(l,C.danger*U,C.bite*U,S,j?u:0);let W=n?0:b*.12;h.position.set(g+W*Math.sin(l*87),I*6+(n?0:.08*Math.sin(l*1.6))+W*Math.cos(l*64),0),$.copy(a.root.position),--$.y,$.z-=1.4,w.tick(l,R,z,$);let ie=.33+.53*(1-K(t,.6,1.1));Ee=oe(Ee,Math.atan2($.x-g,-$.z)*ie,5.4,i),h.rotation.set(-.26*I-.15*N,-Ee,(n?0:.016*Math.sin(l*.9))+W*.36,`YXZ`),h.updateMatrixWorld(),Me.copy($).applyMatrix4(h.matrixWorldInverse),r.follow(Me.x,Me.z,A||k===`intro`?z:0,l),c&&r.sound(c),!Oe&&l>=5.2&&(l<8&&r.sound(`roar`),Oe=!0),M.position.copy(h.position),M.position.z-=1.12,M.intensity=ae(3.35*h.position.distanceToSquared($),23,545)*K(l,3.25,5.25),M.target.position.copy($);let q=Math.max(0,1-(.49-m)*5),se=!n&&k===`intro`&&l>6.32;if(o.root.visible=A||se,o.tick(l,q,1-m/.49),P.visible=se,se){let e=K(l,6.32,6.79),n=K(l,7.32,7.92),r=Math.min(1,t*1.35);o.root.position.y-=.4*(1-e),P.position.set(-.205*r*(1-n)+n*.055,-.104-.47*(1-e)-.107*n,-.58+.14*n),P.scale.setScalar((.159-.104*n)*r),P.rotation.set(-.08,1.3+1.93*n,.08*(1-n),`YXZ`),P.visible=n<.985}if(se?(D.position.set(-.12,.025,-.22),D.intensity=.33*K(l,6.32,6.78)*(1-K(l,7.32,7.92))):(D.position.set(.13,-.09,-.95),D.intensity=q*q*.57),O.position.copy($),O.position.z+=2,O.intensity=C.injury*21+z*6.4,A){if(Ue((+s.has(`arrowright`)-s.has(`arrowleft`))*i,(+s.has(`arrowup`)-s.has(`arrowdown`))*i),(we||je>0)&&Y.shoot()){r.sound(`fire`),Ie.set(.045,-.11,-.94).applyMatrix4(h.matrixWorld),Pe.set(Q.x,Q.y,.8).unproject(h).sub(h.position).normalize(),De=Math.max(2.4,h.position.distanceTo($)),Fe.copy(h.position).addScaledVector(Pe,De);let e=F.find(e=>e.flight<=0);e.velocity.subVectors(Fe,Ie).normalize(),e.model.position.copy(Ie),e.model.lookAt(Fe),e.flight=.65}je=Math.max(0,je-i)}for(let e of F){if(e.flight<=0)continue;let{model:t,velocity:n}=e,a=t.position,o=i*43;Me.subVectors($,a),Ne.copy(a).addScaledVector(n,ae(Me.dot(n),0,o));let s=1.77+C.bite*.56,c=Ne.distanceTo($);A&&c<s&&Y.strike(c<1.14||C.bite>.55)?(r.sound(`hit`),te(`abyss.hit`),e.flight=0,Z=0,B.position.copy(Ne)):(e.flight-=i,a.addScaledVector(n,o),t.scale.setScalar(Math.min(1,.19+(.65-e.flight)*3))),t.visible=e.flight>0}if(B.visible=Z<.55,B.visible&&(Z+=i,B.material.opacity=1-K(Z,.1,.55),re.forEach((e,t)=>{L[t*3]=e.x*Z,L[t*3+1]=e.y*Z,L[t*3+2]=e.z*Z}),ne.attributes.position.needsUpdate=!0),!j||u>2.65?ze():Te!==`sink`&&(Te=`sink`,pe.hidden=he.hidden=fe.hidden=G.hidden=xe.hidden=!0),A){ce.style.setProperty(`--v`,String(p/100)),le.style.setProperty(`--v`,String(f/100)),le.parentElement.firstChild.nodeValue!==`HP `+f&&(le.parentElement.firstChild.nodeValue=`HP `+f),pe.style.left=(Q.x+1)*50+`%`,pe.style.top=(1-Q.y)*50+`%`,pe.classList.toggle(`ab-contact`,C.injury>.4),pe.style.setProperty(`--charge`,String(1-m/.49));let e=y?`⚠  `+V.evade:C.injury>.56?V.hit:V.shoot+`   /   A · D   `+V.move;fe.textContent!==e&&(fe.textContent=e),fe.classList.toggle(`ab-alert`,y),_e.disabled!==x>0&&(_e.disabled=ve.disabled=x>0)}me.style.opacity=String(b*.74);let J=`↓  `+Math.round(15+92*K(l,0,5))+` M`;ue.textContent!==J&&(ue.textContent=J),e.render(d,h)}return{ui:H,render:We,confirm:He,steer:Ue,open(e,t=!1){v.setHex(t?139315:478049),Ce=e,ze(),H.focus({preventScroll:!0})},cancel(){X||Y.status()===`win`||Y.status()===`loss`?Ce():Re(!0)}}}export{ce as dive};