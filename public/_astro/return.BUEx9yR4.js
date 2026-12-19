import{U as e}from"./_...lang_.astro_astro_type_script_index_0_lang.BRs1S-U5.js";import{Et as t,Kn as n,N as r,O as i,Pr as a,V as o,Wt as s,Y as c,Zt as l,d as u,dr as d,gt as f,kt as p,l as m,nr as h,tt as g,v as _,vt as v,yr as y}from"./three.core.BVXvRJJn.js";import{n as ee,t as b}from"./night-reach.CSXfR3eL.js";import{_ as x,a as S,c as C,d as te,f as w,g as ne,h as re,i as ie,l as T,m as ae,o as E,r as D,s as oe,t as se,u as O,v as k}from"./beyond.CcXW9n43.js";import{t as ce}from"./bari-map.DZ3N4rO_.js";function A(e){return(1-e*e)*(.026*Math.sin(e*9+.27)+.013*Math.sin(e*23-1.6)+.006*Math.sin(e*45+.7))}function j(e){let{radius:n,widthSegments:r,heightSegments:i}=e.parameters,{position:a,uv:o,normal:s}=e.attributes;for(let e=1;e<i;e++){let c=A(Math.cos(e*Math.PI/i));for(let i=0;i<=r;i++){let l=e*(r+1)+i,u=a.getX(l)/n;if(Math.abs(u)>=.34)continue;let d=a.getY(l)/n,f=a.getZ(l)/n,p=u+c*(1-Math.abs(u)/.34)**2,m=Math.sqrt((1-p*p)/(1-u*u));a.setXYZ(l,p*n,m*d*n,m*f*n),s.setXYZ(l,p,m*d,m*f);let h=Math.atan2(f*(p-u*m),u*p+f*f*m);o.setXY(l,o.getX(l)+h/(2*Math.PI),o.getY(l)+(Math.asin(t.clamp(m*d,-1,1))-Math.asin(d))/Math.PI)}}}function M(e,t,n){let r=new u,i=[],s=[],c=[];for(let r=0;r<=e;r++){let a=r*Math.PI/e,o=Math.cos(a),l=A(o),u=Math.sqrt(1-l*l);for(let e=0;e<=t;e++){let d=e*2/t-1,f=Math.sin(a)*d;if(i.push(50*l,50*o*u,n?0:50*f*u),s.push(n?d:f,o),e&&r){let n=r*(t+1)+e,i=n-t-2;c.push(i,i+1,n,i,n,n-1)}}}return r.setAttribute(`position`,new o(i,3)),r.setAttribute(`uv`,new o(s,2)),r.setIndex(c),r.boundingSphere=new d(new a,55),r}function N(){let e=new Uint8Array(16384),t=47869;for(let n=0;n<e.length;n++)t=Math.imul(t,1664525)+0x3c6ef35f>>>0,e[n]=t>>>24;let r=new i(e,64,64);return r.wrapS=r.wrapT=n,r.generateMipmaps=!0,r.magFilter=f,r.minFilter=v,r.needsUpdate=!0,r}var P=`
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
 }`;function I(e){let t=e?92:46,n={rock:{value:N()},flow:{value:0},energy:{value:1},opening:{value:1}},r=M(t,e?6:4,!1),i=[];function a(e,t){let a=new h({side:2,uniforms:{...n,hand:{value:t}},fragmentShader:P,vertexShader:`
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
    }`}),o=new p(r,a);o.name=t<0?`Western mantle`:`Eastern mantle`,e.add(o),i.push(o)}let o=new p(M(t,1,!0),new h({uniforms:n,transparent:!0,blending:2,depthWrite:!1,fragmentShader:F,vertexShader:`
   varying vec2 field;
   uniform float opening;
   void main(){
    field=uv;
    float a=opening*.15;
    vec3 p=position;
    p.x=p.x*cos(a)+uv.x*(opening*10.+p.y*sin(a));
    p.y*=cos(a);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`}));o.name=`Recombination arc`;function s(e){n.opening.value=e,o.visible=e>0;for(let t of i)t.visible=e>0}function c(e,t,r){n.flow.value=t?0:e,n.energy.value=r?.54:t?.72:1}return{shear:j,expose:a,vapour:o,open:s,advance:c}}function le(e){let t=0;return(n,r,i,a)=>{if(n.skip)t=0,e.line(``,0);else if(a){let n=e.audio?.takeLength?.(`home`);t=n?r+n+.12:0,e.line(`home`,Math.max(5,t))}let o=r<t?r/t:1;return E(i+n.dt*(n.use?.63:-.21),0,o)}}function ue(e,t){let n=S(e,t*2.28,-.835,-2.14);n.rotation.y=-t*.48;let r=new g(new m,T(0xffffff),35),i=new s,a=new _,o=new _(8842738),c=new _(0xffc890);n.add(r);function l(e,n,a,s,c,l=0){i.position.set(t*n,.022,a),i.rotation.set(0,l*t,0),i.scale.set(s,.042,c),i.updateMatrix(),r.setMatrixAt(e,i.matrix),r.setColorAt(e,o)}for(let e=0;e<21;e++)l(e,-1.34+.084*e,.28,.044,e%5?.101:.223);for(let e=0;e<8;e++){let t=e*k/8;l(21+e,-.82+.104*Math.cos(t),.544+.104*Math.sin(t),.052,.036,-t)}for(let e=0;e<6;e++)l(29+e,-.21+e%3*.068,.52+(e<3?-1:1)*.063*(1-e%3*.33),.062,.04);return{panel:n,show(e,n,i,s,l){let u=e===1&&n===t,d=i*t>.25;for(let n=0;n<21;n++){let f=e===2?n<Math.round(21*s):e===1?n<11+Math.round(i*t*10):n<4+l*16;r.setColorAt(n,a.copy(u&&!d?c:o).multiplyScalar(f?.81:.105))}for(let t=0;t<8;t++)r.setColorAt(21+t,a.copy(o).multiplyScalar(e===2&&t<s*8?.98:.21));for(let e=29;e<35;e++)r.setColorAt(e,a.copy(d?o:c).multiplyScalar(u?.95:.085));r.instanceColor.needsUpdate=!0}}}async function L(n,i){let{scene:a,camera:o}=n,s=se(n.lang),u=S(a),d=S(a),f=S(u),p=(await ce(d,n.high)).route[0],m=ne(a,d),h=a.fog;a.fog=null,a.background=new _(198168),d.visible=!1,o.far=2450,o.updateProjectionMatrix(),x(u,n.high);let g=I(n.high),v=te(u,!1,n.high,g);v.sphere.position.set(0,0,-133),v.split(1);let k=w(u,new r(0xffead8,3),15,8,7);w(u,new c(0xb9c9ff,0xd58455,.51)),ie(u,0xb7d2ff,72,48,-217,158);let A=re(u);A.position.set(53,0,-112);let j=O(2238002,.44),M=O(7632763,.29),N=T(8713983),P=C(f,new y(3.43,.17,12,120),j,0,0,-3.9);P.scale.x=1.8;for(let e of[-1,1]){oe(f,j,.14,[[e*4,-3.2,-4],[e*4.3,1,-4],[e*2.7,3.8,-4]]);let t=ae(f,j,e*2.28,-1.62,-2.14,3.14,1.52,1.4,!0);t.rotation.y=-e*.48}let F=await ee(),L=[-1,1].map(e=>{let t=F.actor(f,e>0?0xc1bcb4:0xacaabf,!1,e*.94);t.g.scale.setScalar(.91+e*.028);let{panel:n,show:r}=ue(f,e),i=b(t.limbs[+(e>0)],n);return{...t,s:e,show:r,tap:i}}),R=w(f,new l(9089783,7,5),0,.41,.13),z=[1,-1,1,-1],B=new _(9089783),V=new _(0x98f1da),H=0,de=Array.from({length:7},(e,t)=>{let n=C(u,new y(2,.032,5,50),t%2?N:M);return n.visible=!1,n}),U=o.aspect<1?-201:-133,W=o.aspect<1?2.16:.32,G=0,K=i?.land?3:i?.earth?2:0,q=K,J=0,Y=0,X=0,Z=0,fe=0,Q=!1,pe=le(n);n.cinematic=!0;let $=e=>{J=0,q=e,Q=!1,e===2&&n.checkpoint({earth:!0}),e===3&&n.checkpoint({land:!0})};return n.music(K===3?`adriatic`:`repair`),{tick(r){J+=r.dt;let i=!Q;if(Q=!0,n.driving=q===1,q<=2){i&&q===0&&n.line(`save`,5),q===2&&(Y=pe(r,J,Y,i));let a=o.aspect<1,c=a?2.16:.32;o.position.set(0,0,c),o.lookAt(0,0,-10);let l=q===2&&!n.reduced,u=l?Math.tanh(J/12):0;U=-133-(a?68:0)+7.2*u,W=c,G=l?.6*(1-u*u):0,v.sphere.position.z=U,v.sphere.rotation.z=.13,g.advance(r.time,n.reduced,n.mild);let d=n.reduced?0:J;A.rotation.y=n.reduced?0:r.time*.88,A.position.z=-45,A.position.x=q===1?D(d,0,8)*-61+34:27,A.position.y=8+Math.sin(d)*2,A.scale.setScalar(q===1?3.5:1.55);let f=z[Z]??0;if(H=t.damp(H,Number(q===1),8,r.dt),R.color.copy(B).lerp(V,Y),R.position.x=n.reduced?0:X*.31*H,L.forEach(({animate:e,g:t,s:i,tap:o,show:s,skull:c},l)=>{let u=n.audio?.face?.(l===0?`greyA`:`greyB`),d=u?.stress??0,p=+!n.reduced;t.position.set(i*(a?1.03:1.55),-2.17,-2.36),t.rotation.y=-i*(.53+1.54*H+.175*Math.sin(r.time+l)*(1-H)*p),t.rotation.z=.049*X*H*p,e(r.time*p+l*1.72,0,u,-i*.18+.24*f*H*p),c.rotation.x+=.12*Y-.052*d*p,s(q,f,X,Y,d),o(-i*.82,.09+.041*(1-Y),.544,.61+.39*Math.max(Y,H))}),de.forEach((e,t)=>{if(e.visible=q===1&&!n.reduced,!e.visible)return;let i=(r.time*.59+t/7)%1;e.position.set(Math.sin(t*2.1)*12-X*4,2*Math.cos(t),-73+i*66),e.scale.setScalar(1+i*4)}),q===0)n.hud(s[0],s[1]),(J>=6||r.pressed||r.skip)&&(n.line(``,0),$(1));else if(q===1){X=E(X+r.dt*r.right*2.26,-1,1),n.reduced||o.rotateZ(-.13*X);let t=n.mild?3.7:2.63;n.hud(s[1]+` · `+(Z+1)+`/4`,(f>0?`→`:`←`)+`   `+Math.max(0,t-J).toFixed(1)+` s`),J>=t&&(X*f<.22?(n.hurt(n.mild?130:328),n.sound(`impact`)):(n.sound(`rush`,f),n.hp>0&&e(`evade`,++fe)),J=0,++Z===4&&$(2))}else A.visible=!1,v.split(1-D(Y,0,1)),n.hud(s[2],Math.floor(Y*100)+` %`,s[3]),Y>=1&&($(3),n.sound(`chime`),n.music(`adriatic`))}else if(q===3){i&&(n.line(`echo`,5),n.music(`adriatic`));let e=n.reduced?0:J,a=D(e,0,4.52);v.split(0),f.visible=A.visible=!1,v.sphere.position.z=t.lerp(U,-51,a)+G*e*(1-E(e/4.52,0,1))**2,v.sphere.rotation.z=.13,v.sphere.rotation.y=.4*D(e,0,1.3)+a*.84,k.position.x=10+a*12,o.position.set(0,0,W*(1-a)),o.lookAt(0,0,-1),(J>4.5||r.skip)&&$(4),n.hud(s[4],`41°08′ N  ·  16°52′ E`)}else{i&&(u.visible=!1,d.visible=!0,a.fog=h);let e=n.reduced?1:D(J,0,12.6),t=1-(1-e)**2.82;o.position.set(-180+(p.x+180)*t,1.72+173*(1-e)**1.39,-150+(p.z+150)*t),m.sky.position.copy(o.position),m.wind.value=n.reduced?0:r.time,o.lookAt(-14,8*e,-14),n.hud(`Bari  /  `+s[4],`Piazza San Nicola · `+Math.round(o.position.y)+` m`),(J>13.33||r.skip)&&n.done()}}}}export{L as create};