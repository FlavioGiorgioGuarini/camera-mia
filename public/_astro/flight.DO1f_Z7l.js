import{at as e,ut as t}from"./_...lang_.astro_astro_type_script_index_0_lang.Dv5qy_nV.js";import{A as n,At as r,Ct as i,G as a,Jn as o,Jt as s,K as c,Lt as l,R as u,Rn as d,S as f,St as p,T as m,Tr as h,U as g,Ut as _,Wt as v,Z as y,ar as b,dt as x,ft as S,g as C,l as w,or as T,p as E,rr as D,s as O,ur as k,v as A,wr as j,xt as M,yt as N}from"./three.core.Dcexqw0H.js";var P=(e=0,t=0,n=0)=>new h(e,t,n),F=Math.PI*2;function I(e){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}function L(e,t,n=0,r=0,i=0){return e.add(t),t.position.set(n,r,i),t}function R(e,t=0,n=0,r=0){return L(e,new g,t,n,r)}function z(e,t,n,r=0,i=0,a=0){return L(e,new p(t,n),r,i,a)}function B(e){return new i({color:e})}function ee(){let e=new Uint8Array(16384);for(let t=0;t<4096;t++){let n=Math.hypot(t%64-31.5,Math.floor(t/64)-31.5)/32;e[t*4]=e[t*4+1]=e[t*4+2]=255,e[t*4+3]=255*Math.max(0,1-n)**2.4}let t=new m(e,64,64);return t.magFilter=t.minFilter=x,t.needsUpdate=!0,t}function V(e,t,n,r,i,a,o,s){let c=new T({map:t,color:n,depthWrite:!1,transparent:!0,opacity:s,blending:2}),l=L(e,new b(c),r,i,a);return l.scale.setScalar(o),l}var te=`
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1057,.096));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);u*=u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),u.x),u.y);
}
float fBm(vec2 p){
  mat2 m=mat2(1.75,1.04,-1.04,1.75);
  float h=.517*noise(p);
  p=m*p;h+=.253*noise(p);
  p=m*p;h+=.129*noise(p);
  p=m*p;h+=.067*noise(p);
  p=m*p;return h+.034*noise(p);
}
`,ne=`
uniform float clock, night, escape, lens, ending, aspect;
varying vec2 viewPlane;
${te}
vec3 sky(vec2 p){
  float daylight=1.-night*.78;
  float y=smoothstep(-.26,.68,p.y);
  vec3 dawn=mix(vec3(.81,.344,.165),vec3(.045,.126,.226),y);
  vec3 storms=mix(vec3(.236,.153,.208),vec3(.028,.03,.096),y);
  vec3 ray=normalize(vec3(p,1.));
  vec2 weather=ray.xy*vec2(3.1,7.8)+vec2(clock*.013,0.);
  float veil=fBm(weather);
  float layer=fBm(weather*1.72+veil*.91);
  float cloud=smoothstep(.35,.76,layer+.37*veil-.067);
  vec3 smoke=mix(vec3(.233,.218,.268),vec3(.013,.027,.054),smoothstep(.15,.83,layer)*smoothstep(-.26,.77,p.y));
  vec3 color=mix(mix(dawn,storms,night),smoke*daylight,cloud*.86);
  vec2 shift=p-vec2(-.39,.128);
  float sun=length(shift);
  color+=vec3(1.,.51,.19)*daylight*(exp(-3.2*sun)*.68+(1.-smoothstep(.076,.081,sun))*(1.3-cloud));
  color+=vec3(.74,.49,.32)*exp(-9.*abs(shift.y))*exp(-1.6*sun)*daylight;
  return color;
}
vec3 starField(vec2 p){
  vec2 u=p*398.;
  float point=pow(hash(floor(u)),98.)*(1.-smoothstep(.014,.54,length(fract(u)-.5)));
  float dust=pow(fBm(vec2(1.8*p.x+clock*.003,4.*p.y-p.x)),3.);
  return vec3(.003,.004,.012)+point*vec3(.76,.87,1.)+vec3(.154,.108,.218)*dust;
}
vec3 space(vec2 st){
  // A thin blue limb and a closing curve of city lights pin the viewer over the Atlantic.
  float zoom=.05+smoothstep(.12,1.,lens);
  vec2 p=st-vec2(.09,.18);
  float R=(.055+.16*zoom+.65*ending)*min(1.,aspect+.28);
  float d=length(p);
  vec2 radial=p/max(d,.0001);
  vec2 bent=st-radial*min(.75,R*R*1.86/max(.003,d))*smoothstep(.01,.5,lens);
  vec3 color=starField(bent);
  float limb=bent.y+.265+.13*dot(bent,bent)+.73*lens;
  color+=vec3(.046,.37,.93)*exp(-abs(limb)*44.);
  if(limb<0.){
    vec2 sea=vec2(bent.x,limb*1.4);
    float h=fBm(sea*8.+clock*.013);
    color=mix(vec3(.002,.011,.036),vec3(.053,.133,.146),smoothstep(.39,.66,h));
    color+=vec3(.29,.43,.55)*smoothstep(.542,.78,fBm(sea*19.+vec2(h,.06*clock)));
    color+=vec3(1.,.55,.16)*pow(hash(floor(527.*sea)),9.)*smoothstep(.58,.8,h);
    color+=vec3(.14,.41,.69)*exp(limb*19.);
  }
  // Bent paths above and below an inclined accretion disc.
  float r=d/R;
  vec2 q=mat2(.972,.235,-.235,.972)*p/R;
  float warped=q.y-.69*exp(-q.x*q.x*.31);
  float radialDistance=length(vec2(q.x,warped*7.));
  float disk=exp(-abs(warped)*11.)*(1.-smoothstep(2.5,6.2,radialDistance));
  float bend=exp(-10.*abs(length(vec2(q.x,q.y*1.16))-1.61));
  float swirl=fBm(vec2(24.*r+sin(7.*q.x),2.2*radial.y+clock*.34));
  float fire=(disk*.81+bend*.84+exp(-12.*abs(r-1.071)))*(.24+1.25*swirl);
  fire+=.48*exp(-1.9*abs(r-1.));
  vec3 accretion=mix(vec3(1.,.213,.045),vec3(.81,.78,.62),smoothstep(.4,1.25,fire));
  vec3 behind=(color+fire*accretion)*smoothstep(.962,1.021,r);
  behind+=vec3(.9,.69,.36)*exp(-88.*abs(r-1.02));
  return mix(color,behind,smoothstep(.012,.47,lens));
}
void main(){
  vec2 p=viewPlane*vec2(aspect,1.);
  vec3 color=escape>.999?space(p):sky(p);
  if(escape>.001&&escape<=.999)color=mix(color,space(p),escape);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`,re=`
varying vec3 world;
uniform float clock,night;
${te}
void main(){
  vec2 p=world.xz*.87;
  float wave=fBm(p*vec2(.51,4.)+vec2(clock*.44,clock*.82));
  float ridge=noise(p*vec2(1.35,25.)-clock*.41)*.46+wave*.54;
  float sun=exp(-.10*abs(world.x+max(0.,cameraPosition.z-world.z)*.46+(wave-.5)*18.));
  vec3 water=mix(vec3(.008,.028,.05),vec3(.052,.126,.147),wave);
  water+=vec3(.47,.185,.054)*sun*(.23+2.*smoothstep(.37,.84,ridge))*(1.-night*.64);
  water+=vec3(.08,.14,.21)*smoothstep(.68,.91,ridge);
  float fog=smoothstep(40.,295.,distance(world,cameraPosition));
  gl_FragColor=vec4(mix(water,mix(vec3(.38,.22,.17),vec3(.1,.085,.134),night),fog),.68+.21*ridge);
  #include <colorspace_fragment>
}`,ie=`
varying vec3 world,norm;
varying vec2 pane;
varying float id;
void main(){
  vec4 p=instanceMatrix*vec4(position,1.);
  vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  pane=uv*vec2((abs(normal.x)>.5?size.z:size.x)*1.17,size.y*.97);
  world=(modelMatrix*p).xyz;
  norm=normal;
  id=float(gl_InstanceID);
  #ifdef MIRROR
    world.y*=-1.;
    world.x+=.52*sin(world.y*3.)+.09*cos(world.z*11.);
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`,ae=`
varying vec3 world,norm;
varying vec2 pane;
varying float id;
uniform float night;
${te}
void main(){
  float individuality=hash(vec2(id,.56));
  float height=clamp(world.y/78.,0.,1.);
  vec3 wall=mix(vec3(.042,.039,.043),vec3(.056,.136,.181),individuality);
  wall*=.39+height*.42;
  vec2 cell=fract(pane);
  float light=hash(floor(pane)+vec2(id,3.54*id));
  float rib=step(.24,cell.x)*step(.26,cell.y)*step(cell.y,.87)*step(cell.x,.88);
  float power=step(.63+.14*individuality,light);
  vec3 v=normalize(cameraPosition-world);
  float sunset=pow(max(0.,dot(reflect(-v,norm),normalize(vec3(-.6,.24,-1.)))),12.);
  vec3 tint=mix(vec3(1.,.47,.1),vec3(.34,.62,.89),step(.8,individuality));
  vec3 windows=power*tint*(.16+.64*light)+wall*.39+vec3(.58,.25,.07)*sunset;
  vec3 color=mix(wall,windows,rib*.9);
  color+=float(norm.y>.5)*.084;
  float haze=smoothstep(54.,320.,distance(world,cameraPosition));
  color=mix(color,mix(vec3(.52,.26,.177),vec3(.126,.095,.15),night),haze);
  #ifdef MIRROR
    color*=.54;
  #endif
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`,oe=class{list=[];add(e,t,n,r,i,a,o=0){this.list.push(new M().compose(P(e,t,n),new s().setFromAxisAngle(P(0,1,0),o),P(r,i,a)))}connect(e,t,n){let r=t.clone().sub(e),i=r.length();this.list.push(new M().compose(e.clone().lerp(t,.5),new s().setFromUnitVectors(P(0,1,0),r.normalize()),P(n,i,n)))}flush(e,t){let n=L(e,new y(new O,t,this.list.length));return this.list.forEach((e,t)=>n.setMatrixAt(t,e)),n.computeBoundingSphere(),n}};function se(e,t,i){let s={clock:{value:0},night:{value:0},escape:{value:0},lens:{value:0},ending:{value:0},aspect:{value:1}},c=z(e,new _(2,2),new o({uniforms:s,depthWrite:!1,depthTest:!1,vertexShader:`varying vec2 viewPlane;void main(){viewPlane=position.xy;gl_Position=vec4(position.xy,.999,1.);}`,fragmentShader:ne}));c.frustumCulled=!1,c.renderOrder=-500;let l=R(e),u=new r({color:5657702,metalness:.25,roughness:.65}),d=new r({color:8548450}),p=z(l,new _(800,840),new o({uniforms:s,transparent:!0,depthWrite:!1,fragmentShader:re,vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`}));p.rotation.x=-Math.PI*.5,p.renderOrder=-5;let m=L(e,new a(0xffebdb,3490917,1.53)),h=L(e,new n(0xffad63,2.77),-30,55,-50),g=I(9537),v=B(0xff994d),y=new oe,b=new oe,x=new oe,S=new oe;for(let e=70;e>-1480;e-=15)for(let n of[-1,1]){let r=38+(9*Math.sin(e*.038+n*2)+7*Math.cos(e*.051)),i=Math.sin(e*.058+n*.8)+.5*Math.sin(e*.12);if(i>-.36){b.add(n*(r+42),.59,e,94,1.29,15.2);for(let t=0;t<6;t++)S.add(n*(r-5.06),1.43,e+t*2.52-6.6,.16,.17,.24)}for(let a=0;a<(t?8:5);a++){if(a<3&&i<=-.36||a===0&&g()<.37)continue;let t=n*(r+16*a),o=7+g()*7,s=7+g()*6.7,c=7+g()**1.8*(a<2?63:101);y.add(t,c*.5+.15,e,o,c,s),c>30&&(y.add(t,c+1.64,e,o*.69,3.3,s*.69),S.add(t+o*.29,c+3.41,e+.2,.32,.19,.32)),g()<.38&&x.add(t,c+4.4,e,.15,9,.15)}}function C(e,t,n){let r=0,a=n?[18,16,34,11,8,7,5,4]:[10,12,12,12,12,12,12,12];for(let[i,o]of a.entries()){let a=n?[24,19,15,12,9,7,4,2][i]:18-i*.88;y.add(e,r+o*.5,t,a,o,a*.85,n?0:i*.099),(n||i===7)&&S.add(e,r+o,t,a,.16,a*.85),r+=o}x.add(e,r+7.5,t,.46,15,.46),S.add(e,r+15,t,.52,.76,.52),V(l,i,0xff8844,e,r+15,t,4,.81)}C(-43,-153,!0),C(44,-487,!1),C(38,-803,!0);for(let e of[-126,-361,-595,-838,-1095]){x.add(0,26,e,208,1.31,7.55);for(let t of[-1,1]){let n=t*22;for(let t of[-1,1]){b.add(n+t*3.1,25,e,2.53,50,5.1),S.add(n+t*3.1,50.2,e,.79,.43,.89);for(let r=0;r<20;r++)x.add(n+t*3.1,r*2.52,e,2.64,.18,5.3)}for(let t of[26,41,48])b.add(n,t,e,9,2,5.27);for(let r of[-1,1]){let i=i=>P(n+t*i*59,28+20*(i-1)**2,e+r*2.8),a=t=>P(Math.sign(n)*t*22,31+17*t*t,e+r*2.8);for(let e=0;e<26;e++)for(let[t,n]of[i,a].entries()){let r=n(e/26),i=n((e+1)/26);x.connect(r,i,.32),x.connect(r,P(r.x,26,r.z),.094),t&&e%3!=0||S.add(i.x,i.y,i.z,.23,.21,.23)}}}}let w=new r({color:6136460,roughness:.82}),T=R(l,23,0,-46);z(T,new f(11,15,2,11),d,0,.9),z(T,new f(4,6,6,4),d,0,4),z(T,new f(1.57,3.36,12,15),w,0,13),z(T,new D(1.28,12,10),w,0,20);for(let e=-3;e<=3;e++)z(T,new A(.19,2.7,6),w,1.6*Math.sin(e*.47),20+.98*Math.cos(e*.47)).rotation.z=-e*.47;return z(T,new f(.63,1.09,7.6,12),w,-2.14,21).rotation.z=.34,z(T,new O(1.82,3.4,1.4),w,1.96,17,1.4).rotation.z=-.42,z(T,new D(.97,12,12),v,-3.45,25),V(T,i,0xff9f40,-3.45,25.3,0,7,.89),y.flush(l,new o({uniforms:s,vertexShader:ie,fragmentShader:ae})),t&&y.flush(l,new o({uniforms:s,defines:{MIRROR:1},side:1,vertexShader:ie,fragmentShader:ae})),x.flush(l,u),b.flush(l,d),S.flush(l,v),(e,t,n,r,i,a,o)=>{s.clock.value=t,s.aspect.value=n,s.night.value=r,s.escape.value=i,s.lens.value=a,s.ending.value=o,p.position.z=e,l.visible=i<1,m.intensity=1.53+i*.58,h.intensity=2.77-r*1.23}}var{sin:H,cos:U,abs:ce,exp:le,sqrt:ue,PI:de}=Math,{clamp:W,smoothstep:fe}=N,pe=[0xafa89b,.32,0],G=[0xc0c7ca,.82,0],K=[5663094,.88,0],q=[2700098,.59,0],me=[1514278,.24,0],he=[591372,.03,0],J=[6827826,.32,0],ge=[6898504,.23,0],_e=[0xe7d6ac,.19,0],ve=[0xeb4218,.38,.84],ye=[0xffbf79,.25,1.9],be=[0xdddad0,.42,.18],xe=[0xe3ffff,.55,2],Se=[0xda9453,.24,.63],Ce=(e,t)=>(e/t)**2,Y=(e,t,n,r)=>le(-Ce(e,n)-Ce(t,r));function we(e){let t=e?256:128,n=new Uint8Array(t*t*4),r=I(1034);for(let e=0;e<t;e++)for(let i=0;i<t;i++){let a=4*(t*e+i),o=i*F/t,s=e*F/t,c=U(17*o+H(7*s)*2.8+s*6)+H(23*s-3*o+H(4*o)*5),l=r()**6,u=H(o*37+s*14+H(o*5+s)*4);n[a]=128+44*c+18*u+32*(r()-.5),n[a+1]=128+45*u+51*(r()-.5)+24*c,n[a+2]=W(166+41*c-90*l,0,255),n[a+3]=W(224+17*u-94*l-19*ce(c),0,255)}let i=new m(n,t,t);return i.wrapS=i.wrapT=d,i.generateMipmaps=!0,i.magFilter=x,i.minFilter=S,i.needsUpdate=!0,i}var Te=`
attribute vec3 dye;
attribute vec2 alloy;
attribute vec4 joint;
uniform vec2 grasp;
varying vec3 tint,N,incident;
varying vec2 coat,grain;
void main(){
 vec3 p=position,n=normal;
 if(abs(joint.w)>.01){
  // Three successive hinges in bind space. Blending across each crease
  // keeps skin, nail bed and extensor cable continuous over the knuckles.
  float lengthY=abs(joint.w);
  float fist=joint.w>0.?grasp.x:grasp.y;
  float phalanx=(position.y-joint.y)/lengthY;
  for(int j=2;j>=0;j--){
   float k=j==2?.745:(j==1?.426:0.);
   float angle=(j==2?.91:(j==1?1.1:.88))*fist*smoothstep(k-.10,k+.095,phalanx);
   vec2 pivot=joint.yz+vec2(lengthY*k,k*k*7.);
   mat2 twist=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
   p.yz=pivot+twist*(p.yz-pivot);
   n.yz=twist*n.yz;
  }
 }
 grain=(position.xy+position.z*vec2(.48,-.77))*.008;
 tint=dye;
 coat=alloy;
 N=normalMatrix*n;
 vec4 q=modelViewMatrix*vec4(p,1.);
 incident=-q.xyz;
 gl_Position=projectionMatrix*q;
}`,Ee=`
varying vec3 tint,N,incident;
varying vec2 coat,grain;
uniform sampler2D hideMap;
uniform float cry;
void main(){
 vec4 grainA=texture2D(hideMap,grain);
 vec4 grainB=texture2D(hideMap,grain*.39+vec2(.11,.37));
 float metal=coat.x;
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 v=normalize(incident);
 vec2 pores=(grainA.xy-.5)*.24+(grainB.xy-.5)*.2;
 n=normalize(n+vec3(pores,pores.x*.6));
 vec3 r=reflect(-v,n);
 float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
 float day=clamp(.46+.52*n.y-.31*n.x,.06,1.);
 float rough=grainA.b*.5+grainB.b*.5;
 float h=r.y+r.x*.19;
 float city=.08+.21*fract(sin(floor(r.x*19.+r.z*21.))*189.85);
 vec3 sky=mix(vec3(.019,.028,.052),vec3(.39,.55,.72),smoothstep(city-.09,city+.19,h));
 sky+=vec3(.82,.46,.24)*exp(-17.*abs(h-.21));
 sky+=vec3(.12,.22,.35)*exp(-9.*abs(h+.44));
 vec3 key=normalize(vec3(-.69,.55,.68));
 vec3 rim=normalize(vec3(.78,.32,-.57));
 vec3 albedo=tint*(grainA.a*.78+grainB.a*.67);
 vec3 light=mix(vec3(.18,.22,.28),vec3(1.,.89,.78),day);
 light+=vec3(.34,.38,.4)*max(0.,dot(n,key));
 vec3 color=albedo*(light*(1.-metal*.65)+metal*1.72*sky);
 float polished=pow(max(0.,dot(r,key)),12.+rough*90.)*.96;
 float sheen=pow(max(0.,dot(r,rim)),10.+rough*32.);
 color+=vec3(1.,.84,.62)*polished*(.14+metal);
 color+=vec3(.38,.72,1.)*(.14+metal)*sheen;
 color+=edge*vec3(.19,.28,.38)*(.18+metal);
 color+=tint*coat.y*(.87+.37*cry);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`,X=class{p=[];c=[];m=[];j=[];ix=[];joint=[0,0,0,0];high;constructor(e){this.high=e}grid(e,t,n,r,i=!0,a){let o=this.p.length/3,s=i?t:t+1,c=new C(e[0]);for(let i=0;i<=n;i++)for(let l=0;l<s;l++){let[u,d,f]=r(l/t,i/n),p=a?a(u,d,f):1;if(this.p.push(u,d,f),this.c.push(c.r*p,c.g*p,c.b*p),this.m.push(e[1],e[2]),this.j.push(...this.joint),i===n||l>=t)continue;let m=o+i*s+l,h=o+i*s+(l+1)%s;this.ix.push(m,h,m+s,h,h+s,m+s)}}loft(e,t,n=18){this.grid(e,this.high?n:Math.max(7,n>>1),t.length-1,(e,n)=>{let[r,i,a,o]=t[Math.round(n*(t.length-1))],s=F*e,c=1+.026*Math.cos(6*s+n*6);return[H(s)*i*c,r,o+U(s)*a*c]})}rail(e,t,n=2,r=7){let i=(t.length-1)*(this.high?n:1),a=new E(t.map(([e,t,n])=>P(e,t,n))).getPoints(i),o=P(),s=P(),c=P(),l=P(0,1,0),u=a.map((e,n)=>{s.subVectors(a[Math.min(n+1,i)],a[Math.max(0,n-1)]).normalize(),Math.abs(l.dot(s))>.98&&l.set(1,0,0),c.crossVectors(s,l).normalize(),l.crossVectors(c,s).normalize();let r=n*(t.length-1)/i,o=Math.min(t.length-2,Math.floor(r)),u=N.lerp(t[o][3],t[o+1][3],r-o);return{p:e,a:l.clone().multiplyScalar(u),b:c.clone().multiplyScalar(u)}});this.grid(e,this.high?r:Math.max(4,r>>1),i,(e,t)=>{let n=u[Math.round(t*i)];return o.copy(n.p).addScaledVector(n.a,U(F*e)).addScaledVector(n.b,H(F*e)),[o.x,o.y,o.z]})}arc(e,t,n,r,i,a,o,s=0,c=F){let l=Math.max(6,Math.ceil((c-s)*(this.high?8:4)));this.grid(e,l,this.high?7:4,(e,l)=>{let u=s+e*(c-s),d=o*U(F*l);return[t+(i+d)*U(u),n+(a+d)*H(u),r+o*H(F*l)]},!1)}mesh(e,t){let n=new w;n.setAttribute(`position`,new u(this.p,3)),n.setAttribute(`dye`,new u(this.c,3)),n.setAttribute(`alloy`,new u(this.m,2)),n.setAttribute(`joint`,new u(this.j,4)),n.setIndex(this.ix),n.computeVertexNormals();let r=new p(n,t);return e.add(r),r}},De=[[-36,48,54,10],[-29,55,67,9],[-21,60,74,7],[-8,67,81,3],[5,74,84,0],[22,76,82,-1],[40,78,87,-4],[63,79,85,-7],[84,72,78,-10],[101,60,66,-12],[115,41,46,-12],[123,19,23,-12],[126,.3,.2,-12]];function Oe(e){let t=1;for(;t<De.length-1&&De[t][0]<e;)t++;let n=De[t-1],r=De[t],i=(e-n[0])/(r[0]-n[0]);return[n[1]+(r[1]-n[1])*i,n[2]+(r[2]-n[2])*i,n[3]+(r[3]-n[3])*i]}function Z(e,t){let[n,r,i]=Oe(t),a=ce(e),o=Math.sign(e),s=ue(Math.max(0,1-Ce(a,n))),c=t-39+.12*(a-29)+o*2,l=Y(a-32,t-20,20,13),u=a-14+Math.min(0,t+7)*.68,d=14*Y(a-31,c,24,7)-20*l+10*Y(a-47,t-2,21,9)-11*Y(a-46,t+17,13,13)+18*Y(a,t-12,9,27)+22*Y(a,t+2,10,9)+12*Y(a-11,t+5,6,5)-5*Y(a-8,t+9,4,3)-5*Y(u,t+21,3,14)+6*Y(a-13,t+29,20,6)+3*Y(a-5,t-50,3,15)+1.2*H(e*.13+t*.15);return i+r*s+fe(s,0,.4)*d}function ke(e,t,n){let r=new X(t);r.grid(pe,t?132:80,t?93:54,(e,t)=>{let n=-36+162*t,[r,i,a]=Oe(n),o=(e-.5)*F,s=r*H(o);return[s,n,U(o)>0?Z(s,n):a+i*U(o)]},!0,(e,t,n)=>{if(n<0)return .47;let r=ce(e);return W(1-.94*Y(r-33,t-20,26,17)-.53*Y(r-50,t+19,16,19)-.45*Y(r-10,t+9,7,5)-.24*Y(r-63,t-42,14,51)+.055*H(e*.51+t),.035,1.08)});let i=R(e),a=R(e,0,20,67),o=new X(t),s=new X(t);for(let e of[-1,1]){let n=(t,n,i,a=1.1)=>{r.rail(t,n.map(([t,r],o)=>[e*t,r,Z(e*t,r)+a,o===0||o===n.length-1?.14:i]),3)};if(n(q,[[11,27],[20,33],[33,37-e*2],[48,34],[59,25]],2.6),n(ge,[[14,12],[23,7],[37,5],[49,9],[56,16]],1.8),n(q,[[43,9],[41,2],[44,-11],[40,-19],[42,-28]],1.9),n(J,[[23,9],[25,1],[27,-5],[26,-12]],1.3),n(he,[[3,-11],[6,-8],[11,-8],[15,-10]],2.6,1.7),n(ge,[[14,-6],[18,-12],[23,-21],[34,-30],[38,-33]],1.7),n(K,[[7,29],[9,49],[19,64],[19,83],[13,103],[6,116]],1.8),n(q,[[58,1],[56,19],[60,45],[55,66],[47,86],[23,106]],3),t){for(let e=0;e<4;e++)n(e===0?q:K,[[5+e,46],[14+e,60],[28+e*2,69],[44+e*2,72]],.68);n(J,[[39,25],[42,40],[35,52],[41,58],[38,70],[45,84]],1)}let i=e*32,a=20-e*1.1,c=(t,n)=>{let r=(2*t-1)*15,o=Math.max(.001,1-Ce(r,15));return[i+r,a+(n-.47)*14*o**.72+r*e*.05,74+7*o*(1-Ce(n-.5,.82))]};o.grid(be,t?27:16,t?11:6,c,!1);for(let[e,n,r,s,c]of[[6.5,81.3,me,0,0],[5.3,81.7,Se,0,0],[3.6,82.1,he,0,0],[1.27,82.55,xe,-1.7,2.1]])o.grid(r,t?25:13,4,(t,r)=>[i+s+e*r*U(t*F),a+c+e*r*H(t*F),n+.34*(1-r*r)]);for(let e of[0,1]){let t=[];for(let n=0;n<=10;n++){let[r,i,a]=c(n/10,e);t.push([r,i,a+.48,n===0||n===10?.65:e?2.45:1.55])}r.rail(e?me:ge,t,2)}s.grid(q,t?22:14,5,(e,t)=>{let[n,r,i]=c(e,1);return[n,r-20+12*t,i-65+H(t*de)*.92-3*t]},!1),r.arc(K,e*73,6,-3,9,31,3.8);for(let n=0;n<(t?7:4);n++){let i=n*(t?1:2);r.rail(n%2?K:q,[[e*(36+i),82-i*6,46,2],[e*(67+i),61-i*6,28,4],[e*(80+i),37-i*7,3,3.7],[e*(85+i),6-i*5,-34,3],[e*(71+i),-47-i*8,-66,2.8],[e*(90+i),-138-i*9,-71,.5]])}r.rail(K,[[e*67,9,15,7],[e*61,-19,38,10],[e*39,-29,67,6],[e*31,-35,71,3]],4,11),r.rail(J,[[e*49,-24,52,4],[e*39,-37,55,6],[e*37,-55,38,5],[e*34,-67,16,2]])}let c=[[-35,94],[-26,83],[-29,69],[-19,53],[-20,39],[-14,29]];r.rail(he,c.map(([e,t])=>[e,t,Z(e,t)+1,1.6]),4);for(let[e,t]of c.slice(1,-1))r.rail(G,[[-4+e,t-2,Z(e-4,t-2)+2,1.4],[e,t,Z(e,t)+3.6,1.6],[4+e,t+2,Z(e+4,t+2)+1,1.4]]);o.mesh(i,n),s.mesh(a,n);let l=R(e,0,-28,3),u=new X(t),d=R(e,0,-29,0),f=new X(t);f.loft(he,[[-54,.2,.3,48],[-49,29,25,48],[-31,39,34,44],[-11,40,33,44],[0,30,29,45]],28);for(let e of[-1,1])f.rail(J,[[e*32,0,66,2],[e*38,-18,59,3.5],[e*29,-42,57,1.5]]),u.rail(K,[[e*64,18,4,5],[e*63,-11,17,13],[e*51,-35,33,12],[e*25,-53,57,12],[0,-60,60,7]],4,11),u.rail(q,[[e*62,10,4,3],[e*55,-14,28,6],[e*47,-27,46,5],[e*38,-40,64,3]],4);u.loft(pe,[[-68,.1,.1,55],[-63,22,18,54],[-54,39,25,52],[-41,46,30,50],[-29,40,24,54],[-21,32,12,64]],28);for(let e of[!0,!1]){let t=e?r:u,n=e?-34:-23,i=[];for(let t=-7;t<=7;t++){let r=t/7;i.push([39*r,n+(e?-1:1)*r*r*5,80-19*r*r,3.6-ce(r)*.9])}t.rail(ge,i,2,8);for(let r=0;r<12;r++){let i=(r-5.5)/5.5,a=i*35,o=78-15*i*i,s=(e?-1:1)*((r===2||r===9?13:9)+1.3*U(r*4));t.rail(r===8&&e?K:_e,[[a,n,o,2.4],[a,n+s*.35,o+.7,3.08],[a*.98,n+s*.88,o,2.4],[a*.96,n+s,o-.5,.28]],2,7)}}return r.mesh(e,n),u.mesh(l,n),f.mesh(d,n),{stare:i,shut:a,mandible:l,throat:d}}function Ae(e,t,n,r){let i=new X(t);i.loft(q,[[-262,18,16,-24],[-230,89,55,-12],[-187,108,58,-14],[-153,81,59,-18],[-121,88,54,-7],[-88,114,64,-6],[-18,158,92,-7],[49,176,93,-10],[101,165,83,-12],[124,139,71,-16],[154,73,53,-16],[183,44,41,-5],[236,39,47,2],[276,50,53,0]],38);for(let e of[-1,1]){i.rail(G,[[0,117,86,5],[e*48,134,83,12],[e*81,137,69,13],[e*138,120,54,10],[e*192,108,31,5]],4,11),i.rail(K,[[e*6,117,74,7],[e*21,143,54,10],[e*39,193,39,13],[e*54,240,26,10],[e*57,281,34,4]],4,10);for(let t=0;t<5;t++)i.rail(t===2?J:t%2?me:K,[[e*(143-t*21),96,51+t*6,5],[e*(84-t*9),129,38+t*6,6],[e*(51-t*5),181,15+t*8,5],[e*(51-t*3),220,16+t*9,3.8],[e*(42-t*4),274,40+t*7,4.7]],3);for(let t=0;t<8;t++){let n=94-26*t,r=166-Math.max(0,t-2)*12,a=33+42*Math.sin(t*.42);i.rail(t===1||t===6?G:K,[[e*40,n+21,-76,4],[e*r*.77,n+15,-56,8],[e*r,n,-8,11],[e*r*.91,n-10,59,11],[e*r*.73,n-22,89,10],[e*a,n-23,101,6.6],[e*(a-9),n-18,104,.35]],4,11),t%2==0&&i.rail(J,[[e*r,n-11,6,3],[r*.86*e,n-25,69,4.6],[e*a,n-31,92,3.9]],3)}for(let t=0;t<5;t++){let n=17+t*14;i.rail(t%2?K:me,[[e*(n+36),-51,72,5],[e*n,-124,63,8],[e*(n-9),-159,50,8],[e*(n+8),-230,33,5]],3)}i.rail(q,[[e*72,-191,0,45],[e*90,-232,10,57],[e*107,-305,9,47],[e*129,-419,-24,24],[e*150,-582,-13,15]],3,13),i.rail(K,[[e*104,-194,25,11],[e*72,-288,55,17],[e*101,-395,10,9],[e*150,-579,-1,1]],3)}for(let e=0;e<9;e++){let t=145+e*11;i.rail(e%3?q:K,[[-24,t+3,31,3],[0,t,53,5],[24,t+3,31,3]])}i.mesh(e,n);let a=R(e,0,13,105),o=new X(t);o.arc(q,0,0,3,69,79,10),o.arc(K,0,0,12,59,67,3),o.arc(ve,0,0,14,54,62,2),o.grid(me,t?42:25,9,(e,t)=>[U(e*F)*58*t,H(e*F)*68*t,18+24*t*t],!0);for(let e=0;e<13;e++){let t=F*e/13,n=(e,t,n,r)=>[U(e)*t,H(e)*t*1.1,n,r];o.rail(e%4?K:G,[n(t-.12,82,2,.4),n(t,62,28,8),n(t+.12,48,41,7),n(t+.27,33,38,.44)],3)}for(let e=0;e<5;e++){let t=10+e*4;o.arc(e===4?ve:q,0,0,25+e*2,t,t*1.42,1.65)}return o.rail(ye,[[0,-31,39,.2],[0,-9,45,5],[0,9,45,6],[0,32,39,.2]],4),o.mesh(a,n),{heart:a,pulse:V(a,r,0xff562f,0,0,54,250,.52)}}function je(e,t,n){let r=R(e,0,205,-133),i=new X(t);for(let[e,t]of[[-.19,1.37],[1.56,2.77],[3.18,4.16],[4.32,5.67],[5.76,6.01]]){i.arc(K,0,0,0,281,281,7,e,t),i.arc(G,0,0,9,277,277,1.7,e,t),i.arc(ve,0,0,1,265,265,1.15,e+.07,t);for(let n=e;n<t;n+=.176){let e=U(n),t=H(n),r=299+H(n*9)*7+36*(.5+.5*U(n*13))**4;i.rail(K,[[e*264,t*264,5,.3],[e*278,t*278,7,5.4],[e*294,t*294,10,3.4],[e*r,t*r,6,.22]])}}i.mesh(r,n);let a=[];for(let r of[-1,1]){let i=R(e,r*103,59,-72),o=new X(t);i.scale.x=r;for(let e=0;e<8;e++){let t=1.16-e*.284,n=U(t),r=H(t),i=391-16*e,a=[i*n,i*r-16,-96+21*U(e*4),.15];o.rail(e%2?q:K,[[0,-13*e,0,16],[47*n,77*r-11*e,-12,19],[161*n,196*r-8*e,-72,9],[.76*i*n,.78*i*r,-55,4],a],4,9),o.rail(e%2?K:J,[[18,-e*14,-7,4],[66*n,78*r-e*11,-3,6],[184*n,194*r-e*7,-58,3],a],3)}o.mesh(i,n),a.push(i)}return{halo:r,fins:a}}function Me(e,t,n,r){let i=R(e),a=R(i),o=R(i),s=R(i);i.scale.x=t;let c=new X(n),l=new X(n);c.loft(K,[[-51,1,1,0],[-46,30,30,0],[-24,55,58,4],[8,65,58,8],[31,65,49,6],[69,48,45,3],[91,41,38,1],[147,45,46,3],[190,32,31,3],[223,32,35,0],[245,38,42,0],[267,19,17,0],[270,1,1,0]]),l.loft(q,[[-29,.3,.3,0],[-12,33,28,2],[35,52,47,4],[72,45,42,0],[162,32,31,-1],[208,29,25,2],[236,33,23,1],[246,1,1,1]]);for(let e=0;e<(n?10:7);e++){let t=F*e/(n?10:7),r=(e,n,r,i)=>[n*U(t+i),e,n*H(t+i),r];c.rail(e%4==0?pe:e%2?q:K,[r(-33,34,3,.12),r(26,54,11,.17),r(77,41,7,.01),r(136,39,11,-.23),r(202,32,3.6,-.16),r(241,32,4,.02)],3),l.rail(e%4==1?J:e%2?K:G,[r(0,27,3,0),r(45,42,12,.51),r(111,38,6,.46),r(178,29,4,.16),r(236,19,3,0)],3)}c.mesh(a,r),l.mesh(o,r);let u=new X(n);u.loft(K,[[-15,5,4,0],[0,33,21,0],[26,47,21,0],[56,55,19,0],[80,51,17,0],[98,39,12,0],[101,5,5,0]],22),u.rail(pe,[[-13,3,4,7],[-25,27,11,22],[-37,45,10,18],[-42,56,6,5]],4,10),u.rail(q,[[21,0,4,11],[31,28,8,17],[36,61,7,15],[36,76,9,6]],4);for(let e=0;e<5;e++){let n=e===4,r=[-36,-11,14,37,-37][e],i=[87,95,89,75,27][e],a=[108,124,111,89,78][e],o=[-22,-7,12,31,-57][e],s=n?1.18:e===3?.85:1,c=(e,t,n=0)=>[r+o*e,i+a*e,3+e*e*7+n,t*s];u.rail(e%2?K:q,[[r*.4,0,-13,3],[r*.83,56,-17,4.2],[r,i,-11,5]],3),u.joint=[r,i,3,a*t],u.rail(pe,[c(-.11,9),c(0,13),c(.19,9.8),c(.34,8.5),c(.418,10.7),c(.49,9.6),c(.65,7.8),c(.748,8.8),c(.82,7.3),c(.937,6.7),c(1,.35)],3,11),u.rail(K,[c(-.11,5,-7),c(.08,4.5,-11),c(.39,3,-8),c(.52,3.4,-9),c(.78,2,-6.5)],3);for(let e of[.41,.74]){let[t,n,r]=c(e,1);u.rail(q,[[t-8,n,r+3,1],[t,n,r+(e<.5?10:8),1.9],[t+8,n,r+4,1]],3)}u.rail(q,[c(.81,3.4,-6),c(.906,4.5,-6.2),c(1.05,2,-3),c(1.105,.18,.7)],3),u.joint=[0,0,0,0]}let d=u.mesh(s,r);d.frustumCulled=!1;let f=P(176,100,0),p=P(),m=P(),h=P(),g=P(0,1,0);function _(e,t,n,r){e.position.copy(t),h.subVectors(n,t),e.scale.y=h.length()/r,e.quaternion.setFromUnitVectors(g,h.normalize())}return(e,n,r,i,c)=>{let l=n*(.88+.12*H(e*2+t)),u=H(.91*e+t*2);return p.set(347+64*l,-69+165*l+u*17,56+57*l),m.set(298+47*u-52*l,-22+162*l+39*t*i,241+81*l+27*r),_(a,f,p,245),_(o,p,m,232),s.position.copy(m),s.rotation.set(.03+l*.81+u*.19,-.45-.32*l,.06+.42*l+u*.18,`YXZ`),W(.19+.15*u+.53*l+.14*c+.05*r,.045,1)}}function Ne(e,t,n=!0){let i=R(e),a=R(i),s=R(a),u=R(a,0,314,54);a.scale.setScalar(.001),u.name=`Keener · face`;let d=new j,f={value:0},p=new o({uniforms:{hideMap:{value:we(n)},grasp:{value:d},cry:f},vertexShader:Te,fragmentShader:Ee,side:2}),{stare:m,shut:h,mandible:g,throat:_}=ke(u,n,p),{heart:v,pulse:b}=Ae(s,n,p,t),{halo:x,fins:S}=je(s,n,p),C=Me(s,-1,n,p),w=Me(s,1,n,p),T=I(124),E=new y(new c(1),new r({color:6583687,metalness:.41,roughness:.36}),n?82:36);E.frustumCulled=!1,a.add(E);let D=Array.from({length:E.count},()=>[F*T(),T()-.5,1.4+T()**3*9,360+T()*161]),O=new l,k=-1,A=0;function M(e,t,n,r,i,o,c=0){let l=o?.27:1,p=e*l,y=k<0||e<k?1:W(e-k,0,.1);k=e,A=N.damp(A,W(c,0,1),c>A?43:16,y);let T=A*(o?.54:1),j=H(e*1.52)*l,M=W(.05+.18*n+.26*r+.12*t+.68*T+.036*j,0,1.12);f.value=M,u.rotation.set(.195+.15*n-.092*T+.025*j,.086*j,.04*j+.147*n-.06*r),u.position.y=314+j*4-12*n-5*t,g.rotation.x=.025+.48*M,_.scale.y=.74+.57*M,m.position.set(-1.6*j,-1.7+.83*H(p*.68),0),h.rotation.x=.055+.96*Math.max(0,U(1.31*p+.54*H(p)))**174-.07*M,s.scale.set(1+j*.017,1+.019*j+.034*T,1+.02*j),v.scale.setScalar(1+j*.022+.07*M),v.rotation.z=.08*p+.1*M,b.material.opacity=W(.31+.1*j+.38*M,0,.88),x.rotation.set(-.05*j,.18*j,-.066*p+.23*t),x.scale.setScalar(1+.156*t+.052*r),S.forEach((e,r)=>{let i=r?1:-1,a=.15+.41*t+.19*n;e.scale.set(i*a,a,a),e.rotation.z=i*(.11+.12*H(p*.62+r)),e.rotation.y=i*(.1+.18*j)}),d.set(w(p,n,t,j,T),C(p,n,t,j,T));for(let e=0;e<D.length;e++){let[t,n,r,a]=D[e],o=t+p*(e%2?.56:-.32);O.position.set((e%2?-1:1)*(237+ce(U(o))*a+i*441),n*1040+29*H(o),H(o)*a*.65),O.scale.set(r*.35,r*1.92,r*.29),O.rotation.set(o,n+o,p*.17),O.updateMatrix(),E.setMatrixAt(e,O.matrix)}E.instanceMatrix.needsUpdate=!0,a.scale.set(.001*Math.max(.004,1-i),.001*(1+i*.57),.001*Math.max(.004,1-i))}return M(0,0,0,0,0,!1),{body:i,pose:M}}function Pe(e,t=.5){return new o({uniforms:{tint:{value:new C(e)},finish:{value:t}},vertexShader:`
      varying vec3 normalView,eye;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        normalView=normalMatrix*normal;
        eye=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,fragmentShader:`
      varying vec3 normalView,eye;
      uniform vec3 tint;
      uniform float finish;
      void main(){
        vec3 n=normalize(normalView),v=normalize(eye),r=reflect(-v,n);
        float horizon=r.y+.14*r.x;
        vec3 env=mix(vec3(.009,.021,.043),vec3(.39,.66,.84),smoothstep(.0,.79,horizon));
        float tower=.075+.22*fract(sin(floor(r.x*19.+r.z*11.))*134.771);
        env*=mix(.19,1.,smoothstep(tower-.05,tower+.05,horizon));
        env+=vec3(.98,.695,.38)*exp(-14.*abs(horizon-.31));
        env+=vec3(.39,.52,.71)*exp(-10.*abs(horizon+.47));
        float gloss=pow(max(0.,dot(r,normalize(vec3(-.84,.49,.5)))),24.+finish*44.);
        float edge=pow(1.-clamp(dot(n,v),0.,1.),2.9);
        vec3 c=tint*(env*(.76+finish*.41)+.016)+gloss*vec3(1.,.89,.63)+edge*vec3(.22,.31,.41);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`})}function Fe(e,t){let n=R(e),r=Pe(0xb9c9d4),i=Pe(4540756),a=Pe(4282478,.9),o=B(4779420),s=B(0xb7f9ff),c=B(2480633),l=new O,d=new D(1,16,14),p=(e,t,r,i,a,o,s)=>{let c=z(n,l,s,e,t,r);return c.scale.set(i,a,o),c};function m(e,t,r){let i=[],a=[];for(let n of[0,-.077])for(let[r,a,o]of t)i.push(e*r,a+n,o);let o=t.length;for(let e=1;e<o-1;e++)a.push(0,e,e+1,o,o+e+1,o+e);for(let e=0;e<o;e++){let t=(e+1)%o;a.push(e,o+e,o+t,e,o+t,t)}let s=new w;s.setAttribute(`position`,new u(i,3)),s.setIndex(a),s.computeVertexNormals(),r.side=2,z(n,s,r)}let h=[];for(let e of[-1,1]){m(e,[[.15,.095,-2.16],[2.43,.04,1.14],[2.31,.04,1.37],[.33,.16,.9]],r),m(e,[[.58,.13,-1.15],[2.21,.09,1.02],[2.04,.11,1.11],[.65,.21,.76]],i),m(e,[[.71,.16,.49],[1.84,.115,1.07],[1.67,.124,1.1],[.8,.18,.84]],o),m(e,[[.56,.19,-.17],[.97,1.04,1.07],[1.11,.96,1.42],[.61,.12,1.04]],i),m(e,[[.95,.99,1.08],[1.09,.93,1.4],[1.05,.86,1.37],[.89,.87,.96]],o),p(2.26*e,.062,1.21,.21,.058,.081,e>0?c:o),z(n,d,i,.53*e,.07,.29).scale.set(.254,.245,1.1);for(let t=0;t<4;t++){let a=.23-.01*t;z(n,new f(a,a+.01,.116,14),t%2?r:i,.535*e,.052,.99+.083*t).rotation.x=Math.PI/2}z(n,d,s,.535*e,.05,1.32).scale.set(.155,.155,.16);let a=z(n,new A(.139,.87,13),c,.535*e,.05,1.82);a.rotation.x=Math.PI/2,h.push(a),V(n,t,5431295,.535*e,.056,1.61,1.39,.93)}return z(n,d,r,0,.1,-.38).scale.set(.46,.29,2.1),z(n,d,a,0,.29,-.73).scale.set(.314,.289,.91),p(0,.35,.72,.125,.061,.67,i),p(0,.382,.84,.061,.023,.34,c),{root:n,jet:(e,t)=>{for(let[n,r]of h.entries())r.scale.y=.8+.24*Math.cos(n+e*15)+.85*t,r.position.z=1.36+r.scale.y*.435}}}var Ie={it:[`New York sommersa`,`L’ora immobile`,`Il lamento`,`Segui la freccia con i tasti direzionali o lo stick. Passa nell’anello azzurro.`,`Tempo fermo · puoi ancora virare`,`Onda in arrivo`,`Sfiorato`,`Oltre l’atmosfera`,`Orizzonte degli eventi`],en:[`Drowned New York`,`The still hour`,`The keening`,`Follow the arrow with the arrow keys or stick. Fly through the blue ring.`,`Time stopped · you can still turn`,`Wave incoming`,`Close call`,`Beyond the atmosphere`,`Event horizon`],fr:[`New York engloutie`,`L’heure immobile`,`La plainte`,`Suis la flèche avec les touches de direction ou le stick. Traverse l’anneau bleu.`,`Temps figé · tu peux encore virer`,`Vague imminente`,`De justesse`,`Au-delà de l’atmosphère`,`Horizon des événements`],es:[`Nueva York sumergida`,`La hora inmóvil`,`El lamento`,`Sigue la flecha con las teclas de dirección o la palanca. Cruza el aro azul.`,`Tiempo detenido · aún puedes girar`,`Se acerca la onda`,`Por poco`,`Más allá de la atmósfera`,`Horizonte de sucesos`],ja:[`水没したニューヨーク`,`止まった時`,`慟哭`,`矢印キーかスティックで矢印に従い、青い輪をくぐれ。`,`時が止まった。まだ旋回できる`,`衝撃波接近`,`間一髪`,`大気圏の彼方`,`事象の地平面`],uk:[`Затоплений Нью-Йорк`,`Нерухома година`,`Голосіння`,`Рухайся за стрілкою за допомогою клавіш зі стрілками або стіка. Пролети крізь синє кільце.`,`Час зупинився · ще можна повертати`,`Хвиля наближається`,`Ледь розминулися`,`За межами атмосфери`,`Горизонт подій`],ru:[`Затопленный Нью-Йорк`,`Застывший час`,`Плач`,`Следуй за стрелкой с помощью клавиш со стрелками или стика. Пролети сквозь синее кольцо.`,`Время застыло · ещё можно свернуть`,`Волна приближается`,`Едва разминулись`,`За пределами атмосферы`,`Горизонт событий`],pl:[`Zatopiony Nowy Jork`,`Nieruchoma godzina`,`Lament`,`Podążaj za strzałką klawiszami kierunku lub drążkiem. Przeleć przez błękitną obręcz.`,`Czas stanął · wciąż możesz skręcać`,`Fala nadciąga`,`O włos`,`Poza atmosferą`,`Horyzont zdarzeń`],"pt-BR":[`Nova York submersa`,`A hora imóvel`,`O lamento`,`Siga a seta com as teclas de direção ou o analógico. Atravesse o anel azul.`,`Tempo parado · você ainda pode virar`,`Onda se aproximando`,`Por pouco`,`Além da atmosfera`,`Horizonte de eventos`],ar:[`نيويورك الغارقة`,`الساعة الساكنة`,`النحيب`,`اتبع السهم بمفاتيح الاتجاه أو عصا التحكم. حلّق عبر الحلقة الزرقاء.`,`توقف الزمن · لا يزال بإمكانك الانعطاف`,`موجة تقترب`,`نجوت بصعوبة`,`خارج الغلاف الجوي`,`أفق الحدث`],he:[`ניו יורק השקועה`,`השעה שקפאה`,`הקינה`,`עקוב אחרי החץ בעזרת מקשי החצים או המוט. טוס דרך הטבעת הכחולה.`,`הזמן עצר · עדיין אפשר לפנות`,`הגל מתקרב`,`כמעט נפגעת`,`מעבר לאטמוספרה`,`אופק האירועים`],"zh-Hans":[`沉没的纽约`,`凝固的时刻`,`哀鸣`,`用方向键或摇杆跟随箭头，穿过蓝色圆环。`,`时间静止了，你仍能转向`,`冲击波来袭`,`擦身而过`,`飞出大气层`,`事件视界`],ko:[`물에 잠긴 뉴욕`,`멈춘 시간`,`통곡`,`방향키나 스틱으로 화살표를 따라 파란 고리를 통과하세요.`,`시간이 멈췄지만 아직 방향을 바꿀 수 있어요`,`충격파 접근 중`,`아슬아슬한 회피`,`대기권 너머`,`사건의 지평선`],sw:[`New York iliyozama`,`Saa iliyoganda`,`Kilio`,`Fuata mshale kwa vitufe vya mwelekeo au kijiti. Pita ndani ya pete ya buluu.`,`Muda umesimama · bado unaweza kugeuka`,`Wimbi linakaribia`,`Umenusurika`,`Nje ya angahewa`,`Upeo wa matukio`]};function Le(e,t){let[n,r,i,a,o,s,c,l,u]=e&&Object.hasOwn(Ie,e)?Ie[e]:Ie[t?`it`:`en`];return{phase:[n,r,i],help:a,stopped:o,incoming:s,skim:c,orbit:l,horizon:u}}var{smoothstep:Q,damp:$,clamp:Re}=N,ze={"←":[-1,0],"→":[1,0],"↖":[-1,1],"↗":[1,1],"↘":[1,-1],"↙":[-1,-1]},Be=[`→←↗↙→`,`↖↘↗←↙↘`,`←↗↖↘↙→↗`],Ve=[3.78,3.37,2.96],He=8.72,Ue=4.25,We=11.6;function Ge(e){let t=R(e),n={time:{value:0},safe:{value:0},weight:{value:1}},i=new o({uniforms:n,depthWrite:!1,transparent:!0,side:2,vertexShader:`varying vec2 p;
    void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;
    uniform float time,safe,weight;
    void main(){
      float r=length(p),a=atan(p.y,p.x);
      float ripples=sin(a*14.+r*5.+time*2.)*cos(a*5.-r*17.);
      float fringe=exp(-19.*abs(1.-r+.028*ripples));
      float veins=pow(max(0.,cos(17.*r+2.6*ripples-time*3.)),6.);
      float tear=pow(max(0.,cos(a*21.+time*.5+r*.29)),26.);
      float outside=smoothstep(.991,1.061,r)*(1.-smoothstep(3.,7.,r));
      vec3 color=mix(vec3(.02,.39,.61),vec3(.08,.98,.85),safe)*fringe;
      color+=outside*vec3(.63,.08,.008)*(.24+.54*veins+.61*tear);
      gl_FragColor=vec4(color,weight*min(.98,fringe+.49*outside));
      #include <colorspace_fragment>
    }`}),a=z(t,new _(16,16),i);a.renderOrder=1;let s=B(4841983);z(t,new k(1,.018,6,64),s);let u=L(t,new y(new c(1),new r({color:4532777,emissive:5313033}),84));u.frustumCulled=!1;let d=I(881),f=new l,p=Array.from({length:u.count},()=>[d()*F,1.21+d()**1.68*3.91,.042+d()*.16]);function m(e,r,i,a,o,c,l,d){t.visible=!0,t.position.set(r,i,a),t.scale.set(o,c,1),n.time.value=e,n.safe.value=+!!l,n.weight.value=d,s.color.setHex(l?4718562:5555711);for(let[t,[n,r,i]]of p.entries()){let a=n+e*.12;f.position.set(Math.cos(a)*r,Math.sin(a)*r,1.26*Math.sin(a*4)),f.scale.set(i*.35,i,i*4.8),f.rotation.set(e*.46,e*.14,a),f.updateMatrix(),u.setMatrixAt(t,f.matrix)}u.instanceMatrix.needsUpdate=!0}return{rig:t,draw:m}}var Ke=(n,r)=>{let i=Le(n.lang,n.it),a=ee(),o=R(n.scene),s=Fe(o,a),c=Ne(o,a,n.high),l=Ge(o),u=se(n.scene,n.high,a),d=s.root,f=c.body,p=n.camera,m=Number.isInteger(r?.phase)?Re(r.phase,0,3):0,h=m,g=0,_=0,y=0,b=m*407,x=0,S=0,C=0,w=0,T=0,E=!1,D=!1,O=!1,k=!1,A=!1,j=0,M=0,N=0,F=P();P();let I=p.fov,z=L(o,new v(0xff4b19,0,46),0,15,0);function B(e){h=e,g=_=j=0,A=E=D=!1,l.rig.visible=!1,n.cinematic=!0,n.driving=e<3,n.music(e===3?`horizon`:`flight`),e===3?n.sound(`rush`):((e===0||e===m)&&n.say(i.help,4.7),e&&n.sound(`growl`,e===1?-.7:.7)),e!==m&&n.checkpoint({phase:e})}B(m);function V(e,t,r,i,a){let o=p.aspect<.95,l=o?.78:1,m=+!n.reduced,g=15.76+S*.59+r*21.6,v=o?20.2:15.74,b=i*2.35;p.position.set(x*.77,g,t+v+b),p.lookAt(F.set(x*.44+r*4.8,g+1.26+.54*S+3*r,t-34)),p.rotateZ(-.055*C*m),d.position.set(x,We+S+r*21.64+a*4.55,t-a*41),d.scale.setScalar((o?.93:1.04)*(1-a*.97)),d.rotation.set(T*.21+r*.27,-w*.14,-C*(n.reduced?.14:.57)),s.jet(y,M+r);let D=h===3?2:Math.min(2,Math.max(0,h-1+Q(j,0,3.66))),O=h===3?Math.max(0,1-r):Q(_/Ve[h],.13,.56)*(1-Q(_/Ve[h],.7,.98)),k=h===3?0:O*(D+1)*(n.reduced?3.5:10),A=(66*(1+D*.61)+17*O)*l*(1+r*.47),P=135+D*26-k+r*21;f.position.set(Math.sin(y*.41)*7+r*5.7,A*.29+r*20,t-P),f.rotation.set(.052+.04*O,.12*Math.sin(y*.43),.029*Math.sin(y*.25)),f.scale.setScalar(A*(1-.997*i)),f.visible=i<.992,c.pose(y,D,O,+!!E,i,n.reduced,n.audio?.vocalPower?.()??0),z.position.set(x,We+S,t-4),z.intensity=N*34,N=Math.max(0,N-e*3),M=Math.max(0,M-e*1.73),u(t,y,p.aspect,Math.min(1,.16+D*.39+r*.14),r,i,a),n.pos.copy(d.position)}function te(e,r){let a=Q(_,.76,5.63),o=Q(_,5.49,11.69),s=Q(_,11.16,14.52);y+=e*(n.reduced?.31:1),b+=e*14*(1-a),x=$(x,0,2,e),S=$(S,0,2,e),w=T=0,C=$(C,0,5,e),n.hud(a<.92?i.orbit:i.horizon,``),!k&&_>.56&&(k=!0,n.line(`alone`,Math.max(3.2,n.audio?.takeLength?.()??5))),_>6.04&&!A&&(A=!0,n.sound(`rush`,-.19),m!==3&&n.hp>0&&t(8)),V(e,-b,a,o,s),!O&&(_>14.55||r)&&(O=!0,n.done())}return{tick(t){if(O)return;let r=t.dt;if(_+=r,j+=r,h===3){te(r,t.skip);return}let a=Be[h],o=a[g],[s,c]=ze[o],u=Ve[h]+(n.mild?.42:0),d=Re(_/u,0,1),f=s*He,p=c*Ue,m=n.mild?6.6:5.38,v=n.mild?3.74:2.96,k=e=>Math.abs(e)<.21?0:Re(e*1.54,-1,1),P=x,F=S;x=$(x,k(t.right)*He,3.84,r),S=$(S,k(t.forward)*Ue,4.49,r),w=(x-P)/Math.max(.001,41*r),T=(S-F)/Math.max(.001,34*r),C=$(C,Re(.17*k(t.right)+w,-1,1),12,r);let I=Math.hypot((f-x)/m,(p-S)/v),L=I<1,R=h>0&&g%2==0,z=R&&d>=.19&&d<.44;E!==z&&(E=z,n.sound(z?`pulse`:`rush`,s*.49));let ee=R?(d<.19?d:d<.44?.19:d-.25)/.75:d;z||(y+=r);let ne=(g+ee)/a.length;b=(h+ne)*407;let re=-b,ie=(1-ee)*102;D||(D=!0,n.sound(`click`,s*.75)),!A&&d>.65&&(A=!0,n.sound(L?`chime`:`growl`,s*.61));let ae=z?i.stopped:L?`✓`:i.incoming;if(M>.21&&(ae=i.skim),n.hud(i.phase[h]+`   `+(g+1)+` / `+a.length,o+`   `+Math.max(.1,Math.ceil((u-_)*10)/10).toFixed(1)+` s   ·   `+ae),l.draw(y,f,We+p,re-ie,m,v,L,n.mild?.52:.83),V(r,re,0,0,0),d===1){if(L)I>.68?(M=1,n.sound(`rush`,s*.4)):n.sound(`click`,-s*.52);else if(n.hurt(n.mild?143:318+h*32),n.sound(`impact`,s*.57),N=1,n.hp<=0)return;D=A=!1,_=0,++g===a.length&&(n.hp>0&&e(`flight`,h+1),B(h+1))}},dispose(){n.driving=n.cinematic=!1,p.fov=I}}};export{Ke as create};