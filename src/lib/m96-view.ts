import * as T from 'three'
import {frame} from './m96-layout.ts'
import type {Board} from './m96-model.ts'

// Same switch buffers, texture atlas and WebGL context as the room.
// The keyboard itself never leaves its drawer.
export function keyboardView(renderer:T.WebGLRenderer,board:Board){
 const stage=new T.Scene(),copy=board.root.clone()
 const {w,h,angle}=frame
 const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.01,2)
 camera.position.set(0,Math.cos(angle),Math.sin(angle));camera.lookAt(0,0,0)
 const dial=copy.getObjectByName(board.dial.name)!
 // Cloning an InstancedMesh also copies its buffers. Reuse the live attributes
 // without uploading another set of 94 matrices on every switch movement.
 for(const mesh of [board.keys,board.glow]){
  const other=copy.getObjectByName(mesh.name) as T.InstancedMesh
  other.instanceMatrix=mesh.instanceMatrix;other.instanceColor=mesh.instanceColor
 }
 const key=new T.DirectionalLight(0xffefd9,2.1),rim=new T.DirectionalLight(0x87a5f4,1.8)
 key.position.set(-.3,1,.48);rim.position.set(.5,.4,-1)
 stage.add(copy,key,rim,new T.HemisphereLight(0xffffff,0x263346,1.1))
 stage.background=new T.Color(0x0d1117);stage.environmentIntensity=.22
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})!
 canvas.width=1600;canvas.height=656;canvas.setAttribute('aria-hidden','true')
 const viewport=new T.Vector4(),scissor=new T.Vector4()
 let last=-1
 function draw(_dt:number,env:T.Texture|null){
  if(last===board.version()&&stage.environment===env)return
  stage.environment=env
  dial.rotation.y=board.dial.rotation.y
  const gl=renderer.domElement,r=renderer.getPixelRatio()
  const width=Math.min(gl.width,Math.floor(gl.height*w/h),1600),height=Math.floor(width*h/w)
  if(!width||!height)return
  renderer.getViewport(viewport);renderer.getScissor(scissor)
  const test=renderer.getScissorTest()
  try{
   renderer.setViewport(0,0,width/r,height/r);renderer.setScissor(0,0,width/r,height/r)
   renderer.setScissorTest(true);renderer.render(stage,camera)
   ctx.drawImage(gl,0,gl.height-height,width,height,0,0,canvas.width,canvas.height)
   last=board.version()
  }finally{renderer.setScissorTest(test);renderer.setScissor(scissor);renderer.setViewport(viewport)}
 }
 return {board,canvas,draw}
}
