import{U as e}from"./_...lang_.astro_astro_type_script_index_0_lang.CeNSSr4a.js";import{$n as t,Ar as n,B as r,D as i,Dt as a,Ht as o,J as s,M as c,Un as l,Yt as u,d,et as f,gt as p,hr as m,l as h,mt as g,sr as _,v,wt as y}from"./three.core.Bo9JGEH8.js";import{n as b,t as ee}from"./night-reach.BIloCRC1.js";import{_ as te,a as x,c as S,d as ne,f as C,g as re,h as w,i as ie,l as T,m as ae,o as E,r as D,s as oe,t as se,u as O,v as k}from"./beyond.BPZnFbIM.js";import{t as ce}from"./bari-map.TGztNc4P.js";function A(e){return(1-e*e)*(.026*Math.sin(e*9+.27)+.013*Math.sin(e*23-1.6)+.006*Math.sin(e*45+.7))}function j(e){let{radius:t,widthSegments:n,heightSegments:r}=e.parameters,{position:i,uv:a,normal:o}=e.attributes;for(let e=1;e<r;e++){let s=A(Math.cos(e*Math.PI/r));for(let r=0;r<=n;r++){let c=e*(n+1)+r,l=i.getX(c)/t;if(Math.abs(l)>=.34)continue;let u=i.getY(c)/t,d=i.getZ(c)/t,f=l+s*(1-Math.abs(l)/.34)**2,p=Math.sqrt((1-f*f)/(1-l*l));i.setXYZ(c,f*t,p*u*t,p*d*t),o.setXYZ(c,f,p*u,p*d);let m=Math.atan2(d*(f-l*p),l*f+d*d*p);a.setXY(c,a.getX(c)+m/(2*Math.PI),a.getY(c)+(Math.asin(y.clamp(p*u,-1,1))-Math.asin(u))/Math.PI)}}}function M(e,t,i){let a=new d,o=[],s=[],c=[];for(let n=0;n<=e;n++){let r=n*Math.PI/e,a=Math.cos(r),l=A(a),u=Math.sqrt(1-l*l);for(let e=0;e<=t;e++){let d=e*2/t-1,f=Math.sin(r)*d;if(o.push(50*l,50*a*u,i?0:50*f*u),s.push(i?d:f,a),e&&n){let r=n*(t+1)+e,i=r-t-2;c.push(i,i+1,r,i,r,r-1)}}}return a.setAttribute(`position`,new r(o,3)),a.setAttribute(`uv`,new r(s,2)),a.setIndex(c),a.boundingSphere=new _(new n,55),a}function N(){let e=new Uint8Array(16384),t=47869;for(let n=0;n<e.length;n++)t=Math.imul(t,1664525)+0x3c6ef35f>>>0,e[n]=t>>>24;let n=new i(e,64,64);return n.wrapS=n.wrapT=l,n.generateMipmaps=!0,n.magFilter=g,n.minFilter=p,n.needsUpdate=!0,n}var P=`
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
 }`;function le(e){let n=e?92:46,r={rock:{value:N()},flow:{value:0},energy:{value:1},opening:{value:1}},i=M(n,e?6:4,!1),o=[];function s(e,n){let s=new t({side:2,uniforms:{...r,hand:{value:n}},fragmentShader:P,vertexShader:`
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
    }`}),c=new a(i,s);c.name=n<0?`Western mantle`:`Eastern mantle`,e.add(c),o.push(c)}let c=new a(M(n,1,!0),new t({uniforms:r,transparent:!0,blending:2,depthWrite:!1,fragmentShader:F,vertexShader:`
   varying vec2 field;
   uniform float opening;
   void main(){
    field=uv;
    float a=opening*.15;
    vec3 p=position;
    p.x=p.x*cos(a)+uv.x*(opening*10.+p.y*sin(a));
    p.y*=cos(a);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`}));c.name=`Recombination arc`;function l(e){r.opening.value=e,c.visible=e>0;for(let t of o)t.visible=e>0}function u(e,t,n){r.flow.value=t?0:e,r.energy.value=n?.54:t?.72:1}return{shear:j,expose:s,vapour:c,open:l,advance:u}}function ue(e){let t=0;return(n,r,i,a)=>{if(n.skip)t=0,e.line(``,0);else if(a){let n=e.audio?.takeLength?.(`home`);t=n?r+n+.12:0,e.line(`home`,Math.max(5,t))}let o=r<t?r/t:1;return E(i+n.dt*(n.use?.63:-.21),0,o)}}function I(e,t){let n=x(e,t*2.28,-.835,-2.14);n.rotation.y=-t*.48;let r=new f(new h,T(0xffffff),35),i=new o,a=new v,s=new v(8842738),c=new v(0xffc890);n.add(r);function l(e,n,a,o,c,l=0){i.position.set(t*n,.022,a),i.rotation.set(0,l*t,0),i.scale.set(o,.042,c),i.updateMatrix(),r.setMatrixAt(e,i.matrix),r.setColorAt(e,s)}for(let e=0;e<21;e++)l(e,-1.34+.084*e,.28,.044,e%5?.101:.223);for(let e=0;e<8;e++){let t=e*k/8;l(21+e,-.82+.104*Math.cos(t),.544+.104*Math.sin(t),.052,.036,-t)}for(let e=0;e<6;e++)l(29+e,-.21+e%3*.068,.52+(e<3?-1:1)*.063*(1-e%3*.33),.062,.04);return{panel:n,show(e,n,i,o,l){let u=e===1&&n===t,d=i*t>.25;for(let n=0;n<21;n++){let f=e===2?n<Math.round(21*o):e===1?n<11+Math.round(i*t*10):n<4+l*16;r.setColorAt(n,a.copy(u&&!d?c:s).multiplyScalar(f?.81:.105))}for(let t=0;t<8;t++)r.setColorAt(21+t,a.copy(s).multiplyScalar(e===2&&t<o*8?.98:.21));for(let e=29;e<35;e++)r.setColorAt(e,a.copy(d?s:c).multiplyScalar(u?.95:.085));r.instanceColor.needsUpdate=!0}}}async function L(t,n){let{scene:r,camera:i}=t,a=se(t.lang),o=x(r),l=x(r),d=x(o),f=(await ce(l,t.high)).route[0],p=re(r,l),h=r.fog;r.fog=null,r.background=new v(198168),l.visible=!1,i.far=2450,i.updateProjectionMatrix(),te(o,t.high);let g=le(t.high),_=ne(o,!1,t.high,g);_.sphere.position.set(0,0,-133),_.split(1);let k=C(o,new c(0xffead8,3),15,8,7);C(o,new s(0xb9c9ff,0xd58455,.51)),ie(o,0xb7d2ff,72,48,-217,158);let A=w(o);A.position.set(53,0,-112);let j=O(2238002,.44),M=O(7632763,.29),N=T(8713983),P=S(d,new m(3.43,.17,12,120),j,0,0,-3.9);P.scale.x=1.8;for(let e of[-1,1]){oe(d,j,.14,[[e*4,-3.2,-4],[e*4.3,1,-4],[e*2.7,3.8,-4]]);let t=ae(d,j,e*2.28,-1.62,-2.14,3.14,1.52,1.4,!0);t.rotation.y=-e*.48}let F=await b(),L=[-1,1].map(e=>{let t=F.actor(d,e>0?0xc1bcb4:0xacaabf,!1,e*.94);t.g.scale.setScalar(.91+e*.028);let{panel:n,show:r}=I(d,e),i=ee(t.limbs[+(e>0)],n);return{...t,s:e,show:r,tap:i}}),R=C(d,new u(9089783,7,5),0,.41,.13),z=[1,-1,1,-1],B=new v(9089783),V=new v(0x98f1da),H=0,de=Array.from({length:7},(e,t)=>S(o,new m(2,.032,5,50),t%2?N:M)),U=i.aspect<1?-201:-133,W=i.aspect<1?2.16:.32,G=0,K=n?.land?3:n?.earth?2:0,q=K,J=0,Y=0,X=0,Z=0,fe=0,Q=!1,pe=ue(t);t.cinematic=!0;let $=e=>{J=0,q=e,Q=!1,e===2&&t.checkpoint({earth:!0}),e===3&&t.checkpoint({land:!0})};return t.music(K===3?`adriatic`:`repair`),{tick(n){J+=n.dt;let s=!Q;if(Q=!0,t.driving=q===1,q<=2){s&&q===0&&t.line(`save`,5),q===2&&(Y=pe(n,J,Y,s));let r=i.aspect<1,o=r?2.16:.32;i.position.set(0,0,o),i.lookAt(0,0,-10);let c=q===2&&!t.reduced,l=c?Math.tanh(J/12):0;U=-133-(r?68:0)+7.2*l,W=o,G=c?.6*(1-l*l):0,_.sphere.position.z=U,_.sphere.rotation.z=.13,g.advance(n.time,t.reduced,t.mild),A.rotation.y=n.time*.88,A.position.z=-45,A.position.x=q===1?D(J,0,8)*-61+34:27,A.position.y=8+Math.sin(J)*2,A.scale.setScalar(q===1?3.5:1.55);let u=z[Z]??0;if(H=y.damp(H,Number(q===1),8,n.dt),R.color.copy(B).lerp(V,Y),R.position.x=t.reduced?0:X*.31*H,L.forEach(({animate:e,g:i,s:a,tap:o,show:s,skull:c},l)=>{let d=t.audio?.face?.(l===0?`greyA`:`greyB`),f=d?.stress??0,p=+!t.reduced;i.position.set(a*(r?1.03:1.55),-2.17,-2.36),i.rotation.y=-a*(.53+1.54*H+.175*Math.sin(n.time+l)*(1-H)*p),i.rotation.z=.049*X*H*p,e(n.time*p+l*1.72,0,d,-a*.18+.24*u*H*p),c.rotation.x+=.12*Y-.052*f*p,s(q,u,X,Y,f),o(-a*.82,.09+.041*(1-Y),.544,.61+.39*Math.max(Y,H))}),de.forEach((e,t)=>{e.visible=q===1;let r=(n.time*.59+t/7)%1;e.position.set(Math.sin(t*2.1)*12-X*4,2*Math.cos(t),-73+r*66),e.scale.setScalar(1+r*4)}),q===0)t.hud(a[0],a[1]),(J>=6||n.pressed||n.skip)&&(t.line(``,0),$(1));else if(q===1){X=E(X+n.dt*n.right*2.26,-1,1),t.reduced||i.rotateZ(-.13*X);let r=t.mild?3.7:2.63;t.hud(a[1]+` · `+(Z+1)+`/4`,(u>0?`→`:`←`)+`   `+Math.max(0,r-J).toFixed(1)+` s`),J>=r&&(X*u<.22?(t.hurt(t.mild?130:328),t.sound(`impact`)):(t.sound(`rush`,u),t.hp>0&&e(`evade`,++fe)),J=0,++Z===4&&$(2))}else A.visible=!1,_.split(1-D(Y,0,1)),t.hud(a[2],Math.floor(Y*100)+` %`,a[3]),Y>=1&&($(3),t.sound(`chime`),t.music(`adriatic`))}else if(q===3){s&&(t.line(`echo`,5),t.music(`adriatic`));let e=D(J,0,4.52);_.split(0),d.visible=A.visible=!1,_.sphere.position.z=y.lerp(U,-51,e)+G*J*(1-E(J/4.52,0,1))**2,_.sphere.rotation.z=.13,_.sphere.rotation.y=.4*D(J,0,1.3)+e*.84,k.position.x=10+e*12,i.position.set(0,0,W*(1-e)),i.lookAt(0,0,-1),(J>4.5||n.skip)&&$(4),t.hud(a[4],`41°08′ N  ·  16°52′ E`)}else{s&&(o.visible=!1,l.visible=!0,r.fog=h);let e=D(J,0,12.6),c=1-(1-e)**2.82;i.position.set(-180+(f.x+180)*c,1.72+173*(1-e)**1.39,-150+(f.z+150)*c),p.sky.position.copy(i.position),p.wind.value=t.reduced?0:n.time,i.lookAt(-14,8*e,-14),t.hud(`Bari  /  `+a[4],`Piazza San Nicola · `+Math.round(i.position.y)+` m`),(J>13.33||n.skip)&&t.done()}}}}export{L as create};