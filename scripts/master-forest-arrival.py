"""Master the supplied 48 kHz stereo cue, 19.55–23.77 s. Only local audio input."""
from argparse import ArgumentParser
import json
from pathlib import Path
import subprocess as sp

parser = ArgumentParser(description=__doc__)
parser.add_argument("source", type=Path, help="Local Slender The Arrival reference MP4")
source = parser.parse_args().source.resolve(strict=True)
if not source.is_file() or source.suffix.lower() != ".mp4":
    parser.error("Expected a local MP4.")
output = Path(__file__).resolve().parents[1] / "public/crossing/night/arrival.mp3"
audio = json.loads(sp.check_output([
    "ffprobe", "-v", "error", "-threads", "1", "-protocol_whitelist", "file",
    "-select_streams", "a:0", "-show_entries", "stream=sample_rate,channels",
    "-of", "json", source
]))["streams"][0]
if int(audio["sample_rate"]) != 48000 or audio["channels"] != 2:
    parser.error("Expected the supplied stereo 48 kHz mix.")

ff = ["ffmpeg", "-nostdin", "-v", "error", "-threads", "1", "-filter_threads", "1"]
# Decode audio only. Sample trimming avoids dependence on video keyframes.
# Keep the original stereo field and leave a small pocket for narrator presence.
filters = (
    "atrim=start_sample=938400:end_sample=1140960,asetpts=PTS-STARTPTS,"
    "highpass=f=32,equalizer=f=2450:t=q:w=0.82:g=-1.65,"
    "afade=t=in:ns=300,afade=t=out:ss=199680:ns=2880,"
    "volume=-5.0dB"
)
sp.run(ff + [
    "-protocol_whitelist", "file", "-i", source, "-map", "0:a:0", "-vn", "-sn",
    "-dn", "-map_metadata", "-1", "-map_chapters", "-1", "-af", filters,
    "-ar", "48000", "-ac", "2", "-c:a", "libmp3lame", "-b:a", "192k",
    "-threads", "1", "-y", output
], check=True)

# Measure the decoded MP3 including encoder overshoot, never the source video.
pcm = sp.check_output(ff + ["-i", output, "-f", "s16le", "-"])
if len(pcm) != 202560 * 2 * 2:
    raise RuntimeError("The decoded cue must last 4.22 seconds.")
probe = sp.run(ff + [
    "-v", "info", "-i", output, "-af", "loudnorm=print_format=json", "-f", "null", "-"
], stderr=sp.PIPE, check=True).stderr
stats = json.loads(probe[probe.rfind(b"{"):probe.rfind(b"}")+1])
loudness, peak = float(stats["input_i"]), float(stats["input_tp"])
if not (-17.5 <= loudness <= -16.5 and peak <= -4):
    raise RuntimeError(f"Check mix: {loudness} LUFS, {peak} dBTP.")
print(f"{output.name} · stereo · 4.22 s · {loudness} LUFS · {peak} dBTP")
