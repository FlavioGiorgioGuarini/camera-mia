import * as T from 'three'

// Maps are local to the chapter. Both environments use the same texture
// objects and metres-based UVs, so entering the car needs no second upload.
export function surfaces(high:boolean,base:string){
  const loader=new T.TextureLoader()
  const pending:Promise<T.Texture>[]=[],owned:T.Texture[]=[]
  function texture(tile:string,layer:string){
    const src=base+'grove/'+tile+'-'+layer+(high?'':'-s')+'.webp'
    let resolve!:(t:T.Texture)=>void,reject!:(err:Error)=>void
    pending.push(new Promise<T.Texture>((ok,fail)=>{resolve=ok;reject=fail}))
    const failed=()=>reject(new Error('Missing grove texture '+tile+'/'+layer))
    let closed=false
    const tex=loader.load(src,async (loaded:T.Texture<HTMLImageElement|ImageBitmap>)=>{
      const image=loaded.image
      if(!closed&&image&&typeof createImageBitmap==='function'){
        try{
          const bitmap=await createImageBitmap(image,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})
          if(closed)bitmap.close()
          else{
            loaded.flipY=false
            loaded.image=bitmap
            loaded.needsUpdate=true
          }
        }catch{/* Fall back to the original HTML image on older browsers. */}
      }
      resolve(loaded)
    },undefined,failed)
    owned.push(tex)
    tex.addEventListener('dispose',()=>{
      closed=true
      if(typeof ImageBitmap!=='undefined'&&tex.image instanceof ImageBitmap)tex.image.close()
    })
    if(layer==='albedo')tex.colorSpace=T.SRGBColorSpace
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.anisotropy=high?8:2
    return tex
  }
  function pbr(tile:string,roughness:number,depth:number,repeatY=1){
    const map=texture(tile,'albedo'),normalMap=texture(tile,'normal'),roughnessMap=texture(tile,'roughness')
    for(const tex of [map,normalMap,roughnessMap])tex.repeat.y=repeatY
    return new T.MeshStandardMaterial({map,normalMap,roughnessMap,normalScale:new T.Vector2(depth,depth),roughness})
  }
  const pine=pbr('pine',.82,.81,9)
  const earth=pbr('needles',.93,.7)
  earth.vertexColors=true
  const road=pbr('tarmac',.66,.47)
  // Packed occlusion / roughness / metalness. Follow local beam axes so a
  // five-metre guardrail doesn't stretch the finish of a small mounting plate.
  const steel=pbr('steel',.89,.94)
  steel.metalnessMap=steel.roughnessMap
  steel.metalness=.84
  steel.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_INSTANCING
        vec3 metre = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vec2 face = abs(normal.x)>.5 ? metre.zy : (abs(normal.y)>.5 ? metre.xz : metre.xy);
        vec2 plateUV = uv * face * 1.53 + fract(instanceMatrix[3].xz * .317);
        vMapUv = plateUV;
        vNormalMapUv = plateUV;
        vRoughnessMapUv = plateUV;
        vMetalnessMapUv = plateUV;
      #endif
    `)
  }
  road.color.setRGB(.71,.85,1.08)
  // Thin wet areas in the wheel tracks reflect each of the overhead lamps.
  // World axes here are also local axes of the horizontal plane after rotation.
  road.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 lanePos;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n lanePos = position;')
    shader.fragmentShader='varying vec3 lanePos;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        float mark = abs(abs(abs(lanePos.x) - 2.13) - .81);
        float grooves = 1.-smoothstep(.055,.4,mark);
        float puddle = smoothstep(.16,.88,.4+.29*sin(lanePos.z*1.72+sin(lanePos.x*3.1))+
          .24*sin(lanePos.z*.38+lanePos.x*2.7)+.15*sin(lanePos.z*5.7-lanePos.x*3.8)+.22*grooves);
        roughnessFactor = mix(roughnessFactor, .31, puddle);
        diffuseColor.rgb *= 1.-.33*puddle-.11*grooves;
      `)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        vec3 eye = normalize(cameraPosition - lanePos - vec3(0.,.045,0.));
        vec3 ripple = inverseTransformDirection(normal,viewMatrix);
        vec3 ray = reflect(-eye, normalize(mix(ripple,vec3(0.,1.,0.),.65)));
        float along = floor((lanePos.z + 10.)*.05)*20.;
        float glimmer = 0.;
        for(int i=-1;i<=1;i++){
          vec3 toBulb = vec3(-2.51,7.735,along+float(i)*20.)-lanePos;
          float d = max(dot(ray,normalize(toBulb)),0.);
          glimmer += pow(d,64.)*.38+pow(d,365.)*.56;
        }
        totalEmissiveRadiance += vec3(.51,.28,.105)*glimmer*(.08+.68*puddle);
        totalEmissiveRadiance += vec3(.014,.029,.035)*pow(1.-clamp(eye.y,0.,1.),4.)*(.25+.75*puddle);
      `)
  }
  // Only for cancelled or failed preparations. After adoption the scene
  // owns all maps, including the bitmap close handlers above.
  return {pine,earth,road,steel,ready:Promise.all(pending),discard(){
    for(const tex of owned)tex.dispose()
    pine.dispose();earth.dispose();road.dispose();steel.dispose()
  }}
}
export type Surfaces=ReturnType<typeof surfaces>
