"""Four original instrumental pieces for ZHIDAO OS. Requires NumPy, SciPy, ffmpeg."""
import numpy as np
from scipy import signal
import subprocess
from functools import lru_cache
sr=44100
pi=np.pi
P=pi*2
def filt(x,f,kind='low'):
    return signal.sosfilt(signal.butter(2,f,btype=kind,fs=sr,output='sos'),x,axis=0)
def clock(d):return np.arange(int(d*sr))/sr
def env(t,a,r):return np.minimum(t/a,1)*np.minimum(1,np.maximum(0,(t[-1]-t)/r))
@lru_cache(maxsize=180)
def instrument(n,d,kind):
    t=clock(d);f=440*2**((n-69)/12);p=P*t*f
    if kind=='keys':
        v=(np.sin(p+np.exp(-5*t)*1.62*np.sin(p*2.002))+.28*np.sin(2.001*p)+.11*np.sin(3*p))*np.exp(-1.85*t)*env(t,.006,.15)
    elif kind=='wash':
        v=sum(np.sin(a*p+i*.3)/a**1.5 for i,a in enumerate((.995,1.005,2,2.994,4.015,6.99)))*env(t,.23,d*.43)*.64
    elif kind=='pluck':
        p+=.22*np.sin(P*5.2*t)*np.minimum(1,t*3)
        v=sum(np.sin(p*a*(1+.00006*a*a))*(np.sin(a*1.25)*.8/a**.66)*np.exp(-(a*.88+1.6)*t) for a in range(1,11))*env(t,.002,.075)
    elif kind=='glass':
        v=(np.sin(p+.9*np.sin(3.001*p)*np.exp(-6*t))+.24*np.sin(1.998*p)+.11*np.sin(4.01*p))*np.exp(-2.95*t)*env(t,.004,.12)
    elif kind=='lead':
        p+=.10*np.sin(P*5*t)
        v=(np.sin(p+.65*np.sin(p*2)*np.exp(-4*t))+.47*np.sin(.996*p)+.39*np.sin(p*2)+.18*np.sin(p*3.003))*env(t,.015,.11)*np.exp(-1.7*t)
    elif kind=='low':
        v=np.tanh(1.4*np.sin(p)+.68*np.sin(2*p)+.24*np.sin(3*p)+.18*np.sin(5*p)*np.exp(-6*t))*env(t,.007,.08)*np.exp(-.59*t)
    elif kind=='reed':
        v=(np.sin(p+.24*np.sin(P*5*t))+.18*np.sin(p*2.003)+.09*np.sin(3*p))*env(t,.072,.16)*np.exp(-.38*t)
    return v
def put(at,x,vol,pan=0,bus=0):
    i=round(at*beat*sr);z=min(len(x),N-i)
    if z>0: buses[bus][i:i+z]+=x[:z,None]*(vol*np.sqrt([1-pan,1+pan]))
def note(at,n,length,v,kind='keys',pan=0,bus=0):
    put(at,instrument(n,round(length*beat,4),kind),v,pan,bus)
def drum(at,which,vol=1,pan=0):
    t=clock({'k':.42,'s':.33,'c':.38,'h':.079,'o':.26,'r':.1}[which])
    noise=rng.standard_normal(len(t))
    if which=='k':
        x=np.sin(P*((51 if idx!=1 else 56)*t+2.2*(1-np.exp(-43*t))))*np.exp(-10*t)*.78+.125*noise*np.exp(-290*t)
    if which=='s':
        x=.32*np.sin(P*(176*t+.55*(1-np.exp(-58*t))))*np.exp(-21*t)+.18*filt(noise,1700,'high')*np.exp(-18*t)
    if which=='c':
        x=.34*filt(noise,[700,7100],'bandpass')*(np.exp(-16*t)*.42+sum(np.exp(-260*abs(t-k)) for k in (.002,.014,.026)))
    if which in ('h','o'):
        x=filt(noise,7800,'high')*np.exp(-(72 if which=='h' else 17)*t)*.126
    if which=='r':x=(np.sin(t*P*432)+np.sin(t*P*731)+noise*.22)*np.exp(-48*t)*.14
    put(at,x*env(t,.0013,.012),vol,pan,2)
scores=[
[(38,54,57,61,64),(40,56,59,62,66),(37,52,56,59,64),(42,52,57,61,68)],
[(40,55,59,62,66),(36,52,55,59,62),(43,55,59,62,69),(38,54,57,62,64)],
[(41,53,57,60,64),(40,52,55,59,64),(38,53,57,60,64),(33,52,55,60,64)],
[(34,53,57,62,65),(36,55,60,62,64),(33,52,55,60,64),(38,53,57,60,65)]]
motifs=[
[(0,76),(.75,81),(1.5,85),(2.5,83),(3,81),(4.5,80),(5,76),(6,78),(7.25,76),(8,73),(9.5,76),(10.25,80),(11,83),(12.5,81),(13,80),(14,76),(15.5,73)],
[(0,71),(.5,74),(1.5,78),(2,79),(2.75,78),(3.5,74),(4.5,71),(5.5,67),(6,71),(7,74),(8,79),(8.75,78),(9.5,74),(10.5,71),(11,74),(12.5,69),(13,74),(13.75,76),(15,78)],
[(0,69),(.5,72),(1.25,76),(1.5,79),(2.5,76),(3.25,72),(4,71),(4.75,67),(5.5,64),(6.75,67),(7,71),(8,69),(8.5,72),(9,76),(10,81),(10.75,79),(11,76),(12,72),(13.5,69),(14,67),(15,64)],
[(0,65),(1.5,69),(2.25,72),(3.5,76),(4,74),(6,72),(7,67),(8,64),(9,67),(10.5,69),(11,72),(12.5,69),(14,65)]]
for idx,(bpm,bars,name) in enumerate([(120,24,'island'),(168,32,'speed'),(96,20,'market'),(76,16,'moon')]):
    rng=np.random.default_rng(180+idx);beat=60/bpm
    N=round((bars*4+3)*beat*sr)
    buses=np.zeros((3,N,2));pulses=[]
    for bar in range(bars):
        b=bar*4;root,*ch=scores[idx][bar%4];breakdown=bar//4==2
        drumson=bar<bars-1 and not breakdown and (idx!=3 or bar>=4)
        for j,n in enumerate(ch):
            note(b+j*.014,n,5.25,.028,'wash',j*.38-.57)
            for off in [[0,1.5,2.75],[.5,1.75,3],[0,1.67,3.35],[0,2.6]][idx]:
                note(b+off+j*.018,n,1.8 if idx!=3 else 3,.061,'keys',-.18)
        for i in range(8):
            if (i%2==0 and idx in (2,3)) or (bar==bars-1 and i>1):continue
            n=ch[[0,2,3,1,2,3,2,1][i]]+12
            note(b+i*.5,n,1.65,.042 if idx!=3 else .028,'glass' if idx!=2 else 'pluck',.54*(-1)**(i//2),1)
        if drumson:
            kicks=[[0,1,2,3],[0,2.5] if bar%2==0 else [0,1.75,2.5,3.75],[0,1.66,2.5],[0,2.67]][idx]
            for s in kicks:
                drum(b+s,'k',.77 if idx!=3 else .45);pulses.append(b+s)
            for s in (1,3):
                drum(b+s,'s' if idx==1 else 'c' if idx==0 else 'r',.83)
                if idx==1:drum(b+s+.012,'c',.41)
                if idx==2:drum(b+s,'s',.44)
            for i in range(8):
                drum(b+i*.5+(.06 if idx==2 and i%2 else 0),'o' if idx==0 and i%2 else 'h',.48 if i%2 else .26,.22*(-1)**i)
                if idx==1 and i in (0,3,7):drum(b+i*.5+.25,'s',.13,-.27)
                if idx==2:drum(b+i*.5+.28,'h',.17,.45)
            if bar%4==3:
                for i in range(3):drum(b+3.25+i*.25,'r' if idx in [2,3] else 's',.21+i*.12,.3-i*.3)
        bass=[[(.46,0,.57),(1.46,0,.48),(2.48,12,.46),(3.45,7,.54)],[(0,0,1.44),(1.5,12,.45),(2.45,0,.85),(3.5,7,.5)],[(0,0,1.47),(1.7,7,.52),(2.5,12,.56),(3.4,0,.47)],[(0,0,2.45),(2.7,7,1.2)]][idx]
        for s,n,d in (bass if not breakdown else [(0,0,3.5)]):
            note(b+s,root+n,d,.205 if idx!=3 else .145,'low')
        if bar%8==7:
            t=clock(beat*4);put(b,filt(rng.normal(size=len(t)),3500,'high')*.023*np.linspace(0,1,len(t))**3,1,0,2)
        if bar%4==0:
            seq=motifs[idx]
            for j,(at,n) in enumerate(seq):
                if breakdown and j%2:continue
                if bar%8==4 and j%4==1:n+=12 if n<73 else -12
                if bar==bars-4 and at>=13:continue
                l=seq[j+1][0]-at if j+1<len(seq) else 16-at
                note(b+at,n,1.78 if idx==2 else l*1.33+.18,.125 if idx!=2 else .22,('glass' if breakdown else ['lead','lead','pluck','reed'][idx]),.06,1)
            if bar==bars-4:note(b+13,[81,76,69,62][idx],4,.13,'glass',0,1)
    music,solo,drums=buses
    for wait,g in [(.75,.28),(1.5,.15),(2.25,.07)]:
        k=int(wait*beat*sr);music[k:]+=solo[:-k,::-1]*g
    music+=solo
    for wait,g in [(.069,.14),(.108,.11),(.171,.085),(.226,.055)]:
        k=int(wait*sr);music[k:]+=music[:-k,::-1]*g
    for at in pulses:
        i=int(at*beat*sr);t=clock(.29)
        music[i:i+len(t)]*=(1-(.52 if idx==0 else .31)*np.exp(-t*11))[:,None]
    result=filt(music+drums,30,'high')
    result=np.tanh(result*(.17/np.sqrt(np.mean(result**2))))*.94
    result[-sr*2:]*=np.linspace(1,0,2*sr)[:,None]
    print(name,round(N/sr,3),np.amax(abs(result)),flush=True)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-b:a','144k',name+'.mp3'],input=result.astype('<f4').tobytes(),check=True)
    instrument.cache_clear()
