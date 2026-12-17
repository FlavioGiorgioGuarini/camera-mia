import{t as e}from"./GLTFLoader.BVaEgwac.js";import{Jt as t,O as n,bt as r,h as i,i as a,on as o,qt as s,z as c}from"./three.module.tbNx42v-.js";import{k as l}from"./_...lang_.astro_astro_type_script_index_0_lang.Cq0ssCU6.js";import{a as u,f as d,l as f,m as p,p as m,r as h,s as g,u as _}from"./beyond.Dw5VsXUz.js";function v(e){e.onBeforeCompile=e=>{e.vertexShader=`varying vec3 rest;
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
      #include <opaque_fragment>`)}}async function y(){let y=(await new e().loadAsync(l+`orbit/grey.glb`)).scene.children[0],b=y.geometry,x=b.attributes.position,S=new Uint16Array(x.count*4),C=new Float32Array(x.count*4);for(let e=0;e<x.count;e++){let t=x.getY(e),n=x.getX(e),r=x.getZ(e),i=Math.abs(n),a=h(t,.385,.493),o=a*(1-h(t,.479,.505))*h(r,.099,.192),s=(1-h(Math.abs(t-.488),.004,.022))*(1-h(i,.026,.057))*h(r,.213,.239),c=h(i,.097+Math.max(0,.1-t)*.09,.135+Math.max(0,.1-t)*.095)*(1-h(t,.3,.397))*h(t,-.61,-.54),l=c*(1-h(t,-.038,.106)),u=l*(1-h(t,-.304,-.212)),d=n<0?3:6;c>1e-5?(C.set([1-c,c-l,l-u,u],e*4),S.set([0,d,d+1,d+2],e*4)):(C.set([1-a,(a-o)*(1-s),o*(1-s),a*s],e*4),S.set([0,1,2,9],e*4))}b.setAttribute(`skinIndex`,new o(S,4)),b.setAttribute(`skinWeight`,new n(C,4));let w=y.material;w.metalness=.078,w.roughness=.91,w.normalScale.set(.9,.9),w.map&&(w.map.anisotropy=4);function T(e,n,r=!0,i=0){let o=u(e),c=u(o,0,1.449);c.scale.setScalar(1.53);let l=w.clone();l.color.setHex(n),v(l);let m=i?b.clone():b;if(i){let e=m.attributes.position;for(let t=0;t<e.count;t++){let n=x.getX(t),r=x.getY(t),a=x.getZ(t),o=h(r,.48,.74),s=h(r,.69,.92),c=h(r,-.11,.16)*(1-h(r,.27,.39))*(1-h(Math.abs(n),.086,.16));e.setXYZ(t,n*(1+.14*i*o+.19*i*c),r-.053*i*s,a+.027*i*c-.062*i*s)}m.computeVertexNormals()}let y=new t(m,l);y.frustumCulled=!1;let S=new a,C=d(S,new a,0,.428,0),T=d(C,new a,0,.091,.119),E=[S,C,T],D=[-1,1].map(e=>{let t=d(S,new a,e*.119,.33,-.03),n=d(t,new a,e*.066,-.298,-.021),r=d(n,new a,e*.076,-.294,.047);return E.push(t,n,r),{arm:t,elbow:n,hand:r,s:e}}),O=d(C,new a,0,.06,.239);E.push(O),y.add(S);let k=new s(E);y.bind(k),c.add(y);let A=u(C,0,.327,.254);A.visible=r,A.rotation.x=-.36;let j=_(1248266,.22,.13);p(A,j,0,0,.003,.035,.019,.012),p(A,f(0xbde5df),-.007,.003,.016,.002,.003,.0015);let M=_(3751475,.067,.41);for(let e of[-1,1])g(A,M,.0038,[[-.038,.003,0],[-.021,.014*e,.011],[0,.018*e,.014],[.02,.014*e,.007],[.038,.003,0]],10);function N(e,t,n,i=.115*Math.sin(e*.62)){let{open:a=0,round:o=0,stress:s=0}=n??{},c=Math.sin(e*1.65),l=Math.sin(5.62*e);S.rotation.x=.021*c+.036*t,S.scale.z=1+.025*c-.009*s,C.rotation.set(.132+.062*Math.sin(.94*e)-.114*t,i,-.091+.13*Math.cos(e*.56),`YXZ`),C.rotation.x-=.024*s,T.rotation.x=.005+.104*a,O.position.set(0,.06-.0041*a,.239+.0045*o),O.scale.set(1-.125*o,1+.32*a,1),A.rotation.y=.035*s,A.scale.y=.047+.97*t,A.visible=r&&t>.07;for(let{arm:n,elbow:r,hand:i,s:a}of D){let o=a<0?t:0;n.rotation.set(-.065+Math.sin(1.8*e+a)*.06-o*1.17,-a*(.141-.13*o),-a*(.074+.248*o),`XYZ`),r.rotation.set(-.189-.1*Math.sin(e+a)-o*.392,-a*(.142-.13*o),-a*.04),i.rotation.set(.099-o*.12,-a*.14,.12*a*l)}}return{g:o,animate:N,skull:C,limbs:D,iris:A}}function E(e,t){let n=w.clone(),a={value:0},o={value:1};n.onBeforeCompile=e=>{e.uniforms.danceAt=a,e.uniforms.danceGain=o,e.vertexShader=`uniform float danceAt,danceGain;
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
   `)};let s=t?28:13,l=new c(b,n,s);l.frustumCulled=!1,e.add(l);let u=m(169),d=new r;for(let e=0;e<s;e++){let t=.74+.48*u(),n=(e%2?1:-1)*(3.1+u()*8.6),r=-4.5+u()*18.7;d.scale.set(t*(.88+.264*u()),t,t),d.position.set(n,.94*t,r),d.rotation.y=Math.atan2(-n,-9-r),d.updateMatrix(),l.setMatrixAt(e,d.matrix),l.setColorAt(e,new i().setHSL(.04+u()*.63,.21,.56+u()*.29))}return(e,t)=>{a.value=e*2*Math.PI*170/60,o.value=t?.085:1}}return{actor:T,dancers:E}}export{y as t};