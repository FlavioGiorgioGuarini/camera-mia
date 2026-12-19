import{U as e}from"./_...lang_.astro_astro_type_script_index_0_lang.CDjLbSbV.js";import{$n as t,B as n,D as r,Dt as i,Ht as a,J as o,K as s,M as c,Un as l,Yt as u,cr as d,d as f,et as p,gr as m,gt as h,jr as g,l as _,lr as v,mt as y,u as b,v as x,wt as S}from"./three.core.BRLmwZql.js";import{n as ee,t as te}from"./night-reach.Bz_nisu1.js";import{_ as ne,a as C,c as re,d as ie,f as w,g as ae,h as oe,i as se,l as T,m as ce,o as E,r as D,s as le,t as ue,u as O,v as k}from"./beyond.BCDUfdB0.js";import{t as de}from"./bari-map.BHs89Ia2.js";function A(e){return(1-e*e)*(.026*Math.sin(e*9+.27)+.013*Math.sin(e*23-1.6)+.006*Math.sin(e*45+.7))}function j(e){let{radius:t,widthSegments:n,heightSegments:r}=e.parameters,{position:i,uv:a,normal:o}=e.attributes;if(t===50){let n=Float32Array.from({length:i.count},(e,n)=>Math.abs(i.getX(n))/t);e.setAttribute(`cutDistance`,new b(n,1))}for(let e=1;e<r;e++){let s=A(Math.cos(e*Math.PI/r));for(let r=0;r<=n;r++){let c=e*(n+1)+r,l=i.getX(c)/t;if(Math.abs(l)>=.34)continue;let u=i.getY(c)/t,d=i.getZ(c)/t,f=l+s*(1-Math.abs(l)/.34)**2,p=Math.sqrt((1-f*f)/(1-l*l));i.setXYZ(c,f*t,p*u*t,p*d*t),o.setXYZ(c,f,p*u,p*d);let m=Math.atan2(d*(f-l*p),l*f+d*d*p);a.setXY(c,a.getX(c)+m/(2*Math.PI),a.getY(c)+(Math.asin(S.clamp(p*u,-1,1))-Math.asin(u))/Math.PI)}}}function M(e,t,r){let i=new f,a=[],o=[],s=[];for(let n=0;n<=e;n++){let i=n*Math.PI/e,c=Math.cos(i),l=A(c),u=Math.sqrt(1-l*l);for(let e=0;e<=t;e++){let d=e*2/t-1,f=Math.sin(i)*d;if(a.push(50*l,50*c*u,r?0:50*f*u),o.push(r?d:f,c),e&&n){let i=n*(t+1)+e,a=i-t-2;r?s.push(a,i,a+1,a,i-1,i):s.push(a,a+1,i,a,i,i-1)}}}return i.setAttribute(`position`,new n(a,3)),i.setAttribute(`uv`,new n(o,2)),i.setIndex(s),i.boundingSphere=new d(new g,55),i}function N(){let e=new Uint8Array(16384),t=47869;for(let n=0;n<e.length;n++)t=Math.imul(t,1664525)+0x3c6ef35f>>>0,e[n]=t>>>24;let n=new r(e,64,64);return n.wrapS=n.wrapT=l,n.generateMipmaps=!0,n.magFilter=y,n.minFilter=h,n.needsUpdate=!0,n}var P=`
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
 }`;function fe(e){let n=e?92:46,r={rock:{value:N()},flow:{value:0},energy:{value:1},opening:{value:1}},a=M(n,e?6:4,!1),o=[];function s(e,n){let s=new t({side:2,uniforms:{...r,hand:{value:n}},fragmentShader:P,vertexShader:`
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
    }`}),c=new i(a,s);c.name=n<0?`Western mantle`:`Eastern mantle`,e.add(c),o.push(c)}let c=new i(M(n,1,!0),new t({uniforms:r,transparent:!0,blending:2,depthWrite:!1,fragmentShader:F,vertexShader:`
   varying vec2 field;
   uniform float opening;
   void main(){
    field=uv;
    float a=opening*.15;
    vec3 p=position;
    // Rotate each endpoint around the same axis as its hemisphere.
    p.xy=vec2(p.x*cos(a)+uv.x*(opening*10.+p.y*sin(a)),p.y*cos(a)-uv.x*p.x*sin(a));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`}));c.name=`Recombination arc`;function l(e){r.opening.value=e,c.visible=e>0;for(let t of o)t.visible=e>0}function u(e,t,n){t||(r.flow.value+=e*(n?.5:1)),r.energy.value=n?.54:t?.72:1}return{shear:j,expose:s,vapour:c,open:l,advance:u,air:{flow:r.flow,opening:r.opening,energy:r.energy}}}function pe(e,n,r,a){let o=e.children.filter(e=>e instanceof s).map(e=>e.children.filter(e=>e instanceof i&&e.geometry instanceof v));if(o.length!==2||o.some(e=>e.length!==3))return;let[c,l,u]=o[0],d=c.material.map,f=l.material.map;if(!d||!f)return;f.colorSpace=``,n||(d.anisotropy=f.anisotropy=1);let p={value:r},m=new t({uniforms:{...a,key:p,day:{value:d},cover:{value:f}},defines:n?{CLOUD_SHADOW:1}:{},vertexShader:`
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
   }`}),h=new t({uniforms:{key:p,radius:{value:u.geometry.parameters.radius}},side:1,transparent:!0,blending:2,depthWrite:!1,vertexShader:`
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
   }`}),g=[c.material,l.material,u.material];for(let[e,t,n]of o)e.material=m,e.name=`Earth · surface`,n.material=h,n.name=`Earth · limb`,t.removeFromParent(),t.geometry.dispose();g.forEach(e=>e.dispose())}function me(e){let t=0;return(n,r,i,a)=>{if(n.skip)t=0,e.line(``,0);else if(a){let n=e.audio?.takeLength?.(`home`);t=n?r+n+.12:0,e.line(`home`,Math.max(5,t))}let o=r<t?r/t:1;return E(i+n.dt*(n.use?.63:-.21),0,o)}}var I=.22;function he(e,t){let n=C(e,t*2.28,-.835,-2.14);n.rotation.y=-t*.48;let r=new p(new _,T(0xffffff),35),i=new a,o=new x,s=new x(8842738),c=new x(0xffc890);n.add(r);function l(e,n,a,o,c,l=0){i.position.set(t*n,.022,a),i.rotation.set(0,l*t,0),i.scale.set(o,.042,c),i.updateMatrix(),r.setMatrixAt(e,i.matrix),r.setColorAt(e,s)}for(let e=0;e<21;e++)l(e,-1.34+.084*e,.28,.044,e%5?.101:.223);for(let e=0;e<8;e++){let t=e*k/8;l(21+e,-.82+.104*Math.cos(t),.544+.104*Math.sin(t),.052,.036,-t)}for(let e=0;e<6;e++)l(29+e,-.21+e%3*.068,.52+(e<3?-1:1)*.063*(1-e%3*.33),.062,.04);let u=-1;return{panel:n,show(e,n,i,a,l){let d=e===1&&n===t,f=i*t>=I,p=e===2?Math.round(21*a):e===1?11+Math.round(i*t*10):Math.ceil(4+l*16),m=e===2?Math.ceil(a*8):0,h=p*36+m*4+Number(d)*2+Number(f);if(h!==u){u=h;for(let e=0;e<21;e++){let t=e<p;r.setColorAt(e,o.copy(d&&!f?c:s).multiplyScalar(t?.81:.105))}for(let e=0;e<8;e++)r.setColorAt(21+e,o.copy(s).multiplyScalar(e<m?.98:.21));for(let e=29;e<35;e++)r.setColorAt(e,o.copy(f?s:c).multiplyScalar(d?.95:.085));r.instanceColor.needsUpdate=!0}}}}async function L(t,n){let{scene:r,camera:i}=t,a=ue(t.lang),s=C(r),l=C(r),d=C(s),f=(await de(l,t.high)).route[0],p=ae(r,l),h=r.fog;r.fog=null,r.background=new x(198168),l.visible=!1,i.far=2450,i.updateProjectionMatrix(),ne(s,t.high);let g=t.high&&!t.touch,_=fe(g),v=ie(s,!1,g,_);v.sphere.position.set(0,0,-133),v.split(1);let y=w(s,new c(0xffead8,3),15,8,7);pe(v.sphere,g,y.position,_.air),w(s,new o(0xb9c9ff,0xd58455,.51)),se(s,0xb7d2ff,72,48,-217,158);let b=oe(s);b.position.set(53,0,-112);let k=O(2238002,.44),A=O(7632763,.29),j=T(8713983),M=re(d,new m(3.43,.17,12,120),k,0,0,-3.9);M.scale.x=1.8;for(let e of[-1,1]){le(d,k,.14,[[e*4,-3.2,-4],[e*4.3,1,-4],[e*2.7,3.8,-4]]);let t=ce(d,k,e*2.28,-1.62,-2.14,3.14,1.52,1.4,!0);t.rotation.y=-e*.48}let N=await ee(),P=[-1,1].map(e=>{let t=N.actor(d,e>0?0xc1bcb4:0xacaabf,!1,e*.94);t.g.scale.setScalar(.91+e*.028);let{panel:n,show:r}=he(d,e),i=te(t.limbs[+(e>0)],n);return{...t,s:e,show:r,tap:i}}),F=w(d,new u(9089783,7,5),0,.41,.13),L=[1,-1,1,-1],ge=new x(9089783),_e=new x(0x98f1da),R=0,z=0,B=0,V=0,ve=Array.from({length:7},(e,t)=>{let n=re(s,new m(2,.032,5,50),t%2?j:A);return n.visible=!1,n});function H(){let e=Math.max(.08,i.aspect*Math.tan(i.fov*Math.PI/360)*.94);return Math.max(i.aspect<1?201:133,50.82*Math.hypot(1,1/e)+10/e+7.2)}let U=-H(),W=i.aspect<1?2.16:.32,G=0,K=n?.land?3:n?.earth?2:0,q=K,J=0,Y=0,X=0,Z=0,ye=0,Q=!1,be=me(t);t.cinematic=!0;let $=e=>{J=0,q=e,Q=!1,e===2&&t.checkpoint({earth:!0}),e===3&&t.checkpoint({land:!0})};return t.music(K===3?`adriatic`:`repair`),{tick(n){J+=n.dt;let o=!Q;if(Q=!0,t.driving=q===1,q<=3&&_.advance(n.dt,t.reduced,t.mild),q<=2){o&&q===0&&t.line(`save`,5),q===1&&(X=E(X+n.dt*n.right*2.26,-1,1),t.reduced||(V+=n.dt/(t.mild?14.8:10.52))),q===2&&(Y=be(n,J,Y,o));let r=i.aspect<1,s=r?2.16:.32;i.position.set(0,0,s),i.lookAt(0,0,-10);let c=q===2&&!t.reduced;c&&(z+=n.dt);let l=Math.tanh(z/12);U=-H()+7.2*l,W=s,G=c?.6*(1-l*l):0,v.sphere.position.z=U,v.sphere.rotation.z=.13;let u=_.air.flow.value;b.rotation.y=u*.88,b.position.z=-45,b.position.x=27-54*D(V,0,1),b.position.y=8+Math.sin(u)*2,b.scale.setScalar(q===1?3.5:1.55);let d=L[Z]??0;if(R=S.damp(R,Number(q===1),8,n.dt),F.color.copy(ge).lerp(_e,Y),F.position.x=t.reduced?0:X*.31*R,P.forEach(({animate:e,g:i,s:a,tap:o,show:s,skull:c},l)=>{let u=t.audio?.face?.(l===0?`greyA`:`greyB`),f=u?.stress??0,p=+!t.reduced;i.position.set(a*(r?1.03:1.55),-2.17,-2.36),i.rotation.y=-a*(.53+1.54*R+.175*Math.sin(n.time+l)*(1-R)*p),i.rotation.z=.049*X*R*p,e(n.time*p+l*1.72,0,u,-a*.18+.24*d*R*p),c.rotation.x+=.12*Y-.052*f*p,s(q,d,X,Y,f),o(-a*.82,.09+.041*(1-Y),.544,.61+.39*Math.max(Y,R))}),ve.forEach((e,r)=>{if(e.visible=q===1&&!t.reduced,!e.visible)return;let i=(n.time*.59+r/7)%1;e.position.set(Math.sin(r*2.1)*12-X*4,2*Math.cos(r),-73+i*66),e.scale.setScalar(1+i*4)}),q===0)t.hud(a[0],a[1]),(J>=6||n.pressed||n.skip)&&(t.line(``,0),$(1));else if(q===1){t.reduced||i.rotateZ(-.13*X);let n=t.mild?3.7:2.63;t.hud(a[1]+` · `+(Z+1)+`/4`,(d>0?`→`:`←`)+`   `+Math.max(0,n-J).toFixed(1)+` s`),J>=n&&(X*d<I?(t.hurt(t.mild?130:328),t.sound(`impact`)):(t.sound(`rush`,d),t.hp>0&&e(`evade`,++ye)),J=0,++Z===4&&$(2))}else b.visible=!1,v.split(1-D(Y,0,1)),t.hud(a[2],Math.floor(Y*100)+` %`,a[3]),Y>=1&&($(3),t.sound(`chime`),t.music(`adriatic`))}else if(q===3){o&&(t.line(`echo`,5),t.music(`adriatic`)),t.reduced||(B+=n.dt);let e=B,r=D(e,0,4.52);v.split(0),d.visible=b.visible=!1,v.sphere.position.z=S.lerp(U,-51,r)+G*e*(1-E(e/4.52,0,1))**2,v.sphere.rotation.z=.13,v.sphere.rotation.y=.4*D(e,0,1.3)+r*.84,y.position.x=15+r*7,i.position.set(0,0,W*(1-r)),i.lookAt(0,0,-1),(J>4.5||n.skip)&&$(4),t.hud(a[4],`41°08′ N  ·  16°52′ E`)}else{o&&(s.visible=!1,l.visible=!0,r.fog=h);let e=t.reduced?1:D(J,0,12.6),c=1-(1-e)**2.82;i.position.set(-180+(f.x+180)*c,1.72+173*(1-e)**1.39,-150+(f.z+150)*c),p.sky.position.copy(i.position),p.wind.value=t.reduced?0:n.time,i.lookAt(-14,8*e,-14),t.hud(`Bari  /  `+a[4],`Piazza San Nicola · `+Math.round(i.position.y)+` m`),(J>13.33||n.skip)&&t.done()}}}}export{L as create};