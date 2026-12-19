import assert from 'node:assert/strict'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'
import {pit} from '../src/lib/crossing/theatre-instruments.ts'
import {contact} from '../src/lib/crossing/theatre-ornaments.ts'

// Sample the actual contact map and the two shadow fields at floor level.
// Use the same first-row grid before and after the projected layer.
function coverage(shade,projected){
 const flags=shade.geometry.attributes.receiver
 const spots=[],m=new T.Matrix4(),p=new T.Vector3()
 const {data,width}=shade.material.map.image
 for(let i=0;i<shade.count;i++){
  shade.getMatrixAt(i,m)
  if(!flags.getX(i)&&m.elements[13]<pit+.01)spots.push(m.clone().invert())
 }
 let samples=0,before=0,after=0
 for(let i=0;i<90;i++)for(let j=0;j<32;j++){
  const x=-.837+.08*i,z=-16.1+.08*j
  if(Math.abs(x)<.54&&Math.abs(z+14.35)<.49)continue
  let light=1
  for(const inv of spots){
   p.set(x,pit,z).applyMatrix4(inv)
   if(Math.max(Math.abs(p.x),Math.abs(p.z))>=.5)continue
   const u=Math.floor((p.x+.5)*width),v=Math.floor((.5-p.z)*width)
   light*=1-data[(v*width+u)*4+3]/255
  }
  before+=Number(light<.85)
  after+=Number(light*(1-projected(x,z)/255)<.85)
  samples++
 }
 assert(after>before*1.5&&after<.72*samples)
 return {before,after,samples}
}

for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
 const shade=scene.getObjectByName('Ombra di contatto'),material=shade.material
 const shader={...T.ShaderLib.basic,uniforms:{}}
 const field=material.alphaMap,flags=shade.geometry.attributes.receiver
 assert(field.isDataTexture&&field.format===T.RGFormat)
 const {data,width:w,height:h}=field.image
 assert.equal(data.byteLength,high?327680:81920)
 assert.equal(contact(scene).alphaMap,null,'the audience must retain its own contact map')
 assert.equal(flags.array.filter(v=>v>0).length,5)
 material.onBeforeCompile(shader)
 assert(shader.fragmentShader.includes('texture2D(alphaMap'))
 assert(!shader.fragmentShader.includes('#include <alphamap_fragment>'))
 const occupied=shader.uniforms.occupied
 const sample=(x,z)=>{
  const k=2*(Math.floor((z+21)*h/10)*w+Math.floor((x+8)*w/16))
  return Math.max(data[k],data[k+1]*occupied.value)
 }
 function pose(t,phase,cast){
  render(t,phase,t,cast);material.onBeforeRender()
  assert.equal(occupied.value,Number(cast))
  assert.equal(shade.count,cast?290:177)
  assert(sample(0,-14.95)>70,'rostrum floats')
  assert(sample(-2.2,-15.4)>65,'missing piano shadow')
  assert(sample(0,-13.18)===0,'spillage on the apron')
  assert.equal(sample(.16,-12.18)>60,cast,'conductor on the separate upper surface')
  assert.equal(sample(.85,-15.26)>55,cast,'conductor cast across floor')
 }
 pose(4.17,'concert',true)
 const stats=coverage(shade,sample)
 const version=field.version,matrices=shade.instanceMatrix.array.slice()
 const stage=scene.getObjectByName('Orchestra · D A E F')
 const decks=stage.children.filter(o=>o.isMesh&&!o.isInstancedMesh)
 const ray=new T.Raycaster(),p=new T.Vector3(),down=new T.Vector3(0,-1,0),m=new T.Matrix4()
 scene.updateMatrixWorld(true)
 for(let i=0;i<shade.count;i++)if(flags.getX(i)>0){
  shade.getMatrixAt(i,m)
  for(const x of [-.499,0,.499])for(const z of [-.496,0,.496]){
   p.set(x,0,z).applyMatrix4(m)
   ray.set(p,down)
   const gap=ray.intersectObjects(decks,false)[0]?.distance??p.y-pit
   assert(Math.abs(gap-.0025)<.00001,'unsupported receiver')
  }
 }
 pose(8,'incident',true)
 pose(0,'tour',false)
 pose(2,'tour',false)
 pose(5.93,'concert',true)
 assert.equal(field.version,version)
 assert.deepEqual(shade.instanceMatrix.array,matrices)
 console.log('PASS · board projections, 5 receivers, occupied/empty, stable buffers',{high,reduced,...stats})
}
