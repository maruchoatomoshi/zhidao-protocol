import numpy as np, subprocess
sr=44100;L=round(8.6*sr);out=np.zeros((L,2));rng=np.random.default_rng(1616)
def put(at,a,pan=0):
 start=int(sr*at);n=min(len(a),L-start)
 if n<1:return
 out[start:start+n]+=a[:n,None]*np.array([1-pan,1+pan])
def voice(at,pitch,duration,gain,p=0,brass=False):
 t=np.arange(int(sr*duration))/sr
 phase=2*np.pi*440*2**((pitch-69)/12)*t
 env=np.minimum(1,t/(.034 if brass else .007))*(1-t/duration)**(1.05 if brass else 1.8)
 s=sum((.75/k**1.25)*np.sin(k*phase) for k in range(1,7 if brass else 3))
 put(at,gain*env*(s+.34*np.sin(phase*1.004)),p)
def hit(at,amp=1):
 t=np.arange(sr//2)/sr
 put(at,np.exp(-t*10)*np.sin(2*np.pi*(46*t+1.52*(1-np.exp(-43*t))))*.54*amp)
def air(at,n):
 t=np.arange(int(sr*n))/sr
 sig=rng.normal(size=len(t));sig=np.convolve(sig,np.ones(7)/7,mode='same')
 put(at,.19*sig*np.sin(t*np.pi/n)**2)
for base,root in [(0,45),(1.6,48),(3.2,50),(4.8,55),(6.4,55)]:
 air(base,.69)
 for j in range(4):
  hit(base+.4*j,.9 if j==1 else .41)
  voice(base+.4*j,root-12,.36,.23)
  if j in [0,2]:voice(base+.4*j+.2,root+7,.19,.07,.27)
 for j,d in enumerate([12,19,24,28 if root!=45 else 27]):
  voice(base+.4+j*.009,root+d,1.46,.11,(j-1.5)*.24,True)
 for i,d in enumerate([12,19,24,31,36]):voice(base+.4+.094*i,root+d,.66,.092,-.4+i*.18)
for i,n in enumerate([79,78,74,71,74,79]):voice(5.2+i*.32,n,.46,.12,0,True)
for delay,amount in [(.13,.15),(.231,.12),(.44,.09)]:
 d=int(sr*delay);out[d:]+=out[:-d,::-1]*amount
out[-sr:]*=np.linspace(1,0,sr)[:,None]
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-b:a','160k','podium.mp3'],input=(.89*np.tanh(out*1.35)).astype('<f4').tobytes(),check=True)
