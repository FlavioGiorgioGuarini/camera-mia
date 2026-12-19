import { chromium } from 'playwright'
import { readFileSync as read } from 'node:fs'
import ts from 'typescript'
import assert from 'node:assert/strict'

// No hardware, audio output, microphone, permission prompts or network traffic.
const js=ts.transpileModule(read('src/lib/keys-synth.ts','utf8'),{
  compilerOptions:{target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext}
}).outputText
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try {
  const page=await browser.newPage({serviceWorkers:'block'}), errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/*',r=>{
    const url=r.request().url()
    if(url==='http://keys.local/')return r.fulfill({contentType:'text/html',body:'<body></body>'})
    if(url==='http://keys.local/keys-synth.js')return r.fulfill({contentType:'application/javascript',body:js})
    return r.abort()
  })
  await page.goto('http://keys.local/')
  const result=await page.evaluate(async()=>{
    const {keysSynth,keyPresets}=await import('/keys-synth.js')
    const rate=44100
    const base={key:69,velocity:.88,pressure:.1,slide:.5,bend:0,gain:1}
    // Place events on the actual rendering clock, including note-off and panic.
    async function render(seconds,init,events){
      const ctx=new OfflineAudioContext(2,rate*seconds,rate)
      const synth=keysSynth(ctx,ctx.destination)
      init(synth)
      const steps=events.map(([time,act])=>[ctx.suspend(time),act])
      const end=ctx.startRendering()
      for (const [checkpoint,act] of steps) {
        await checkpoint
        act(synth)
        await ctx.resume()
      }
      const out=await end
      synth.dispose()
      const left=out.getChannelData(0), right=out.getChannelData(1)
      let peak=0, side=0
      for (let i=0;i<left.length;i++) {
        peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))
        side+=(left[i]-right[i])**2
      }
      function rms(start,stop) {
        const a=Math.round(start*rate), b=Math.round(stop*rate)
        let sum=0
        for(let i=a;i<b;i++)sum+=left[i]**2+right[i]**2
        return Math.sqrt(sum/(2*(b-a)))
      }
      function magnitude(start,f) {
        const a=Math.round(start*rate), n=Math.round(.1*rate)
        let re=0,im=0
        for(let i=0;i<n;i++) {
          const phase=2*Math.PI*f*i/rate
          re+=left[a+i]*Math.cos(phase)
          im+=left[a+i]*Math.sin(phase)
        }
        return Math.hypot(re,im)*2/n
      }
      return {peak,side:Math.sqrt(side/left.length),rms,magnitude}
    }
    const notes=[]
    for(const [index,name] of keyPresets.entries()) {
      const chord=[45,52,57,60,64,69,72,76]
      const b=await render(4,s=>{
        s.preset(index)
        s.send({type:'on',id:'solo',tone:base})
      },[
        [.27,s=>s.send({type:'change',id:'solo',tone:{...base,bend:12,pressure:.7,slide:.78}})],
        [.56,s=>s.send({type:'off',id:'solo',lift:.44})],
        [.65,s=>chord.forEach(key=>s.send({type:'on',id:String(key),tone:{...base,key}}))],
        [.96,s=>chord.forEach(key=>s.send({type:'off',id:String(key),lift:.71}))]
      ])
      notes.push({name,peak:b.peak,side:b.side,A4:b.magnitude(.125,440),A5:b.magnitude(.36,880),
        chord:b.rms(.8,.95),tail:b.rms(3.75,4)})
    }
    // Both layers must sound, even when A and B have different patches.
    // Check headroom again as both zones reach the shared 20-voice limit.
    const zones=await render(3,s=>{
      s.send({type:'on',id:'a',tone:base,program:0})
      s.send({type:'on',id:'b',tone:{...base,key:62},program:2})
    },[
      [.56,s=>{
        for(let i=0;i<18;i++)s.send({type:'on',id:'z'+i,program:i%2,tone:{...base,key:48+(i>>1),velocity:1}})
      }],
      [1.5,s=>s.panic()]
    ])
    const cc=(s,cc,value)=>s.send({type:'cc',cc,value})
    // Compare the same slow Aurora attack, either held or lifted early.
    // Use identical rendering windows to cancel out detuned partials.
    const attack=lift=>render(.6,s=>{
      s.preset(1)
      cc(s,73,1);cc(s,91,0);cc(s,93,0)
    },[
      [.1,s=>s.send({type:'on',id:'a',tone:base})],
      [.12,s=>{if(lift)s.send({type:'off',id:'a',lift:0})}]
    ])
    const held=await attack(false),tap=await attack(true)
    const early=tap.rms(.2,.26)/held.rms(.2,.26)
    // A pressure/slide gesture must leave the note travelling towards A5.
    // A sudden jump to the destination produces a strong 880 Hz component.
    const high={...base,key:81}
    const glide=await render(.6,s=>{
      cc(s,65,1);cc(s,5,1);cc(s,91,0);cc(s,93,0)
      s.send({type:'on',id:'from',tone:base})
    },[
      [.03,s=>s.send({type:'off',id:'from',lift:0,panic:true})],
      [.1,s=>s.send({type:'on',id:'to',tone:high})],
      [.115,s=>s.send({type:'change',id:'to',tone:{...high,pressure:.62,slide:.72}})]
    ])
    const destination=glide.magnitude(.22,880)/glide.rms(.22,.32)
    const hitTimes=Array.from({length:8},(_,i)=>.1+.75*i)
    const drums=await render(7,s=>{
      for(const cc of [91,93])s.send({type:'cc',cc,value:0})
    },[
      ...hitTimes.map((time,i)=>[time,s=>{
        const id='pad'+i
        s.send({type:'on',id,tone:{...base,key:36+i},pad:i+1})
        s.send({type:'off',id,lift:0})
      }]),
      [6.1,s=>s.send({type:'on',id:'held',tone:base})],
      [6.4,s=>s.panic()]
    ])
    return {notes,early,destination,zones:{a:zones.magnitude(.15,440),b:zones.magnitude(.15,293.665),peak:zones.peak,tail:zones.rms(2.6,3)},
      pads:hitTimes.map(t=>drums.rms(t,t+.12)),drumPeak:drums.peak,
      before:drums.rms(6.15,6.35),after:drums.rms(6.6,7)}
  })
  assert.deepEqual(errors,[])
  assert.equal(result.notes.length,4)
  for(const n of result.notes) {
    console.log('synth',n.name,'peak',n.peak.toFixed(3),'chord RMS',n.chord.toFixed(3),'tail RMS',n.tail.toExponential(2))
    assert(n.peak>.015 && n.peak<.99,n.name+' peak')
    assert(n.side>1e-5,n.name+' missing stereo image')
    assert(n.A4>.0005 && n.A5>.0005,n.name+' pitch/bend')
    assert(n.chord>.005 && n.tail<.0001,n.name+' chord/release')
  }
  assert.equal(result.pads.length,8)
  console.log('Expression · short / held RMS',result.early,'A5 magnitude / glide RMS',result.destination)
  assert(result.early>.025&&result.early<.25,'attack continued after key release or was muted')
  assert(result.destination<.13,'portamento jumped on expression')
  console.log('LX88+ · zones A/B, peak and panic',result.zones)
  assert(result.zones.a>.0005&&result.zones.b>.0005,'silent timbre')
  assert(result.zones.peak<.99&&result.zones.tail<1e-5,'two timbres, 20 voices, panic')
  assert(result.pads.every(r=>r>.005),'missing percussion')
  assert(result.drumPeak<.99,'percussion clipping')
  assert(result.before>.005 && result.after<1e-5,'panic')
  console.log('PASS · stereo OfflineAudioContext · A4→A5, chords, release, pads, panic · drum peak',result.drumPeak.toFixed(3))
} finally {
  await browser.close()
}
