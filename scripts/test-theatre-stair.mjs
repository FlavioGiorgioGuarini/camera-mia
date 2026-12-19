import assert from 'node:assert/strict'
import * as T from 'three'
import {foyer} from '../src/lib/crossing/theatre-foyer.ts'
import {floor} from '../src/lib/crossing/theatre-map.ts'

const ray=new T.Raycaster(),up=new T.Vector3(0,1,0),down=up.clone().negate()
for(const high of [false,true]){
 const scene=new T.Scene()
 foyer(scene,high);scene.updateMatrixWorld(true)
 const lobby=scene.getObjectByName('IX · Foyer')
 const steps=lobby.children.find(b=>b.geometry.name==='IX · Scalone')
 assert.equal(steps.count,14)
 const triangles=lobby.children.reduce((sum,b)=>sum+b.count*(b.geometry.index?.count??b.geometry.attributes.position.count)/3,0)
 assert(lobby.children.length<=(high?24:22))
 assert(triangles<(high?154550:78182))
 let error=0,height=Infinity,samples=0
 for(const sign of [-1,1])for(let level=0;level<7;level++){
  for(let i=0;i<18;i++)for(const dz of [.12,.5,.92])for(const offset of [-1.12,0,1.12]){
   const x=sign*6+offset,z=19.5+sign*((i+dz)*7/18-3.5)
   const h=(level+(i+dz)/18)*3
   const walk=floor(x,z,h)
   assert(Math.abs(walk-h)<1e-6)
   const eye=new T.Vector3(x,walk+.14,z)
   ray.set(eye,down);ray.far=.26
   const foot=ray.intersectObject(steps,false)[0]
   assert(foot)
   assert(Math.abs(foot.point.y-3*level-(i+.5)/6)<1e-5)
   error=Math.max(error,Math.abs(foot.point.y-walk))
   ray.set(eye,up);ray.far=3
   const roof=ray.intersectObject(steps,false)[0]
   if(level<6){
    assert(roof)
    height=Math.min(height,roof.point.y-foot.point.y)
   }else assert(!roof)
   samples++
  }
 }
 assert(error<.084&&height>2.66)
 console.log('PASS · foyer', {high,triangles,batches:lobby.children.length,samples,error,height})
}
