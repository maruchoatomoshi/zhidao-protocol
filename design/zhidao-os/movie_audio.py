"""Frame-accurate soundtrack and spectrum for the offline capture."""
import numpy as np, wave, subprocess, json
from scipy.signal import lfilter
from pathlib import Path
out=Path('fast')
out.mkdir(exist_ok=True)
sr=44100
def decode(name):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',name+'.mp3','-f','f32le','-ar',str(sr),'-ac','2','-']),dtype='<f4').reshape(-1,2)
audio=np.zeros((sr*26,2))
for name,start,stop in [('island',2,10),('market',10,20),('moon',20,26)]:
 x=decode(name)[:sr*(stop-start)].copy()
 x[:221]*=np.linspace(0,1,221)[:,None]
 n=int(sr*(1.15 if name=='moon' else .095))
 x[-n:]*=np.linspace(1,0,n)[:,None]
 audio[start*sr:stop*sr]=x
# Bass preset from 06 to 08. Cookbook low shelf and peaking sections.
def shape(sig,f,db,low=False):
 A=10**(db/40);w=2*np.pi*f/sr;c=np.cos(w);alpha=np.sin(w)/2
 if low:
  p=2*np.sqrt(A)*alpha*np.sqrt(2);u=A+1;v=A-1
  b=A*np.array([u-v*c+p,2*(v-u*c),u-v*c-p]);a=[u+v*c+p,-2*(v+u*c),u+v*c-p]
 else:
  b=[1+alpha*A,-2*c,1-alpha*A];a=[1+alpha/A,-2*c,1-alpha/A]
 return lfilter(b,a,sig,axis=0)
x=audio[6*sr:8*sr]
y=shape(shape(shape(shape(x,80,6,True),250,3),1000,-1),12000,1)
fade=np.clip(np.minimum(np.arange(len(x)),np.arange(len(x))[::-1])/1450,0,1)[:,None]
x+=(y-x)*fade
t=np.arange(round(sr*.3))/sr
for at in [0.62,22.0]:
 for i,f in enumerate([740,1108]):
  j=int(sr*(at+.053*i))
  audio[j:j+len(t)]+=(.043*np.sin(2*np.pi*f*t)*np.minimum(1,t/.008)*np.exp(-30*t))[:,None]
with wave.open('fast/demo.wav','wb') as f:
 f.setparams((2,2,sr,len(audio),'NONE','NONE'))
 f.writeframes((np.tanh(.87*audio)*32200).astype('<i2').tobytes())
mono=np.pad(audio.mean(axis=1),2048)
frames=[];env=np.zeros(1024)
for i in range(624):
 k=int(i*sr/24)
 spec=np.abs(np.fft.rfft(mono[k:k+2048]*np.blackman(2048)))[:1024]/2048
 env=.47*env+.53*spec
 frames.append(np.clip((20*np.log10(env+1e-10)+87)*255/60,0,255).astype(int).tolist())
(out/'fft.json').write_text(json.dumps(frames))
