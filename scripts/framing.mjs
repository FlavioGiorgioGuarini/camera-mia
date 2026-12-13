import {strict as assert} from 'node:assert'
import {PerspectiveCamera, Vector3} from 'three'
import {composition} from '../src/lib/framing.ts'
import {studioOcclusion} from '../src/lib/plaster.ts'

const sizes=[[320,568],[360,640],[393,703],[393,852],[440,956],[568,320],[640,640],[768,1024],
 [852,393],[1024,768],[1050,760],[1280,720],[1366,768],[1440,900],[1920,800],[1920,1080],[2560,1440]]
for(const [w,h] of sizes){
 const {back,eye,aim,offset,fov,mount:[x,y,z]}=composition(w,h)
 const camera=new PerspectiveCamera(fov,w/h,.012,16)
 camera.position.set(back,eye,-.022)
 camera.lookAt(1.6,aim,offset)
 camera.updateMatrixWorld()
 function screen(a,b,c){
  const p=new Vector3(a,b,c).project(camera)
  assert(p.z>0&&p.z<1)
  return [w*(1+p.x)/2,h*(1-p.y)/2]
 }
 const [,mic]=screen(1.63,.88,0)
 assert(mic>=76,w+'px microphone behind navigation at '+mic)
 for(const side of [-1,1]){
  const [corner]=screen(1.21,.04,.76*side)
  assert(corner>0&&corner<w,w+'px cropped workbench')
  for(const edge of [-1,1]){
   const [u,v]=screen(x-.056,y+.207*side,z+.385*edge)
   assert(u>=4&&u<=w-4&&v>72&&v<h-72,w+'px obscured sponsor at '+u+','+v)
  }
 }
}
const shade=studioOcclusion(256)
assert.equal(shade.image.data.length,256*192)
assert.equal(shade.image.data[0],255)
assert(shade.image.data.some(x=>x<80))
shade.dispose()
console.log('PASS · workbench, microphone and sponsor fit '+sizes.length+' frames · wall occlusion')

import {edition} from '../src/lib/edition.ts'
for(let i=0;i<1800;i++){
 const clock=i/60
 for(const reduced of [true,false]){
  assert.deepEqual(edition(clock,reduced,true),{open:0,disc:1})
 }
 assert.deepEqual(edition(clock,true,false),{open:0,disc:0})
 const state=edition(clock,false,false)
 for(const k of ['open','disc']){
  assert(state[k]>=0&&state[k]<=1)
  assert(Math.abs(state[k]-edition(clock+14,false,false)[k])<1e-8)
  assert(Math.abs(state[k]-edition(clock+1/60,false,false)[k])<.025)
 }
 if(state.disc>.8)assert(state.open>.97)
}
assert.equal(edition(8,false,false).disc,1)
console.log('PASS · stationary sponsor copy, record timing and personalized override')
