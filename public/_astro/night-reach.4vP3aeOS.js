import{B as e}from"./_...lang_.astro_astro_type_script_index_0_lang.DsuFZS_I.js";import{Et as t,Pr as n,Sr as r,V as i,Wt as a,a as o,cr as s,lr as c,nn as l,tt as u,v as d}from"./three.core.BVXvRJJn.js";import{t as f}from"./GLTFLoader.Cnat6FdN.js";import{a as p,f as m,l as h,m as g,p as _,r as v,s as y,u as b}from"./beyond.BqO2RHpa.js";function x(e){e.onBeforeCompile=e=>{e.vertexShader=`varying vec3 rest;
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
      #include <opaque_fragment>`)}}async function S(){let t=(await new f().loadAsync(e+`orbit/grey.glb`)).scene.children[0],n=t.geometry,l=n.attributes.position,S=new Uint16Array(l.count*4),C=new Float32Array(l.count*4);for(let e=0;e<l.count;e++){let t=l.getY(e),n=l.getX(e),r=l.getZ(e),i=Math.abs(n),a=v(t,.385,.493),o=a*(1-v(t,.479,.505))*v(r,.099,.192),s=(1-v(Math.abs(t-.488),.004,.022))*(1-v(i,.026,.057))*v(r,.213,.239),c=v(i,.097+Math.max(0,.1-t)*.09,.135+Math.max(0,.1-t)*.095)*(1-v(t,.3,.397))*v(t,-.61,-.54),u=c*(1-v(t,-.038,.106)),d=u*(1-v(t,-.304,-.212)),f=n<0?3:6;c>1e-5?(C.set([1-c,c-u,u-d,d],e*4),S.set([0,f,f+1,f+2],e*4)):(C.set([1-a,(a-o)*(1-s),o*(1-s),a*s],e*4),S.set([0,1,2,9],e*4))}n.setAttribute(`skinIndex`,new r(S,4)),n.setAttribute(`skinWeight`,new i(C,4));let w=t.material;w.metalness=.078,w.roughness=.91,w.normalScale.set(.9,.9),w.map&&(w.map.anisotropy=4);function T(e,t,r=!0,i=0){let a=p(e),u=p(a,0,1.449);u.scale.setScalar(1.53);let d=w.clone();d.color.setHex(t),x(d);let f=i?n.clone():n;if(i){let e=f.attributes.position;for(let t=0;t<e.count;t++){let n=l.getX(t),r=l.getY(t),a=l.getZ(t),o=v(r,.48,.74),s=v(r,.69,.92),c=v(r,-.11,.16)*(1-v(r,.27,.39))*(1-v(Math.abs(n),.086,.16));e.setXYZ(t,n*(1+.14*i*o+.19*i*c),r-.053*i*s,a+.027*i*c-.062*i*s)}f.computeVertexNormals()}let _=new c(f,d);_.frustumCulled=!1;let S=new o,C=m(S,new o,0,.428,0),T=m(C,new o,0,.091,.119),E=[S,C,T],D=[-1,1].map(e=>{let t=m(S,new o,e*.119,.33,-.03),n=m(t,new o,e*.066,-.298,-.021),r=m(n,new o,e*.076,-.294,.047);return E.push(t,n,r),{arm:t,elbow:n,hand:r,s:e}}),O=m(C,new o,0,.06,.239);E.push(O),_.add(S);let k=new s(E);_.bind(k),u.add(_);let A=p(C,0,.327,.254);A.visible=r,A.rotation.x=-.36;let j=b(1248266,.22,.13);g(A,j,0,0,.003,.035,.019,.012),g(A,h(0xbde5df),-.007,.003,.016,.002,.003,.0015);let M=b(3751475,.067,.41);for(let e of[-1,1])y(A,M,.0038,[[-.038,.003,0],[-.021,.014*e,.011],[0,.018*e,.014],[.02,.014*e,.007],[.038,.003,0]],10);function N(e,t,n,i=.115*Math.sin(e*.62)){let{open:a=0,round:o=0,stress:s=0}=n??{},c=Math.sin(e*1.65),l=Math.sin(5.62*e);S.rotation.x=.021*c+.036*t,S.scale.z=1+.025*c-.009*s,C.rotation.set(.132+.062*Math.sin(.94*e)-.114*t,i,-.091+.13*Math.cos(e*.56),`YXZ`),C.rotation.x-=.024*s,T.rotation.x=.005+.104*a,O.position.set(0,.06-.0041*a,.239+.0045*o),O.scale.set(1-.125*o,1+.32*a,1),A.rotation.y=.035*s,A.scale.y=.047+.97*t,A.visible=r&&t>.07;for(let{arm:n,elbow:r,hand:i,s:a}of D){let o=a<0?t:0;n.rotation.set(-.065+Math.sin(1.8*e+a)*.06-o*1.17,-a*(.141-.13*o),-a*(.074+.248*o),`XYZ`),r.rotation.set(-.189-.1*Math.sin(e+a)-o*.392,-a*(.142-.13*o),-a*.04),i.rotation.set(.099-o*.12,-a*.14,.12*a*l)}}return{g:a,animate:N,skull:C,limbs:D,iris:A}}function E(e,t){let r=w.clone(),i={value:0},o={value:1};r.onBeforeCompile=e=>{e.uniforms.danceAt=i,e.uniforms.danceGain=o,e.vertexShader=`uniform float danceAt,danceGain;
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
   `)};let s=t?28:13,c=new u(n,r,s);c.frustumCulled=!1,e.add(c);let l=_(169),f=new a;for(let e=0;e<s;e++){let t=.74+.48*l(),n=(e%2?1:-1)*(5.55+l()*6.15),r=-4.5+l()*18.7;f.scale.set(t*(.88+.264*l()),t,t),f.position.set(n,.94*t,r),f.rotation.y=Math.atan2(-n,-9-r),f.updateMatrix(),c.setMatrixAt(e,f.matrix),c.setColorAt(e,new d().setHSL(.04+l()*.63,.21,.56+l()*.29))}return(e,t)=>{i.value=e*2*Math.PI*170/60,o.value=t?.085:1}}return{actor:T,dancers:E}}function C({arm:e,elbow:r,hand:i,s:a},o){let s=r.position.clone().normalize(),c=i.position.clone().normalize(),u=r.position.length(),d=i.position.length(),f=new l,p=new l,m=new n,h=new n,g=new n,_=new n,v=new n;return(n,i,l,y)=>{if(y<=0)return;o.localToWorld(_.set(n,i,l)),e.parent.worldToLocal(_).sub(e.position);let b=t.clamp(_.length(),Math.abs(u-d)+.02,u+d-.004);if(_.lengthSq()<1e-8)return;m.copy(_).normalize();let x=(u*u-d*d+b*b)/(2*b);h.set(a*.79,-.67,-.41),h.addScaledVector(m,-h.dot(m)),h.lengthSq()<1e-4&&h.set(0,0,1).cross(m),g.copy(m).multiplyScalar(x).addScaledVector(h.normalize(),Math.sqrt(Math.max(0,u*u-x*x))),v.copy(m).multiplyScalar(b).sub(g).normalize(),f.setFromUnitVectors(s,g.normalize()),p.setFromUnitVectors(c,v),e.quaternion.slerp(f,y),r.quaternion.slerp(p.premultiply(f.invert()),y)}}export{S as n,C as t};