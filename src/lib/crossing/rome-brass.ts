import * as T from 'three'

// No GPU or decoded texture data until the elevator is assembled.
export function brass():T.MeshStandardMaterial{
 // Generated fields from scripts/materials/rome-brass.ptex
 const metalness=0.84
 const pixels=atob('xaBwW4T/2LaFTo7+48WVRoT/4cKSSHf/0rB+Unv/2LeFToX/3b2LSn//17WET37/2biHTX//1bSCUIH/3LyKS4L/2rmHTH//27qITID/2rmITIL/4cGRSH//2biHTXn/1LKAUYL/37+OSYX/3r+OSX//3b2MSnr/07GAUXz/17WET3//0q9+UoD/2LeFToP/2biGTYT/4cKSSIH/3LyKS3r/1rSCT3j/zap5VX7/0q9+Uon/4cKSSIP/2LeFTnn/1LKBUYD/2LeGTYn/6MqcRIP/37+PSXf/17WET3j/0K18U4D/2LeGTof/4MGRSH7/1LKBUH3/2rmITIb/48SVR4X/5siZRXb/z6x7VHT+zap5VYX/27qITIv+5siZRYL/4MGRSHP+y6h3Vnn/0rB+Uon/37+OSYb/4MCQSXj/0K18U3v/17WET4f/4MGQSIX/48SUR3f/z6x7VHn/1LKBUIX/2rmITIL/2beGTX7/1rWDT33/1LKBUIj/58qbRIr/6s2gQnv/3b2MSnD+yqd2V3v/07GAUYf/27qITIP/27qITID/3LuKS4D/27qITIH/3r6NSoD/27qITH7/2rmHTH3/1bOCUID/2rmITH//07GAUXz/07GAUX//07GAUYX/37+OSYP/2rmHTHr/07B/UYD/2rmHTIT/3LyLS4L/38CPSYD/3b2LSn7/3b2LSnv/1LOBUHr/0rB/Un3/0K18U4T/3byLS4z+68+iQYH/38CPSXX/1rSDT3z/2LaFToX/4sOTR3//1rSDT3X/zap5Vnz/zqt6VYf/3byLS4z+6c2fQ37/2rmHTHf/2LaFToH/3byLS4L/3byLS3j/zap5Vnn/0K18VIj/38CPSYv/58mbRHn/0rB/UnP+zap5VYP/2biGTYv+5smaRIb/5siZRXb/0rB+Unj/17aETob/38CPSYP/37+OSXf/zqt6VXn/0a9+Uof/3r6NSob/37+OSYD/37+OSX3/2biGTYH/4cOTSIH/3LyKS3f/z617VHX/')
 // End generated fields
 const rows=pixels.length/6
 const tint=new Uint8Array(rows*4),satin=new Uint8Array(rows*4),relief=new Uint8Array(rows*4)
 for(let y=0;y<rows;y++){
  const i=6*y
  tint.set([pixels.charCodeAt(i),pixels.charCodeAt(i+1),pixels.charCodeAt(i+2),255],4*y)
  const r=pixels.charCodeAt(i+3)
  satin.set([r,r,r,255],4*y)
  relief.set([128,pixels.charCodeAt(i+4),pixels.charCodeAt(i+5),255],4*y)
 }
 function strip(data:Uint8Array,channel:string){
  const texture=new T.DataTexture(data,1,rows)
  texture.name='Roma · brass · '+channel
  texture.wrapT=T.RepeatWrapping
  texture.repeat.set(1,6)
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  return texture
 }
 const map=strip(tint,'albedo')
 map.colorSpace=T.SRGBColorSpace
 // The cabin owns the material and its three maps. freeCar releases them.
 return new T.MeshStandardMaterial({
  name:'Roma · ottone champagne',map,metalness,roughness:1,
  roughnessMap:strip(satin,'roughness'),normalMap:strip(relief,'normal')
 })
}
