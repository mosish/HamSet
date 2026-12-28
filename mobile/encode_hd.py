"""Generate the mobile streaming copies from the verified GIFs with FFmpeg."""
from pathlib import Path
import subprocess as sp,sys,json,concurrent.futures as cf
base=Path(__file__).resolve().parent
src=base/'media/hamset-hd'
out=base/'media/hd'
out.mkdir(exist_ok=True)
def encode(i):
    f=out/(i+'.mp4')
    if f.is_file() and f.stat().st_mtime_ns>=(src/(i+'.gif')).stat().st_mtime_ns:return
    tmp=out/(i+'.tmp.mp4')
    sp.run([sys.argv[1] if len(sys.argv)>1 else 'ffmpeg','-loglevel','error','-y','-threads','1',
            '-i',str(src/(i+'.gif')),'-vf','scale=1280:720:flags=bicubic,fps=30,format=yuv420p',
            '-threads','2','-c:v','libx264','-preset','veryfast','-crf','22','-movflags','+faststart',
            '-an',str(tmp)],check=True)
    tmp.replace(f)
if __name__=='__main__':
    with cf.ThreadPoolExecutor(3) as pool:
        for j,_ in enumerate(pool.map(encode,json.loads((base/'hd.assets.json').read_text())),1):
            if j%100==0:print(j,flush=True)
    print(j,'HD files encoded')
