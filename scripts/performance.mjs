import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {expression,faceFile,validatedTrack,intensity} from '../src/lib/crossing/performance.ts'
import takes from '../src/lib/crossing/takes.json' with {type:'json'}

const roles={tongue:'visitor',reply:'visitor',third:'visitor',pineal:'visitor',gift:'dj',
 first:'prism',afterFirst:'prism',second:'smoke',afterSecond:'smoke',save:'greyA',home:'greyB'}
assert.deepEqual(validatedTrack({id:'invalid',gift:[[32,'R']],save:[[55,'A'],[12,'C']],tongue:[[0,'length']]}),{})
assert.deepEqual(validatedTrack(null),{})
const demo={reply:[[0,'X'],[85,'C'],[155,'A'],[234,'F'],[386,'X']]}
const at=ms=>expression(demo,'reply','visitor',ms,1)
assert.equal(at(0).open,0)
assert(at(58).open>0&&at(58).open<at(85).open)
assert.equal(at(155).open,0)
assert(at(270).round>.9)
assert.equal(at(510).open,0)
assert.equal(expression(demo,'reply','prism',90,1),undefined)
assert.equal(expression(demo,'open','visitor',90,1),undefined)
assert.equal(intensity({sampleRate:24000,getChannelData:()=>new Float32Array(24000)},.5),0)

let count=0
for(const lang of [...Object.keys(takes),'alien'])for(let chapter=0;chapter<=8;chapter++){
 const sheet=faceFile(chapter,lang,lang!=='alien')
 if(!sheet){assert(chapter!==6&&(lang==='alien'||chapter!==7));continue}
 const bytes=readFileSync('public/crossing/faces/'+sheet+'.json')
 assert(bytes.length<11000)
 const data=validatedTrack(JSON.parse(bytes))
 const expected=lang==='alien'?['tongue']:Object.keys(roles).filter(k=>roles[k].startsWith('grey')===(chapter===7))
 assert.deepEqual(Object.keys(data).sort(),expected.sort())
 for(const key of expected){
  count++
  const cues=data[key]
  const end=lang==='alien'?3762:1000*(takes[lang][key]?.[1]??3.75)
  assert(cues.at(-1)[0]<=end+10)
  assert(cues.some(([,s])=>'CDEF'.includes(s)))
  for(let t=0;t<end;t+=13){
   const f=expression(data,key,roles[key],t,.8)
   if(f)assert(f.open>=0&&f.open<=1&&Math.abs(f.round)<=1)
  }
 }
}
assert.equal(count,56)
console.log('PASS · 56 timed performances, chapter scoping, silence, interpolation and speaker isolation')
