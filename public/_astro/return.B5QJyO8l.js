import{Q as e}from"./shared.DKTIx1_k.js";import{B as t,D as n,It as r,J as i,K as a,M as o,Nr as s,Ot as c,Pr as l,Tt as u,Ut as d,Wn as f,Xt as p,_r as m,_t as h,d as g,en as _,er as v,et as y,h as b,ht as x,kt as S,l as C,lr as w,tt as T,u as E,ur as D,v as O,w as k,yr as A}from"./three.core.BP33ekZj.js";import{n as ee,t as te}from"./night-reach.CR6NDYQo.js";import{t as j}from"./BufferGeometryUtils.G0ZY29qZ.js";import{_ as ne,a as M,c as re,d as ie,f as N,g as ae,h as oe,i as se,l as ce,o as P,r as F,t as le,u as ue}from"./beyond.1gqOnHgn.js";import{t as de}from"./bari-map.mkHLpXwY.js";function I(e){return(1-e*e)*(.026*Math.sin(e*9+.27)+.013*Math.sin(e*23-1.6)+.006*Math.sin(e*45+.7))}function L(e){let{radius:t,widthSegments:n,heightSegments:r}=e.parameters,{position:i,uv:a,normal:o}=e.attributes;if(t===50){let n=Float32Array.from({length:i.count},(e,n)=>Math.abs(i.getX(n))/t);e.setAttribute(`cutDistance`,new E(n,1))}for(let e=1;e<r;e++){let s=I(Math.cos(e*Math.PI/r));for(let r=0;r<=n;r++){let c=e*(n+1)+r,l=i.getX(c)/t;if(Math.abs(l)>=.34)continue;let d=i.getY(c)/t,f=i.getZ(c)/t,p=l+s*(1-Math.abs(l)/.34)**2,m=Math.sqrt((1-p*p)/(1-l*l));i.setXYZ(c,p*t,m*d*t,m*f*t),o.setXYZ(c,p,m*d,m*f);let h=Math.atan2(f*(p-l*m),l*p+f*f*m);a.setXY(c,a.getX(c)+h/(2*Math.PI),a.getY(c)+(Math.asin(u.clamp(m*d,-1,1))-Math.asin(d))/Math.PI)}}}function R(e,n,r){let i=new g,a=[],o=[],c=[];for(let t=0;t<=e;t++){let i=t*Math.PI/e,s=Math.cos(i),l=I(s),u=Math.sqrt(1-l*l);for(let e=0;e<=n;e++){let d=e*2/n-1,f=Math.sin(i)*d;if(a.push(50*l,50*s*u,r?0:50*f*u),o.push(r?d:f,s),e&&t){let i=t*(n+1)+e,a=i-n-2;r?c.push(a,i,a+1,a,i-1,i):c.push(a,a+1,i,a,i,i-1)}}}return i.setAttribute(`position`,new t(a,3)),i.setAttribute(`uv`,new t(o,2)),i.setIndex(c),i.boundingSphere=new w(new s,55),i}function z(){let e=new Uint8Array(16384),t=47869;for(let n=0;n<e.length;n++)t=Math.imul(t,1664525)+0x3c6ef35f>>>0,e[n]=t>>>24;let r=new n(e,64,64);return r.wrapS=r.wrapT=f,r.generateMipmaps=!0,r.magFilter=x,r.minFilter=h,r.needsUpdate=!0,r}var B=`
 uniform float hand,opening,flow,energy;
 uniform sampler2D rock;
 varying vec2 field;
 void main(){
  vec2 p=field;
  float r=length(p);
  // A common large contour and different extrusion, flow and inclusions
  // on either face. Keep the two boundaries in register when they cool.
  vec2 drift=vec2(hand*.057,-.033)*flow;
  vec2 plates=texture2D(rock,(p*5.+drift)/64.).rg-.5;
  vec2 folded=p+plates*.124;
  vec4 vein=texture2D(rock,(folded*14.+hand*12.+drift*2.)/64.);
  vec3 ore=texture2D(rock,(folded*35.+vein.rg*1.27+hand*7.)/64.).rgb;
  float seam=r+.033*plates.r+.014*(vein.g-.5);
  float aa=clamp(.65*fwidth(r),.005,.046);
  float strata=sin(28.*seam+3.1*vein.r+1.6*plates.g);
  float crust=smoothstep(.949-aa,.974+aa,seam);
  float iron=1.-smoothstep(.172-aa,.204+aa,seam);
  float metal=1.-smoothstep(.518-aa,.563+aa,seam);
  float cells=vein.b*.68+ore.r*.32;
  float split=1.-smoothstep(.009,.058+aa,abs(vein.r-.53+.15*plates.g));
  float lava=smoothstep(.32,.89,cells+.13*strata+.17*plates.g);
  vec3 ember=mix(vec3(.026,.010,.009),vec3(.59,.064,.012),lava);
  vec3 basalt=vec3(.009,.017,.031)*(.46+ore.b*1.04)+vec3(.017,.011,.008)*vein.a;
  vec3 mantle=mix(ember,basalt,crust)+split*vec3(.69,.17,.036)*(.16+.8*lava)*(1.-.91*crust);
  vec3 liquid=mix(vec3(.42,.047,.008),vec3(1.,.53,.125),clamp(.17+cells*.81+.18*strata,0.,1.));
  vec3 seed=vec3(1.,.87,.55)*(.84+.16*ore.g);
  // The starboard key reveals the cool minerals in the crust. The
  // opposing face stays in shadow except for the incandescent veins.
  mantle*=mix(vec3(.86,.61,.58),vec3(1.,1.16,1.3),.5+.5*hand);
  mantle+=vec3(.014,.028,.054)*max(0.,hand)*crust;
  vec3 color=mix(mantle,mix(liquid,seed,iron),metal);
  float boundary=1.-smoothstep(.005,.030+aa,abs(seam-.54));
  color+=vec3(.39,.17,.065)*boundary;
  // A thin ice-blue welding front cools from the surface towards the iron.
  float weld=1.-smoothstep(.009,.039+aa,abs(seam-opening));
  color*=mix(.48,1.,smoothstep(.01,.50,opening))*(.78+.22*energy);
  color+=vec3(.14,.55,.72)*energy*weld*4.*opening*(1.-opening);
  color+=vec3(.044,.094,.15)*smoothstep(.969,1.,r)*(.42+.74*ore.g);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`,V=`
 uniform float opening,flow,energy;
 uniform sampler2D rock;
 varying vec2 field;
 void main(){
  vec2 p=field;
  float u=abs(p.x),v=abs(p.y);
  vec2 wind=texture2D(rock,(p*vec2(2.4,8.)-vec2(0.,flow*.24))/64.).rg-.5;
  float t=p.y+.093*wind.x+.035*p.x*wind.y;
  float filaments=texture2D(rock,vec2(p.x*3.+wind.x,t*24.-flow*.11)/64.).g;
  float arc=1.-smoothstep(.004,.023+fwidth(t),abs(t-.052*sin(5.*p.x+flow*.29)));
  float dust=exp(-6.*v)*(.36+.92*filaments);
  float reflection=(.19+.57*smoothstep(.43,1.,u))*(.36+filaments);
  vec3 heat=vec3(1.,.28,.062)*dust+reflection*vec3(.39,.051,.009);
  vec3 plasma=mix(vec3(1.,.72,.38),vec3(.28,.82,1.),1.-opening);
  heat+=plasma*arc*(.43+.4*filaments);
  float a=energy*(1.-smoothstep(.51,.95,v))*smoothstep(.0,.13,opening);
  gl_FragColor=vec4(heat,.70*a);
  #include <colorspace_fragment>
 }`;function fe(e){let t=e?92:46,n={rock:{value:z()},flow:{value:0},energy:{value:1},opening:{value:1}},r=R(t,e?6:4,!1),i=[];function a(e,t){let a=new v({side:2,uniforms:{...n,hand:{value:t}},fragmentShader:B,vertexShader:`
    varying vec2 field;
    uniform float opening,hand;
    void main(){
     field=uv;
     vec3 p=position;
     float inset=max(0.,1.-length(uv));
     // The hot centre bows into the opening. The outer rim never moves
     // away from the shell and all displacement vanishes at closure.
     p.x-=opening*hand*inset*(.74+.13*inset+.05*hand);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`}),o=new c(r,a);o.name=t<0?`Western mantle`:`Eastern mantle`,e.add(o),i.push(o)}let o=new c(R(t,1,!0),new v({uniforms:n,transparent:!0,blending:2,depthWrite:!1,fragmentShader:V,vertexShader:`
   varying vec2 field;
   uniform float opening;
   void main(){
    field=uv;
    float a=opening*.15;
    vec3 p=position;
    // Rotate each endpoint around the same axis as its hemisphere.
    p.xy=vec2(p.x*cos(a)+uv.x*(opening*10.+p.y*sin(a)),p.y*cos(a)-uv.x*p.x*sin(a));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`}));o.name=`Recombination arc`;function s(e){n.opening.value=e,o.visible=e>0;for(let t of i)t.visible=e>0}function l(e,t,r){t||(n.flow.value+=e*(r?.5:1)),n.energy.value=r?.54:t?.72:1}return{shear:L,expose:a,vapour:o,open:s,advance:l,air:{flow:n.flow,opening:n.opening,energy:n.energy}}}function H(e,t,n){let{radius:r,widthSegments:i,heightSegments:a}=t.parameters,o=i/2,s=a/2,c=t.attributes.position,l=1+(n?.11:.3)/r,u=new Float32Array(3*(o+1)*(s+1)),d=new Uint16Array(6*o*(s-1)),f=0;for(let e=0;e<=s;e++)for(let t=0;t<=o;t++){let n=2*(e*(i+1)+t),r=e*(o+1)+t;if(u[3*r]=c.getX(n)*l,u[3*r+1]=c.getY(n)*l,u[3*r+2]=c.getZ(n)*l,t===o||e===s)continue;let a=r+o+2;e>0&&(d[f++]=r+1,d[f++]=r,d[f++]=a),e<s-1&&(d[f++]=r,d[f++]=a-1,d[f++]=a)}let p=new g;p.setAttribute(`position`,new E(u,3)),p.setIndex(new E(d,1)),e.geometry=p,t.dispose()}function pe(e,t,n,r){let i=e.children.filter(e=>e instanceof a).map(e=>e.children.filter(e=>e instanceof c&&e.geometry instanceof D));if(i.length!==2||i.some(e=>e.length!==3))return;let[o,s,l]=i[0],u=o.material.map,d=s.material.map;if(!u||!d)return;d.colorSpace=``,t||(u.anisotropy=d.anisotropy=1);let f={value:n},p=o.geometry.parameters.radius,m={value:(s.geometry.parameters.radius/p)**2-1},h=new v({uniforms:{...r,key:f,cloudDepth:m,day:{value:u},cover:{value:d}},defines:t?{CLOUD_SHADOW:1}:{},vertexShader:`
   uniform vec3 key;
   uniform float flow,cloudDepth;
   attribute float cutDistance;
   varying vec3 radial,toEye;
   varying vec2 groundUV,cloudUV;
   #ifdef CLOUD_SHADOW
    varying vec2 castUV;
   #endif
   varying float faultDistance;
   // Intersect a unit-sphere surface ray with the original 50.42 cloud
   // radius. Project the short displacement onto the map's local axes.
   vec2 drift(vec3 dir,vec3 east,vec3 north,float span){
    float mu=max(0.,dot(normal,dir));
    float travel=cloudDepth/(sqrt(mu*mu+cloudDepth)+mu);
    vec2 shift=vec2(dot(east,dir)/span,2.*dot(north,dir));
    return shift*(travel*.15915494*smoothstep(.13,.31,span));
   }
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    radial=mat3(modelMatrix)*normal;
    toEye=cameraPosition-p.xyz;
    groundUV=uv;
    vec2 wind=uv+vec2(flow*.00063,0.);
    float span=max(.13,length(normal.xz));
    vec3 east=vec3(normal.z,0.,-normal.x)/span;
    vec3 north=cross(normal,east);
    cloudUV=wind+drift(normalize(toEye*mat3(modelMatrix)),east,north,span);
    // The cloud seen by the pilot moves with the viewpoint. Its shadow
    // is cast from the sun and must not follow the approaching camera.
    #ifdef CLOUD_SHADOW
     castUV=wind+drift(normalize(key*mat3(modelMatrix)),east,north,span);
    #endif
    faultDistance=cutDistance;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,fragmentShader:`
   uniform sampler2D day,cover;
   uniform vec3 key;
   uniform float opening,energy;
   varying vec3 radial,toEye;
   varying vec2 groundUV,cloudUV;
   #ifdef CLOUD_SHADOW
    varying vec2 castUV;
   #endif
   varying float faultDistance;
   void main(){
    vec3 n=normalize(radial),v=normalize(toEye),sun=normalize(key);
    float mu=clamp(dot(n,v),0.,1.),solar=dot(n,sun);
    float dawn=smoothstep(-.17,.23,solar);
    float limb=1.-mu,airmass=limb*limb;
    vec3 albedo=texture2D(day,groundUV).rgb;
    float mist=texture2D(cover,cloudUV).r;
    float shadow=mist;
    #ifdef CLOUD_SHADOW
     shadow=texture2D(cover,castUV).r;
    #endif
    float ocean=smoothstep(.002,.021,albedo.b-max(albedo.g,albedo.r));
    vec3 floorLight=vec3(.002,.006,.014)+albedo*vec3(.042,.077,.136);
    vec3 color=mix(floorLight,albedo*(.25+.94*max(0.,solar)),dawn);
    color*=1.-dawn*.42*shadow;
    // A broad glint on open sea, obscured by the cloud layer above it.
    float mirror=max(0.,dot(reflect(-sun,n),v));
    color+=vec3(.58,.68,.77)*ocean*pow(mirror,38.)*dawn;
    vec3 cirrus=mix(vec3(.021,.042,.086),vec3(.94,.964,1.),dawn*(.51+.49*max(0.,solar)));
    color=mix(color,cirrus,smoothstep(.035,.89,mist)*.92);
    float dusk=1.-smoothstep(.0,.21,abs(solar));
    vec3 sky=mix(vec3(.008,.045,.133),vec3(.072,.317,.65),dawn);
    color=mix(color,sky,airmass*(.27+.54*limb));
    color+=vec3(.17,.064,.021)*dusk*(.12+.55*airmass);
    float edge=1.-smoothstep(.008,.052,faultDistance);
    color+=edge*energy*opening*mix(vec3(.037,.184,.284),vec3(.43,.079,.011),opening);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`}),g=new v({uniforms:{key:f,radius:{value:p},thickness:{value:l.geometry.parameters.radius-p}},side:1,transparent:!0,blending:2,depthWrite:!1,vertexShader:`
   varying vec3 radial,toEye;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    radial=mat3(modelMatrix)*position;
    toEye=cameraPosition-p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,fragmentShader:`
   uniform vec3 key;
   uniform float radius,thickness;
   varying vec3 radial,toEye;
   void main(){
    vec3 v=normalize(toEye);
    vec3 tangent=radial-v*dot(radial,v);
    float impact=length(tangent);
    float h=(impact-radius)/thickness;
    float solar=dot(tangent,normalize(key))/max(.001,impact);
    float lit=smoothstep(-.25,.36,solar);
    // The sun grazes a longer column of dense air at the terminator.
    float dusk=1.-smoothstep(.015,.23,abs(solar+.045));
    float fade=smoothstep(-.13,.015,h)*(1.-smoothstep(.71,1.,h));
    float density=exp(-2.48*max(0.,h));
    vec3 sky=mix(vec3(.017,.102,.34),vec3(.27,.69,1.),lit);
    sky+=vec3(.63,.185,.054)*dusk*density;
    gl_FragColor=vec4(sky,fade*density*(.38+.52*lit));
    #include <colorspace_fragment>
   }`}),_=[o.material,s.material,l.material];for(let[e,n,r]of i)e.material=h,e.name=`Earth · surface`,H(r,r.geometry,t),r.material=g,r.name=`Earth · limb`,n.removeFromParent(),n.geometry.dispose();_.forEach(e=>e.dispose())}var U=.22,W=Math.PI*2,G=-1.34,K=.084,q=-.82,J=.544,Y=-1.438,X=.531;function Z(){let e=new C,n=e.attributes.normal,r=new t(new Float32Array(n.count*3),3);for(let e=0;e<n.count;e++){let t=n.getY(e)>.5?1:n.getZ(e)>.5?.54:.28;r.setXYZ(e,t,t,t)}return e.setAttribute(`color`,r),e}function Q(e,t,n,r){let i=new a,o=new l;i.position.set(t*2.28,-.835,-2.14),i.rotation.y=-t*.48,i.updateMatrix(),e.add(i);let s=new y(n,r,35),c=new d,f=new O,p=new O(8842738),m=new O(0xffb871);i.add(s);function h(e,n,r,i,a,o=0){c.position.set(t*n,.022,r),c.rotation.set(0,o*t,0),c.scale.set(i,.042,a),c.updateMatrix(),s.setMatrixAt(e,c.matrix),s.setColorAt(e,p)}for(let e=0;e<21;e++)h(e,G+K*e,.28,.044,e%5?.101:.223);for(let e=0;e<8;e++){let t=e*W/8;h(21+e,q+.104*Math.cos(t),J+.104*Math.sin(t),.052,.036,-t)}for(let e=0;e<6;e++)h(29+e,Y+e%3*.084,X+(e<3?-1:1)*.077*(1-e%3*.33),.073,.04);let g=-1;return{panel:i,meter:o,show(e,n,r,i,a,c){let l=e===1&&n===t,d=r*t>=U,h=e===2?Math.round(21*i):e===1?11+Math.round(r*t*10):Math.ceil(4+a*16),_=e===2?Math.ceil(i*8):l?Math.ceil(c*8):0;o.set(h,_,l?d?1:-1:0,u.smoothstep(i,0,1));let v=h*36+_*4+Number(l)*2+Number(d);if(v===g)return;g=v;let y=l&&!d?m:p;for(let e=0;e<21;e++)s.setColorAt(e,f.copy(y).multiplyScalar(e<h?.82:.068));for(let e=0;e<8;e++)s.setColorAt(21+e,f.copy(y).multiplyScalar(e<_?.98:.135));for(let e=29;e<35;e++)s.setColorAt(e,f.copy(y).multiplyScalar(l?.97:.05));s.instanceColor.needsUpdate=!0}}}function me(e,t){let n=new r({color:3622229,roughness:.36,metalness:.51});return n.onBeforeCompile=n=>{n.uniforms.portGauge={value:e},n.uniforms.starboardGauge={value:t};let r=`varying vec3 vCabin;
`;n.vertexShader=`attribute float finish;
`+r+n.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
   vCabin=vec3(uv,finish);`),n.fragmentShader=`uniform vec4 portGauge,starboardGauge;
`+r+n.fragmentShader.replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
    float part=abs(vCabin.z);
    vec2 p=vCabin.xy;
    vec2 pixel=fwidth(p);
    vec3 cyan=vec3(.11,.74,.85);
    if(part<1.5){
     // Anodised spar, rubber channel and a recessed light pipe along it.
     float across=abs(fract(p.y+(part<.5?.16:.385))-.5);
     float joint=abs(fract(p.x*(part<.5?32.:9.)+.5)-.5);
     float aa=min(.032,pixel.y*.6);
     float groove=1.-smoothstep(.043-aa,.058+aa,across);
     float fibre=1.-smoothstep(.006-aa,.013+aa,across);
     float clampBand=1.-smoothstep(.031,.055+min(.06,pixel.x),joint);
     float edge=1.-smoothstep(.008,.037,abs(across-.073));
     diffuseColor.rgb*=mix(1.34+.85*edge,.23,groove);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.047,.044),clampBand);
     totalEmissiveRadiance+=cyan*(.285*fibre+.021*groove)*(1.-clampBand);
     roughnessFactor=.29+.21*groove;
    }else if(part<2.5){
     // The light cast onto the deck follows the illuminated keys exactly.
     vec4 display=vCabin.z<0.?portGauge:starboardGauge;
     float slot=(p.x+1.34)/.084;
     float rangeBar=1.-smoothstep(.0,.83,max(-slot,slot-display.x+1.));
     float strip=1.-smoothstep(.0,.155,abs(p.y-.28));
     float dial=1.-smoothstep(.0,.076,abs(length(p-vec2(-.82,.544))-.104));
     float arrow=1.-smoothstep(.025,.161,length(p-vec2(-1.354,.531)));
     vec3 activeLight=display.z<0.?vec3(.96,.41,.105):cyan;
     float spill=rangeBar*strip*.128+dial*(.016+.012*display.y)+arrow*abs(display.z)*.22;
     totalEmissiveRadiance+=activeLight*spill;
     float lip=min(1.57-abs(p.x),.70-abs(p.y));
     diffuseColor.rgb*=.29+.48*smoothstep(.0,.08,lip);
     roughnessFactor=.25;
    }else if(part<3.5){
     diffuseColor.rgb=vec3(.229,.256,.269);
     metalnessFactor=.73;
     roughnessFactor=.27;
    }else{
     float ribs=abs(fract(27.*p.x)-.5);
     diffuseColor.rgb*=.52+.22*smoothstep(.01,.12,ribs)*(1.-smoothstep(.006,.026,pixel.x));
    }`).replace(`#include <opaque_fragment>`,`
    // Broad reflection of the globe on the inward-facing metal. The fiery
    // meridian closes with Earth.split(), including while charge unwinds.
    vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float earthshine=smoothstep(.32,.998,-ray.z);
    float seam=(1.-portGauge.w)*(1.-smoothstep(.0,.25,abs(ray.x+.13*ray.y)));
    vec3 limb=mix(vec3(.037,.095,.169),vec3(.224,.077,.023),seam);
    outgoingLight+=limb*earthshine*(.5+metalnessFactor);
    #include <opaque_fragment>`)},n}function he(e,t){let n=Z(),r=new S({vertexColors:!0,toneMapped:!1}),i=[Q(e,-1,n,r),Q(e,1,n,r)],a=[];function o(e,t,n){let{uv:r,position:i}=e.attributes;if(Math.abs(t)===2)for(let e=0;e<r.count;e++)r.setXY(e,Math.sign(t)*i.getX(e),i.getZ(e));e.setAttribute(`finish`,new T(new Int8Array(i.count).fill(t),1)),n&&e.applyMatrix4(n),a.push(e)}let l=t?10:8;o(new m(3.43,.17,l,t?88:64).scale(1.8,1,1).translate(0,0,-3.9),0);for(let e of[-1,1]){let n=new b([new s(e*4,-3.2,-4),new s(e*4.3,1,-4),new s(e*2.7,3.8,-4)]),r=new A(n,t?20:16,.14,l),a=r.attributes.uv;for(let t=0;t<a.count;t++)a.setY(t,e*a.getY(t));o(r,1);for(let e of[.25,.53,.8]){let t=new k(.166,.166,.11,l);t.applyQuaternion(new _().setFromUnitVectors(new s(0,1,0),n.getTangentAt(e)));let r=n.getPointAt(e);o(t.translate(r.x,r.y,r.z),3)}let c=i[e<0?0:1].panel.matrix,u=(t,n,r,i,a,s,l)=>o(new C(i,a,s).translate(e*t,n,r),l,c);u(0,-.785,0,3.14,1.52,1.4,4),u(0,-.012,0,3.14,.026,1.4,2*e),u(-1.26,.016,.681,.55,.03,.028,3),u(.445,.016,.681,2.2,.03,.028,3),u(-1.544,.016,0,.03,.03,1.332,3),u(0,-.06,.711,3.13,.021,.022,3),o(new m(.144,.01,t?5:4,t?28:18).rotateX(-Math.PI/2).translate(e*q,.011,J),3,c)}let u=new c(j(a),me(i[0].meter,i[1].meter));u.name=`VII · cabina`,e.add(u);for(let e of a)e.dispose();return i}function ge(e){let t=0;return(n,r,i,a)=>{if(n.skip)t=0,e.line(``,0);else if(a){let n=e.audio?.takeLength?.(`home`);t=n?r+n+.12:0,e.line(`home`,Math.max(5,t))}let o=r<t?r/t:1;return P(i+n.dt*(n.use?.63:-.21),0,o)}}async function $(t,n){let{scene:r,camera:a}=t,s=le(t.lang),c=M(r),l=M(r),d=M(c),f=(await de(l,t.high)).route[0],h=ae(r,l),g=r.fog;r.fog=null,r.background=new O(198168),l.visible=!1,a.far=2450,a.updateProjectionMatrix(),ne(c,t.high);let _=t.high&&!t.touch,v=fe(_),y=ie(c,!1,_,v);y.sphere.position.set(0,0,-133),y.split(1);let b=N(c,new o(0xffead8,3),15,8,7);pe(y.sphere,_,b.position,v.air),N(c,new i(0xb9c9ff,0xd58455,.51)),se(c,0xb7d2ff,72,48,-217,158);let x=oe(c);x.position.set(53,0,-112);let S=ue(7632763,.29),C=ce(8713983),w=he(d,_),T=await ee(),E=[-1,1].map((e,t)=>{let n=T.actor(d,e>0?0xc1bcb4:0xacaabf,!1,e*.94);n.g.scale.setScalar(.91+e*.028);let{panel:r,show:i}=w[t],a=te(n.limbs[+(e>0)],r);return{...n,s:e,show:i,tap:a}}),D=N(d,new p(9089783,7,5),0,.41,.13),k=[1,-1,1,-1],A=new O(9089783),j=new O(0x98f1da),I=0,L=0,R=0,z=0,B=Array.from({length:7},(e,t)=>{let n=re(c,new m(2,.032,5,50),t%2?C:S);return n.visible=!1,n});function V(){let e=Math.max(.08,a.aspect*Math.tan(a.fov*Math.PI/360)*.94);return Math.max(a.aspect<1?201:133,50.82*Math.hypot(1,1/e)+10/e+7.2)}let H=-V(),U=a.aspect<1?2.16:.32,W=0,G=n?.land?3:n?.earth?2:0,K=G,q=0,J=0,Y=0,X=0,Z=0,Q=!1,me=ge(t);t.cinematic=!0;let $=e=>{q=0,K=e,Q=!1,e===2&&t.checkpoint({earth:!0}),e===3&&t.checkpoint({land:!0})};return t.music(G===3?`adriatic`:`repair`),{tick(n){q+=n.dt;let i=!Q;if(Q=!0,t.driving=K===1,K<=3&&v.advance(n.dt,t.reduced,t.mild),K<=2){i&&K===0&&t.line(`save`,5),K===1&&(Y=P(Y+n.dt*n.right*2.26,-1,1),t.reduced||(z+=n.dt/(t.mild?14.8:10.52))),K===2&&(J=me(n,q,J,i));let r=a.aspect<1,o=r?2.16:.32;a.position.set(0,0,o),a.lookAt(0,0,-10);let c=K===2&&!t.reduced;c&&(L+=n.dt);let l=Math.tanh(L/12);H=-V()+7.2*l,U=o,W=c?.6*(1-l*l):0,y.sphere.position.z=H,y.sphere.rotation.z=.13;let d=v.air.flow.value;x.rotation.y=d*.88,x.position.z=-45,x.position.x=27-54*F(z,0,1),x.position.y=8+Math.sin(d)*2,x.scale.setScalar(K===1?3.5:1.55);let f=k[X]??0,p=t.mild?3.7:2.63,m=Math.max(0,p-q);I=u.damp(I,Number(K===1),8,n.dt),D.color.copy(A).lerp(j,J),D.position.x=t.reduced?0:Y*.31*I,E.forEach(({animate:e,g:i,s:a,tap:o,show:s,skull:c},l)=>{let u=t.audio?.face?.(l===0?`greyA`:`greyB`),d=u?.stress??0,h=+!t.reduced;i.position.set(a*(r?1.03:1.55),-2.17,-2.36),i.rotation.y=-a*(.53+1.54*I+.175*Math.sin(n.time+l)*(1-I)*h),i.rotation.z=.049*Y*I*h,e(n.time*h+l*1.72,0,u,-a*.18+.24*f*I*h),c.rotation.x+=.12*J-.052*d*h,s(K,f,Y,J,d,m/p),o(-a*.82,.09+.041*(1-J),.544,.61+.39*Math.max(J,I))}),B.forEach((e,r)=>{if(e.visible=K===1&&!t.reduced,!e.visible)return;let i=(n.time*.59+r/7)%1;e.position.set(Math.sin(r*2.1)*12-Y*4,2*Math.cos(r),-73+i*66),e.scale.setScalar(1+i*4)}),K===0?(t.hud(s[0],s[1]),(q>=6||n.pressed||n.skip)&&(t.line(``,0),$(1))):K===1?(t.reduced||a.rotateZ(-.13*Y),t.hud(s[1]+` · `+(X+1)+`/4`,(f>0?`→`:`←`)+`   `+m.toFixed(1)+` s`),q>=p&&(Y*f<.22?(t.hurt(t.mild?130:328),t.sound(`impact`)):(t.sound(`rush`,f),t.hp>0&&e(`evade`,++Z)),q=0,++X===4&&$(2))):(x.visible=!1,y.split(1-F(J,0,1)),t.hud(s[2],Math.floor(J*100)+` %`,s[3]),J>=1&&($(3),t.sound(`chime`),t.music(`adriatic`)))}else if(K===3){i&&(t.line(`echo`,5),t.music(`adriatic`)),t.reduced||(R+=n.dt);let e=R,r=F(e,0,4.52);y.split(0),d.visible=x.visible=!1,y.sphere.position.z=u.lerp(H,-51,r)+W*e*(1-P(e/4.52,0,1))**2,y.sphere.rotation.z=.13,y.sphere.rotation.y=.4*F(e,0,1.3)+r*.84,b.position.x=15+r*7,a.position.set(0,0,U*(1-r)),a.lookAt(0,0,-1),(q>4.5||n.skip)&&$(4),t.hud(s[4],`41°08′ N  ·  16°52′ E`)}else{i&&(c.visible=!1,l.visible=!0,r.fog=g);let e=t.reduced?1:F(q,0,12.6),o=1-(1-e)**2.82;a.position.set(-180+(f.x+180)*o,1.72+173*(1-e)**1.39,-150+(f.z+150)*o),h.sky.position.copy(a.position),h.wind.value=t.reduced?0:n.time,a.lookAt(-14,8*e,-14),t.hud(`Bari  /  `+s[4],`Piazza San Nicola · `+Math.round(a.position.y)+` m`),(q>13.33||n.skip)&&t.done()}}}}export{$ as create};