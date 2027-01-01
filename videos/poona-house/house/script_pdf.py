# python house/script_pdf.py 4 9 : the recording script of those chapters -> out/script.html (for a PDF) and out/*.txt (words only)
import re,sys,html,os,base64
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); a,b=int(sys.argv[1]),int(sys.argv[2]); A,B=open(R+'/recording_script.md').read().split('# Part B')[:2]; B=B.split('# Part C')[0]
out=[]; txt=[]; n=w=0
def block(t): return [l for l in re.search(r'```text\n(.*?)```',t,re.S).group(1).split('\n') if l.strip()]
style=block(A)[0]
def words(c):
    t=re.search(rf'^## Chapter {c}:.*?(?=^## Chapter|\Z)',A,re.S|re.M).group(0); return t,block(t)
for c in range(a,b+1):
    t,L=words(c); head=t.split('\n')[0][3:]; tip=re.search(r'^\*(.*)\*$',t,re.M).group(1); n+=len(L); w+=sum(len(l.split()) for l in L)
    out.append(f'<section><h2>{html.escape(head)}</h2><p class=tip>How to read it: {html.escape(tip)}</p>'+''.join(f'<p class=l>{html.escape(l)}</p>' for l in L)+'</section>'); txt.append('\n\n'.join(L))
P=[t for t in re.split(r'^## ',B,flags=re.M)[1:] if any(a<=int(x)<=b for x in re.findall(r'Chapter (\d)',t))]; o=''
for t in P: o+=f'<div class=p><h3>{html.escape(t.splitlines()[0])}</h3>'+''.join(f'<p class=tip>{html.escape(x[2:])}</p>' for x in t.splitlines() if x.startswith('- '))+''.join(f'<p class=l>{html.escape(l)}</p>' for l in block(t))+'</div>'
f=base64.b64encode(open(R+'/ch1/out/fonts/baloo.ttf','rb').read()).decode()
open(R+'/out/script.html','w').write(f'''<meta charset=utf8><style>@font-face{{font-family:B;src:url(data:font/ttf;base64,{f})}}@page{{size:A4;margin:14mm 16mm}}body{{font:17px/1.45 B;color:#1c1714}}h1{{font-size:30px;margin:0 0 4px}}h2{{font-size:27px;color:#8c2f2a;border-bottom:2px solid #d8b468;margin:0 0 8px}}h3{{font-size:20px;color:#8c2f2a;margin:0}}.tip{{font-size:14px;color:#6a5a4a;margin:2px 0 12px}}.l{{font-size:18px;line-height:1.3;margin:0 0 7px;padding-top:1px;break-inside:avoid}}section{{break-before:page}}.p{{break-inside:avoid;margin:0 0 20px}}</style>
<h1>The House With One Extra Hand</h1><p>Recording script, chapters {a} to {b}. Chapters 1 to {a-1} are already recorded.</p>
<h3>Narrator: {n} lines</h3><p>Record every chapter in one sitting, with the same voice and the same settings. Save one file per chapter: <b>narrator-4, narrator-5 ... narrator-{b}</b>. Leave a short pause at every line break and read only the lines, not the headings.</p><p>Same voice and style as chapters 1 to 3: <i>{html.escape(style)}</i></p>
<h3>Other people</h3><p>Their {sum(len(block(t)) for t in P)} short lines are on the last page. The narrator does not read them.</p>'''+''.join(out)+f'<section><h2>The other people</h2><p class=tip>Each person is a different voice. Leave one second between two lines.</p>{o}</section>')
open(f'{R}/out/narrator-chapters-{a}-to-{b}.txt','w').write('\n\n\n'.join(txt)+'\n')
ref=sum(len(l.split()) for c in (2,3) for l in words(c)[1]); print(n,'lines',w,'words; at the pace of chapters 2+3:',round(w/ref*187/60,1),'min')
