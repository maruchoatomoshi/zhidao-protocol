import numpy as np, wave,subprocess
rng=np.random.default_rng(72)
sr=44100; beat=60/112; size=round(beat*32*sr)
out=np.zeros((size,2));tau=2*np.pi
def mix(start,sig,pan=0):
 i=round(start*beat*sr)%size
 for z in range(2):
  a=sig*(1+pan*(z*2-1))
  out[i:i+len(a),z]+=a[:size-i]
  if i+len(a)>size:out[:i+len(a)-size,z]+=a[size-i:]
def env(t,d,a):return (1-np.exp(-t/a))*np.clip(1-t/d,0,1)**1.4
def note(tick,n,vol,dur,kind='ep',pan=0):
 d=beat*dur;t=np.arange(int(d*sr))/sr
 p=t*tau*440*2**((n-69)/12)
 if kind=='ep':s=env(t,d,.012)*(np.sin(p+1.25*np.sin(2*p)*np.exp(-10*t))+.16*np.sin(p*2.002))*.9
 if kind=='bell':s=env(t,d,.006)*(np.sin(p+.28*np.sin(3*p))+.18*np.sin(2.003*p)+.09*np.sin(p*5.99))*np.exp(-1.95*t)
 if kind=='pad':s=env(t,d,.29)*(np.sin(p)+.42*np.sin(p*1.004)+.28*np.sin(2*p))
 if kind=='bass':s=env(t,d,.008)*(np.sin(p)+.32*np.sin(2*p)+.1*np.sin(3*p))
 mix(tick,s*vol,pan)
def noise(d):
 t=np.arange(int(d*sr))/sr;ns=rng.normal(0,1,t.size);return t,np.diff(ns,prepend=0)
for i in range(32):
 t=np.arange(int(.26*sr))/sr
 mix(i,.31*np.sin(tau*(53*t+1.84*(1-np.exp(-t*55))))*env(t,.24,.002)*np.exp(-6*t))
 if i%2:
  t,n=noise(.2);mix(i,.08*n*np.exp(-22*t)*(.5+.5*np.cos(t*420)) + .09*np.sin(tau*187*t)*np.exp(-19*t))
 for j in [.25,.5,.78]:
  t,n=noise(.07 if j!=.5 else .18);mix(i+j,n*env(t,t[-1],.001)*(.007 if j!=.5 else .018),.32 if j<.5 else -.3)
chords=[(38,[54,57,61,64]),(40,[55,59,62,66]),(37,[52,56,59,64]),(42,[52,57,61,68])]
for bar in range(8):
 b=bar*4;r,ch=chords[bar%4]
 for j,n in enumerate(ch):
  note(b,n,.036,6,'pad',j*.25-.36)
  for off in [0,1.75,3]:note(b+off+j*.019,n,.039,1.7 if off==0 else .96,'ep',-.14)
 for t,tr in [(.04,0),(.76,12),(1.52,0),(2.52,7),(3.32,12)]:note(b+t,r+tr,.138,.79,'bass')
 for j,n in enumerate(ch[::-1]):note(b+j+.5,n+12,.019,1.75,'bell',.48*(-1)**j)
lead=[(0,76),(.75,81),(1.5,83),(2.5,85),(3.25,81),(4.5,78),(5,76),(6,74),(6.75,76),(8.5,80),(9.25,81),(10,76),(12,73),(13,76),(14.5,81),(15,80),(16,78),(17,81),(18.5,85),(19,88),(20.5,86),(21.5,83),(23,78),(24.5,76),(25,80),(25.75,83),(27,85),(28.5,81),(29,80),(30,76),(31.5,73)]
for tick,n in lead:
 for rep in range(3):note(tick+.75*rep,n,.087*.28**rep,2.15,'bell',[.08,-.48,.48][rep])
def export(arr,name):
 with wave.open(name+'.wav','wb') as f:
  f.setparams((2,2,sr,len(arr),'NONE','NONE'));f.writeframes((np.tanh(arr)*30940).astype('<i2').tobytes())
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i',name+'.wav','-b:a','128k',name+'.mp3'],check=True)
export(out,'lagoon')
size=int(sr*1.68);out=np.zeros((size,2))
t,n=noise(1.55)
mix(0,.007*n*np.sin(np.pi*t/1.55)**2+.05*np.sin(tau*(63*t+67*t**3))*np.sin(np.pi*t/1.55)**3)
for i,k in enumerate([64,71,76,81,83,88]):note(.56+i*.18,k,.128,1.55,'bell',i*.1-.2)
export(out,'load')
