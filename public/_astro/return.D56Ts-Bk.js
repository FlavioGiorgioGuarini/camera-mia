import{U as e}from"./_...lang_.astro_astro_type_script_index_0_lang.Av0obyGC.js";import{Et as t,Kn as n,N as r,O as i,Pr as a,V as o,Wt as s,Y as c,Zt as l,d as u,dr as d,fr as f,gt as p,kt as m,l as h,nr as g,q as _,tt as v,u as y,v as b,vt as x,yr as S}from"./three.core.BVXvRJJn.js";import{n as ee,t as te}from"./night-reach.BFsVBQbX.js";import{_ as ne,a as C,c as re,d as ie,f as w,g as ae,h as oe,i as se,l as T,m as ce,o as E,r as D,s as le,t as ue,u as O,v as k}from"./beyond.T3enJ1VT.js";import{t as de}from"./bari-map.upu5i-Nj.js";function A(e){return(1-e*e)*(.026*Math.sin(e*9+.27)+.013*Math.sin(e*23-1.6)+.006*Math.sin(e*45+.7))}function j(e){let{radius:n,widthSegments:r,heightSegments:i}=e.parameters,{position:a,uv:o,normal:s}=e.attributes;if(n===50){let t=Float32Array.from({length:a.count},(e,t)=>Math.abs(a.getX(t))/n);e.setAttribute(`cutDistance`,new y(t,1))}for(let e=1;e<i;e++){let c=A(Math.cos(e*Math.PI/i));for(let i=0;i<=r;i++){let l=e*(r+1)+i,u=a.getX(l)/n;if(Math.abs(u)>=.34)continue;let d=a.getY(l)/n,f=a.getZ(l)/n,p=u+c*(1-Math.abs(u)/.34)**2,m=Math.sqrt((1-p*p)/(1-u*u));a.setXYZ(l,p*n,m*d*n,m*f*n),s.setXYZ(l,p,m*d,m*f);let h=Math.atan2(f*(p-u*m),u*p+f*f*m);o.setXY(l,o.getX(l)+h/(2*Math.PI),o.getY(l)+(Math.asin(t.clamp(m*d,-1,1))-Math.asin(d))/Math.PI)}}}function M(e,t,n){let r=new u,i=[],s=[],c=[];for(let r=0;r<=e;r++){let a=r*Math.PI/e,o=Math.cos(a),l=A(o),u=Math.sqrt(1-l*l);for(let e=0;e<=t;e++){let d=e*2/t-1,f=Math.sin(a)*d;if(i.push(50*l,50*o*u,n?0:50*f*u),s.push(n?d:f,o),e&&r){let i=r*(t+1)+e,a=i-t-2;n?c.push(a,i,a+1,a,i-1,i):c.push(a,a+1,i,a,i,i-1)}}}return r.setAttribute(`position`,new o(i,3)),r.setAttribute(`uv`,new o(s,2)),r.setIndex(c),r.boundingSphere=new d(new a,55),r}function N(){let e=new Uint8Array(16384),t=47869;for(let n=0;n<e.length;n++)t=Math.imul(t,1664525)+0x3c6ef35f>>>0,e[n]=t>>>24;let r=new i(e,64,64);return r.wrapS=r.wrapT=n,r.generateMipmaps=!0,r.magFilter=p,r.minFilter=x,r.needsUpdate=!0,r}var P=`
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
 }`,F=`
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
 }`;function fe(e){let t=e?92:46,n={rock:{value:N()},flow:{value:0},energy:{value:1},opening:{value:1}},r=M(t,e?6:4,!1),i=[];function a(e,t){let a=new g({side:2,uniforms:{...n,hand:{value:t}},fragmentShader:P,vertexShader:`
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
    }`}),o=new m(r,a);o.name=t<0?`Western mantle`:`Eastern mantle`,e.add(o),i.push(o)}let o=new m(M(t,1,!0),new g({uniforms:n,transparent:!0,blending:2,depthWrite:!1,fragmentShader:F,vertexShader:`
   varying vec2 field;
   uniform float opening;
   void main(){
    field=uv;
    float a=opening*.15;
    vec3 p=position;
    // Rotate each endpoint around the same axis as its hemisphere.
    p.xy=vec2(p.x*cos(a)+uv.x*(opening*10.+p.y*sin(a)),p.y*cos(a)-uv.x*p.x*sin(a));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`}));o.name=`Recombination arc`;function s(e){n.opening.value=e,o.visible=e>0;for(let t of i)t.visible=e>0}function c(e,t,r){t||(n.flow.value+=e*(r?.5:1)),n.energy.value=r?.54:t?.72:1}return{shear:j,expose:a,vapour:o,open:s,advance:c,air:{flow:n.flow,opening:n.opening,energy:n.energy}}}function pe(e,t,n,r){let i=e.children.filter(e=>e instanceof _).map(e=>e.children.filter(e=>e instanceof m&&e.geometry instanceof f));if(i.length!==2||i.some(e=>e.length!==3))return;let[a,o,s]=i[0],c=a.material.map,l=o.material.map;if(!c||!l)return;l.colorSpace=``,t||(c.anisotropy=l.anisotropy=1);let u={value:n},d=new g({uniforms:{...r,key:u,day:{value:c},cover:{value:l}},defines:t?{CLOUD_SHADOW:1}:{},vertexShader:`
   uniform vec3 key;
   uniform float flow;
   attribute float cutDistance;
   varying vec3 radial,toEye;
   varying vec2 groundUV,cloudUV;
   #ifdef CLOUD_SHADOW
    varying vec2 castUV;
   #endif
   varying float faultDistance;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    radial=mat3(modelMatrix)*normal;
    toEye=cameraPosition-p.xyz;
    groundUV=uv;
    cloudUV=uv+vec2(flow*.00063,0.);
    // The local tangent of the map sets the direction of the shadow.
    // Glide the high clouds independently of the continents.
    #ifdef CLOUD_SHADOW
     vec3 sun=normalize((vec4(key,0.)*modelMatrix).xyz);
     float span=max(.13,length(normal.xz));
     vec3 east=vec3(normal.z,0.,-normal.x)/span;
     vec3 north=cross(normal,east);
     vec2 offset=vec2(dot(east,sun)/span,2.*dot(north,sun));
     castUV=cloudUV+.00062*offset/max(.36,dot(normal,sun));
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
   }`}),p=new g({uniforms:{key:u,radius:{value:s.geometry.parameters.radius}},side:1,transparent:!0,blending:2,depthWrite:!1,vertexShader:`
   varying vec3 radial,toEye;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    radial=mat3(modelMatrix)*normal;
    toEye=cameraPosition-p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,fragmentShader:`
   uniform vec3 key;
   uniform float radius;
   varying vec3 radial,toEye;
   void main(){
    vec3 n=normalize(radial),v=normalize(toEye);
    float mu=dot(n,v);
    float altitude=radius*sqrt(max(0.,1.-mu*mu))-50.;
    vec3 tangent=normalize(n-v*mu+vec3(.00001));
    float lit=smoothstep(-.27,.39,dot(tangent,normalize(key)));
    float fade=smoothstep(-.13,.02,altitude)*(1.-smoothstep(.01,.82,altitude));
    vec3 sky=mix(vec3(.019,.159,.42),vec3(.23,.66,1.),lit);
    gl_FragColor=vec4(sky,fade*(.41+.34*lit));
    #include <colorspace_fragment>
   }`}),h=[a.material,o.material,s.material];for(let[e,t,n]of i)e.material=d,e.name=`Earth · surface`,n.material=p,n.name=`Earth · limb`,t.removeFromParent(),t.geometry.dispose();h.forEach(e=>e.dispose())}function me(e){let t=0;return(n,r,i,a)=>{if(n.skip)t=0,e.line(``,0);else if(a){let n=e.audio?.takeLength?.(`home`);t=n?r+n+.12:0,e.line(`home`,Math.max(5,t))}let o=r<t?r/t:1;return E(i+n.dt*(n.use?.63:-.21),0,o)}}var I=.22;function he(e,t){let n=C(e,t*2.28,-.835,-2.14);n.rotation.y=-t*.48;let r=new v(new h,T(0xffffff),35),i=new s,a=new b,o=new b(8842738),c=new b(0xffc890);n.add(r);function l(e,n,a,s,c,l=0){i.position.set(t*n,.022,a),i.rotation.set(0,l*t,0),i.scale.set(s,.042,c),i.updateMatrix(),r.setMatrixAt(e,i.matrix),r.setColorAt(e,o)}for(let e=0;e<21;e++)l(e,-1.34+.084*e,.28,.044,e%5?.101:.223);for(let e=0;e<8;e++){let t=e*k/8;l(21+e,-.82+.104*Math.cos(t),.544+.104*Math.sin(t),.052,.036,-t)}for(let e=0;e<6;e++)l(29+e,-.21+e%3*.068,.52+(e<3?-1:1)*.063*(1-e%3*.33),.062,.04);let u=-1;return{panel:n,show(e,n,i,s,l){let d=e===1&&n===t,f=i*t>=I,p=e===2?Math.round(21*s):e===1?11+Math.round(i*t*10):Math.ceil(4+l*16),m=e===2?Math.ceil(s*8):0,h=p*36+m*4+Number(d)*2+Number(f);if(h!==u){u=h;for(let e=0;e<21;e++){let t=e<p;r.setColorAt(e,a.copy(d&&!f?c:o).multiplyScalar(t?.81:.105))}for(let e=0;e<8;e++)r.setColorAt(21+e,a.copy(o).multiplyScalar(e<m?.98:.21));for(let e=29;e<35;e++)r.setColorAt(e,a.copy(f?o:c).multiplyScalar(d?.95:.085));r.instanceColor.needsUpdate=!0}}}}async function L(n,i){let{scene:a,camera:o}=n,s=ue(n.lang),u=C(a),d=C(a),f=C(u),p=(await de(d,n.high)).route[0],m=ae(a,d),h=a.fog;a.fog=null,a.background=new b(198168),d.visible=!1,o.far=2450,o.updateProjectionMatrix(),ne(u,n.high);let g=n.high&&!n.touch,_=fe(g),v=ie(u,!1,g,_);v.sphere.position.set(0,0,-133),v.split(1);let y=w(u,new r(0xffead8,3),15,8,7);pe(v.sphere,g,y.position,_.air),w(u,new c(0xb9c9ff,0xd58455,.51)),se(u,0xb7d2ff,72,48,-217,158);let x=oe(u);x.position.set(53,0,-112);let k=O(2238002,.44),A=O(7632763,.29),j=T(8713983),M=re(f,new S(3.43,.17,12,120),k,0,0,-3.9);M.scale.x=1.8;for(let e of[-1,1]){le(f,k,.14,[[e*4,-3.2,-4],[e*4.3,1,-4],[e*2.7,3.8,-4]]);let t=ce(f,k,e*2.28,-1.62,-2.14,3.14,1.52,1.4,!0);t.rotation.y=-e*.48}let N=await ee(),P=[-1,1].map(e=>{let t=N.actor(f,e>0?0xc1bcb4:0xacaabf,!1,e*.94);t.g.scale.setScalar(.91+e*.028);let{panel:n,show:r}=he(f,e),i=te(t.limbs[+(e>0)],n);return{...t,s:e,show:r,tap:i}}),F=w(f,new l(9089783,7,5),0,.41,.13),L=[1,-1,1,-1],ge=new b(9089783),_e=new b(0x98f1da),R=0,z=0,B=0,V=0,ve=Array.from({length:7},(e,t)=>{let n=re(u,new S(2,.032,5,50),t%2?j:A);return n.visible=!1,n});function H(){let e=Math.max(.08,o.aspect*Math.tan(o.fov*Math.PI/360)*.94);return Math.max(o.aspect<1?201:133,50.82*Math.hypot(1,1/e)+10/e+7.2)}let U=-H(),W=o.aspect<1?2.16:.32,G=0,K=i?.land?3:i?.earth?2:0,q=K,J=0,Y=0,X=0,Z=0,ye=0,Q=!1,be=me(n);n.cinematic=!0;let $=e=>{J=0,q=e,Q=!1,e===2&&n.checkpoint({earth:!0}),e===3&&n.checkpoint({land:!0})};return n.music(K===3?`adriatic`:`repair`),{tick(r){J+=r.dt;let i=!Q;if(Q=!0,n.driving=q===1,q<=3&&_.advance(r.dt,n.reduced,n.mild),q<=2){i&&q===0&&n.line(`save`,5),q===1&&(X=E(X+r.dt*r.right*2.26,-1,1),n.reduced||(V+=r.dt/(n.mild?14.8:10.52))),q===2&&(Y=be(r,J,Y,i));let a=o.aspect<1,c=a?2.16:.32;o.position.set(0,0,c),o.lookAt(0,0,-10);let l=q===2&&!n.reduced;l&&(z+=r.dt);let u=Math.tanh(z/12);U=-H()+7.2*u,W=c,G=l?.6*(1-u*u):0,v.sphere.position.z=U,v.sphere.rotation.z=.13;let d=_.air.flow.value;x.rotation.y=d*.88,x.position.z=-45,x.position.x=27-54*D(V,0,1),x.position.y=8+Math.sin(d)*2,x.scale.setScalar(q===1?3.5:1.55);let f=L[Z]??0;if(R=t.damp(R,Number(q===1),8,r.dt),F.color.copy(ge).lerp(_e,Y),F.position.x=n.reduced?0:X*.31*R,P.forEach(({animate:e,g:t,s:i,tap:o,show:s,skull:c},l)=>{let u=n.audio?.face?.(l===0?`greyA`:`greyB`),d=u?.stress??0,p=+!n.reduced;t.position.set(i*(a?1.03:1.55),-2.17,-2.36),t.rotation.y=-i*(.53+1.54*R+.175*Math.sin(r.time+l)*(1-R)*p),t.rotation.z=.049*X*R*p,e(r.time*p+l*1.72,0,u,-i*.18+.24*f*R*p),c.rotation.x+=.12*Y-.052*d*p,s(q,f,X,Y,d),o(-i*.82,.09+.041*(1-Y),.544,.61+.39*Math.max(Y,R))}),ve.forEach((e,t)=>{if(e.visible=q===1&&!n.reduced,!e.visible)return;let i=(r.time*.59+t/7)%1;e.position.set(Math.sin(t*2.1)*12-X*4,2*Math.cos(t),-73+i*66),e.scale.setScalar(1+i*4)}),q===0)n.hud(s[0],s[1]),(J>=6||r.pressed||r.skip)&&(n.line(``,0),$(1));else if(q===1){n.reduced||o.rotateZ(-.13*X);let t=n.mild?3.7:2.63;n.hud(s[1]+` · `+(Z+1)+`/4`,(f>0?`→`:`←`)+`   `+Math.max(0,t-J).toFixed(1)+` s`),J>=t&&(X*f<I?(n.hurt(n.mild?130:328),n.sound(`impact`)):(n.sound(`rush`,f),n.hp>0&&e(`evade`,++ye)),J=0,++Z===4&&$(2))}else x.visible=!1,v.split(1-D(Y,0,1)),n.hud(s[2],Math.floor(Y*100)+` %`,s[3]),Y>=1&&($(3),n.sound(`chime`),n.music(`adriatic`))}else if(q===3){i&&(n.line(`echo`,5),n.music(`adriatic`)),n.reduced||(B+=r.dt);let e=B,a=D(e,0,4.52);v.split(0),f.visible=x.visible=!1,v.sphere.position.z=t.lerp(U,-51,a)+G*e*(1-E(e/4.52,0,1))**2,v.sphere.rotation.z=.13,v.sphere.rotation.y=.4*D(e,0,1.3)+a*.84,y.position.x=15+a*7,o.position.set(0,0,W*(1-a)),o.lookAt(0,0,-1),(J>4.5||r.skip)&&$(4),n.hud(s[4],`41°08′ N  ·  16°52′ E`)}else{i&&(u.visible=!1,d.visible=!0,a.fog=h);let e=n.reduced?1:D(J,0,12.6),t=1-(1-e)**2.82;o.position.set(-180+(p.x+180)*t,1.72+173*(1-e)**1.39,-150+(p.z+150)*t),m.sky.position.copy(o.position),m.wind.value=n.reduced?0:r.time,o.lookAt(-14,8*e,-14),n.hud(`Bari  /  `+s[4],`Piazza San Nicola · `+Math.round(o.position.y)+` m`),(J>13.33||r.skip)&&n.done()}}}}export{L as create};