import * as T from 'three'

// In the coordinates (x, z - 36/64 x) a ray from the directional light
// in orbit.sky travels along one row, falling 45/64 m per metre east.
// Cover the pedestrian route, plus the blocks casting shadows onto it.
const left=-144, back=-144, width=448, depth=864, slope=36/64, fall=45/64
const byX=(a:number,b:number)=>a-b

export class BariLight{
  scale:number
  w:number
  h:number
  cells:Uint8Array
  constructor(high:boolean){
    this.scale=high?2:1
    this.w=width*this.scale
    this.h=depth*this.scale
    this.cells=new Uint8Array(this.w*this.h)
  }
  // Even-odd scan conversion also handles concave, overlapping buildings.
  block(footprint:T.Vector2[],height:number){
    const k=this.scale,value=Math.min(255,Math.round(height*4))
    const p=footprint.map(v=>({x:(v.x-left)*k,y:(v.y-v.x*slope-back)*k}))
    let lo=this.h,hi=0
    for(const v of p){lo=Math.min(lo,v.y);hi=Math.max(hi,v.y)}
    const hits:number[]=[]
    for(let j=Math.max(0,Math.ceil(lo-.5));j<Math.min(this.h,hi-.5);j++){
      const y=j+.5
      hits.length=0
      for(let i=0;i<p.length;i++){
        const a=p[i],b=p[(i+1)%p.length]
        if((a.y>y)!==(b.y>y))hits.push(a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y))
      }
      hits.sort(byX)
      for(let i=1;i<hits.length;i+=2){
        const end=Math.min(this.w,hits[i]-.5)
        for(let x=Math.max(0,Math.ceil(hits[i-1]-.5));x<end;x++){
          const index=j*this.w+x
          if(this.cells[index]<value)this.cells[index]=value
        }
      }
    }
  }
  bake(){
    const {w,h,cells}=this,step=4*fall/this.scale
    for(let j=0;j<h;j++){
      let skyline=0
      for(let i=j*w;i<(j+1)*w;i++){
        const top=cells[i]
        // Store the upstream horizon before inserting this wall, otherwise
        // narrow sun-facing façades can appear to shadow themselves.
        cells[i]=Math.round(skyline)
        skyline=Math.max(0,Math.max(skyline,top)-step)
      }
    }
    const map=new T.DataTexture(cells,w,h,T.RedFormat)
    map.name='Bari · luce radente'
    map.generateMipmaps=true
    map.minFilter=T.LinearMipmapLinearFilter
    map.magFilter=T.LinearFilter
    map.needsUpdate=true
    return map
  }
}

// Reuse the standard AO sampler and material lifetime. Keep emissive signs
// and lit interiors independent of the sun. No frame updates or shadow pass.
export function lightStreet(material:T.MeshStandardMaterial,map:T.DataTexture){
  const before=material.onBeforeCompile,key=material.customProgramCacheKey()
  material.aoMap=map
  material.customProgramCacheKey=()=>key+'-bari-sun'
  material.onBeforeCompile=(s,renderer)=>{
    before.call(material,s,renderer)
    s.vertexShader='varying vec3 vStreet;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 streetPoint=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        streetPoint=instanceMatrix*streetPoint;
      #endif
      vStreet=(modelMatrix*streetPoint).xyz;`)
    s.fragmentShader='varying vec3 vStreet;\n'+s.fragmentShader.replace('#include <aomap_fragment>',`
      vec2 atSun=(vec2(vStreet.x,vStreet.z-vStreet.x*${slope})-vec2(${left}.,${back}.))/vec2(${width}.,${depth}.);
      vec2 border=min(atSun,1.-atSun);
      float skyline=texture2D(aoMap,atSun).r*63.75;
      float shade=smoothstep(.15,1.42,skyline-vStreet.y)*smoothstep(.0,.034,min(border.x,border.y));
      reflectedLight.directDiffuse*=1.-.91*shade;
      reflectedLight.directSpecular*=1.-.96*shade;
      reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.69,.81,.97),shade);`)
  }
}
