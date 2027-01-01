import os,sys,wave,numpy as np,importlib.util as u,re,subprocess
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
def rd(p): w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).astype(float)/32768
for c in sys.argv[1]:
    m=rd(f'{R}ch{c}/out/mix.wav').mean(1)[::6]; vo=np.load(f'{R}ch{c}/out/vo.npy')[:len(m)] if True else 0; vo=vo.astype(float); n=min(len(m),len(vo)); sf=m[:n]-vo[:n]; sp=u.spec_from_file_location('p',f'{R}ch{c}/plan.py'); p=u.module_from_spec(sp); sp.loader.exec_module(p); rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); bad=[]
    for k,v in p.SAY.items():
        a,b=int(v*8000),int((v+p.TAKE[k][1]-p.TAKE[k][0])*8000); d=rms(vo[a:b])-rms(sf[a:b]); w=.25; mx=min(((rms(vo[i:i+2000])-rms(sf[i:i+2000]),round(i/8000,2)) for i in range(a,b-2000,1000) if rms(vo[i:i+2000])>-26),default=(d,v)) if b-a>4000 else (d,v)
        if d<7 or mx[0]<-1: bad.append((k,round(d,1),round(mx[0],1),mx[1]))
    e=np.array([rms(m[i:i+800]) for i in range(0,n-800,800)]); q=e<-52; runs=[]; i=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and q[j]: j+=1
            if j-i>=5: runs.append((round(i*.1,1),round(j*.1,1)))
            i=j
        else: i+=1
    l=subprocess.run(['ffmpeg','-hide_banner','-i',f'{R}ch{c}/out/mix.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; I=re.findall(r'I:\s+(-[\d.]+) LUFS',l)[-1]; P=re.findall(r'Peak:\s+(-?[\d.]+)',l)[-1]
    print(f'ch{c} {I} LUFS peak {P} | voice weak:',bad,'| silent:',runs)
