import{r as e}from"./scene-fetch.vGDMKyis.js";import{$ as t,$t as n,At as r,B as i,D as a,Et as o,Fr as s,H as c,J as l,Jt as u,K as d,Kn as f,M as p,Pr as m,Q as h,Qt as g,Tr as _,X as v,Xt as y,Zt as b,_t as x,b as S,d as C,gr as w,ht as T,kt as E,nr as D,pr as O,tr as k,u as A,v as j}from"./three.core.hs6Q8znE.js";import{t as M}from"./GLTFLoader.DoRO0tfM.js";import{Z as N,ct as ee,dt as P,ft as te,ot as ne,xt as re}from"./shared.B2uqyo66.js";import{loadReaper as F}from"./abyss-reaper.DZz-2oxl.js";import{t as I}from"./scene-glb.D0Cy3YsI.js";import{r as L}from"./three.module.5MBTJNfx.js";import{mantle as ie}from"./last-stand.BEiDvr2Y.js";import{t as ae}from"./encore.BudHsSqx.js";import{t as oe}from"./abyss-words.mdN_eUPg.js";async function R(t,n=!1){let r=await e(N+`abyss/rifle.glb`,{signal:t});if(!r.ok)throw Error(`Rifle `+r.status);let i=await I(r,t);t.throwIfAborted();let a=new M;n&&a.register(e=>(e.textureLoader instanceof v&&e.textureLoader.setOptions({premultiplyAlpha:`none`,resizeWidth:768,resizeHeight:768,resizeQuality:`high`}),{name:`CM_rifle_texture_budget`}));let{scene:s}=await a.parseAsync(i,``),c=new d;c.name=`AbyssRifle`,c.add(s),s.rotation.y=Math.PI;let l=new Set,f=new Set;s.traverse(e=>{if(e instanceof E){f.add(e.geometry);for(let t of Array.isArray(e.material)?e.material:[e.material])l.add(t)}});let p=[...l].filter(e=>e.emissiveMap||e.name===`Emitter`).map(e=>({material:e,power:e.emissiveIntensity})),m=!1;function h(){if(m)return;m=!0,t.removeEventListener(`abort`,h),c.removeFromParent();let e=new Set;for(let t of l){for(let n of Object.values(t))n instanceof w&&e.add(n);t.dispose()}for(let t of e)t.dispose(),typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap&&t.image.close();for(let e of f)e.dispose();c.clear()}t.aborted&&(h(),t.throwIfAborted()),t.addEventListener(`abort`,h,{once:!0});function g(e,t,n){if(m)return;let r=c.parent instanceof u?c.parent.aspect:16/9,i=o.clamp((1-r)*2,0,1),a=o.clamp((r-1)*9/7,0,1),s=Math.sin(e*1.94)*(1-.8*n),l=Math.sin(e*1.21)*(1-.8*n);c.scale.setScalar(.058-.014*i+.01*a),c.position.set(.066-.034*i+.067*a+.002*l-.005*n,-.139+.011*i-.011*a+.0028*s+.005*t+.007*n,-.385+.015*i-.035*a+.027*t-.008*n),c.rotation.set(.091+.013*i-.014*a+.003*s+.061*t+.012*n,.106-.054*i+.084*a+.002*l-.012*t-.009*n,-.06+.01*i-.006*a-.006*l+.046*t+.024*n,`YXZ`);for(let{material:e,power:r}of p)e.emissiveIntensity=r*(1+.7*n+.38*t)}return g(0,0,0),{root:c,tick:g,dispose:h}}function se(e,t,n){let r=[];for(let i=0;i<e.length;i+=4){let a=e[i+1],o=Math.sign(t[i+2]);r.length=0;for(let a=i-12;a>=0;a-=12){let s=.5*o*(e[i]-e[a])/n,c=Math.abs(Math.sin(s)),l=(e[i+2]-e[a+2])*Math.cos(s),u=(1.39*n+o*(e[i+2]+e[a+2]))*c,d=Math.sqrt(l*l+u*u)-.61*n*c,f=.37*(t[i]+t[a]);if(d>=f)continue;let p=1.5*Math.abs(Math.sin(1.78*s))+.24*Math.abs(Math.sin(2.7*s+.5*(e[i+3]-e[a+3]))),m=Math.sqrt(f*f-d*d)+p;r.push(e[a+1]-m,e[a+1]+m)}let s=a,c=a;for(let e=0;e<r.length;e+=2)for(let e=0;e<r.length;e+=2)s>r[e]&&s<r[e+1]&&(s=r[e]),c>r[e]&&c<r[e+1]&&(c=r[e+1]);e[i+1]=a-s<c-a?s:c}}function ce(e,t){let n=e?128:256,r=new Uint8Array(n*n*4),i=Array.from({length:36},()=>[.12+.76*t(),.12+.76*t()]),{sin:o,cos:s,PI:c}=Math;for(let e=0;e<n;e++)for(let a=0;a<n;a++){let l=a/n*c*2,u=e/n*c*2,d=(e*n+a)*4,f=o(2*l+u+.7*o(4*u)),p=s(3*u-l+.9*s(3*l));r[d]=128+64*f+36*o(4*l-3*u+p)+25*s(6*u+5*l),r[d+1]=128+66*p+37*s(2*l+5*u+f)+22*o(7*l-6*u),r[d+2]=128+47*o(3*l+2*u+2*p)+32*s(4*u-5*l+f)+18*o(12*l+9*u)+28*(t()-.5);let m=a/n*6,h=e/n*6,g=8,_=8;for(let e=Math.floor(h)-1;e<=Math.floor(h)+1;e++)for(let t=Math.floor(m)-1;t<=Math.floor(m)+1;t++){let[n,r]=i[(e+6)%6*6+(t+6)%6],a=(m-t-n)**2+(h-e-r)**2;a<g?(_=g,g=a):a<_&&(_=a)}r[d+3]=255*Math.exp(-20*(Math.sqrt(_)-Math.sqrt(g)))}let l=new a(r,n,n);return l.wrapS=l.wrapT=f,l.minFilter=x,l.magFilter=T,l.generateMipmaps=!0,l.needsUpdate=!0,l}var le=Math.sqrt(1.333**2*122-25-16),ue=new m(5/le,-4/le),z=`
const vec2 slope=vec2(${ue.x.toFixed(7)},${ue.y.toFixed(7)});
vec2 entry(vec3 p){
 return p.xz-(13.-p.y)*slope;
}
`,B=`
uniform float dive,alarm;
vec3 deepTint(vec3 direction){
 vec2 p=(direction.xy-vec2(-.14,.24))*vec2(1.37,1.56);
 float beam=max(0.,1.-dot(p,p))*max(0.,-direction.z);
 float pool=beam*beam*(1.-.52*alarm);
 return mix(vec3(1.),vec3(.49,.53,.61)+vec3(.36,1.02,.92)*pool,dive);
}
`,V=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
 #ifdef USE_FOG
  gl_FragColor.rgb+=fogColor*fogFactor*(deepTint(normalize(waterRay))-1.);
 #endif
}`,H=`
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
`;function U(){let e=[],t=[],n=[];function r(t,r,i,a,o,s){return n.push(a,o,s),e.push(t,r,i),e.length/3-1}function a(e,n,r,i){t.push(e,n,r,r,n,i)}function o(r){return r.setAttribute(`position`,new i(e,3)),r.setAttribute(`tone`,new i(n,3)),r.setIndex(t),r.computeVertexNormals(),r}return{vertex:r,quad:a,tri:t,finish:o}}function de(e,n,r=!1){let a=new d;a.name=`Pelagic rift`,e.add(a);let{sin:c,cos:l,PI:u}=Math,f=283034,p=()=>(f=Math.imul(f,1664525)+0x3c6ef35f>>>0)/4294967296,m=(e,t)=>e+(t-e)*p(),v=ce(n,p),b={value:0},x={value:0},S={value:0},w={value:0},T={value:new s},O=[v];function k(e,n,r,i,o=!1,s=!1){i.includes(`#include <fog_fragment>`)&&(r=`varying vec3 waterRay;
`+r.replace(`#include <fog_vertex>`,`#include <fog_vertex>
 waterRay=mvPosition.xyz*mat3(viewMatrix);`),i=B+`varying vec3 waterRay;
`+i);let c=new D({vertexShader:r,fragmentShader:i,uniforms:{..._.clone(L.fog),time:n instanceof t?x:b,dive:S,alarm:w,mouth:T,field:{value:v}},fog:!o,side:2,transparent:o,depthWrite:!o,blending:o?2:1}),l=s?new g(n,c):new E(n,c);return l.name=e,l.frustumCulled=!1,c.forceSinglePass=!0,a.add(l),O.push(n,c),l}let A=k(`Surface`,new y(2,2),`
 varying vec3 waterRay;
 void main(){
  vec2 focal=vec2(projectionMatrix[0].x,projectionMatrix[1].y);
  waterRay=vec3((position.xy+projectionMatrix[2].xy)/focal,-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,.99999,1.);
 }`,`
 uniform vec3 fogColor;
 uniform float fogDensity;
 varying vec3 waterRay;
 ${B}
 ${H}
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
 }`);A.renderOrder=90,A.material.depthWrite=!1;let j=U(),M=U(),N=[],ee=[],P=[];function te(e,t,n){ee.push(e,t,n),P.push(p()*6.28,m(1.1,2.1),p())}let ne=(e,t)=>-10+.38*c(e*.52+t*.13)+.18*l(t*1.6)+.42*l(e*.21-t*.34),re=n?30:62,F=n?30:60;for(let e=0;e<=F;e++)for(let t=0;t<=re;t++){let n=(t/re-.5)*96,r=8-69*e/F,i=j.vertex(n,ne(n,r),r,.82,.16,0);t&&e&&j.quad(i-re-2,i-re-1,i-1,i)}function I(e,t,r,i,a,o=!1){let s=o?n?9:14:7,d=o?7:4,f=p()*4,h=m(-.36,.36)*i,g=m(-.18,.18),_=m(.43,.88),v=0;for(let n=0;n<=d;n++){let o=n/d,p=n===d?.016:(1-o*o)**.23*(.98+.08*c(o*19+f)),y=0;for(let n=0;n<s;n++){let d=2*u*n/s+f+.04*c(o*11),v=p*i*(1+.085*c(3*d+f)+.127*l(4*d+o*3)+m(-.057,.057)),b=v*l(d),x=v*c(d),S=j.vertex(e+b+o*h,t+o*a+b*g*o+m(-.034,.034)*a*p,r+x*.86,_*(.31+.69*o),.52+.44*o,0);n===0&&(y=S)}if(n)for(let e=0;e<s;e++){let t=(e+1)%s;j.quad(v+e,y+e,v+t,y+t)}v=y}for(let e=1;e<s-1;e++)j.tri.push(v,v+e+1,v+e)}function ie(e,t,n,r,i){let a=p()*6.28,o=m(-.22,.22),s=i?.053:m(.052,.15),d=i?4:9,f=p(),h=0;for(let p=0;p<=d;p++){let m=p/d,g=a+m*3.4,_=e+r*(o*m+.068*c(m*6+a)*m),v=n+.063*r*l(g)*m,y=s*(.1+.9*c(m*u*.97)),b=l(g)*y,x=c(g)*y,S=M.vertex(_-b,t+r*m,v-x,m,f,+!!i);M.vertex(_+b,t+r*m,v+x,m,f,+!!i),N.push(r*m*m,r*m*m),p&&M.quad(h,h+1,S,S+1),h=S}}for(let e of[-1,1])for(let t=0;t<13;t++){let r=-8-t*4.25,i=e*(21.9+3.1*c(t*.7+e*.8)+p()*2),a=m(3.1,5.1),o=7.6+4.4*l(t*.81+e)+m(0,4);I(i,-12,r,a,o,!0),I(i+e*4,-12,r-2.5,a+1,o*1.27,!0);for(let t=0;t<(n?4:8);t++){let a=i-e*m(1.1,5.3),o=r+m(-2.9,2.9),s=m(.39,2.3),c=ne(a,o)-s*.48,l=s*m(.87,2.06);if(I(a,c,o,s,l),t%2==0)for(let e=0;e<(n?5:12);e++){let e=a+m(-.58,.58),t=o+m(-.51,.51),n=c+l*.76;ie(e,n,t,m(.43,1.52),!0),te(e,n+m(.45,1.04),t)}}let s=e*(t<3?m(9.8,12.7):m(15.8,18.3));for(let e=0;e<(n?9:22);e++){let e=s+m(-1.6,1.6),t=r+m(-2.7,2.7);ie(e,ne(e,t)-.27,t,m(1.35,8.2),!1)}}for(let e=0;e<(n?85:245);e++){let e=m(-15,15),t=m(-55,2),n=.085+p()**3*.62;I(e,ne(e,t)-.66*n,t,n,n*m(.85,1.64))}k(`Basalt shelves`,j.finish(new C),`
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
 ${H}
 ${z}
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
  ${V}`);let ae=M.finish(new C);ae.setAttribute(`flex`,new i(N,1)),k(`Laminaria and glass sponges`,ae,`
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
  ${V}`);function oe(e,n){let i=e===`shark`,a=e===`bream`,o=a?.174:i?.078:.087,s=U(),d=i?12:6,f=i?[[.5,.04],[.46,.36],[.36,.71],[.21,.97],[.08,1],[-.13,.77],[-.26,.46],[-.37,.185],[-.44,.14]]:[[.5,.02],[.41,.57],[.21,.96],[-.06,.96],[-.31,.24],[-.39,.18]],g=0;for(let[e,t]of f){let n=0;for(let r=0;r<d;r++){let a=2*u*r/d,f=s.vertex(e,c(a)*t*o,l(a)*t*(i?.086:.056),.5-.5*c(a),0,0);r||(n=f)}if(e!==.5)for(let e=0;e<d;e++){let t=(e+1)%d;s.quad(g+e,n+e,g+t,n+t)}g=n}function _(e,t,n,r=.34){s.tri.push(s.vertex(...e,r,1,0),s.vertex(...t,r,1,0),s.vertex(...n,r,1,0))}_([.104,o*.8,0],[-.044,o*(i?2.45:1.43),0],[-.145,o*.58,0]),i&&_([-.24,.025,0],[-.312,.067,0],[-.331,.012,0]);for(let e of[-1,1])if(_([.27,-.015,.043*e],[i?-.012:.046,-o*.91,(i?.269:.112)*e],[.095,-.031,.04*e],.61),i){_([-.11,-.028,.04*e],[-.228,-.066,.099*e],[-.19,-.028,.026*e]);for(let t=0;t<5;t++){let n=.305-t*.014,r=(.072+t*.0022)*e;_([n,.015,r],[n-.009,-.029,r],[n-.005,.014,r],-.7)}_([.395,.008,.055*e],[.377,.003,.055*e],[.384,.016,.055*e],-.86)}let v=[-.41,0,0],y=[-.506,.011,0];_([-.354,o*.2,0],[i?-.625:-.56,i?.185:.111,0],v),_(v,[i?-.625:-.56,i?.185:.111,0],y),_([-.354,-o*.2,0],[i?-.544:-.56,-.11,0],v),_(v,[i?-.544:-.56,-.11,0],y);let b=s.finish(new t),x=[],S=[],C=[];b.instanceCount=n;for(let e=0;e<n;e++){let t=e%3,n=t===1?-1:1,r=i?[-22,-29.5,-37.5,-40,-46][e]:-(19+10*t+(a?7:0)),o=i?[7.7,-3,3.2,9,3.6][e]:(a?[-5.46,7.8,-4.1]:[5,4.12,-6.1])[t];x.push((t-1)*(i?3.5:6),o,r,i?12:8.6);let s=p(),c=Math.sqrt(Math.max(.01,1-(2*s-1)**2));S.push(i?0:(s-.5)*8,i?0:m(-1.28,1.28)*c,i?0:m(-1.9,1.9)*c,p()*6.28),C.push(i?m(3.75,5.25):m(.29,a?.7:.55),i?e*2.71+.28:t*2.7+ +!!a,n*(i?.126:.208),i?1:m(.7,1.15))}i||se(S,C,x[3]);for(let[e,t]of Object.entries({route:x,offset:S,size:C}))b.setAttribute(e,new h(new Float32Array(t),4));k(e,b,`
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
   float clockTime=${r?`time*.32`:`time`};
   float dir=sign(size.z);
   float a=clockTime*size.z+size.y+dir*offset.x/route.w;
   float sa=sin(a),ca=cos(a),heave=2.7*a+offset.w;
   float rx=route.w+dir*offset.z,rz=.39*route.w+dir*offset.z;
   vec3 path=route.xyz+vec3(rx*sa,offset.y+.75*cos(1.78*a)+.12*sin(heave),rz*ca);
   vec3 tangent=vec3(rx*ca,-1.335*sin(1.78*a)+.324*cos(heave),-rz*sa)*dir;
   vec3 away=path-mouth;
   float flee=(1.-smoothstep(6.,17.,length(away)))*alarm*${r?`.06`:i?`.16`:`1.`};
   away.y*=.38;
   path+=away*(.24*flee);
   vec3 forward=normalize(tangent+away*(.082*flee));
   vec3 lateral=normalize(cross(forward,vec3(0.,1.,0.)));
   vec3 up=cross(lateral,forward);
   vec3 p=position;
   // Smaller bodies beat faster. Roll the fins and tail into the bend
   // without shearing the cross section or tilting the entire shoal.
   float stroke=clockTime*(${i?`4.35-.21*size.x`:`10.8-3.1*size.x`})+offset.w+sa*ca+.65*flee;
   p.z+=smoothstep(.0,.63,-p.x)*(.14+.035*flee)*sin(stroke+p.x*4.);
   float lean=dir*(.045+.21*sa*sa)+.06*sin(heave);
   vec2 roll=normalize(vec2(1.,lean));
   p.yz=vec2(dot(p.yz,roll),p.z*roll.x-p.y*roll.y);
   vec3 point=path+size.x*(forward*p.x+up*p.y+lateral*p.z);
   vec3 albedo=mix(${i?`vec3(.001,.008,.017),vec3(.024,.068,.084)`:a?`vec3(.005,.046,.069),vec3(.06,.274,.197)`:`vec3(.003,.051,.096),vec3(.17,.33,.41)`},tone.x);
   // Silver reads broadside through the murk. No strobing with tailbeats.
   float facing=dot(forward,normalize(cameraPosition-path));
   float flank=1.-facing*facing;
   float glint=flank*flank*(.12+.18*sin(heave)*sin(heave))*(1.-tone.y);
   colour=max(vec3(.0005),albedo*size.w+glint*vec3(.24,.48,.58)*${i?`.021`:`.75`});
   vec4 mvPosition=modelViewMatrix*vec4(point,1.);
   gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`,`
  #include <fog_pars_fragment>
  varying vec3 colour;
  void main(){
   gl_FragColor=vec4(colour*.35,1.);
   ${V}`)}oe(`mackerel`,n?62:141),oe(`bream`,n?41:96),oe(`shark`,n?3:5);let R=U();for(let e=0;e<(n?8:16);e++){let t=m(-44,-14),n=m(-14,2),r=e%4?m(.36,1.56):3.74,i=r*m(1.61,2.14),a=22.97*ue.x,o=22.97*ue.y,s=R.vertex(n-r,12.97,t,-1,1,e);R.vertex(n+r,12.97,t,1,1,e),R.vertex(n+a-i,-10,t+o,-1,0,e),R.vertex(n+a+i,-10,t+o,1,0,e),R.quad(s,s+1,s+2,s+3)}k(`Sun columns`,R.finish(new C),`
 attribute vec3 tone;
 varying vec3 uvw;
 varying float transmission;
 uniform float time;
 ${z}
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
 }`,!0);let le=n?720:1850;for(let e=0;e<le;e++)ee.push(m(-27,27),m(-10,13),m(-55,1)),P.push(p()*6.28,p()*.72,p());let de=ee.length/3,fe=r?0:n?72:168;for(let e=0;e<fe;e++){let e=p()*6.28,t=m(.43,2.4);ee.push(Math.sin(e)*t,m(1.7,6.8),-2.95+t*Math.cos(e)),P.push(e,-m(.21,1),p())}let W=new C;return W.setAttribute(`position`,new i(ee,3)),W.setAttribute(`spark`,new i(P,3)),k(`Marine snow and bioluminescence`,W,`
 attribute vec3 spark;
 uniform float time;
 uniform float alarm;
 uniform vec3 mouth;
 varying vec4 tint;
 varying float bubble;
 ${z}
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
   float pull=${r?`0.`:`alarm*(1.-smoothstep(3.,16.,length(toMouth)))`};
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
 }`,!0,!0),{tick(e,t,n,i){b.value=r?0:e,x.value=e,W.setDrawRange(0,de+(e<2.65?fe:0)),S.value=o.clamp(t,0,1),w.value=o.clamp(n,0,1),T.value.copy(i)},dispose(){a.removeFromParent();for(let e of O)e.dispose();O.length=0,a.clear()}}}var fe=e=>Math.min(1,Math.max(0,e)),W=e=>{let t=fe(e);return t*t*(3-2*t)};function pe(e=!1,t=0,n=0){let r=Math.min(7,Math.max(0,t)),i=r&&Number.isInteger(n)&&n>=1&&n<=3?n:0,a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=!1,p=!1,m=100,h=100,g=0,_=0,v=0,y=0,b=0,x=0,S=0,C=0,w={x:0,y:0,z:0,yaw:0,bite:0,danger:0,injury:0},T=()=>m<=0?`win`:h<=0?`loss`:a>0||c<8?`intro`:`fight`;function E(){return T()!==`fight`||g>0?!1:(g=.49,_++,!0)}function D(e){return T()===`fight`&&(m=Math.max(0,m-(e?8:4)/(i?1+r*.056:1)),w.injury=1,!m&&r&&i<3&&(i++,a=3.65,o=w.z,m=100,u=0,l=0,p=f=!1,g=.45,h=Math.min(100,h+18)),!0)}function O(e){return T()!==`fight`||b>0?!1:(s=Math.sign(e),x=Math.sign(e)*4.7,b=.78,!0)}function k(t){c+=t,g=Math.max(0,g-t),b=Math.max(0,b-t),w.injury=Math.max(0,w.injury-t*3),C=Math.max(0,C-t*1.65);let n=T();if(n===`win`||n===`loss`){v+=t;return}if(a>0){a=Math.max(0,a-t);let n=1-a/3.65,r=Math.sin(Math.PI*n),s=W((n-.35)/.65);w.danger=0,w.bite=r,w.x=i===2?11*r:i===3?-6*Math.sin(2*Math.PI*n):0,w.y=2-(i===1?10:4)*r,w.z=o+(-16-o)*W(n)-12*r,w.yaw=e?0:(i===2?-1:1)*r*(1-s);return}if(n===`intro`){let e=W(c/8),t=Math.sin(Math.PI*W((c-3.1)/4.85));w.x=-9+9*e+3*t,w.y=-6+8*e,w.z=-56+40*e+11*t,w.yaw=-.57+.57*e+.96*t,w.bite=W((c-5.3)/1.2)*(1-W((c-6.7)/1.3));return}S=m<40?1:m<72?.5:0,y+=x*(1-Math.exp(-11*t)),x*=Math.exp(-11*t),b===0&&(y*=Math.exp(-.69*t)),y=Math.max(-6,Math.min(6,y));let _=l;l+=Math.min(t,c-8)*(1+.25*S+(i?.036*i+.012*r:0)),l>=8.75-1e-10&&(l=Math.max(0,l-8.75),u++,f=p=!1);let E=i===3&&s?-s:u%2==0?1:-1;if(l<4.2){let e=l/4.2;w.x=E*(i===1?12:9)*Math.sin(e*Math.PI*(i===2?2:1)),w.y=2+(i===3?4.7:1.9)*Math.sin(e*Math.PI*2),w.z=-16-6*Math.sin(e*Math.PI);let t=e<.25?W(4*e):e>.75?-W(4*(1-e)):Math.sin(e*Math.PI*2);w.yaw=E*.98*t,w.bite=.18*Math.sin(e*Math.PI),w.danger=0}else if(l<6.55){f||(f=!0,d=y);let t=W((l-4.2)/1.25),n=W((l-5.45)/1.1);w.x=d*t,w.y=2-.65*t,w.z=-16+13.8*n,w.yaw=e||t===1?0:W(2*t)*Math.atan2(d-w.x,-w.z),w.danger=t,w.bite=t*(1-W((l-6.19)/.36))}else{let e=W((l-6.55)/2.2);w.x=d*(1-e)-E*8*Math.sin(e*Math.PI),w.y=1.35+.65*e-1.6*Math.sin(e*Math.PI),w.z=-2.2-13.8*e,w.yaw=-E*1.15*Math.sin(Math.PI*e),w.bite=0,w.danger=1-W(e*3)}if(l>=6.38&&!p)return p=!0,Math.abs(y-d)>2.35+.24*i?`clear`:(h=Math.max(0,h-26-(i?r+i:0)),C=1,`bite`);if(_<4.2&&l>=4.2)return`roar`}return{boss:w,step:k,shoot:E,dodge:O,strike:D,status:T,skip(){c<8&&(c=8)},get data(){return{age:c,form:i,cut:a,health:m,hull:h,charge:g,fired:_,over:v,player:y,red:C,dash:b,phase:l,locked:f&&!p,stress:S}}}}function me(e,t,n,r,i){let a,o=()=>a?.(!0);return t.addEventListener(`abort`,o,{once:!0}),e.addEventListener(`pointermove`,e=>{!a&&e.pointerType===`mouse`&&n()&&r(e)},{signal:t}),e.addEventListener(`pointerdown`,t=>{if(t.button!==0||a||!n()||t.target.closest(`button`))return;t.preventDefault();let s=t.pointerId,c=t.target,l=new AbortController,u={signal:l.signal,capture:!0};try{e.setPointerCapture(s)}catch{}a=t=>{a=void 0,l.abort(),t&&i(0),e.hasPointerCapture?.(s)&&e.releasePointerCapture(s)};let d=e=>{e.pointerId===s&&a?.(e.type!==`pointerup`)};if(window.addEventListener(`pointerup`,d,u),window.addEventListener(`pointercancel`,d,u),e.addEventListener(`lostpointercapture`,d,u),window.addEventListener(`pointermove`,e=>{e.pointerId===s&&(e.pointerType===`mouse`&&!(e.buttons&1)?o():r(e))},u),window.addEventListener(`pointerout`,t=>{t.pointerId===s&&!t.relatedTarget&&!e.hasPointerCapture?.(s)&&o()},u),t.pointerType===`touch`){let e=e=>{Array.from(e.touches).some(e=>e.target===c)||a?.(e.type===`touchcancel`)};window.addEventListener(`touchend`,e,u),window.addEventListener(`touchcancel`,e,u)}window.addEventListener(`orientationchange`,o,u),r(t),i(.12)},{signal:t}),{held:()=>!!a,cancel:o}}var{smoothstep:G,clamp:he,damp:ge}=o,K=(e=0,t=0,n=0)=>new s(e,t,n);async function _e(t){let n=await e(N+`abyss/bullet.glb`,{signal:t});if(!n.ok)throw Error(`Bullet `+n.status);let r=await n.arrayBuffer();t.throwIfAborted();let{scene:i}=await new M().parseAsync(r,``),a=()=>i.traverse(e=>{e instanceof E&&(e.geometry.dispose(),(Array.isArray(e.material)?e.material:[e.material]).forEach(e=>{e.map?.dispose(),(e.map?.image)?.close?.(),e.dispose()}))});return t.aborted&&(a(),t.throwIfAborted()),t.addEventListener(`abort`,a,{once:!0}),i}async function ve(e,t,i,a){let[o,s,d]=await Promise.all([F(e,i),R(e,t),_e(e)]);e.throwIfAborted();let f=new k,h=new u(64,1,.035,104),_=new c(5937,.044),v=_.color.clone(),y=new j(68371);f.fog=_,f.background=_.color;let x=de(f,t,i),w=new p(0x9fcddd,2.1),T=new p(4297644,3.8);w.position.set(-5,9,4),T.position.set(2,4,-8);let D=new b(0xf8ecab,0,9),M=new b(0xff4821,0,10),N=new O(0xc8faff,480,42,.42,.8,1.48);f.add(w,T,N,N.target,M,h,o.root,new l(9026252,1254201,.41)),h.add(s.root,D),D.position.set(.13,-.09,-.95);let I=new E(new S(.075,1.4,8),new r({color:0x9dfff3,transparent:!0,opacity:.8,depthWrite:!1})),L=d.clone();L.getObjectByName(`fire`).visible=!1,h.add(L),I.rotation.x=Math.PI/2,I.position.z=-.97,d.add(I);let se=[d,d.clone()].map(e=>(e.visible=!1,f.add(e),{model:e,velocity:K(),flight:0})),ce=new C,le=new Float32Array(180),ue=Array.from({length:60},()=>K(Math.random()-.5,Math.random()-.27,Math.random()-.5).multiplyScalar(5));ce.setAttribute(`position`,new A(le,3));let z=new g(ce,new n({color:0xb1ffff,size:.064,transparent:!0,depthWrite:!1,blending:2}));z.frustumCulled=!1,f.add(z),e.addEventListener(`abort`,()=>{x.dispose(),I.geometry.dispose(),I.material.dispose(),ce.dispose(),z.material.dispose(),f.clear()},{once:!0});let B=oe(document.documentElement.lang),V=document.createElement(`section`);V.id=`abyss`,V.tabIndex=-1,V.dir=`ltr`;function H(e,t,n,r=``){let i=document.createElement(e);return i.className=n,i.textContent=r,t.append(i),i}let U=H(`div`,V,`ab-scope`);H(`span`,U,``,`REAPER LEVIATHAN`);let fe=H(`i`,U,`ab-bar`),W=H(`i`,H(`div`,V,`ab-vitals`,`HP`),`ab-bar`),ve=H(`output`,V,`ab-depth`),q=H(`div`,V,`ab-focus`),ye=H(`strong`,q,``),be=H(`div`,V,`ab-hint`),xe=H(`div`,V,`ab-aim`),Se=H(`div`,V,`ab-damage`),Ce=H(`div`,V,`ab-controls`);function we(e,t,n){let r=H(`button`,e,``,t);return r.type=`button`,r.onclick=()=>{n(),V.isConnected&&V.focus({preventScroll:!0})},r}let Te=we(Ce,`‹  A`,()=>Qe(-1)),Ee=we(Ce,`D  ›`,()=>Qe(1));Te.setAttribute(`aria-label`,B.move+` A`),Ee.setAttribute(`aria-label`,B.move+` D`);let De=H(`div`,V,`ab-status`),Oe=we(De,B.skip,()=>Y.skip()),ke=we(De,`Ⅱ`,()=>Xe(!0));ke.setAttribute(`aria-label`,B.pause);let Ae=we(q,B.resume,()=>{X?Xe(!1):Ye()});we(q,B.back,()=>Pe());let J=P(),je=0,Me,Ne;e.addEventListener(`abort`,()=>{Me?.dispose(),Ne?.dispose()},{once:!0});let Y=pe(i,J?.cycle),X=!1,Pe=()=>{},Fe=``,Ie=0,Le=0,Z=1,Re=!1,ze=0,Be=0,Q=new m,Ve=K(),$=K(),He=K(),Ue=K(),We=K(),Ge=K(),Ke=K(.045,-.11,-.94),qe=()=>Ke;function Je(e){let t=e.clone(),n=K();return()=>n.copy(t).applyMatrix4(h.matrixWorldInverse)}function Ye(){et.cancel(),Y=pe(i,J?.cycle,je),Y.skip(),ze=0,Re=!1,Z=1,Be=0,Ie=0,Fe=``,Q.set(0,0),q.hidden=!0;for(let e of se)e.flight=0,e.model.visible=!1}function Xe(e){Y.status()!==`win`&&Y.status()!==`loss`&&X!==e&&(X=e,et.cancel(),Be=0,e&&Me?.pause(),a.pause(e),Fe=``,Ze())}function Ze(){let e=X?`pause`:Y.status();if(e===Fe)return;Fe=e,V.dataset.phase=e;let t=e===`intro`,n=e===`loss`,r=e===`win`;q.hidden=e===`fight`||t,Oe.hidden=!t,ke.hidden=r||n||X,U.hidden=W.parentElement.hidden=xe.hidden=Ce.hidden=e!==`fight`,q.hidden||(ye.textContent=X?B.pause:r?B.win:B.loss,Ae.textContent=X?B.resume:B.retry,Ae.hidden=r),be.hidden=!q.hidden,t&&(be.textContent=B.enter)}function Qe(e){!X&&Y.dodge(e)&&a.sound(`evade`,e)}function $e(e){let t=V.getBoundingClientRect();t.width&&t.height&&Q.set(he(2*(e.clientX-t.left)/t.width-1,-1,1),he(1-2*(e.clientY-t.top)/t.height,-1,1))}let et=me(V,e,()=>!X&&Y.status()===`fight`,$e,e=>{Be=e});V.onkeydown=e=>{if(e.code===`KeyP`)e.preventDefault(),e.repeat||Xe(!X);else if(!(e.target!==V||e.altKey||e.ctrlKey||e.metaKey)&&[`KeyA`,`KeyD`,`Space`,`KeyE`,`Enter`].includes(e.code)){if(e.preventDefault(),e.stopPropagation(),e.repeat)return;e.code===`KeyA`||e.code===`KeyD`?Qe(e.code===`KeyA`?-1:1):tt()}};function tt(){X?Xe(!1):Y.status()===`intro`?Y.skip():Y.status()===`fight`?Be=.14:Y.status()===`loss`?Ye():Pe()}function nt(e,t){X||(Q.x=he(Q.x+e*1.6,-1,1),Q.y=he(Q.y+t*1.6,-1,1))}function rt(e,t,n,r){if(t!==h.aspect&&(h.aspect=t,h.fov=64+16*(1-G(t,.44,1)),h.updateProjectionMatrix()),X){e.render(f,h);return}let c=Y.step(n),{age:l,over:u,hull:d,health:p,charge:m,player:g,locked:b,red:S,dash:C,phase:E,form:O,cut:k}=Y.data,A=Y.boss;if(O>je){je=O,J&&ee(J,`fishing:0`,O-1)&&re(ne()),Ne??=ie(o.root,`fishing`,i),Me?.dispose();let e=a.transform();Me=e&&ae(e,`fishing`,0,O-1),a.sound(O===1?`sink`:`roar`);for(let e of se)e.flight=0,e.model.visible=!1}O&&(Y.status()!==`loss`&&Me?.tick(Y.status()===`win`,J?.cycle),Ne?.pose(O-1,l,1-k/3.65,A.danger),k&&(be.textContent=[`Nautilus`,`Charybdis`,`Thalassa`][O-1]));let j=Y.status(),P=j===`fight`,F=j===`win`;(F||j===`loss`)&&ze===0&&(ze=1,et.cancel(),Be=0,F||Me?.pause(),F&&(J&&ee(J,`fishing:0`)&&re(ne()),a.sound(`sink`),te(`abyss.win`),d===100&&te(`abyss.clean`)));let I=F?G(u,.1,3):0,oe=1-G(l,0,8),R=G(l,.2,4.4),V=(j===`intro`?A.bite:A.danger)*(1-I);_.color.lerpColors(v,y,R),_.density=.044+.004*R+.004*V,w.intensity=2.1-R*1.52-.31*V,O&&(T.color.setHex([4570367,0xbf4bfb,0xb7ffe0][O-1]),_.density+=.004*G(k,0,1.4)),T.intensity=3.8-R*1.1+1.4*V,o.root.position.set(A.x,A.y-8*I,A.z-6*I);let H=i?0:(-.15*A.yaw+.026*Math.sin(l*2.35)+.13*Math.sin(Math.PI*A.injury))*(1-I);o.root.rotation.set(.16*oe,A.yaw,H+(i?.26:1.62)*I,`YXZ`);let de=j===`loss`?1-G(u,.05,1.4):1;o.tick(l,A.danger*de,A.bite*de,E,F?u:0);let pe=i?0:S*.12;h.position.set(g+pe*Math.sin(l*87),oe*6+(i?0:.08*Math.sin(l*1.6))+pe*Math.cos(l*64),0),$.copy(o.root.position),--$.y,$.z-=1.4,x.tick(l,R,V,$);let me=.33+.53*(1-G(t,.6,1.1));Ie=ge(Ie,Math.atan2($.x-g,-$.z)*me,5.4,n),h.rotation.set(-.26*oe-.15*I,-Ie,(i?0:.016*Math.sin(l*.9))+pe*.36,`YXZ`),h.updateMatrixWorld(),Ve.copy($).applyMatrix4(h.matrixWorldInverse),a.follow(Ve.x,Ve.z,P||j===`intro`?V:0,l),c&&a.sound(c),!Re&&l>=5.2&&(l<8&&a.sound(`roar`),Re=!0),N.position.copy(h.position),N.position.z-=1.12,N.intensity=he(3.35*h.position.distanceToSquared($),23,545)*G(l,3.25,5.25),N.target.position.copy($);let K=Math.max(0,1-(.49-m)*5),_e=!i&&j===`intro`&&l>6.32;if(s.root.visible=P||_e,s.tick(l,K,1-m/.49),L.visible=_e,_e){let e=G(l,6.32,6.79),n=G(l,7.32,7.92),r=Math.min(1,t*1.35);s.root.position.y-=.4*(1-e),L.position.set(-.205*r*(1-n)+n*.055,-.104-.47*(1-e)-.107*n,-.58+.14*n),L.scale.setScalar((.159-.104*n)*r),L.rotation.set(-.08,1.3+1.93*n,.08*(1-n),`YXZ`),L.visible=n<.985}if(_e?(D.position.set(-.12,.025,-.22),D.intensity=.33*G(l,6.32,6.78)*(1-G(l,7.32,7.92))):(D.position.set(.13,-.09,-.95),D.intensity=K*K*.57),M.position.copy($),M.position.z+=2,M.intensity=A.injury*21+V*6.4,P){if(nt((+r.has(`arrowright`)-r.has(`arrowleft`))*n,(+r.has(`arrowup`)-r.has(`arrowdown`))*n),(et.held()||Be>0)&&Y.shoot()){a.sound(`fire`,qe),Ge.copy(Ke).applyMatrix4(h.matrixWorld),Ue.set(Q.x,Q.y,.8).unproject(h).sub(h.position).normalize(),Le=Math.max(2.4,h.position.distanceTo($)),We.copy(h.position).addScaledVector(Ue,Le);let e=se.find(e=>e.flight<=0);e.velocity.subVectors(We,Ge).normalize(),e.model.position.copy(Ge),e.model.lookAt(We),e.flight=.65}Be=Math.max(0,Be-n)}for(let e of se){if(e.flight<=0)continue;let{model:t,velocity:r}=e,i=t.position,o=n*43;Ve.subVectors($,i),He.copy(i).addScaledVector(r,he(Ve.dot(r),0,o));let s=1.77+A.bite*.56,c=He.distanceTo($);P&&c<s&&Y.strike(c<1.14||A.bite>.55)?(a.sound(`hit`,Je(He)),te(`abyss.hit`),e.flight=0,Z=0,z.position.copy(He)):(e.flight-=n,i.addScaledVector(r,o),t.scale.setScalar(Math.min(1,.19+(.65-e.flight)*3))),t.visible=e.flight>0}if(z.visible=Z<.55,z.visible&&(Z+=n,z.material.opacity=1-G(Z,.1,.55),ue.forEach((e,t)=>{le[t*3]=e.x*Z,le[t*3+1]=e.y*Z,le[t*3+2]=e.z*Z}),ce.attributes.position.needsUpdate=!0),!F||u>2.65?Ze():Fe!==`sink`&&(Fe=`sink`,xe.hidden=Ce.hidden=be.hidden=U.hidden=ke.hidden=!0),P){fe.style.setProperty(`--v`,String(p/100)),W.style.setProperty(`--v`,String(d/100)),W.parentElement.firstChild.nodeValue!==`HP `+d&&(W.parentElement.firstChild.nodeValue=`HP `+d),xe.style.left=(Q.x+1)*50+`%`,xe.style.top=(1-Q.y)*50+`%`,xe.classList.toggle(`ab-contact`,A.injury>.4),xe.style.setProperty(`--charge`,String(1-m/.49));let e=b?`⚠  `+B.evade:A.injury>.56?B.hit:B.shoot+`   /   A · D   `+B.move;be.textContent!==e&&(be.textContent=e),be.classList.toggle(`ab-alert`,b),Te.disabled!==C>0&&(Te.disabled=Ee.disabled=C>0)}Se.style.opacity=String(S*.74);let q=`↓  `+Math.round(15+92*G(l,0,5))+` M`;ve.textContent!==q&&(ve.textContent=q),e.render(f,h)}return{ui:V,render:rt,confirm:tt,steer:nt,open(t,n=!1){let r=P();r?.journey!==J?.journey&&(J=r,Y=pe(i,J?.cycle)),v.setHex(n?139315:478049),Pe=t,Ze(),V.focus({preventScroll:!0});let a=()=>Xe(!0);document.addEventListener(`visibilitychange`,()=>{document.hidden&&a()},{signal:e}),window.addEventListener(`blur`,a,{signal:e}),window.addEventListener(`pagehide`,a,{signal:e})},cancel(){X||Y.status()===`win`||Y.status()===`loss`?Pe():Xe(!0)}}}export{ve as dive};