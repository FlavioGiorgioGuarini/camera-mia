import assert from 'node:assert/strict'
import {localVoiceFor} from '../src/lib/crossing/local-voice.ts'

function engine(initial=[]){
 let voices=initial
 const listeners=new Set()
 return {
  getVoices:()=>voices,
  addEventListener:(name,fn)=>{if(name==='voiceschanged')listeners.add(fn)},
  removeEventListener:(name,fn)=>{if(name==='voiceschanged')listeners.delete(fn)},
  publish(next){voices=next;for(const fn of [...listeners])fn()},
  listeners
 }
}

const japanese={lang:'ja-JP',localService:true}
assert.equal(await localVoiceFor(undefined,'ja'),undefined)
assert.equal(await localVoiceFor(engine([japanese]),'ja'),japanese)
const brazilian={lang:'pt-BR',localService:true}
assert.equal(await localVoiceFor(engine([{lang:'pt-PT',localService:true},brazilian]),'pt-BR'),brazilian)
assert.equal(await localVoiceFor(engine([{lang:'fr-FR',localService:false}]),'fr',1),undefined)

const late=engine([])
const pending=localVoiceFor(late,'ar',100)
setTimeout(()=>late.publish([{lang:'ar-001',localService:true}]),5)
assert.equal((await pending)?.lang,'ar-001')
assert.equal(late.listeners.size,0)

const absent=engine([])
assert.equal(await localVoiceFor(absent,'sw',5),undefined)
assert.equal(absent.listeners.size,0)
absent.publish([{lang:'sw-KE',localService:true}])
assert.equal((await localVoiceFor(absent,'sw'))?.lang,'sw-KE')

const controller=new AbortController(),cancelled=engine([])
const waiting=localVoiceFor(cancelled,'pl',100,controller.signal)
cancelled.getVoices=()=>[{lang:'pl-PL',localService:true}]
controller.abort()
assert.equal(await waiting,undefined)
assert.equal(cancelled.listeners.size,0)
assert.equal(await localVoiceFor(cancelled,'pl',10,controller.signal),undefined)
console.log('PASS · absent engine, regional match, delayed voice, next lookup after timeout, cancellation race')
