"""Take -> vo.wav: leaves out one line ("So the town gives the dog just four weeks."), then tools/tighten_pauses.py. No speed-up."""
import json,wave,subprocess,sys,os,shutil,numpy as np
V=os.path.dirname(os.path.abspath(__file__));R=os.path.abspath(V+'/../..');T='/tmp/pgtake';os.makedirs(T,exist_ok=True)
w=wave.open(V+'/take_original.wav');sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),'<i2').copy()
ws=json.load(open(V+'/words_take.json'));ws=ws['words'] if isinstance(ws,dict) else ws
f=int(.005*sr)
def quiet(a,b):   # quietest moment between two words
    c=np.arange(int(a*sr),int(b*sr)-4*f,f);return c[np.argmin([np.mean(x[i:i+4*f].astype(float)**2) for i in c])]+2*f
a=quiet(ws[72]['end'],ws[73]['start']);b=quiet(ws[81]['end'],ws[82]['start']);print(a/sr,b/sr)
y=np.concatenate([x[:a],x[b:]]);d=(b-a)/sr
o=wave.open(T+'/take_original.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes(y.tobytes());o.close()
json.dump([q if q['i']<73 else {**q,'start':q['start']-d,'end':q['end']-d} for q in ws if not 73<=q['i']<=81],open(T+'/words.json','w'))
subprocess.run([sys.executable,R+'/tools/tighten_pauses.py',T,'--line','0.18','--inner','0.1','--thr','26'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',T+'/vo.wav','-af','loudnorm=I=-15.5:TP=-1.2:LRA=11:linear=true','-ar','48000',V+'/vo.wav'],check=True);shutil.copy(T+'/tighten_cuts.json',V)
# room for the bark: 0.38 s of the take's own room tone after "barks."
w=wave.open(V+'/vo.wav');n=w.getframerate();z=np.frombuffer(w.readframes(w.getnframes()),'<i2').copy();w.close();q=int(39.16*n);e=range(q,int(39.44*n)-n//50,n//200);c=min(e,key=lambda i:np.mean(z[i:i+n//50].astype(float)**2))+n//100
b=z[c-n//100:c+n//100].astype(float)*.5;r=np.tile(np.concatenate([b,b[::-1]]),40)[:int(.38*n)].astype('<i2');z=np.concatenate([z[:c],r,z[c:]]);o=wave.open(V+'/vo.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(n);o.writeframes(z.tobytes());o.close();print('bark gap opened at',c/n)
