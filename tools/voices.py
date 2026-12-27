"""Speaks every line in public/drills.js with Kokoro and makes it sound like a phone call.
uv run --python 3.12 --with kokoro-onnx --with soundfile python tools/voices.py MODEL_DIR"""
import json, subprocess, sys, pathlib, tempfile, os
import soundfile as sf
from kokoro_onnx import Kokoro
root = pathlib.Path(__file__).resolve().parent.parent
drills = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
  "import {drills} from '%s'; console.log(JSON.stringify(drills))" % (root / 'public/drills.js').as_uri()]))
model = pathlib.Path(sys.argv[1]); only = set(sys.argv[2:])
k = Kokoro(str(model / 'kokoro-v1.0.onnx'), str(model / 'voices-v1.0.bin'))
for d in drills:
    if only and d['id'] not in only: continue
    for n, node in d['nodes'].items():
        for who, word in (('m', 'मम्मी'), ('p', 'पापा')) if '{P}' in node['hi'] else (('', ''),):
            s, sr = k.create(node['hi'].replace('{P}', word), voice=d['voice']['v'], speed=d['voice']['speed'], lang='hi')
            out = root / 'public/a' / f"{d['id']}-{n}{'-' + who if who else ''}.mp3"
            wav = os.path.join(tempfile.gettempdir(), out.stem + '.wav'); sf.write(wav, s, sr)
            p = d['voice']['pitch']
            band = 'highpass=f=260,lowpass=f=3600,' if d['kind'] == 'voice' else 'highpass=f=160,lowpass=f=6000,'
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-af',
              f'asetrate={int(sr*p)},aresample=24000,atempo={1/p:.4f},{band}acompressor=threshold=-20dB:ratio=4,loudnorm=I=-15:TP=-1.5',
              '-ac', '1', '-ar', '24000', '-b:a', '56k', str(out)], check=True)
            print(out.name, round(len(s) / sr, 1), flush=True)
