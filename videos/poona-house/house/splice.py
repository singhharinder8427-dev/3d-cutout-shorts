"""python3 house/splice.py ch5 "patchA:77.0 patchB:93.6" : puts re-drawn pieces into out/full.mp4 (frame exact; the old one stays as full_before.mp4)"""
import subprocess,sys,os
D=f'{os.path.dirname(os.path.dirname(os.path.abspath(__file__)))}/{sys.argv[1]}/out/'; n=lambda f:int(subprocess.run(['ffprobe','-v','error','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0',f],capture_output=True,text=True).stdout.split()[0].strip(','))
P=[(a,round(float(b)*30)) for a,b in (q.split(':') for q in sys.argv[2].split())]; N=n(D+'full.mp4'); os.replace(D+'full.mp4',D+'full_before.mp4'); I=['-i',D+'full_before.mp4']; F=[]; L=[]; c=0; u=[]
for i,(p,f) in enumerate(P): m=n(D+p+'.mp4'); I+=['-i',D+p+'.mp4']; u+=[(0,c,f),(i+1,0,m)]; c=f+m
u.append((0,c,N)); u=[q for q in u if q[2]>q[1]]
F=''.join(f'[{k}:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}];' for i,(k,a,b) in enumerate(u))+''.join(f'[v{i}]' for i in range(len(u)))+f'concat=n={len(u)}:v=1[o]'
subprocess.run(['ffmpeg','-v','error','-y',*I,'-filter_complex',F,'-map','[o]','-r','30','-c:v','libx264','-preset','veryfast','-crf','13',D+'full.mp4'],check=True); print('frames',N,'->',n(D+'full.mp4'))
