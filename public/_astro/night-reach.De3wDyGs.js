import{nt as e}from"./_...lang_.astro_astro_type_script_index_0_lang.C3Xs-yIQ.js";import{Er as t,R as n,Rt as r,Yt as i,Z as a,bt as o,g as s,i as c,mr as l,nr as u,tr as d}from"./three.core.BkD_BBfJ.js";import{t as f}from"./GLTFLoader.BIjGWOk-.js";import{a as p,f as m,l as h,m as g,p as _,r as v,s as y,u as b}from"./beyond.CEUpW8O4.js";function x(e){e.onBeforeCompile=e=>{e.vertexShader=`varying vec3 rest;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
rest=position;`),e.fragmentShader=`
   varying vec3 rest;
   float seed3(vec3 p){
    p=fract(p*.1031);p+=dot(p,p.zyx+31.32);
    return fract((p.x+p.y)*p.z);
   }
   float tissue(vec3 p){
    vec3 u=fract(p),i=floor(p);
    u=u*u*(3.-2.*u);
    return mix(mix(mix(seed3(i),seed3(i+vec3(1,0,0)),u.x),
        mix(seed3(i+vec3(0,1,0)),seed3(i+vec3(1,1,0)),u.x),u.y),
      mix(mix(seed3(i+vec3(0,0,1)),seed3(i+vec3(1,0,1)),u.x),
        mix(seed3(i+vec3(0,1,1)),seed3(i+1.),u.x),u.y),u.z);
   }
  `+e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
      float black=1.-smoothstep(.004,.036,dot(diffuseColor.rgb,vec3(.33333)));
      float broken=tissue(rest*28.);
      float pore=tissue(rest*344.);
      float spot=tissue(rest*93.);
      vec3 pulse=rest*vec3(27.,13.,23.)+broken*.64+spot*.14;
      float vessel=1.-smoothstep(.0,.046,abs(tissue(pulse)-.48));
      float skin=(1.-black);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.75+broken*.38+.31*(pore-.5)+.22*(spot-.5))*
         mix(vec3(1.),vec3(.64,.53,.58),vessel*smoothstep(.22,.6,spot)),skin);
    `).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
      roughnessFactor=mix(clamp(roughnessFactor*.84+.18*(pore-.5),.3,.86),.17,black);
    `).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
      vec2 relief=vec2(dFdx(pore),dFdy(pore));
      normal=normalize(normal+vec3(relief*.19*skin,0.));
    `).replace(`#include <opaque_fragment>`,`
      vec3 refl=reflect(normalize(vViewPosition),normal);
      float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      outgoingLight+=rim*vec3(.033,.021,.015)*(.3+broken);
      float sheen=pow(max(0.,dot(refl,normalize(vec3(.44,-.68,-1.)))),40.);
      outgoingLight+=black*(sheen*vec3(.39,.46,.54)+vec3(.045,.054,.058)*smoothstep(.42,.56,-refl.y));
      #include <opaque_fragment>`)}}async function S(){let t=(await new f().loadAsync(e+`orbit/grey.glb`)).scene.children[0],i=t.geometry,o=i.attributes.position,S=new Uint16Array(o.count*4),C=new Float32Array(o.count*4);for(let e=0;e<o.count;e++){let t=o.getY(e),n=o.getX(e),r=o.getZ(e),i=Math.abs(n),a=v(t,.385,.493),s=a*(1-v(t,.479,.505))*v(r,.099,.192),c=(1-v(Math.abs(t-.488),.004,.022))*(1-v(i,.026,.057))*v(r,.213,.239),l=v(i,.097+Math.max(0,.1-t)*.09,.135+Math.max(0,.1-t)*.095)*(1-v(t,.3,.397))*v(t,-.61,-.54),u=l*(1-v(t,-.038,.106)),d=u*(1-v(t,-.304,-.212)),f=n<0?3:6;l>1e-5?(C.set([1-l,l-u,u-d,d],e*4),S.set([0,f,f+1,f+2],e*4)):(C.set([1-a,(a-s)*(1-c),s*(1-c),a*c],e*4),S.set([0,1,2,9],e*4))}i.setAttribute(`skinIndex`,new l(S,4)),i.setAttribute(`skinWeight`,new n(C,4));let w=t.material;w.metalness=.078,w.roughness=.91,w.normalScale.set(.9,.9),w.map&&(w.map.anisotropy=4);function T(e,t,n=!0,r=0){let a=p(e),s=p(a,0,1.449);s.scale.setScalar(1.53);let l=w.clone();l.color.setHex(t),x(l);let f=r?i.clone():i;if(r){let e=f.attributes.position;for(let t=0;t<e.count;t++){let n=o.getX(t),i=o.getY(t),a=o.getZ(t),s=v(i,.48,.74),c=v(i,.69,.92),l=v(i,-.11,.16)*(1-v(i,.27,.39))*(1-v(Math.abs(n),.086,.16));e.setXYZ(t,n*(1+.14*r*s+.19*r*l),i-.053*r*c,a+.027*r*l-.062*r*c)}f.computeVertexNormals()}let _=new u(f,l);_.frustumCulled=!1;let S=new c,C=m(S,new c,0,.428,0),T=m(C,new c,0,.091,.119),E=[S,C,T],D=[-1,1].map(e=>{let t=m(S,new c,e*.119,.33,-.03),n=m(t,new c,e*.066,-.298,-.021),r=m(n,new c,e*.076,-.294,.047);return E.push(t,n,r),{arm:t,elbow:n,hand:r,s:e}}),O=m(C,new c,0,.06,.239);E.push(O),_.add(S);let k=new d(E);_.bind(k),s.add(_);let A=p(C,0,.327,.254);A.visible=n,A.rotation.x=-.36;let j=b(1248266,.22,.13);g(A,j,0,0,.003,.035,.019,.012),g(A,h(0xbde5df),-.007,.003,.016,.002,.003,.0015);let M=b(3751475,.067,.41);for(let e of[-1,1])y(A,M,.0038,[[-.038,.003,0],[-.021,.014*e,.011],[0,.018*e,.014],[.02,.014*e,.007],[.038,.003,0]],10);function N(e,t,r,i=.115*Math.sin(e*.62)){let{open:a=0,round:o=0,stress:s=0}=r??{},c=Math.sin(e*1.65),l=Math.sin(5.62*e);S.rotation.x=.021*c+.036*t,S.scale.z=1+.025*c-.009*s,C.rotation.set(.132+.062*Math.sin(.94*e)-.114*t,i,-.091+.13*Math.cos(e*.56),`YXZ`),C.rotation.x-=.024*s,T.rotation.x=.005+.104*a,O.position.set(0,.06-.0041*a,.239+.0045*o),O.scale.set(1-.125*o,1+.32*a,1),A.rotation.y=.035*s,A.scale.y=.047+.97*t,A.visible=n&&t>.07;for(let{arm:n,elbow:r,hand:i,s:a}of D){let o=a<0?t:0;n.rotation.set(-.065+Math.sin(1.8*e+a)*.06-o*1.17,-a*(.141-.13*o),-a*(.074+.248*o),`XYZ`),r.rotation.set(-.189-.1*Math.sin(e+a)-o*.392,-a*(.142-.13*o),-a*.04),i.rotation.set(.099-o*.12,-a*.14,.12*a*l)}}return{g:a,animate:N,skull:C,limbs:D,iris:A}}function E(e,t){let n=w.clone(),o={value:0},c={value:1};n.onBeforeCompile=e=>{e.uniforms.danceAt=o,e.uniforms.danceGain=c,e.vertexShader=`uniform float danceAt,danceGain;
`+e.vertexShader.replace(`#include <begin_vertex>`,`
    vec3 transformed=position;
    float f=instanceMatrix[3].x*1.64+instanceMatrix[3].z*.14;
    float t=danceAt+sin(f)*.61;
    float k=smoothstep(-.8,.4,position.y);
    float arm=smoothstep(.117,.182,abs(position.x))*(1.-smoothstep(.15,.43,position.y))*smoothstep(-.65,-.5,position.y);
    transformed.x*=1.+.147*sin(f*3.1)*smoothstep(.42,.79,position.y);
    transformed.x+=.12*k*sin(t*.5+f)*danceGain;
    transformed.y+=.078*k*sin(t)*danceGain;
    transformed.z+=.14*k*cos(t+f)*danceGain;
    float lift=(.41+.36*sin(t*.5+f))*arm*danceGain;
    transformed.x+=sign(position.x)*lift*.33;
    transformed.y+=lift;transformed.z+=lift*.41;
   `)};let l=t?28:13,u=new a(i,n,l);u.frustumCulled=!1,e.add(u);let d=_(169),f=new r;for(let e=0;e<l;e++){let t=.74+.48*d(),n=(e%2?1:-1)*(5.55+d()*6.15),r=-4.5+d()*18.7;f.scale.set(t*(.88+.264*d()),t,t),f.position.set(n,.94*t,r),f.rotation.y=Math.atan2(-n,-9-r),f.updateMatrix(),u.setMatrixAt(e,f.matrix),u.setColorAt(e,new s().setHSL(.04+d()*.63,.21,.56+d()*.29))}return(e,t)=>{o.value=e*2*Math.PI*170/60,c.value=t?.085:1}}return{actor:T,dancers:E}}function C({arm:e,elbow:n,hand:r,s:a},s){let c=n.position.clone().normalize(),l=r.position.clone().normalize(),u=n.position.length(),d=r.position.length(),f=new i,p=new i,m=new t,h=new t,g=new t,_=new t,v=new t;return(t,r,i,y)=>{if(y<=0)return;s.localToWorld(_.set(t,r,i)),e.parent.worldToLocal(_).sub(e.position);let b=o.clamp(_.length(),Math.abs(u-d)+.02,u+d-.004);if(_.lengthSq()<1e-8)return;m.copy(_).normalize();let x=(u*u-d*d+b*b)/(2*b);h.set(a*.79,-.67,-.41),h.addScaledVector(m,-h.dot(m)),h.lengthSq()<1e-4&&h.set(0,0,1).cross(m),g.copy(m).multiplyScalar(x).addScaledVector(h.normalize(),Math.sqrt(Math.max(0,u*u-x*x))),v.copy(m).multiplyScalar(b).sub(g).normalize(),f.setFromUnitVectors(c,g.normalize()),p.setFromUnitVectors(l,v),e.quaternion.slerp(f,y),n.quaternion.slerp(p.premultiply(f.invert()),y)}}export{S as n,C as t};