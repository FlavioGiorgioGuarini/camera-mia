import{at as e}from"./_...lang_.astro_astro_type_script_index_0_lang.C2FDbkqc.js";import{A as t,Ct as n,Er as r,G as i,Gt as a,R as o,Rt as s,T as c,Yn as l,Z as u,bt as d,dr as f,dt as p,g as m,l as h,pt as g,rr as _,s as v,zn as y}from"./three.core.BkD_BBfJ.js";import{n as b,t as x}from"./night-reach.BJPcRcKA.js";import{_ as ee,a as S,c as C,d as te,f as w,g as ne,h as T,i as E,l as D,m as re,o as O,r as k,s as ie,t as ae,u as A,v as j}from"./beyond.CDIwLmpb.js";import{t as M}from"./bari-map.DIY9IYCp.js";function N(e){return(1-e*e)*(.026*Math.sin(e*9+.27)+.013*Math.sin(e*23-1.6)+.006*Math.sin(e*45+.7))}function P(e){let{radius:t,widthSegments:n,heightSegments:r}=e.parameters,{position:i,uv:a,normal:o}=e.attributes;for(let e=1;e<r;e++){let s=N(Math.cos(e*Math.PI/r));for(let r=0;r<=n;r++){let c=e*(n+1)+r,l=i.getX(c)/t;if(Math.abs(l)>=.34)continue;let u=i.getY(c)/t,f=i.getZ(c)/t,p=l+s*(1-Math.abs(l)/.34)**2,m=Math.sqrt((1-p*p)/(1-l*l));i.setXYZ(c,p*t,m*u*t,m*f*t),o.setXYZ(c,p,m*u,m*f);let h=Math.atan2(f*(p-l*m),l*p+f*f*m);a.setXY(c,a.getX(c)+h/(2*Math.PI),a.getY(c)+(Math.asin(d.clamp(m*u,-1,1))-Math.asin(u))/Math.PI)}}}function F(e,t,n){let i=new h,a=[],s=[],c=[];for(let r=0;r<=e;r++){let i=r*Math.PI/e,o=Math.cos(i),l=N(o),u=Math.sqrt(1-l*l);for(let e=0;e<=t;e++){let d=e*2/t-1,f=Math.sin(i)*d;if(a.push(50*l,50*o*u,n?0:50*f*u),s.push(n?d:f,o),e&&r){let n=r*(t+1)+e,i=n-t-2;c.push(i,i+1,n,i,n,n-1)}}}return i.setAttribute(`position`,new o(a,3)),i.setAttribute(`uv`,new o(s,2)),i.setIndex(c),i.boundingSphere=new _(new r,55),i}function I(){let e=new Uint8Array(16384),t=47869;for(let n=0;n<e.length;n++)t=Math.imul(t,1664525)+0x3c6ef35f>>>0,e[n]=t>>>24;let n=new c(e,64,64);return n.wrapS=n.wrapT=y,n.generateMipmaps=!0,n.magFilter=p,n.minFilter=g,n.needsUpdate=!0,n}var L=`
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
 }`,R=`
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
 }`;function z(e){let t=e?92:46,r={rock:{value:I()},flow:{value:0},energy:{value:1},opening:{value:1}},i=F(t,e?6:4,!1),a=[];function o(e,t){let o=new l({side:2,uniforms:{...r,hand:{value:t}},fragmentShader:L,vertexShader:`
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
    }`}),s=new n(i,o);s.name=t<0?`Western mantle`:`Eastern mantle`,e.add(s),a.push(s)}let s=new n(F(t,1,!0),new l({uniforms:r,transparent:!0,blending:2,depthWrite:!1,fragmentShader:R,vertexShader:`
   varying vec2 field;
   uniform float opening;
   void main(){
    field=uv;
    float a=opening*.15;
    vec3 p=position;
    p.x=p.x*cos(a)+uv.x*(opening*10.+p.y*sin(a));
    p.y*=cos(a);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`}));s.name=`Recombination arc`;function c(e){r.opening.value=e,s.visible=e>0;for(let t of a)t.visible=e>0}function u(e,t,n){r.flow.value=t?0:e,r.energy.value=n?.54:t?.72:1}return{shear:P,expose:o,vapour:s,open:c,advance:u}}function oe(e,t){let n=S(e,t*2.28,-.835,-2.14);n.rotation.y=-t*.48;let r=new u(new v,D(0xffffff),35),i=new s,a=new m,o=new m(8842738),c=new m(0xffc890);n.add(r);function l(e,n,a,s,c,l=0){i.position.set(t*n,.022,a),i.rotation.set(0,l*t,0),i.scale.set(s,.042,c),i.updateMatrix(),r.setMatrixAt(e,i.matrix),r.setColorAt(e,o)}for(let e=0;e<21;e++)l(e,-1.34+.084*e,.28,.044,e%5?.101:.223);for(let e=0;e<8;e++){let t=e*j/8;l(21+e,-.82+.104*Math.cos(t),.544+.104*Math.sin(t),.052,.036,-t)}for(let e=0;e<6;e++)l(29+e,-.21+e%3*.068,.52+(e<3?-1:1)*.063*(1-e%3*.33),.062,.04);return{panel:n,show(e,n,i,s,l){let u=e===1&&n===t,d=i*t>.25;for(let n=0;n<21;n++){let f=e===2?n<Math.round(21*s):e===1?n<11+Math.round(i*t*10):n<4+l*16;r.setColorAt(n,a.copy(u&&!d?c:o).multiplyScalar(f?.81:.105))}for(let t=0;t<8;t++)r.setColorAt(21+t,a.copy(o).multiplyScalar(e===2&&t<s*8?.98:.21));for(let e=29;e<35;e++)r.setColorAt(e,a.copy(d?o:c).multiplyScalar(u?.95:.085));r.instanceColor.needsUpdate=!0}}}async function B(n,r){let{scene:o,camera:s}=n,c=ae(n.lang),l=S(o),u=S(o),p=S(l),h=(await M(u,n.high)).route[0],g=ne(o,u),_=o.fog;o.fog=null,o.background=new m(198168),u.visible=!1,s.far=2450,s.updateProjectionMatrix(),ee(l,n.high);let v=z(n.high),y=te(l,!1,n.high,v);y.sphere.position.set(0,0,-133),y.split(1);let j=w(l,new t(0xffead8,3),15,8,7);w(l,new i(0xb9c9ff,0xd58455,.51)),E(l,0xb7d2ff,72,48,-217,158);let N=T(l);N.position.set(53,0,-112);let P=A(2238002,.44),F=A(7632763,.29),I=D(8713983),L=C(p,new f(3.43,.17,12,120),P,0,0,-3.9);L.scale.x=1.8;for(let e of[-1,1]){ie(p,P,.14,[[e*4,-3.2,-4],[e*4.3,1,-4],[e*2.7,3.8,-4]]);let t=re(p,P,e*2.28,-1.62,-2.14,3.14,1.52,1.4,!0);t.rotation.y=-e*.48}let R=await b(),B=[-1,1].map(e=>{let t=R.actor(p,e>0?0xc1bcb4:0xacaabf,!1,e*.94);t.g.scale.setScalar(.91+e*.028);let{panel:n,show:r}=oe(p,e),i=x(t.limbs[+(e>0)],n);return{...t,s:e,show:r,tap:i}}),V=w(p,new a(9089783,7,5),0,.41,.13),se=[1,-1,1,-1],ce=new m(9089783),le=new m(0x98f1da),H=0,ue=Array.from({length:7},(e,t)=>C(l,new f(2,.032,5,50),t%2?I:F)),U=s.aspect<1?-201:-133,W=s.aspect<1?2.16:.32,G=0,K=r?.land?3:r?.earth?2:0,q=K,J=0,Y=0,X=0,Z=0,de=0,Q=!1;n.cinematic=!0;let $=e=>{J=0,q=e,Q=!1,e===2&&n.checkpoint({earth:!0}),e===3&&n.checkpoint({land:!0})};return n.music(K===3?`adriatic`:`repair`),{tick(t){J+=t.dt;let r=!Q;if(Q=!0,n.driving=q===1,q<=2){r&&q!==1&&n.line(q===0?`save`:`home`,5);let i=s.aspect<1,a=i?2.16:.32;s.position.set(0,0,a),s.lookAt(0,0,-10);let o=q===2&&!n.reduced,l=o?Math.tanh(J/12):0;U=-133-(i?68:0)+7.2*l,W=a,G=o?.6*(1-l*l):0,y.sphere.position.z=U,y.sphere.rotation.z=.13,v.advance(t.time,n.reduced,n.mild),N.rotation.y=t.time*.88,N.position.z=-45,N.position.x=q===1?k(J,0,8)*-61+34:27,N.position.y=8+Math.sin(J)*2,N.scale.setScalar(q===1?3.5:1.55);let u=se[Z]??0;if(H=d.damp(H,Number(q===1),8,t.dt),V.color.copy(ce).lerp(le,Y),V.position.x=n.reduced?0:X*.31*H,B.forEach(({animate:e,g:r,s:a,tap:o,show:s,skull:c},l)=>{let d=n.audio?.face?.(l===0?`greyA`:`greyB`),f=d?.stress??0,p=+!n.reduced;r.position.set(a*(i?1.03:1.55),-2.17,-2.36),r.rotation.y=-a*(.53+1.54*H+.175*Math.sin(t.time+l)*(1-H)*p),r.rotation.z=.049*X*H*p,e(t.time*p+l*1.72,0,d,-a*.18+.24*u*H*p),c.rotation.x+=.12*Y-.052*f*p,s(q,u,X,Y,f),o(-a*.82,.09+.041*(1-Y),.544,.61+.39*Math.max(Y,H))}),ue.forEach((e,n)=>{e.visible=q===1;let r=(t.time*.59+n/7)%1;e.position.set(Math.sin(n*2.1)*12-X*4,2*Math.cos(n),-73+r*66),e.scale.setScalar(1+r*4)}),q===0)n.hud(c[0],c[1]),(J>=6||t.pressed||t.skip)&&(n.line(``,0),$(1));else if(q===1){X=O(X+t.dt*t.right*2.26,-1,1),n.reduced||s.rotateZ(-.13*X);let r=n.mild?3.7:2.63;n.hud(c[1]+` · `+(Z+1)+`/4`,(u>0?`→`:`←`)+`   `+Math.max(0,r-J).toFixed(1)+` s`),J>=r&&(X*u<.22?(n.hurt(n.mild?130:328),n.sound(`impact`)):(n.sound(`rush`,u),n.hp>0&&e(`evade`,++de)),J=0,++Z===4&&$(2))}else N.visible=!1,Y=O(Y+t.dt*(t.use?.63:-.21),0,1),y.split(1-k(Y,0,1)),n.hud(c[2],Math.floor(Y*100)+` %`,c[3]),Y>=1&&($(3),n.sound(`chime`),n.music(`adriatic`))}else if(q===3){r&&(n.line(`echo`,5),n.music(`adriatic`));let e=k(J,0,4.52);y.split(0),p.visible=N.visible=!1,y.sphere.position.z=d.lerp(U,-51,e)+G*J*(1-O(J/4.52,0,1))**2,y.sphere.rotation.z=.13,y.sphere.rotation.y=.4*k(J,0,1.3)+e*.84,j.position.x=10+e*12,s.position.set(0,0,W*(1-e)),s.lookAt(0,0,-1),(J>4.5||t.skip)&&$(4),n.hud(c[4],`41°08′ N  ·  16°52′ E`)}else{r&&(l.visible=!1,u.visible=!0,o.fog=_);let e=k(J,0,12.6),i=1-(1-e)**2.82;s.position.set(-180+(h.x+180)*i,1.72+173*(1-e)**1.39,-150+(h.z+150)*i),g.sky.position.copy(s.position),g.wind.value=n.reduced?0:t.time,s.lookAt(-14,8*e,-14),n.hud(`Bari  /  `+c[4],`Piazza San Nicola · `+Math.round(s.position.y)+` m`),(J>13.33||t.skip)&&n.done()}}}}export{B as create};