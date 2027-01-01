"""python3 film/join.py : chapters 1 to 9 into one film. Pictures are copied, not pressed again; the sound is the nine mixes end to end, encoded once. Writes film/out/the-house-with-one-extra-hand.mp4 and the chapter times."""
import subprocess,wave,os,numpy as np
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O=R+'/film/out/'; N=range(1,10)
T=['एक बंद कमरा','एक अनाथ बच्चा','करजत से पूना','एक अनदेखा हाथ','ये लड़का झूठ बोल रहा है','प्लीज़','आँखों का धोखा नहीं','वो है कौन?','वो किसका हाथ था?']
open(O+'list.txt','w').write(''.join(f"file '{R}/ch{c}/out/pune-house-chapter-{c}.mp4'\n" for c in N))
w=wave.open(O+'film.wav','wb'); t=0; L=[]
for c,q in zip(N,T):
    r=wave.open(f'{R}/ch{c}/out/mix.wav'); f=int(subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',f'{R}/ch{c}/out/pune-house-chapter-{c}.mp4'],capture_output=True,text=True).stdout); n=f*r.getframerate()//30
    if c==1: w.setparams(r.getparams())
    assert abs(n-r.getnframes())<=2 and r.getframerate()==48000 and r.getnchannels()==2,(c,n,r.getnframes()); b=r.readframes(n); b+=b'\0'*(n*4-len(b)); x=np.frombuffer(b,'<i2').reshape(-1,2).astype(float).copy(); k=288; x[-k:]*=np.linspace(1,0,k)[:,None]; x[:96]*=np.linspace(0,1,96)[:,None]; w.writeframes(x.round().astype('<i2').tobytes()); L.append((t,q)); t+=f
w.close()
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',O+'list.txt','-i',O+'film.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',O+'the-house-with-one-extra-hand.mp4'],check=True)
s='\n'.join(f'{a//30//60}:{a//30%60:02d} {q}' for a,q in L); open(R+'/film/chapters.txt','w').write(s+'\n'); print(s,'\nframes',t,'=',round(t/30,2),'s')
