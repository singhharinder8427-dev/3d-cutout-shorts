# gate.py ch first last cols width : full-size stills of the named shots side by side
import sys,glob,re,os
from PIL import Image,ImageDraw
c,a,b,n,W=map(int,sys.argv[1:6]); H=W*9//16; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; T=[float(x) for l in open(R+'house/stills_times.txt') if l.startswith(f'ch{c} ') for x in l.split()[1].split(',')]; fs={}
for f in sorted(glob.glob(f'{R}ch{c}/out/stills/*.png'),key=os.path.getmtime): fs[float(re.search(r'(\d+\.\d+)',os.path.basename(f))[1])]=f
L=list(range(a,b+1)); os.makedirs(R+'film/out',exist_ok=True); im=Image.new('RGB',(n*W,-(-len(L)//n)*H)); d=ImageDraw.Draw(im)
for i,k in enumerate(L):
    f=min(fs,key=lambda t:abs(t-T[k-1])); I=Image.open(fs[f]).convert('RGB'); im.paste(I.resize((W,H)),(i%n*W,i//n*H)); d.text((i%n*W+6,i//n*H+4),f'{c}.{k} {I.size[0]} {f}',fill='yellow')
im.save(R+'film/out/gate.png'); print(R+'film/out/gate.png')
