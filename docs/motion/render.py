# Run from repository root with Python 3, numpy and FFmpeg. Input: 24 fps, 73 frames.
import numpy as np,subprocess
a=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i','docs/motion/grok.mp4','-map','0:v:0','-vf','scale=720:720:flags=lanczos','-pix_fmt','rgb24','-f','rawvideo','-']),np.uint8).reshape(-1,720,720,3).copy()[:72]
for i in range(64,72):
 w=(1-np.cos(np.pi*(i-63)/9))/2
 a[i]=np.rint(a[i]*(1-w)+a[0]*w)
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','720x720','-r','18','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','docs/motion/press.mp4'],input=a.tobytes(),check=True)
