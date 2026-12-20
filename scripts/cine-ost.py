"""DOMAIN XVII · original score and offline stereo synthesis © Flavio Giorgio Guarini.

Run scripts/cm exec python3 scripts/cine-ost.py [track numbers] from the repo.
Needs numpy and ffmpeg with libmp3lame. No input audio, plugins or network.
Each cue is 24 bars. Time, delay taps and edits use the same 96 beat grid.
"""
import os
for var in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','VECLIB_MAXIMUM_THREADS','MKL_NUM_THREADS'):
    os.environ[var]='1'
from pathlib import Path
import math, re, subprocess, sys
from functools import lru_cache
import numpy as np

RATE=44100
TAU=math.tau
CREDIT='Flavio Giorgio Guarini'
DEST=Path('public/audio/cine-xvii')

# Trial, tempo, bass MIDI, lead instrument, kick, drums, bass attacks,
# four two-bar harmonic moves, two bars of melody (sixteenth:semitone:gate).
# The controllore's four movements share C–D♭–G♭–F, in diminution by IV.
SCORE=[
 ('CENSOR',158,31,'brass',0,1,'236abe', (0,-1,0,3),
  '0:12:5 6:13:2 10:12:2 14:6:2 17:7:5 24:6:2 27:3:4'),
 ('METRON',162,29,'piston',1,0,'26ae', (0,0,1,-2),
  '0:0:2 3:12:2 6:7:2 8:6:1 10:7:1 12:1:3 16:0:2 19:12:2 22:13:2 24:7:3 30:1:1'),
 ('LIBRA',154,33,'glass',2,3,'358ade', (0,3,-2,1),
  '2:19:4 6:15:4 10:12:4 15:10:2 18:13:6 26:7:2 29:6:2'),
 ('ECHO',166,28,'choir',3,4,'2679be', (0,1,5,3),
  '0:7:7 8:6:3 12:10:3 16:3:6 21:7:2 24:6:5 30:1:2'),
 ('CLAVIS',160,32,'keys',4,2,'256ade', (0,-2,-1,-5),
  '0:24:2 2:19:2 5:18:2 8:12:3 12:15:2 15:18:3 18:19:3 23:12:2 26:13:2 30:7:2'),
 ('ABYSSUS',152,29,'horn',5,5,'369e', (0,-1,-3,2),
  '0:0:13 14:3:3 18:1:7 26:6:5'),
 ('SOL NIGER',164,30,'wire',2,2,'23679ace', (0,1,3,-2),
  '1:12:2 4:13:2 7:18:3 10:15:2 13:21:2 16:19:4 22:18:3 25:15:2 28:13:4'),
 ('TEMPUS',168,34,'clock',1,3,'257abe', (0,-5,-3,-1),
  '0:12:2 3:7:2 6:13:2 9:6:2 12:15:2 15:7:2 18:18:2 21:6:2 24:19:2 26:15:2 28:13:2 30:7:2'),
 ('VIGIL',160,31,'scanner',3,5,'25aef', (0,6,1,0),
  '0:6:6 7:7:1 9:12:4 14:13:2 16:6:4 22:0:4 28:1:3'),
 ('VOTUM',162,32,'organ',4,1,'2569ace', (0,3,1,-2),
  '2:7:3 6:6:3 10:3:3 14:1:3 18:3:3 22:6:3 26:7:5'),
 ('NORMA',170,30,'piston',0,4,'1367abef', (0,1,-2,-1),
  '0:0:2 2:6:1 5:1:1 8:6:3 12:13:2 16:12:2 18:6:1 21:7:1 24:13:3 28:19:2'),
 ('MUTUS',164,28,'choir',5,2,'267ae', (0,5,3,1),
  '0:15:6 7:13:2 12:12:4 20:10:5 26:7:3 29:6:3'),
 ('FUMUS',168,33,'brass',3,3,'23567abe', (0,-3,1,-2),
  '0:0:4 5:1:2 8:3:3 13:6:4 19:7:3 24:12:2 27:6:2 30:3:2'),
 ('SITIS',166,30,'acid',4,5,'2369ade', (0,1,5,-2),
  '0:7:3 3:12:2 6:13:2 8:15:3 11:10:1 13:7:2 16:6:1 18:7:1 21:0:3 24:1:4 29:6:2'),
 ('FORFEX',172,32,'wire',1,0,'25679abde', (0,-1,-4,-1),
  '0:12:2 3:12:1 5:13:3 9:7:2 12:18:3 16:19:1 19:18:2 21:13:2 24:12:3 28:6:3'),
 ('PULSUS',174,29,'organ',0,3,'2367abef', (0,3,-1,1),
  '0:0:2 2:12:2 6:1:2 8:13:2 14:6:2 16:0:2 18:12:2 22:10:2 24:7:2 28:6:4'),
 ('ULTIMA LUX',170,31,'glass',5,4,'2569abde', (0,3,-2,1),
  '0:12:4 4:19:4 8:22:3 11:18:3 14:15:4 20:13:5 26:7:2 29:6:3'),
 ('CONTROLLORE I',160,28,'horn',5,5,'26ae', (0,1,0,6),
  '0:0:7 8:1:5 16:6:7 24:5:4 30:1:2'),
 ('CONTROLLORE II',166,28,'scanner',0,1,'23679abe', (0,1,6,5),
  '0:0:4 4:1:4 8:6:4 12:5:3 16:12:4 20:13:4 24:18:4 28:17:3'),
 ('CONTROLLORE III',172,28,'acid',3,0,'23679abdef', (0,6,1,5),
  '0:12:2 3:13:2 6:18:2 9:17:2 12:6:2 15:1:2 18:0:2 21:1:2 24:6:2 27:5:2 30:12:2'),
 ('CONTROLLORE IV',178,28,'brass',1,4,'1235679abdef', (0,1,6,5),
  '0:12:2 2:13:2 4:18:2 6:17:2 8:24:4 12:18:2 14:17:2 16:0:2 18:1:2 20:6:2 22:5:2 24:12:4 28:6:2 30:1:2'),
 ('CORRIDOIO',146,31,'keys',2,5,'26ae', (0,-2,3,-1),
  '0:12:8 10:13:4 16:19:6 22:18:4 28:10:3'),
]

def hz(n): return 440*2**((n-69)/12)
def time(sec): return np.arange(round(sec*RATE),dtype='f')/RATE
def fade(t,on=.002,off=.012):
    return np.minimum(1,t/on)*np.minimum(1,(t[-1]-t)/off)
def sine(p): return np.sin(TAU*p)

def render(number):
    title,bpm,root,lead,k,drums,bass,changes,notes=SCORE[number-1]
    tune=[tuple(map(int,item.split(':'))) for item in notes.split()]
    rnd=np.random.default_rng(18055+number)
    beat=60/bpm
    n=round(96*beat*RATE)
    # Three stereo buses. Kick stays in front of the sidechained room.
    front,room,send=np.zeros((3,n,2),dtype='f')
    def put(bus,at,sample,level,pan=0):
        i=round(at*beat*RATE)%n
        end=min(n-i,len(sample))
        for ch,d in enumerate((-1,1)):
            a=math.sqrt(1+d*pan)*level
            bus[i:i+end,ch]+=sample[:end]*a
            if end<len(sample):bus[:len(sample)-end,ch]+=sample[end:]*a
    def noise(t): return rnd.standard_normal(len(t),dtype='f')
    def grit(t):
        x=noise(t)
        return x-np.roll(x,1)
    def metal(t,f):
        return sum(sine(t*f*r) for r in (1,1.411,2.073,3.271,4.215))*.39

    # Pitch swept skin, midrange knock and an overdriven gated tail.
    t=time(beat*1.04)
    f=hz(root)
    drop=(.032,.017,.041,.025,.014,.036)[k]
    p=t*f+(95-5*k)*drop*(1-np.exp(-t/drop))+.48*(1-np.exp(-t/.0025))
    drive=(2.7,4.1,1.9,3.6,2.35,3.1)[k]
    body=sine(p)+.31*sine(2*p+.08)*np.exp(-8*t)+.18*sine(3*p)*np.exp(-11*t)
    kick=np.tanh(drive*body)*np.exp(-(3.5+k*.19)*t)
    kick+=.58*sine(p*(3+.2*k))*np.exp(-45*t)+.23*grit(t)*np.exp(-190*t)
    kick*=fade(t,.0009,.059)
    rumble=np.tanh(2*sine(t*f+.31*sine(t*f*.5))+.54*sine(2*f*t))
    rumble*=fade(t,.086,.055)*(.65+.25*sine(t/beat*2))
    t=time(.24)
    clap=sum(np.exp(-np.maximum(t-x,0)*90)*(t>x) for x in (0,.011,.019,.027))
    snare=(noise(t)*(.32*clap+.32*np.exp(-18*t))+sine((189+drums*15)*t+.73*(1-np.exp(-85*t)))*np.exp(-26*t))*fade(t)
    t=time(.31)
    alloy=metal(t,1279+k*113)
    hats=[(.51*grit(t)+.36*alloy)*np.exp(-s*t)*fade(t,.0006) for s in (65,15,8)]
    t=time(.39)
    rail=(metal(t,290+number*22)+.38*noise(t))*np.exp(-t*(10+drums*4))*fade(t,.001)
    t=time(beat*2)
    wash=(.41*noise(t)+.27*metal(t,937+number*11))*fade(t,.012,.07)
    crash=wash*np.exp(-5*t)
    inhale=wash*(t/t[-1])**2

    # Each instrument has a different excitation, pitch gesture and decay.
    @lru_cache(maxsize=128)
    def synth(voice,note,steps,accent):
        gate=steps*beat/4
        t=time(gate)
        freq=hz(note)
        p=freq*t
        env=np.exp(-t*(8 if accent else 14))
        attack,release=.007,.035
        if voice=='bass':
            p+=.046*(1-np.exp(-65*t))
            y=np.tanh(1.7*sine(p)+(.35+.09*k)*sine(2*p+.11*sine(p))+.34*env*sine(p*5))
            y*=.62+.38*env
            attack,release=.004,.017
        elif voice=='brass':
            p+=.34*(1-np.exp(-t*16))
            y=np.tanh(1.4*sine(p)+.68*sine(1.012*p)+.74*sine(2*p+.19*env)+.38*sine(3*p))
            y*=.61+.39*env
        elif voice=='piston':
            y=np.tanh(2*sine(p+.38*env*sine(3.13*p))+.44*sine(p*4.01))
            y*=np.exp(-7*t)
            attack=.002
        elif voice=='glass':
            y=(sine(p)+.62*sine(2.69*p)*env+.27*sine(4.31*p))*np.exp(-5*t)
        elif voice=='choir':
            y=0
            for spread in (.989,1,1.008):
                a=p*spread+.014*sine(t*5)
                y+=.38*sine(a)+.21*sine(a*2)+.18*sine(a*round(710/freq))+.13*sine(a*round(1230/freq))
            y=np.tanh(y+.11*noise(t))
            attack=.035
        elif voice=='keys':
            y=(sine(p+.23*env*sine(1.517*p))+.46*sine(2.008*p)+.21*sine(3.02*p))*np.exp(-6*t)
            attack=.0025
        elif voice=='horn':
            y=np.tanh(1.15*sine(p+.095*sine(t*3))+.65*sine(1.494*p)+.65*sine(2.013*p))
            attack,release=.061,.091
        elif voice=='wire':
            y=np.tanh(1.7*sine(p+.14*sine(2.007*p))-.52*sine(.503*p)+.34*sine(5*p)*env)
            y*=.41+.6*env
        elif voice=='clock':
            y=(sine(p)+.5*metal(t,freq*2.15))*np.exp(-14*t)
            attack=.002
        elif voice=='scanner':
            y=np.tanh(1.4*sine(p+.22*sine(1.009*p+.11*sine(8*t)))+.35*sine(3.018*p))
            y*=.69+.31*sine(2*t/beat)
        elif voice=='organ':
            y=np.tanh(.94*sine(p)+.7*sine(1.495*p)+.5*sine(2.01*p)+.32*sine(3*p))
        elif voice=='acid':
            y=np.tanh(1.4*sine(p)+.6*sine(2*p)+.95*sine(3*p-(3+accent)*np.exp(-t*14)))
            y*=.53+.47*env
        else: raise ValueError(voice)
        return y*fade(t,min(attack,gate*.42),min(release,gate*.4))

    # Off-grid drum figures: 4/4 hammer, syncopated march, skips, broken
    # machine, chase and half-time. Cutaways differ in placement and length.
    backbeats=((4,12),(4,11,14),(4,12),(6,12),(4,10,12),(8,))[drums]
    clangs=((3,7,10),(6,9,15),(1,7,10,14),(2,5,8,15),(3,6,13),(3,11))[drums]
    kicks=((0,4,8,12),(0,4,8,12),(0,4,8,12),(0,4,8,12,15),(0,4,8,12),(0,4,8,12))[drums]
    cut=(6,10,14,18)[(number-1)%4]
    swing=(0,.044,.024,.052,.014,.032)[drums]
    for bar in range(24):
        start=bar*4
        scene=bar//4
        harmony=changes[(bar//2+scene//2)%4]
        if bar in (0,8,16,23):harmony=0
        empty=bar==cut or (bar==cut+1 and drums in (2,5))
        build=bar in (7,15,23,cut+1)
        hard=scene in (1,4,5) and not empty
        # The downbeat and first motif are present from the first frame.
        if bar in (0,8,16,cut+2):
            put(front,start,crash,.14)
            put(send,start,rail,.132,.38)
        if build:
            put(room,start+2,inhale,.12)
        if empty:
            put(send,start,crash,.16,-.31)
            put(send,start,synth('horn',root+12+harmony,16,0),.142)
        else:
            for s in kicks:
                if build and s>=12 or s==15 and not bar%2:continue
                if drums==5 and bar%4==3 and s==4:continue
                at=start+s/4
                put(front,at,kick,.65 if s!=15 else .39)
                if s!=15:put(room,at,rumble,.165 if k in (3,5) else .131)
            for s in backbeats:
                put(front,start+s/4,snare,.343 if s%4==0 else .219)
                if s==backbeats[-1]:put(send,start+s/4+.027,snare,.084,-.24)
            for char in bass:
                s=int(char,16)
                if build and s>11:continue
                note=root+harmony
                if s>=13 and bar%2:note+=7 if scene%2 else 1
                if s%4==3 and k in (1,3):note+=12
                put(room,start+s/4+(s%2)*swing,synth('bass',note,1.23 if s%4!=2 else 1.85,s%2),.315 if s%4==2 else .232)
        for s in range(16):
            if empty and s%4!=2:continue
            at=start+s/4+swing*(s%2)
            if s%4==2:
                put(room,at,hats[2 if hard and s==14 else 1],.098 if not empty else .044,.37*(-1)**(s//4))
            elif hard or s%2==1 and scene!=2:
                put(front,at,hats[0],.047*rnd.uniform(.56,1.22),rnd.uniform(-.45,.45))
            if s in clangs and (bar+number+s)%3:
                put(send,at,rail,.128 if hard else .087,.49*(-1)**(s+bar))
            if build and s>=12 and (s%2==0 or hard):
                put(front,at,snare,.108+.028*(s-12),(s-13.5)*.24)
                if s==14:put(front,at,kick[:round(.15*RATE)]*fade(time(.15),.002,.04),.41)

        # A two-bar refrain, inversions, a higher answer and a final stretto.
        for pos,deg,dur in tune:
            if pos//16!=bar%2:continue
            s=pos%16
            if build and s>11:continue
            if empty and s%3:continue
            if scene==2 and (pos//3)%2:continue
            if scene==3:deg=12-deg%12
            if scene==4 and pos>=16:deg+=7 if number%2 else 12
            if scene==5 and bar%4>=2:deg=deg%12+12
            at=start+s/4+swing*(s%2)
            key=root+12+harmony+deg
            accent=int(s%4==0)
            gain=.298+accent*.059
            if lead in ('keys','clock','glass'):gain*=1.24
            if lead in ('wire','brass','organ'):gain*=.92
            put(send,at,synth(lead,key,dur,accent),gain,.261*(-1)**(pos+bar))
            if scene in (1,4) and pos%2==0:
                put(send,at+.5,synth('glass' if number%2 else 'keys',key+7,2,0),.102,.45*(-1)**bar)
            if scene==5 and s<13 and pos%3==0:
                put(send,at+.75,synth('piston',key-12,1,0),.132,-.49)
        if bar%2==0 and (scene in (0,2,3,5) or empty):
            for interval,side in ((0,-.52),(7 if scene%2 else 6,.52)):
                put(send,start,synth('choir' if lead!='choir' else 'horn',root+12+harmony+interval,26,0),.052,side)

    # Circular early reflections and cross-channel tempo throws. Never widen
    # the kick or sub. Circular filtering keeps the final bar's return alive.
    for delay,amp in ((.023,.154),(.041,.124),(.067,.108),(.087,.085),
                      (beat*.75,.28),(beat*1.5,.16),(beat*2.25,.095)):
        shift=round(delay*RATE)
        for ch,d in enumerate((0,197)):
            room[:,ch]+=amp*np.roll(send[:,1-ch],shift+d)
    room+=send
    # Stereo-linked kick ducking recovers before the offbeat.
    pulse=np.arange(n,dtype='d')/(beat*RATE)%1
    room*=np.interp(pulse,[0,.09,.26,.45,.87,1],[.31,.31,.78,1,1,.31]).astype('f')[:,None]
    front+=room
    front-=front.mean(axis=0,dtype='d')
    front=np.tanh(front*1.29)
    edge=round(RATE*.004)
    front[:edge]*=np.linspace(0,1,edge)[:,None]
    front[-edge:]*=np.linspace(1,0,edge)[:,None]
    synth.cache_clear()
    return front

FF=['ffmpeg','-hide_banner','-nostats','-threads','1','-filter_threads','1']
RAW=['-f','f32le','-ar',str(RATE),'-ac','2','-i','-']
METER='ebur128=peak=true:framelog=verbose'
# Narrow the bottom, expand side detail selectively and recover presence after drive.
EQ=('pan=stereo|c0=0.5*c0+0.5*c1|c1=0.5*c0-0.5*c1,highpass=f=138:channels=FR,'
    'pan=stereo|c0=c0+1.66*c1|c1=c0-1.66*c1,highpass=f=25,bass=g=-1.8:f=114,'
    'equalizer=f=1600:t=q:w=0.83:g=2.1,treble=g=0.8:f=5200')

def ff(args,pcm=None):
    run=subprocess.run(FF+args,input=None if pcm is None else memoryview(pcm).cast('B'),capture_output=True)
    log=run.stderr.decode(errors='replace')
    if run.returncode:raise RuntimeError(log[-1200:])
    return run.stdout,log

def measure(log):
    loud=float(re.findall(r'I:\s+(-?[0-9.]+) LUFS',log)[-1])
    peak=float(re.findall(r'Peak:\s+(-?[0-9.]+) dBFS',log)[-1])
    return loud,peak

def bounce(num):
    title,bpm,*_=SCORE[num-1]
    path=DEST/f'{num:02}.mp3'
    master=render(num)
    _,log=ff(RAW+['-af',EQ+','+METER,'-f','null','-'],master)
    loud,peak=measure(log)
    trim=min(-14-loud,-2.8-peak)
    tags={'title':title,'album':'CAMERA MIA · DOMAIN XVII','artist':CREDIT,'composer':CREDIT,
          'copyright':'© '+CREDIT,'track':f'{num}/22','genre':'Industrial Techno','TBPM':str(bpm)}
    meta=[item for key,val in tags.items() for item in ('-metadata',key+'='+val)]
    # A transform encoder may smear the initial attack into the preceding
    # empty frame. Leave three milliseconds of clearance only where needed.
    for guard in ('',',afade=t=in:ss=132:ns=110'):
        ff(RAW+['-af',EQ+guard+f',volume={trim:.3f}dB,afade=t=out:ss={len(master)-424}:ns=420','-threads','1','-c:a','libmp3lame','-b:a','160k',
                '-compression_level','2','-write_xing','1','-id3v2_version','3',*meta,'-y',str(path)],master)
        # Decode the entire exported file. Check gapless length, physical seam,
        # stereo polarity, peak including codec overshoots, and programme loudness.
        raw,log=ff(['-i',str(path),'-af',METER,'-f','f32le','-'])
        stereo=np.frombuffer(raw,'<f4').reshape(-1,2)
        loud,peak=measure(log)
        left,right=stereo.T
        corr=np.mean(left*right)/np.sqrt(np.mean(left**2)*np.mean(right**2))
        peak_pcm=np.max(np.abs(stereo))
        seam=np.max(np.abs(stereo[-1]-stereo[0]))
        if seam<.01:break
    print(f'{num:02} {title:17} {bpm} {len(stereo)/RATE:.6f}s {loud:.1f} LUFS {peak:.1f} dBTP '
          f'{20*np.log10(peak_pcm):.1f} dBFS r={corr:.3f} seam={seam:.6f} {path.stat().st_size} B',flush=True)
    assert len(stereo)==round(RATE*5760/bpm) and seam<.01
    assert 0<corr<1 and peak< -1.0 and -16.5<loud< -12.9

if __name__=='__main__':
    DEST.mkdir(parents=True,exist_ok=True)
    for num in (list(map(int,sys.argv[1:])) or range(1,len(SCORE)+1)):
        if not 1<=num<=len(SCORE):raise ValueError(num)
        bounce(num)
