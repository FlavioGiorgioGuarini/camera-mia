# Offline sound design for the two forest cues. Requires ffmpeg and the local uv cache.
# uv run --offline --no-project --with espeakng-loader==0.2.4 --with numpy==2.5.5 scripts/make-forest-whisper.py
# eSpeak NG 1.52, synthetic formants only. No speech recordings or voice samples.
import ctypes as C
import json
import os
from pathlib import Path
import subprocess as sp
import espeakng_loader as loader
import numpy as np

out = Path(__file__).resolve().parents[1] / 'public/crossing/night'
lib = C.CDLL(loader.get_library_path())
rate = lib.espeak_Initialize(2, 0, os.fsencode(Path(loader.get_data_path()).parent), 0)
if rate != 22050:
    raise RuntimeError(f'eSpeak rate {rate}')
blocks = []

@C.CFUNCTYPE(C.c_int, C.POINTER(C.c_short), C.c_int, C.c_void_p)
def samples(ptr, length, events):
    if ptr and length:
        blocks.append(np.ctypeslib.as_array(ptr, (length,)).copy())
    return 0

lib.espeak_SetSynthCallback(samples)

def say(voice, words, speed, pitch, span, scale, drift):
    blocks.clear()
    if lib.espeak_SetVoiceByName(voice.encode()):
        raise RuntimeError(voice)
    for param, value in [(1, speed), (3, pitch), (4, span)]:
        lib.espeak_SetParameter(param, value, 0)
    text = words.encode('utf8')
    if lib.espeak_Synth(text, len(text)+1, 0, 1, 0, 1, None, None):
        raise RuntimeError(words)
    y = np.concatenate(blocks).astype('float64') / 32768
    keep = np.flatnonzero(abs(y) > .00038)
    y = y[max(0, keep[0]-220):keep[-1]+1]
    # Give the voice a downwards pitch bend and a low flutter, then taper its tail.
    t = np.arange(int(len(y)/scale*1.12))/rate
    p = np.cumsum(scale - drift*t/t[-1] + .013*np.sin(29*t) + .008*np.sin(96*t))
    x = np.interp(p[p<len(y)], np.arange(len(y)), y)
    x[-95:] *= np.linspace(1., 0., 95)
    return x / abs(x).max()

def process(name, layers, filters, target):
    total = max(int(delay*rate)+len(voice) for delay, gain, voice in layers)
    mix = np.zeros(total+int(.036*rate))
    for delay, gain, voice in layers:
        i = int(delay*rate)
        mix[i:i+len(voice)] += gain * voice
    stream = mix.astype('<f4').tobytes()
    cmd = ['ffmpeg', '-nostdin', '-hide_banner', '-threads', '1', '-filter_threads', '1',
           '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', 'pipe:0', '-af']
    probe = sp.run(cmd+[filters+',loudnorm=print_format=json','-f','null','-'],
                   input=stream, stderr=sp.PIPE, check=True).stderr
    data = json.loads(probe[probe.rfind(b'{'):probe.rfind(b'}')+1])
    gain = min(target-float(data['input_i']), -3.0-float(data['input_tp']))
    path = out / (name+'.mp3')
    sp.run(cmd+[filters+f',volume={gain:.2f}dB','-loglevel','error','-ar', '24000',
                '-c:a','libmp3lame','-b:a','96k','-map_metadata','-1','-y',str(path)],
           input=stream, check=True)
    print(name, path.stat().st_size, 'bytes')

latin = 'Para te ad mortem.'
process('whisper', [
    (.018, .89, say('la+whisper', latin, 145, 31, 35, .96, .089)),
    (.058, .23, say('la+whisperf', latin, 142, 28, 19, .98, .082)),
    (.041, .095, say('la+m3', latin, 156, 31, 18, .89, .087))
], 'highpass=f=142,equalizer=f=1150:t=q:w=1:g=-2.9,equalizer=f=430:t=q:w=1:g=2.7,equalizer=f=3500:t=q:w=1.5:g=-4.5,lowpass=f=6700,acompressor=threshold=0.075:ratio=3:attack=4:release=70,aecho=0.86:0.92:52|137|210:0.17|0.11|0.061', -24)
process('visitor', [
    (.008, .95, say('en-us+whisper', 'Fuck you!', 130, 37, 48, .85, .138)),
    (.017, .36, say('en-us+croak', 'Fuck you!', 131, 29, 45, .85, .121))
], 'highpass=f=57,bass=g=3:f=146,equalizer=f=2500:t=q:w=1:g=1.2,acompressor=threshold=0.095:ratio=3:attack=2:release=56,lowpass=f=8800', -19)
lib.espeak_Terminate()
