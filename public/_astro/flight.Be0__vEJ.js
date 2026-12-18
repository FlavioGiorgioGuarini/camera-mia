import{at as e,ut as t}from"./_...lang_.astro_astro_type_script_index_0_lang.DEGinx_4.js";import{A as n,Ct as r,Er as i,G as a,Gt as o,K as s,R as c,Rt as l,S as u,St as d,T as f,Tr as p,U as m,Wt as h,Yn as g,Yt as _,Z as v,bt as y,dr as b,dt as x,g as S,ir as C,jt as w,l as T,or as E,p as D,pt as O,s as k,sr as A,v as j,wt as M,zn as N}from"./three.core.BkD_BBfJ.js";var P=(e=0,t=0,n=0)=>new i(e,t,n),F=Math.PI*2;function I(e){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}function L(e,t,n=0,r=0,i=0){return e.add(t),t.position.set(n,r,i),t}function R(e,t=0,n=0,r=0){return L(e,new m,t,n,r)}function z(e,t,n,i=0,a=0,o=0){return L(e,new r(t,n),i,a,o)}function B(e){return new M({color:e})}function V(){let e=new Uint8Array(16384);for(let t=0;t<4096;t++){let n=Math.hypot(t%64-31.5,Math.floor(t/64)-31.5)/32;e[t*4]=e[t*4+1]=e[t*4+2]=255,e[t*4+3]=255*Math.max(0,1-n)**2.4}let t=new f(e,64,64);return t.magFilter=t.minFilter=x,t.needsUpdate=!0,t}function H(e,t,n,r,i,a,o,s){let c=new A({map:t,color:n,depthWrite:!1,transparent:!0,opacity:s,blending:2}),l=L(e,new E(c),r,i,a);return l.scale.setScalar(o),l}var U=`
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
`,ee=`
uniform float clock, night, escape, lens, ending, aspect;
varying vec2 viewPlane;
${U}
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
}`,te=`
varying vec3 world;
uniform float clock,night;
${U}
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
}`,ne=`
varying vec3 world,norm;
varying vec2 pane;
varying float id;
void main(){
  vec4 p=instanceMatrix*vec4(position,1.);
  vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vec2 span=vec2(abs(normal.x)>.5?size.z:size.x,size.y);
  float type=fract(float(gl_InstanceID)*.618034);
  pane=uv*max(vec2(1.),floor(span*vec2(.53+.45*type,.48+.14*type)+.5));
  world=(modelMatrix*p).xyz;
  norm=normal;
  id=float(gl_InstanceID);
  #ifdef MIRROR
    world.y*=-1.;
    world.x+=.52*sin(world.y*3.)+.09*cos(world.z*11.);
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`,re=`
varying vec3 world,norm;
varying vec2 pane;
varying float id;
uniform float night;
${U}
void main(){
  float individuality=hash(vec2(id,.56));
  float height=clamp(world.y/78.,0.,1.);
  vec3 wall=mix(vec3(.042,.039,.043),vec3(.056,.136,.181),individuality);
  wall*=.39+height*.42;
  vec2 cell=fract(pane),room=floor(pane);
  vec2 aa=clamp(fwidth(pane),.001,.48);
  float office=smoothstep(.35,.67,individuality);
  vec2 border=mix(vec2(.19,.21),vec2(.052,.09),office);
  vec2 edge=min(cell,1.-cell);
  vec2 paneMask=smoothstep(border-aa*.5,border+aa*.5,edge);
  float rib=paneMask.x*paneMask.y;
  float light=hash(room+vec2(id,3.54*id));
  float storey=hash(vec2(room.y,id+4.3));
  float power=smoothstep(.55,.65,mix(light,storey,.36*office));
  vec3 v=normalize(cameraPosition-world);
  vec3 ray=reflect(-v,norm);
  float sunset=pow(max(0.,dot(ray,normalize(vec3(-.6,.24,-1.)))),12.);
  float facing=abs(dot(v,norm));
  float interior=cell.x+.135*dot(v,cross(norm,vec3(0,1,0)))/max(.26,facing);
  float curtain=mix(.18,1.,smoothstep(.65*fract(17.*light)-.08,.65*fract(17.*light)+.05,interior));
  float shade=(.35+.65*cell.y)*mix(curtain,1.,office*.45);
  float ledge=1.-smoothstep(.02,.04+aa.y,edge.y);
  float fin=1.-smoothstep(.015,.05+aa.x,edge.x);
  wall*=.64+.44*abs(norm.x)+.31*storey;
  wall+=vec3(.027,.031,.04)*(ledge+.63*fin);
  vec3 tint=mix(vec3(1.,.45,.115),vec3(.36,.65,.95),smoothstep(.64,.84,.71*individuality+.29*storey));
  vec3 glass=vec3(.083,.136,.208)*(.19+.58*office+.29*height)*(.8+ray.y-.5*facing);
  glass+=vec3(.49,.24,.12)*sunset*(1.-.7*night);
  vec3 windows=power*tint*shade*(.19+.78*light)+wall*.23+max(glass,vec3(.002));
  float coverage=(1.-2.*border.x)*(1.-2.*border.y);
  vec3 color=mix(wall,windows,mix(rib,coverage,smoothstep(.23,.48,max(aa.x,aa.y))));
  if(norm.y>.5)color=vec3(.085,.091,.115);
  float haze=smoothstep(54.,320.,distance(world,cameraPosition));
  color=mix(color,mix(vec3(.52,.26,.177),vec3(.126,.095,.15),night),haze);
  #ifdef MIRROR
    color*=.54;
  #endif
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`,ie=`
varying vec3 world,norm;
uniform float night;
${U}
void main(){
  vec2 p=abs(norm.y)>.5?world.xz:vec2(world.x+world.z,world.y*2.);
  p*=vec2(.32,.54);
  vec2 gap=abs(fract(p)-.5);
  float joint=smoothstep(.456,.49,max(gap.x,gap.y));
  float pool=noise(p*.57+4.*noise(p*.23));
  vec3 wet=mix(vec3(.032,.025,.027),vec3(.085,.108,.142),smoothstep(.45,.7,pool));
  float grain=hash(floor(p+.5));
  vec3 color=wet*(.66+.36*grain+.17*noise(p*7.))*(1.-.65*joint);
  color*=.34+.66*smoothstep(.17,1.3,world.y);
  color+=vec3(.075,.035,.01)*pool*(1.-night);
  gl_FragColor=vec4(mix(color,vec3(.12,.098,.133),smoothstep(70.,290.,distance(world,cameraPosition))),1.);
  #include <colorspace_fragment>
}`,ae=class{list=[];add(e,t,n,r,i,a,o=0){this.list.push(new d().compose(P(e,t,n),new _().setFromAxisAngle(P(0,1,0),o),P(r,i,a)))}connect(e,t,n){let r=t.clone().sub(e),i=r.length();this.list.push(new d().compose(e.clone().lerp(t,.5),new _().setFromUnitVectors(P(0,1,0),r.normalize()),P(n,i,n)))}flush(e,t){let n=L(e,new v(new k,t,this.list.length));return this.list.forEach((e,t)=>n.setMatrixAt(t,e)),n.computeBoundingSphere(),n}};function oe(e,t,r){let i={clock:{value:0},night:{value:0},escape:{value:0},lens:{value:0},ending:{value:0},aspect:{value:1}},o=z(e,new h(2,2),new g({uniforms:i,depthWrite:!1,depthTest:!1,vertexShader:`varying vec2 viewPlane;void main(){viewPlane=position.xy;gl_Position=vec4(position.xy,.999,1.);}`,fragmentShader:ee}));o.frustumCulled=!1,o.renderOrder=-500;let s=R(e),c=new w({color:5657702,metalness:.25,roughness:.65}),l=new w({color:8548450}),d=z(s,new h(800,840),new g({uniforms:i,transparent:!0,depthWrite:!1,fragmentShader:te,vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`}));d.rotation.x=-Math.PI*.5,d.renderOrder=-5;let f=L(e,new a(0xffebdb,3490917,1.53)),p=L(e,new n(0xffad63,2.77),-30,55,-50),m=I(9537),_=B(0xff994d),v=new ae,y=new ae,b=new ae,x=new ae,S=new ae;for(let e=70;e>-1480;e-=15)for(let n of[-1,1]){let r=38+(9*Math.sin(e*.038+n*2)+7*Math.cos(e*.051)),i=Math.sin(e*.058+n*.8)+.5*Math.sin(e*.12);if(i>-.36){let i=n*(r-5);b.add(n*(r+42),.59,e,94,1.29,15),x.add(i,1.32,e,.3,.2,15),t&&x.add(i,1.94,e,.056,.067,15);for(let n=0;n<6;n++)t&&x.add(i,1.65,e+n*2.52-6.6,.114,.64,.114),S.add(i,t?2.03:1.47,e+n*2.52-6.6,.16,.17,.24)}for(let a=0;a<(t?8:5);a++){if(a<3&&i<=-.36||a===0&&m()<.37)continue;let t=n*(r+16*a),o=7+m()*7,s=7+m()*6.7,c=7+m()**1.8*(a<2?63:101);v.add(t,c*.5+.15,e,o,c,s),c>30&&(v.add(t,c+1.64,e,o*.69,3.3,s*.69),S.add(t+o*.29,c+3.41,e+.2,.32,.19,.32)),m()<.38&&x.add(t,c+4.4,e,.15,9,.15)}}function T(e,t,n){let i=0,a=n?[18,16,34,11,8,7,5,4]:[10,12,12,12,12,12,12,12];for(let[r,o]of a.entries()){let a=n?[24,19,15,12,9,7,4,2][r]:18-r*.88;v.add(e,i+o*.5,t,a,o,a*.85,n?0:r*.099),(n||r===7)&&S.add(e,i+o,t,a,.16,a*.85),i+=o}x.add(e,i+7.5,t,.46,15,.46),S.add(e,i+15,t,.52,.76,.52),H(s,r,0xff8844,e,i+15,t,4,.81)}T(-43,-153,!0),T(44,-487,!1),T(38,-803,!0);for(let e of[-126,-361,-595,-838,-1095]){x.add(0,26,e,208,1.31,7.55);for(let t of[-1,1]){let n=t*22;for(let t of[-1,1]){y.add(n+t*3.1,25,e,2.53,50,5.1),S.add(n+t*3.1,50.2,e,.79,.43,.89);for(let r=0;r<20;r++)x.add(n+t*3.1,r*2.52,e,2.64,.18,5.3)}for(let t of[26,41,48])y.add(n,t,e,9,2,5.27);for(let r of[-1,1]){let i=i=>P(n+t*i*59,28+20*(i-1)**2,e+r*2.8),a=t=>P(Math.sign(n)*t*22,31+17*t*t,e+r*2.8);for(let e=0;e<26;e++)for(let[t,n]of[i,a].entries()){let r=n(e/26),i=n((e+1)/26);x.connect(r,i,.32),x.connect(r,P(r.x,26,r.z),.094),t&&e%3!=0||S.add(i.x,i.y,i.z,.23,.21,.23)}}}}let E=new w({color:6136460,roughness:.82}),D=R(s,23,0,-46);z(D,new u(11,15,2,11),l,0,.9),z(D,new u(4,6,6,4),l,0,4),z(D,new u(1.57,3.36,12,15),E,0,13),z(D,new C(1.28,12,10),E,0,20);for(let e=-3;e<=3;e++)z(D,new j(.19,2.7,6),E,1.6*Math.sin(e*.47),20+.98*Math.cos(e*.47)).rotation.z=-e*.47;return z(D,new u(.63,1.09,7.6,12),E,-2.14,21).rotation.z=.34,z(D,new k(1.82,3.4,1.4),E,1.96,17,1.4).rotation.z=-.42,z(D,new C(.97,12,12),_,-3.45,25),H(D,r,0xff9f40,-3.45,25.3,0,7,.89),v.flush(s,new g({uniforms:i,vertexShader:ne,fragmentShader:re})),t&&v.flush(s,new g({uniforms:i,defines:{MIRROR:1},side:1,vertexShader:ne,fragmentShader:re})),x.flush(s,c),y.flush(s,l),S.flush(s,_),b.flush(s,new g({uniforms:i,vertexShader:ne,fragmentShader:ie})),(e,t,n,r,a,o,c)=>{i.clock.value=t,i.aspect.value=n,i.night.value=r,i.escape.value=a,i.lens.value=o,i.ending.value=c,d.position.z=e,s.visible=a<1,f.intensity=1.53+a*.58,p.intensity=2.77-r*1.23}}var{sin:W,cos:G,abs:se,exp:ce,sqrt:le,PI:K}=Math,{clamp:q,smoothstep:ue}=y,de=[0xafa89b,.32,0],fe=[0xc0c7ca,.82,0],J=[5663094,.88,0],Y=[2700098,.59,0],pe=[1514278,.24,0],me=[591372,.03,0],X=[6827826,.32,0],he=[6898504,.23,0],ge=[0xe7d6ac,.19,0],_e=[0xeb4218,.38,.84],ve=[0xffbf79,.25,1.9],ye=[0xdddad0,.42,.18],be=[0xe3ffff,.55,2],xe=[0xda9453,.24,.63],Z=(e,t)=>(e/t)**2,Q=(e,t,n,r)=>ce(-Z(e,n)-Z(t,r));function Se(e){let t=e?256:128,n=new Uint8Array(t*t*4),r=I(1034);for(let e=0;e<t;e++)for(let i=0;i<t;i++){let a=4*(t*e+i),o=i*F/t,s=e*F/t,c=G(17*o+W(7*s)*2.8+s*6)+W(23*s-3*o+W(4*o)*5),l=r()**6,u=W(o*37+s*14+W(o*5+s)*4);n[a]=128+44*c+18*u+32*(r()-.5),n[a+1]=128+45*u+51*(r()-.5)+24*c,n[a+2]=q(166+41*c-90*l,0,255),n[a+3]=q(224+17*u-94*l-19*se(c),0,255)}let i=new f(n,t,t);return i.wrapS=i.wrapT=N,i.generateMipmaps=!0,i.magFilter=x,i.minFilter=O,i.needsUpdate=!0,i}var Ce=`
attribute vec3 dye;
attribute vec2 alloy;
attribute vec4 joint;
uniform vec2 grasp;
uniform float blink;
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
  // The little finger starts closing first. The lower-set thumb rotates
  // across the palm around its own root instead of bending in parallel.
  bool thumb=joint.y<45.;
  float lead=thumb?-.24:.008*joint.x;
  fist=clamp(fist+lead*fist*(1.-fist),0.,1.);
  for(int j=2;j>=0;j--){
   float k=j==2?.745:(j==1?.426:0.);
   float angle=(thumb?(j==2?0.:.68):(j==2?.91:(j==1?1.1:.88)))*fist*smoothstep(k-.10,k+.095,phalanx);
   vec2 pivot=joint.yz+vec2(lengthY*k,k*k*7.);
   mat2 twist=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
   p.yz=pivot+twist*(p.yz-pivot);
   n.yz=twist*n.yz;
  }
  if(thumb){
   float a=-.98*fist*smoothstep(-.1,.24,phalanx);
   mat2 oppose=mat2(cos(a),sin(a),-sin(a),cos(a));
   p.xy=joint.xy+oppose*(p.xy-joint.xy);
   n.xy=oppose*n.xy;
  }
 }else if(joint.z<0.){
  p.yz=mix(p.yz,joint.xy,blink);
 }
 grain=(position.xy+position.z*vec2(.48,-.77))*.008;
 tint=dye;
 coat=alloy;
 N=normalMatrix*n;
 vec4 q=modelViewMatrix*vec4(p,1.);
 incident=-q.xyz;
 gl_Position=projectionMatrix*q;
}`,we=`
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
}`,$=class{p=[];c=[];m=[];j=[];ix=[];joint=[0,0,0,0];high;constructor(e){this.high=e}grid(e,t,n,r,i=!0,a){let o=this.p.length/3,s=i?t:t+1,c=new S(e[0]);for(let i=0;i<=n;i++)for(let l=0;l<s;l++){let[u,d,f]=r(l/t,i/n),p=a?a(u,d,f):1;if(this.p.push(u,d,f),this.c.push(c.r*p,c.g*p,c.b*p),this.m.push(e[1],e[2]),this.j.push(...this.joint),i===n||l>=t)continue;let m=o+i*s+l,h=o+i*s+(l+1)%s;this.ix.push(m,h,m+s,h,h+s,m+s)}}loft(e,t,n=18){this.grid(e,this.high?n:Math.max(7,n>>1),t.length-1,(e,n)=>{let[r,i,a,o]=t[Math.round(n*(t.length-1))],s=F*e,c=1+.026*Math.cos(6*s+n*6);return[W(s)*i*c,r,o+G(s)*a*c]})}rail(e,t,n=2,r=7){let i=(t.length-1)*(this.high?n:1),a=new D(t.map(([e,t,n])=>P(e,t,n))).getPoints(i),o=P(),s=P(),c=P(),l=P(0,1,0),u=a.map((e,n)=>{s.subVectors(a[Math.min(n+1,i)],a[Math.max(0,n-1)]).normalize(),Math.abs(l.dot(s))>.98&&l.set(1,0,0),c.crossVectors(s,l).normalize(),l.crossVectors(c,s).normalize();let r=n*(t.length-1)/i,o=Math.min(t.length-2,Math.floor(r)),u=y.lerp(t[o][3],t[o+1][3],r-o);return{p:e,a:l.clone().multiplyScalar(u),b:c.clone().multiplyScalar(u)}});this.grid(e,this.high?r:Math.max(4,r>>1),i,(e,t)=>{let n=u[Math.round(t*i)];return o.copy(n.p).addScaledVector(n.a,G(F*e)).addScaledVector(n.b,W(F*e)),[o.x,o.y,o.z]})}arc(e,t,n,r,i,a,o,s=0,c=F){let l=Math.max(6,Math.ceil((c-s)*(this.high?8:4)));this.grid(e,l,this.high?7:4,(e,l)=>{let u=s+e*(c-s),d=o*G(F*l);return[t+(i+d)*G(u),n+(a+d)*W(u),r+o*W(F*l)]},!1)}mesh(e,t){let n=new T;n.setAttribute(`position`,new c(this.p,3)),n.setAttribute(`dye`,new c(this.c,3)),n.setAttribute(`alloy`,new c(this.m,2)),n.setAttribute(`joint`,new c(this.j,4)),n.setIndex(this.ix),n.computeVertexNormals();let i=new r(n,t);return e.add(i),i}},Te=[[-36,48,54,10],[-29,55,67,9],[-21,60,74,7],[-8,67,81,3],[5,74,84,0],[22,76,82,-1],[40,78,87,-4],[63,79,85,-7],[84,72,78,-10],[101,60,66,-12],[115,41,46,-12],[123,19,23,-12],[126,.3,.2,-12]];function Ee(e){let t=1;for(;t<Te.length-1&&Te[t][0]<e;)t++;let n=Te[t-1],r=Te[t],i=(e-n[0])/(r[0]-n[0]);return[n[1]+(r[1]-n[1])*i,n[2]+(r[2]-n[2])*i,n[3]+(r[3]-n[3])*i]}function De(e,t){let[n,r,i]=Ee(t),a=se(e),o=Math.sign(e),s=le(Math.max(0,1-Z(a,n))),c=t-39+.12*(a-29)+o*2,l=Q(a-32,t-20,20,13),u=a-14+Math.min(0,t+7)*.68,d=14*Q(a-31,c,24,7)-20*l+10*Q(a-47,t-2,21,9)-11*Q(a-46,t+17,13,13)+18*Q(a,t-12,9,27)+22*Q(a,t+2,10,9)+12*Q(a-11,t+5,6,5)-5*Q(a-8,t+9,4,3)-5*Q(u,t+21,3,14)+6*Q(a-13,t+29,20,6)+3*Q(a-5,t-50,3,15)+1.2*W(e*.13+t*.15);return i+r*s+ue(s,0,.4)*d}function Oe(e,t){let n=t?[5.1,6.5,10.6,7.8,9,9.3,7.4,8.2,6.2,4.7]:[4.2,5.1,5.4,6.5,7.2,6.8,7.2,5.8,5.2,4.6],r=e=>{let n=Z(e,36);return[e,(t?-34.4-3.1*n:-24.2-1.6*n)+.48*W(e*.21),t?80.6-18*n:75.2-15*n,3.8-.65*n]};e.rail(he,Array.from({length:15},(e,t)=>r((t-7)*5.35)),1,8);for(let i=0;i<n.length;i++){let[a,o,s]=r((i-4.5)*(t?6.7:6.16)),c=t?-1:1,l=i===2||i===7,u=t&&i===7,d=n[i],f=W(i*3.49)*.59;e.grid(u?J:ge,e.high?9:5,e.high?4:3,(e,n)=>{let r=c*F*e,i=1-(u?.51:l?.97:.24)*n**3,p=W(r)*i*(t?3.14:2.86)*(.8+.24*W(n*K)),m=G(r)*(2.32+.52*W(n*K))*(1-.98*n**3),h=u?1.85*ue(W(r),-.2,.55):0;return[a+p+n*f,o+c*(n*(d-h)-1+n*p*f*.3),s+m-.025*a*p+.62*W(n*K)-.45*n]},!0,(e,t)=>.61+.43*ue(c*(t-o),0,d*.73))}}function ke(e){let t=new $(e),n=[4986915,.04,.12],r=[9386300,.14,.12];function i(e,t){let n=W(K*t),r=e*e;return[e*(37-5*t-6*n),-20*t-r*(3-1.4*t),-15*r-(1-r)*n*(37+2*W(10*K*t))-2*n]}t.grid(n,e?22:14,e?14:8,(e,t)=>i(1-2*e,t),!1,(e,t)=>.085+.63*Z(e,36)+.18*Z(t+10,10)),t.grid(r,e?16:9,e?5:3,(e,t)=>{let n=1-2*e,r=.64+.36*t-.056*(1-n*n),[a,o,s]=i(n*.83,r);return[a,o,s+.23+W(t*K)*(1-n*n)*(13-4*ce(-Z(n,.16))+W(21*n))]},!1,(e,t)=>.57+.25*Z(e,18)-.22*Q(e,t+15,3,7));for(let n of[-1,1])t.grid(X,e?6:4,e?9:5,(e,t)=>{let r=n<0?e:1-e,[a,o,s]=i(n,t);return[a+n*(r*16-1),o+r*(2-5*t),s+1.4+W(K*r)*7-r*19+1.45*W(4*K*r+t)]},!1,(e,t,n)=>.62+.26*W(t*.26+n*.8)),t.rail(he,[[n*34,-1,-11,2.1],[n*28,-11,-13,1.57],[n*30,-21,-14,2.5]],3,6),t.rail([9716792,.35,.26],[[n*11,-5,-26,1],[n*5,-8,-31,2.2],[n*4,-11,-33,1.5],[n*8,-15,-24,.72]],2,6);return t}function Ae(e,t,n){let r=new $(t);r.grid(de,t?132:80,t?93:54,(e,t)=>{let n=-36+162*t,[r,i,a]=Ee(n),o=(e-.5)*F,s=r*W(o);return[s,n,G(o)>0?De(s,n):a+i*G(o)]},!0,(e,t,n)=>{if(n<0)return .47;let r=se(e);return q(1-.94*Q(r-33,t-20,26,17)-.53*Q(r-50,t+19,16,19)-.45*Q(r-10,t+9,7,5)-.24*Q(r-63,t-42,14,51)+.055*W(e*.51+t),.035,1.08)});let i=R(e),a=new $(t),o=new $(t);for(let e of[-1,1]){let n=(t,n,i,a=1.1)=>{r.rail(t,n.map(([t,r],o)=>[e*t,r,De(e*t,r)+a,o===0||o===n.length-1?.14:i]),3)};if(n(Y,[[11,27],[20,33],[33,37-e*2],[48,34],[59,25]],2.6),n(he,[[14,12],[23,7],[37,5],[49,9],[56,16]],1.8),n(Y,[[43,9],[41,2],[44,-11],[40,-19],[42,-28]],1.9),n(X,[[23,9],[25,1],[27,-5],[26,-12]],1.3),n(me,[[3,-11],[6,-8],[11,-8],[15,-10]],2.6,1.7),n(he,[[14,-6],[18,-12],[23,-21],[34,-30],[38,-33]],1.7),n(J,[[7,29],[9,49],[19,64],[19,83],[13,103],[6,116]],1.8),n(Y,[[58,1],[56,19],[60,45],[55,66],[47,86],[23,106]],3),t){for(let e=0;e<4;e++)n(e===0?Y:J,[[5+e,46],[14+e,60],[28+e*2,69],[44+e*2,72]],.68);n(X,[[39,25],[42,40],[35,52],[41,58],[38,70],[45,84]],1)}let i=e*32,s=20-e*1.1,c=(t,n)=>{let r=(2*t-1)*15,a=Math.max(.001,1-Z(r,15));return[i+r,s+(n-.47)*14*a**.72+r*e*.05,74+7*a*(1-Z(n-.5,.82))]};r.grid(ye,t?27:16,t?11:6,c,!1);for(let[e,n,r,o,c]of[[6.5,81.3,pe,0,0],[5.3,81.7,xe,0,0],[3.6,82.1,me,0,0],[1.27,82.55,be,-1.7,2.1]])a.grid(r,t?25:13,4,(t,r)=>[i+o+e*r*G(t*F),s+c+e*r*W(t*F),n+.34*(1-r*r)]);for(let e of[0,1]){let n=[];for(let t=0;t<=10;t++){let[r,i,a]=c(t/10,e);n.push([r,i,a+.48,t===0||t===10?.65:e?2.45:1.55])}r.rail(e?pe:he,n,2),o.grid(e?Y:he,t?22:14,e?3:2,(t,n)=>{let[r,i,a]=c(t,e),[,s]=c(t,.38),l=1-Z(2*t-1,2.1),u=(e?1:-1)*1.2*(1-n),d=e?1:-1,f=84.2-9*se(2*t-1)**4;return o.joint=[i+(s-i)*n+u-.3*d*n,Math.max(a+.71,f+.45*n),-1,0],[r,i+u-.21*d*n*l,Math.max(a+.71,f-.71*n)]},!1)}r.arc(J,e*73,6,-3,9,31,3.8);for(let n=0;n<(t?7:4);n++){let i=n*(t?1:2);r.rail(n%2?J:Y,[[e*(36+i),82-i*6,46,2],[e*(67+i),61-i*6,28,4],[e*(80+i),37-i*7,3,3.7],[e*(85+i),6-i*5,-34,3],[e*(71+i),-47-i*8,-66,2.8],[e*(90+i),-138-i*9,-71,.5]])}r.rail(J,[[e*67,9,15,7],[e*61,-19,38,10],[e*39,-29,67,6],[e*31,-35,71,3]],4,11),r.rail(X,[[e*49,-24,52,4],[e*39,-37,55,6],[e*37,-55,38,5],[e*34,-67,16,2]])}let s=[[-35,94],[-26,83],[-29,69],[-19,53],[-20,39],[-14,29]];r.rail(me,s.map(([e,t])=>[e,t,De(e,t)+1,1.6]),4);for(let[e,t]of s.slice(1,-1))r.rail(fe,[[-4+e,t-2,De(e-4,t-2)+2,1.4],[e,t,De(e,t)+3.6,1.6],[4+e,t+2,De(e+4,t+2)+1,1.4]]);a.mesh(i,n),o.mesh(e,n);let c=R(e,0,-28,3),l=new $(t),u=R(e);u.matrixAutoUpdate=!1;for(let e of[-1,1])l.rail(J,[[e*64,18,4,5],[e*63,-11,17,13],[e*51,-35,33,12],[e*25,-53,57,12],[0,-60,60,7]],4,11),l.rail(Y,[[e*62,10,4,3],[e*55,-14,28,6],[e*47,-27,46,5],[e*38,-40,64,3]],4),l.rail(J,[[e*38,-31,48,3],[e*23,-43,71,2.8],[e*9,-59,73,.8]],3);return l.loft(de,[[-68,.1,.1,55],[-63,21,17,55],[-54,36,25,52],[-42,42,26,51],[-31,38,19,55],[-24,32,11,60]],28),Oe(r,!0),Oe(l,!1),r.mesh(e,n),l.mesh(c,n),ke(t).mesh(u,n),{stare:i,mandible:c,throat:u}}function je(e,t,n,r){let i=new $(t);i.loft(Y,[[-262,18,16,-24],[-230,89,55,-12],[-187,108,58,-14],[-153,81,59,-18],[-121,88,54,-7],[-88,114,64,-6],[-18,158,92,-7],[49,176,93,-10],[101,165,83,-12],[124,139,71,-16],[154,73,53,-16],[183,44,41,-5],[236,39,47,2],[276,50,53,0]],38);for(let e of[-1,1]){i.rail(fe,[[0,117,86,5],[e*48,134,83,12],[e*81,137,69,13],[e*138,120,54,10],[e*192,108,31,5]],4,11),i.rail(J,[[e*6,117,74,7],[e*21,143,54,10],[e*39,193,39,13],[e*54,240,26,10],[e*57,281,34,4]],4,10);for(let t=0;t<5;t++)i.rail(t===2?X:t%2?pe:J,[[e*(143-t*21),96,51+t*6,5],[e*(84-t*9),129,38+t*6,6],[e*(51-t*5),181,15+t*8,5],[e*(51-t*3),220,16+t*9,3.8],[e*(42-t*4),274,40+t*7,4.7]],3);for(let t=0;t<8;t++){let n=94-26*t,r=166-Math.max(0,t-2)*12,a=33+42*Math.sin(t*.42);i.rail(t===1||t===6?fe:J,[[e*40,n+21,-76,4],[e*r*.77,n+15,-56,8],[e*r,n,-8,11],[e*r*.91,n-10,59,11],[e*r*.73,n-22,89,10],[e*a,n-23,101,6.6],[e*(a-9),n-18,104,.35]],4,11),t%2==0&&i.rail(X,[[e*r,n-11,6,3],[r*.86*e,n-25,69,4.6],[e*a,n-31,92,3.9]],3)}for(let t=0;t<5;t++){let n=17+t*14;i.rail(t%2?J:pe,[[e*(n+36),-51,72,5],[e*n,-124,63,8],[e*(n-9),-159,50,8],[e*(n+8),-230,33,5]],3)}i.rail(Y,[[e*72,-191,0,45],[e*90,-232,10,57],[e*107,-305,9,47],[e*129,-419,-24,24],[e*150,-582,-13,15]],3,13),i.rail(J,[[e*104,-194,25,11],[e*72,-288,55,17],[e*101,-395,10,9],[e*150,-579,-1,1]],3)}for(let e=0;e<9;e++){let t=145+e*11;i.rail(e%3?Y:J,[[-24,t+3,31,3],[0,t,53,5],[24,t+3,31,3]])}i.mesh(e,n);let a=R(e,0,13,105),o=new $(t);o.arc(Y,0,0,3,69,79,10),o.arc(J,0,0,12,59,67,3),o.arc(_e,0,0,14,54,62,2),o.grid(pe,t?42:25,9,(e,t)=>[G(e*F)*58*t,W(e*F)*68*t,18+24*t*t],!0);for(let e=0;e<13;e++){let t=F*e/13,n=(e,t,n,r)=>[G(e)*t,W(e)*t*1.1,n,r];o.rail(e%4?J:fe,[n(t-.12,82,2,.4),n(t,62,28,8),n(t+.12,48,41,7),n(t+.27,33,38,.44)],3)}for(let e=0;e<5;e++){let t=10+e*4;o.arc(e===4?_e:Y,0,0,25+e*2,t,t*1.42,1.65)}return o.rail(ve,[[0,-31,39,.2],[0,-9,45,5],[0,9,45,6],[0,32,39,.2]],4),o.mesh(a,n),{heart:a,pulse:H(a,r,0xff562f,0,0,54,250,.52)}}function Me(e,t,n){let r=R(e,0,205,-133),i=new $(t);for(let[e,t]of[[-.19,1.37],[1.56,2.77],[3.18,4.16],[4.32,5.67],[5.76,6.01]]){i.arc(J,0,0,0,281,281,7,e,t),i.arc(fe,0,0,9,277,277,1.7,e,t),i.arc(_e,0,0,1,265,265,1.15,e+.07,t);for(let n=e;n<t;n+=.176){let e=G(n),t=W(n),r=299+W(n*9)*7+36*(.5+.5*G(n*13))**4;i.rail(J,[[e*264,t*264,5,.3],[e*278,t*278,7,5.4],[e*294,t*294,10,3.4],[e*r,t*r,6,.22]])}}i.mesh(r,n);let a=[];for(let r of[-1,1]){let i=R(e,r*103,59,-72),o=new $(t);i.scale.x=r;for(let e=0;e<8;e++){let t=1.16-e*.284,n=G(t),r=W(t),i=391-16*e,a=[i*n,i*r-16,-96+21*G(e*4),.15];o.rail(e%2?Y:J,[[0,-13*e,0,16],[47*n,77*r-11*e,-12,19],[161*n,196*r-8*e,-72,9],[.76*i*n,.78*i*r,-55,4],a],4,9),o.rail(e%2?J:X,[[18,-e*14,-7,4],[66*n,78*r-e*11,-3,6],[184*n,194*r-e*7,-58,3],a],3)}o.mesh(i,n),a.push(i)}return{halo:r,fins:a}}function Ne(e,t,n,r){let i=R(e),a=R(i),o=R(i),s=R(i);i.scale.x=t;let c=new $(n),l=new $(n);c.loft(J,[[-51,1,1,0],[-46,30,30,0],[-24,55,58,4],[8,65,58,8],[31,65,49,6],[69,48,45,3],[91,41,38,1],[147,45,46,3],[190,32,31,3],[223,32,35,0],[245,38,42,0],[267,19,17,0],[270,1,1,0]]),l.loft(Y,[[-29,.3,.3,0],[-12,33,28,2],[35,52,47,4],[72,45,42,0],[162,32,31,-1],[208,29,25,2],[236,33,23,1],[246,1,1,1]]);for(let e=0;e<(n?10:7);e++){let t=F*e/(n?10:7),r=(e,n,r,i)=>[n*G(t+i),e,n*W(t+i),r];c.rail(e%4==0?de:e%2?Y:J,[r(-33,34,3,.12),r(26,54,11,.17),r(77,41,7,.01),r(136,39,11,-.23),r(202,32,3.6,-.16),r(241,32,4,.02)],3),l.rail(e%4==1?X:e%2?J:fe,[r(0,27,3,0),r(45,42,12,.51),r(111,38,6,.46),r(178,29,4,.16),r(236,19,3,0)],3)}c.mesh(a,r),l.mesh(o,r);let u=new $(n);u.loft(J,[[-15,5,4,0],[0,33,21,0],[26,47,21,0],[56,55,19,0],[80,51,17,0],[98,39,12,0],[101,5,5,0]],22),u.rail(de,[[-13,3,4,7],[-25,27,11,22],[-37,45,10,18],[-42,56,6,5]],4,10),u.rail(Y,[[21,0,4,11],[31,28,8,17],[36,61,7,15],[36,76,9,6]],4);for(let e=0;e<5;e++){let n=e===4,r=[-36,-11,14,37,-37][e],i=[87,95,89,75,27][e],a=[108,124,111,89,78][e],o=[-22,-7,12,31,-57][e],s=n?1.18:e===3?.85:1,c=(e,t,n=0)=>[r+o*e,i+a*e,3+e*e*7+n,t*s];u.rail(e%2?J:Y,[[r*.4,0,-13,3],[r*.83,56,-17,4.2],[r,i,-11,5]],3),u.joint=[r,i,3,a*t],u.rail(de,[c(-.11,9),c(0,13),c(.19,9.8),c(.34,8.5),c(.418,10.7),c(.49,9.6),c(.65,7.8),c(.748,8.8),c(.82,7.3),c(.937,6.7),c(1,.35)],3,11),u.rail(J,[c(-.11,5,-7),c(.08,4.5,-11),c(.39,3,-8),c(.52,3.4,-9),c(.78,2,-6.5)],3);for(let e of[.41,.74]){let[t,n,r]=c(e,1);u.rail(Y,[[t-8,n,r+3,1],[t,n,r+(e<.5?10:8),1.9],[t+8,n,r+4,1]],3)}u.rail(Y,[c(.81,3.4,-6),c(.906,4.5,-6.2),c(1.05,2,-3),c(1.105,.18,.7)],3),u.joint=[0,0,0,0]}let d=u.mesh(s,r);d.frustumCulled=!1;let f=P(176,100,0),p=P(),m=P(),h=P(),g=P(0,1,0),_=P(),v=P();function b(e,t,n){e.position.copy(t),h.subVectors(n,t),e.quaternion.setFromUnitVectors(g,h.normalize())}let x=0,S=0;return(e,n,r,i,c,l,u)=>{let d=n*(.88+.12*W(e*2+t)),h=W(.91*e+t*2+.38*W(.63*e)),g=r<1?t===1:t===-1;x=y.damp(x,d,g?10:6,l);let C=(d-x)*u,w=d*.62+x*.38;m.set(Math.max(236,298+47*h-52*w),-22+162*w+39*t*i+32*C,241+81*w+27*r);let T=_.subVectors(m,f).length();_.multiplyScalar(1/T);let E=(6201+T*T)/(2*T);v.set(.91,-.94+.49*w,-.18+.16*h),v.addScaledVector(_,-v.dot(_)).normalize(),p.copy(f).addScaledVector(_,E).addScaledVector(v,le(Math.max(0,60025-E*E))),b(a,f,p),b(o,p,m),s.position.copy(m),s.rotation.set(.03+x*.81+h*.19,-.45-.32*w,.06+.42*x+h*.18-.25*C,`YXZ`);let D=q(.19+.15*h+.53*w+.14*c+.05*r-.42*C,.045,1);return S=y.damp(S,D,D>S?13:7,l)}}function Pe(e,t,n=!0){let r=R(e),i=R(r),a=R(i),o=R(i,0,314,54);i.scale.setScalar(.001),o.name=`Keener · face`;let c=new p,u={value:0},d={value:0},f=new g({uniforms:{hideMap:{value:Se(n)},grasp:{value:c},cry:u,blink:d},vertexShader:Ce,fragmentShader:we,side:2}),{stare:m,mandible:h,throat:_}=Ae(o,n,f),b=P(),{heart:x,pulse:S}=je(a,n,f,t),{halo:C,fins:T}=Me(a,n,f),E=Ne(a,-1,n,f),D=Ne(a,1,n,f),O=I(124),k=new v(new s(1),new w({color:6583687,metalness:.41,roughness:.36}),n?82:36);k.frustumCulled=!1,i.add(k);let A=Array.from({length:k.count},()=>[F*O(),O()-.5,1.4+O()**3*9,360+O()*161]),j=new l,M=-1,N=0,L=0,z=0,B=0,V=0,H=0,U=0;function ee(e,t,n,r,s,l,f=0){let p=l?.27:1,g=e*p,v=M<0||e<M?1:q(e-M,0,.1);M=e,N=y.damp(N,q(f,0,1),f>N?43:16,v);let w=N*(l?.54:1),O=W(e*1.52+.46*W(e*.63))*p,P=q(.05+.18*n+.26*r+.12*t+.68*w+.036*O,0,1.12);u.value=P;let F=y.damp;L=F(L,P,P>L?38:17,v),B=F(B,L,11,v),z=F(z,w,6,v),U=F(U,n,7,v);let I=(w-z)*p,R=q(n+r+.57*w,0,1),ee=W(g*1.41+.71*W(g*.87))+.25*W(g*2.7);V=F(V,q(ee*3,-1,1)*(1-R)*p,19,v),H=F(H,V,3.8,v),o.rotation.set(.195+.15*n-.092*z-.066*I+.025*O,.086*O+.093*H,.04*O+.147*U-.06*r-.046*H),o.position.y=314+O*4-12*U-5*t-3.1*I,h.rotation.set(.025+.48*L,.038*(L-B),-.017*I),b.set(0,-24,72).applyQuaternion(h.quaternion).add(h.position),_.matrix.set(1+.108*(B-L),-b.x/20,0,0,0,(-34-b.y)/20,0,-34,0,(75-b.z)/20,1,75,0,0,0,1),_.matrixWorldNeedsUpdate=!0,m.position.set(-.71*O+2.42*V-1.6*H,-.96+.64*W(g*.68)-.94*R,0);let te=1.38*g+.48*W(g*.69)+.15*W(g*1.89);d.value=q(.06+.16*w+Math.max(0,G(te+2.4))**141*(1-.83*R),0,1),a.scale.set(1+O*.017,1+.019*O+.034*w,1+.02*O),x.scale.setScalar(1+O*.022+.07*P),x.rotation.z=.08*g+.1*P,S.material.opacity=q(.31+.1*O+.38*P,0,.88),C.rotation.set(-.05*O,.18*O,-.066*g+.23*t),C.scale.setScalar(1+.156*t+.052*r),T.forEach((e,r)=>{let i=r?1:-1,a=.15+.41*t+.19*n;e.scale.set(i*a,a,a),e.rotation.z=i*(.11+.12*W(g*.62+r)),e.rotation.y=i*(.1+.18*O)}),c.set(D(g,n,t,O,w,v,p),E(g,n,t,O,w,v,p));for(let e=0;e<A.length;e++){let[t,n,r,i]=A[e],a=t+g*(e%2?.56:-.32);j.position.set((e%2?-1:1)*(237+se(G(a))*i+s*441),n*1040+29*W(a),W(a)*i*.65),j.scale.set(r*.35,r*1.92,r*.29),j.rotation.set(a,n+a,g*.17),j.updateMatrix(),k.setMatrixAt(e,j.matrix)}k.instanceMatrix.needsUpdate=!0,i.scale.set(.001*Math.max(.004,1-s),.001*(1+s*.57),.001*Math.max(.004,1-s))}return ee(0,0,0,0,0,!1),{body:r,pose:ee}}function Fe(e,t=.5){return new g({uniforms:{tint:{value:new S(e)},finish:{value:t}},vertexShader:`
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
      }`})}function Ie(e,t){let n=R(e),r=Fe(0xb9c9d4),i=Fe(4540756),a=Fe(4282478,.9),o=B(4779420),s=B(0xb7f9ff),l=B(2480633),d=new k,f=new C(1,16,14),p=(e,t,r,i,a,o,s)=>{let c=z(n,d,s,e,t,r);return c.scale.set(i,a,o),c};function m(e,t,r){let i=[],a=[];for(let n of[0,-.077])for(let[r,a,o]of t)i.push(e*r,a+n,o);let o=t.length;for(let e=1;e<o-1;e++)a.push(0,e,e+1,o,o+e+1,o+e);for(let e=0;e<o;e++){let t=(e+1)%o;a.push(e,o+e,o+t,e,o+t,t)}let s=new T;s.setAttribute(`position`,new c(i,3)),s.setIndex(a),s.computeVertexNormals(),r.side=2,z(n,s,r)}let h=[];for(let e of[-1,1]){m(e,[[.15,.095,-2.16],[2.43,.04,1.14],[2.31,.04,1.37],[.33,.16,.9]],r),m(e,[[.58,.13,-1.15],[2.21,.09,1.02],[2.04,.11,1.11],[.65,.21,.76]],i),m(e,[[.71,.16,.49],[1.84,.115,1.07],[1.67,.124,1.1],[.8,.18,.84]],o),m(e,[[.56,.19,-.17],[.97,1.04,1.07],[1.11,.96,1.42],[.61,.12,1.04]],i),m(e,[[.95,.99,1.08],[1.09,.93,1.4],[1.05,.86,1.37],[.89,.87,.96]],o),p(2.26*e,.062,1.21,.21,.058,.081,e>0?l:o),z(n,f,i,.53*e,.07,.29).scale.set(.254,.245,1.1);for(let t=0;t<4;t++){let a=.23-.01*t;z(n,new u(a,a+.01,.116,14),t%2?r:i,.535*e,.052,.99+.083*t).rotation.x=Math.PI/2}z(n,f,s,.535*e,.05,1.32).scale.set(.155,.155,.16);let a=z(n,new j(.139,.87,13),l,.535*e,.05,1.82);a.rotation.x=Math.PI/2,h.push(a),H(n,t,5431295,.535*e,.056,1.61,1.39,.93)}return z(n,f,r,0,.1,-.38).scale.set(.46,.29,2.1),z(n,f,a,0,.29,-.73).scale.set(.314,.289,.91),p(0,.35,.72,.125,.061,.67,i),p(0,.382,.84,.061,.023,.34,l),{root:n,jet:(e,t)=>{for(let[n,r]of h.entries())r.scale.y=.8+.24*Math.cos(n+e*15)+.85*t,r.position.z=1.36+r.scale.y*.435}}}var Le={it:[`New York sommersa`,`L’ora immobile`,`Il lamento`,`Segui la freccia con i tasti direzionali o lo stick. Passa nell’anello azzurro.`,`Tempo fermo · puoi ancora virare`,`Onda in arrivo`,`Sfiorato`,`Oltre l’atmosfera`,`Orizzonte degli eventi`],en:[`Drowned New York`,`The still hour`,`The keening`,`Follow the arrow with the arrow keys or stick. Fly through the blue ring.`,`Time stopped · you can still turn`,`Wave incoming`,`Close call`,`Beyond the atmosphere`,`Event horizon`],fr:[`New York engloutie`,`L’heure immobile`,`La plainte`,`Suis la flèche avec les touches de direction ou le stick. Traverse l’anneau bleu.`,`Temps figé · tu peux encore virer`,`Vague imminente`,`De justesse`,`Au-delà de l’atmosphère`,`Horizon des événements`],es:[`Nueva York sumergida`,`La hora inmóvil`,`El lamento`,`Sigue la flecha con las teclas de dirección o la palanca. Cruza el aro azul.`,`Tiempo detenido · aún puedes girar`,`Se acerca la onda`,`Por poco`,`Más allá de la atmósfera`,`Horizonte de sucesos`],ja:[`水没したニューヨーク`,`止まった時`,`慟哭`,`矢印キーかスティックで矢印に従い、青い輪をくぐれ。`,`時が止まった。まだ旋回できる`,`衝撃波接近`,`間一髪`,`大気圏の彼方`,`事象の地平面`],uk:[`Затоплений Нью-Йорк`,`Нерухома година`,`Голосіння`,`Рухайся за стрілкою за допомогою клавіш зі стрілками або стіка. Пролети крізь синє кільце.`,`Час зупинився · ще можна повертати`,`Хвиля наближається`,`Ледь розминулися`,`За межами атмосфери`,`Горизонт подій`],ru:[`Затопленный Нью-Йорк`,`Застывший час`,`Плач`,`Следуй за стрелкой с помощью клавиш со стрелками или стика. Пролети сквозь синее кольцо.`,`Время застыло · ещё можно свернуть`,`Волна приближается`,`Едва разминулись`,`За пределами атмосферы`,`Горизонт событий`],pl:[`Zatopiony Nowy Jork`,`Nieruchoma godzina`,`Lament`,`Podążaj za strzałką klawiszami kierunku lub drążkiem. Przeleć przez błękitną obręcz.`,`Czas stanął · wciąż możesz skręcać`,`Fala nadciąga`,`O włos`,`Poza atmosferą`,`Horyzont zdarzeń`],"pt-BR":[`Nova York submersa`,`A hora imóvel`,`O lamento`,`Siga a seta com as teclas de direção ou o analógico. Atravesse o anel azul.`,`Tempo parado · você ainda pode virar`,`Onda se aproximando`,`Por pouco`,`Além da atmosfera`,`Horizonte de eventos`],ar:[`نيويورك الغارقة`,`الساعة الساكنة`,`النحيب`,`اتبع السهم بمفاتيح الاتجاه أو عصا التحكم. حلّق عبر الحلقة الزرقاء.`,`توقف الزمن · لا يزال بإمكانك الانعطاف`,`موجة تقترب`,`نجوت بصعوبة`,`خارج الغلاف الجوي`,`أفق الحدث`],he:[`ניו יורק השקועה`,`השעה שקפאה`,`הקינה`,`עקוב אחרי החץ בעזרת מקשי החצים או המוט. טוס דרך הטבעת הכחולה.`,`הזמן עצר · עדיין אפשר לפנות`,`הגל מתקרב`,`כמעט נפגעת`,`מעבר לאטמוספרה`,`אופק האירועים`],"zh-Hans":[`沉没的纽约`,`凝固的时刻`,`哀鸣`,`用方向键或摇杆跟随箭头，穿过蓝色圆环。`,`时间静止了，你仍能转向`,`冲击波来袭`,`擦身而过`,`飞出大气层`,`事件视界`],ko:[`물에 잠긴 뉴욕`,`멈춘 시간`,`통곡`,`방향키나 스틱으로 화살표를 따라 파란 고리를 통과하세요.`,`시간이 멈췄지만 아직 방향을 바꿀 수 있어요`,`충격파 접근 중`,`아슬아슬한 회피`,`대기권 너머`,`사건의 지평선`],sw:[`New York iliyozama`,`Saa iliyoganda`,`Kilio`,`Fuata mshale kwa vitufe vya mwelekeo au kijiti. Pita ndani ya pete ya buluu.`,`Muda umesimama · bado unaweza kugeuka`,`Wimbi linakaribia`,`Umenusurika`,`Nje ya angahewa`,`Upeo wa matukio`]};function Re(e,t){let[n,r,i,a,o,s,c,l,u]=e&&Object.hasOwn(Le,e)?Le[e]:Le[t?`it`:`en`];return{phase:[n,r,i],help:a,stopped:o,incoming:s,skim:c,orbit:l,horizon:u}}var{smoothstep:ze,damp:Be,clamp:Ve}=y,He={"←":[-1,0],"→":[1,0],"↖":[-1,1],"↗":[1,1],"↘":[1,-1],"↙":[-1,-1]},Ue=[`→←↗↙→`,`↖↘↗←↙↘`,`←↗↖↘↙→↗`],We=[3.78,3.37,2.96],Ge=8.72,Ke=4.25,qe=11.6;function Je(e){let t=R(e),n={time:{value:0},safe:{value:0},weight:{value:1}},r=new g({uniforms:n,depthWrite:!1,transparent:!0,side:2,vertexShader:`varying vec2 p;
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
    }`}),i=z(t,new h(16,16),r);i.renderOrder=1;let a=B(4841983);z(t,new b(1,.018,6,64),a);let o=L(t,new v(new s(1),new w({color:4532777,emissive:5313033}),84));o.frustumCulled=!1;let c=I(881),u=new l,d=Array.from({length:o.count},()=>[c()*F,1.21+c()**1.68*3.91,.042+c()*.16]);function f(e,r,i,s,c,l,f,p){t.visible=!0,t.position.set(r,i,s),t.scale.set(c,l,1),n.time.value=e,n.safe.value=+!!f,n.weight.value=p,a.color.setHex(f?4718562:5555711);for(let[t,[n,r,i]]of d.entries()){let a=n+e*.12;u.position.set(Math.cos(a)*r,Math.sin(a)*r,1.26*Math.sin(a*4)),u.scale.set(i*.35,i,i*4.8),u.rotation.set(e*.46,e*.14,a),u.updateMatrix(),o.setMatrixAt(t,u.matrix)}o.instanceMatrix.needsUpdate=!0}return{rig:t,draw:f}}var Ye=(n,r)=>{let i=Re(n.lang,n.it),a=V(),s=R(n.scene),c=Ie(s,a),l=Pe(s,a,n.high),u=Je(s),d=oe(n.scene,n.high,a),f=c.root,p=l.body,m=n.camera,h=Number.isInteger(r?.phase)?Ve(r.phase,0,3):0,g=h,_=0,v=0,y=0,b=h*407,x=0,S=0,C=0,w=0,T=0,E=!1,D=!1,O=!1,k=!1,A=!1,j=0,M=0,N=0,F=P();P();let I=m.fov,z=L(s,new o(0xff4b19,0,46),0,15,0);function B(e){g=e,_=v=j=0,A=E=D=!1,u.rig.visible=!1,n.cinematic=!0,n.driving=e<3,n.music(e===3?`horizon`:`flight`),e===3?n.sound(`rush`):((e===0||e===h)&&n.say(i.help,4.7),e&&n.sound(`growl`,e===1?-.7:.7)),e!==h&&n.checkpoint({phase:e})}B(h);function H(e,t,r,i,a){let o=m.aspect<.95,s=o?.78:1,u=+!n.reduced,h=15.76+S*.59+r*21.6,_=o?20.2:15.74,b=i*2.35;m.position.set(x*.77,h,t+_+b),m.lookAt(F.set(x*.44+r*4.8,h+1.26+.54*S+3*r,t-34)),m.rotateZ(-.055*C*u),f.position.set(x,qe+S+r*21.64+a*4.55,t-a*41),f.scale.setScalar((o?.93:1.04)*(1-a*.97)),f.rotation.set(T*.21+r*.27,-w*.14,-C*(n.reduced?.14:.57)),c.jet(y,M+r);let D=g===3?2:Math.min(2,Math.max(0,g-1+ze(j,0,3.66))),O=g===3?Math.max(0,1-r):ze(v/We[g],.13,.56)*(1-ze(v/We[g],.7,.98)),k=g===3?0:O*(D+1)*(n.reduced?3.5:10),A=(66*(1+D*.61)+17*O)*s*(1+r*.47),P=135+D*26-k+r*21;p.position.set(Math.sin(y*.41)*7+r*5.7,A*.29+r*20,t-P),p.rotation.set(.052+.04*O,.12*Math.sin(y*.43),.029*Math.sin(y*.25)),p.scale.setScalar(A*(1-.997*i)),p.visible=i<.992,l.pose(y,D,O,+!!E,i,n.reduced,n.audio?.vocalPower?.()??0),z.position.set(x,qe+S,t-4),z.intensity=N*34,N=Math.max(0,N-e*3),M=Math.max(0,M-e*1.73),d(t,y,m.aspect,Math.min(1,.16+D*.39+r*.14),r,i,a),n.pos.copy(f.position)}function U(e,r){let a=ze(v,.76,5.63),o=ze(v,5.49,11.69),s=ze(v,11.16,14.52);y+=e*(n.reduced?.31:1),b+=e*14*(1-a),x=Be(x,0,2,e),S=Be(S,0,2,e),w=T=0,C=Be(C,0,5,e),n.hud(a<.92?i.orbit:i.horizon,``),!k&&v>.56&&(k=!0,n.line(`alone`,Math.max(3.2,n.audio?.takeLength?.()??5))),v>6.04&&!A&&(A=!0,n.sound(`rush`,-.19),h!==3&&n.hp>0&&t(8)),H(e,-b,a,o,s),!O&&(v>14.55||r)&&(O=!0,n.done())}return{tick(t){if(O)return;let r=t.dt;if(v+=r,j+=r,g===3){U(r,t.skip);return}let a=Ue[g],o=a[_],[s,c]=He[o],l=We[g]+(n.mild?.42:0),d=Ve(v/l,0,1),f=s*Ge,p=c*Ke,m=n.mild?6.6:5.38,h=n.mild?3.74:2.96,k=e=>Math.abs(e)<.21?0:Ve(e*1.54,-1,1),P=x,F=S;x=Be(x,k(t.right)*Ge,3.84,r),S=Be(S,k(t.forward)*Ke,4.49,r),w=(x-P)/Math.max(.001,41*r),T=(S-F)/Math.max(.001,34*r),C=Be(C,Ve(.17*k(t.right)+w,-1,1),12,r);let I=Math.hypot((f-x)/m,(p-S)/h),L=I<1,R=g>0&&_%2==0,z=R&&d>=.19&&d<.44;E!==z&&(E=z,n.sound(z?`pulse`:`rush`,s*.49));let V=R?(d<.19?d:d<.44?.19:d-.25)/.75:d;z||(y+=r);let ee=(_+V)/a.length;b=(g+ee)*407;let te=-b,ne=(1-V)*102;D||(D=!0,n.sound(`click`,s*.75)),!A&&d>.65&&(A=!0,n.sound(L?`chime`:`growl`,s*.61));let re=z?i.stopped:L?`✓`:i.incoming;if(M>.21&&(re=i.skim),n.hud(i.phase[g]+`   `+(_+1)+` / `+a.length,o+`   `+Math.max(.1,Math.ceil((l-v)*10)/10).toFixed(1)+` s   ·   `+re),u.draw(y,f,qe+p,te-ne,m,h,L,n.mild?.52:.83),H(r,te,0,0,0),d===1){if(L)I>.68?(M=1,n.sound(`rush`,s*.4)):n.sound(`click`,-s*.52);else if(n.hurt(n.mild?143:318+g*32),n.sound(`impact`,s*.57),N=1,n.hp<=0)return;D=A=!1,v=0,++_===a.length&&(n.hp>0&&e(`flight`,g+1),B(g+1))}},dispose(){n.driving=n.cinematic=!1,m.fov=I}}};export{Ye as create};