# python house/stills_sheet.py : one sheet per chapter from ch*/out/stills, and before_after.jpg against the finished videos
import glob, os, re, subprocess, io
from PIL import Image, ImageDraw, ImageFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],26); W,H=960,540
T={l.split()[0]:[float(x) for x in l.split()[1].split(',')] for l in open(f'{R}/house/stills_times.txt') if l.strip()}
def st(ch):
    a={float(re.search(r't?(\d+\.\d+)',os.path.basename(f)).group(1)):f for f in sorted(glob.glob(f'{R}/{ch}/out/stills/*.*g'), key=os.path.getmtime)}
    return {t:a[t] for t in T[ch]}
for n in [int(a[2:]) for a in T]:
    s=sorted(st(f'ch{n}').items()); rows=-(-len(s)//3); im=Image.new('RGB',(3*W+20,rows*(H+10)),'#17120f'); d=ImageDraw.Draw(im)
    for i,(t,f) in enumerate(s): x,y=(i%3)*(W+10),(i//3)*(H+10); im.paste(Image.open(f).convert('RGB').resize((W,H)),(x,y)); d.rectangle((x,y,x+110,y+38),fill='#000'); d.text((x+8,y+4),f'{t:.1f} s',font=F,fill='#ffd98a')
    im.save(f'{R}/ch{n}/out/detail_chapter_{n}.jpg',quality=88)
Q=[(1,33.5),(1,58.3),(2,19.8),(2,48.6),(2,70.5),(3,6.8),(3,10.8),(3,69.8)]; im=Image.new('RGB',(2*W+20,len(Q)*(H+12)+56),'#17120f'); d=ImageDraw.Draw(im); d.text((14,12),'BEFORE',font=F,fill='#c9b48c'); d.text((W+34,12),'AFTER',font=F,fill='#ffd98a')
for j,(n,t) in enumerate(Q):
    b=subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',f'{R}/ch{n}/out/pune-house-chapter-{n}.mp4','-frames:v','1','-f','image2pipe','-c:v','png','-'],capture_output=True).stdout; y=56+j*(H+12)
    im.paste(Image.open(io.BytesIO(b)).convert('RGB').resize((W,H)),(0,y)); im.paste(Image.open(st(f'ch{n}')[t]).convert('RGB').resize((W,H)),(W+20,y))
im.save(f'{R}/ch3/out/before_after_all.jpg',quality=88)
