# Hand sketches for the chapter 1 storyboard (not film frames): python3 sketch.py -> out/storyboard.html
import os
H=os.path.dirname(os.path.abspath(__file__)); INK='#1b1712'; SKIN='#a9764f'
def L(x1,y1,x2,y2,c=INK,w=4,o=1,d=''): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" opacity="{o}" stroke-dasharray="{d}"/>'
def R(x,y,w,h,c,o=1,s='none',sw=0,r=0): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" opacity="{o}" stroke="{s}" stroke-width="{sw}" rx="{r}"/>'
def P(d,c='none',s=INK,w=3,o=1): return f'<path d="{d}" fill="{c}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" opacity="{o}"/>'
def C(x,y,r,c,s=INK,w=3): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{s}" stroke-width="{w}"/>'
def T(x,y,t,c='#fff',z=16,a='middle',st=''): return f'<text x="{x}" y="{y}" fill="{c}" font-size="{z}" text-anchor="{a}" style="{st}">{t}</text>'
def cam(x1,y1,x2,y2,bend=0):
    mx,my=(x1+x2)/2,(y1+y2)/2+bend
    return f'<path d="M{x1} {y1} Q{mx} {my} {x2} {y2}" fill="none" stroke="#ff5a3c" stroke-width="6" stroke-linecap="round" marker-end="url(#ar)"/>'
def head(x,y,r,skin=SKIN,mood='fear',hair='#15110e',look=0,white=False):
    s=C(x,y,r,skin)+P(f'M{x-r} {y-r*.1} Q{x-r*.9} {y-r*1.25} {x} {y-r*1.1} Q{x+r*.9} {y-r*1.25} {x+r} {y-r*.1} Q{x+r*.4} {y-r*.65} {x-r*.2} {y-r*.55} Z',hair,INK,2)
    e=r*.36
    for k in(-1,1): s+=C(x+k*e,y+r*.02,r*(.2 if mood!='calm' else .13),'#fff',INK,1.5)+C(x+k*e+look*r*.09,y+r*.04,r*.08,INK,INK,1)
    s+= {'fear':f'<ellipse cx="{x}" cy="{y+r*.52}" rx="{r*.17}" ry="{r*.22}" fill="#3a1512"/>','calm':L(x-r*.25,y+r*.5,x+r*.25,y+r*.5,INK,3),'smile':P(f'M{x-r*.3} {y+r*.42} Q{x} {y+r*.75} {x+r*.3} {y+r*.42}','none',INK,3)}[mood]
    if white: s+=P(f'M{x-r*.4} {y+r*.35} Q{x} {y+r*.18} {x+r*.4} {y+r*.35}','none',hair if hair!='#15110e' else '#6b4a2c',5)
    return s
def man(x,y,h,coat='#c9b98f',leg='#8b7d5c',**k):  # y = feet
    r=h*.13; t=y-h
    return L(x-h*.06,y-h*.42,x-h*.09,y,leg,h*.075)+L(x+h*.06,y-h*.42,x+h*.09,y,leg,h*.075)+P(f'M{x-h*.13} {y-h*.38} L{x-h*.12} {t+r*2.1} Q{x} {t+r*1.7} {x+h*.12} {t+r*2.1} L{x+h*.13} {y-h*.38} Z',coat)+head(x,t+r,r,**k)
def saree(x,y,h,col,**k):
    r=h*.13; t=y-h
    return P(f'M{x-h*.19} {y} L{x-h*.1} {t+r*2.2} Q{x} {t+r*1.7} {x+h*.1} {t+r*2.2} L{x+h*.19} {y} Z',col)+P(f'M{x-h*.1} {t+r*2.3} L{x+h*.12} {y-h*.3}','none','#e9d9a6',5)+head(x,t+r,r,**k)
def sit(x,y,h,coat='#c9b98f',leg='#8b7d5c',**k):  # y = feet, seen three-quarter from the front
    r=h*.15; sy=y-h*.36; t=y-h*.98
    return L(x-h*.08,sy,x-h*.2,sy+h*.03,leg,h*.1)+L(x-h*.2,sy+h*.03,x-h*.2,y,leg,h*.08)+L(x+h*.08,sy,x+h*.02,sy+h*.05,leg,h*.1)+L(x+h*.02,sy+h*.05,x+h*.02,y,leg,h*.08)+P(f'M{x-h*.14} {sy} L{x-h*.13} {t+r*2.1} Q{x} {t+r*1.7} {x+h*.13} {t+r*2.1} L{x+h*.14} {sy} Z',coat)+head(x,t+r,r,**k)
BG=R(0,0,560,315,'#4a4338')
def room(floor=215,dark=0):
    s=BG+R(0,floor,560,315-floor,'#6b4a36')
    for i in range(7): s+=L(280+(i-3)*60,floor,280+(i-3)*170,315,'#503626',2)
    return s+(R(0,0,560,315,'#0b0d14',dark) if dark else '')
def rays(o=.22):
    return ''.join(P(f'M{x} 0 L{x+14} 0 L{x-110} 315 L{x-150} 315 Z','#ffd98a','none',0,o) for x in(330,375,420))
def sheet(d): return P(d,'#e9e4d6',INK,3)
DEF='<defs><marker id="ar" markerWidth="5" markerHeight="5" refX="2.6" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5 Z" fill="#ff5a3c"/></marker></defs>'
def watch(x,y,r): return C(x,y,r,'#d8b45a')+C(x,y,r*.78,'#fbf6e6',INK,2)+L(x,y,x,y-r*.6,INK,3)+L(x,y,x+r*.4,y+r*.25,INK,3)

p=[]
# 1
p.append(room(250)+rays(.16)+R(0,225,560,34,'#7a5533',1,INK,3)+sheet('M30 226 Q60 150 150 176 Q190 120 235 170 Q265 118 305 170 Q360 178 400 120 L470 70 Q455 160 560 214 L560 226 Z')+P('M470 70 Q462 58 476 54 M470 70 Q482 60 488 68','none',INK,3)
 +head(92,150,38,look=1)+L(62,190,48,212,INK,5)+T(500,50,'nobody holds it','#ffd98a',15)+cam(150,290,360,290,-14))
# 2
p.append(room(190)+rays(.14)+R(424,70,56,84,'#5a3d26',1,INK,2)+L(428,200,428,150,'#5a3d26',6)+L(477,200,477,150,'#5a3d26',6)+sit(454,202,124,mood='calm',skin='#e8bd9c',white=True,hair='#6b4a2c')+L(442,122,424,140,INK,4)+watch(422,144,10)
 +R(0,262,300,30,'#7a5533',1,INK,3)+sheet('M0 262 Q60 210 130 240 Q170 196 210 238 Q250 210 285 262 Z')+head(52,214,30,look=1)+R(300,120,54,6,'#6d4b2f',1,INK,2)+L(305,126,305,190,'#6d4b2f',5)+L(350,126,350,190,'#6d4b2f',5)+R(316,100,12,20,'#22305e',1,INK,2)+C(341,113,7,'#9fc7c9',INK,2)
 +L(120,60,410,60,'#ffd98a',2,.9,'6 6')+T(265,50,'4 metres of empty floor','#ffd98a',15)+cam(70,140,330,170,-60))
# 3
p.append(BG+R(40,20,170,295,'#5b3d26',1,INK,4)+L(125,20,125,315,INK,3)+R(70,120,110,16,'#2d2b2b',1,INK,3,5)+C(172,128,9,'#8c8c8c')+R(300,40,190,190,'#463020',1,INK,4)+L(395,40,395,230,INK,4)+''.join(L(312,60+i*22,384,60+i*22,'#ffd98a',3,.85)+L(406,60+i*22,478,60+i*22,'#ffd98a',3,.85) for i in range(8))+P('M312 230 L478 230 L380 315 L150 315 Z','#ffd98a','none',0,.18)+T(125,105,'bolt across','#fff',15)+T(395,30,'shutters latched','#fff',15)+cam(110,270,430,262,22))
# 4
p.append(room(150)+rays(.18)+R(150,120,370,20,'#7a5533',1,INK,3)+L(165,140,165,215,'#5a3d26',10)+L(505,140,505,215,'#5a3d26',10)+P('M190 118 L330 112 L450 116','none','#d9c79a',26)+P('M330 112 L450 116','none',SKIN,14)+head(182,96,25,look=0)+sheet('M20 292 Q70 200 130 232 Q190 170 250 236 Q320 210 350 292 Z')+P('M250 236 Q300 170 330 142','none','#e9e4d6',10,.7)+T(455,265,'lens on the floor','#ffd98a',15)+cam(420,292,300,292,0))
# 5
p.append(room(120)+R(60,40,420,26,'#7a5533',1,INK,3)+sheet('M400 40 L470 40 L480 66 L400 66 Z')+''.join(L(x,66,x,230,'#5a3d26',22) for x in(110,330))+L(112,238,20,262,'#e8d2b0',4)+L(330,238,230,262,'#e8d2b0',4)+head(90,30,24,look=1)+L(478,250,478,170,'#8b7d5c',18)+L(515,235,500,165,'#8b7d5c',18)+R(462,248,40,14,'#2b1d14',1,INK,2,5)+R(505,232,40,14,'#2b1d14',1,INK,2,5)+T(490,292,'his feet pull back','#ffd98a',14)+cam(150,288,330,288,0))
# 6
p.append(room(225)+rays(.3)+R(130,205,300,18,'#7a5533',1,INK,3)+L(145,223,145,285,'#5a3d26',9)+L(415,223,415,285,'#5a3d26',9)+P('M186 118 Q262 136 322 112','none','#d9c79a',36)+P('M322 112 Q362 100 392 128','none',SKIN,13)+P('M392 128 L402 158','none',SKIN,11)+P('M322 122 Q356 118 376 146','none',SKIN,13)+P('M376 146 L382 172','none',SKIN,11)+P('M214 130 Q218 160 208 188','none',INK,5)+P('M236 132 Q242 160 236 186','none',INK,5)+f'<g transform="rotate(-78 158 112)">'+head(158,112,29)+'</g>'+f'<ellipse cx="280" cy="296" rx="110" ry="9" fill="#000" opacity=".45"/>'+L(425,140,425,203,'#ffd98a',3,1,'5 5')+T(448,250,'nothing under him','#ffd98a',15)+man(505,212,120,mood='fear',skin='#e8bd9c',white=True,hair='#6b4a2c')+cam(90,275,90,170,0))
# 7
p.append(room(175)+rays(.34)+P('M120 300 Q130 210 170 206 Q210 210 222 300 Z','#d9c79a')+head(170,160,48,look=2.6)+P('M205 236 Q236 246 214 214','none',INK,6)+P('M345 60 Q420 110 395 190 Q380 250 420 300 L450 300 Q425 240 440 180 Q450 100 375 50 Z','#4a4338','none',0,.85)+''.join(C(300+(i*47)%230,40+(i*61)%230,2,'#ffe6b0','none',0) for i in range(34))+T(462,40,'dust parts round nothing','#ffd98a',14)+cam(215,110,390,96,-26))
# 8
p.append(BG+R(0,0,560,40,'#3a3329')+R(0,250,560,65,'#6b4a36')+R(20,30,130,235,'#ffe2a6',.5,INK,4)+man(105,270,190,mood='fear',skin='#e8bd9c',white=True,hair='#6b4a2c')+man(238,268,184,coat='#efe9da',leg='#efe9da',mood='fear',look=-1)+saree(318,268,172,'#3f6b62',skin='#e2b594',hair='#7a5a34',look=-1)+saree(396,268,168,'#6a4a7a',skin='#e2b594',hair='#4a3422',look=-1)+R(376,196,34,24,'#7b2e22',1,INK,2)+man(470,268,160,coat='#a65b3a',leg='#d8cdb4',look=-1)+R(520,0,40,315,'#000',.75)+cam(130,296,520,296,0))
# 9
p.append(R(0,0,560,315,'#1c2030')+R(0,0,70,315,'#000')+R(70,210,490,105,'#5a3a24',1,INK,3)+P('M400 210 L340 70 L500 70 Z','#ffd98a','none',0,.22)+R(412,120,14,90,'#8a6a2c',1,INK,2)+P('M380 124 L395 78 L445 78 L460 124 Z','#d9a94a')+sit(190,330,250,coat='#6f6250',mood='calm',skin='#e8bd9c',white=True,hair='#cfcac0',look=1)+P('M262 262 L430 246 L452 300 L276 314 Z','#f3ead2')+''.join(L(290,272+i*8,415-i*4,262+i*8,'#5a5a78',2) for i in range(3))+T(392,298,'J. D. Jenkins','#22305e',17,'middle','font-style:italic')+P('M246 220 Q300 240 350 290','none',INK,7)+T(498,150,'years later','#ffd98a',15)+cam(262,110,372,232,-14))
# 10
p.append(BG+R(0,250,560,65,'#6b4a36')+R(330,30,130,235,'#241c14',1,INK,4)+R(462,30,60,235,'#5b3d26',1,INK,4)+man(300,268,196,mood='smile',skin='#e8bd9c',white=True,hair='#6b4a2c',look=1)+man(90,268,184,coat='#efe9da',leg='#efe9da',mood='calm',look=1)+saree(170,268,170,'#3f6b62',skin='#e2b594',hair='#7a5a34',mood='calm',look=1)+man(385,264,104,coat='#d9c79a',leg=SKIN,mood='calm',look=-1)+watch(334,176,11)+T(246,40,'so sure of himself','#ffd98a',15)+cam(200,298,400,290,0))
# 11
p.append(room(170)+rays(.24)+R(200,120,190,16,'#7a5533',1,INK,3)+L(212,136,212,178,'#5a3d26',7)+L(378,136,378,178,'#5a3d26',7)+sheet('M205 120 Q240 92 285 108 Q325 84 350 92 L392 58 Q384 104 390 120 Z')+head(222,96,16)+P('M0 315 L0 262 Q60 246 128 262 L140 315 Z','#5a3d26')+P('M560 315 L560 262 Q500 246 432 262 L420 315 Z','#5a3d26')+watch(80,276,17)+T(280,300,'YOU are in his chair','#ffd98a',19)+cam(280,276,280,206,0))
# 12
p.append(R(0,0,560,315,'#07070a')+R(195,0,170,315,'#22180f',1,'#000',4)+R(225,140,110,14,'#3a3836',1,'#000',3,5)+T(280,75,'THE HOUSE WITH','#e7dcc3',34,'middle','font-weight:800;letter-spacing:3px')+T(280,215,'ONE EXTRA HAND','#e7dcc3',34,'middle','font-weight:800;letter-spacing:3px')+T(280,290,'black, only the watch ticking','#ffd98a',15))
I=[('0:00-0:05','LOW, level with the mattress','कोई इस बच्चे की चादर खींच रहा है।','The sheet is already sliding when the film starts. One corner stands up in the air as if pinched.','Slides along the bed with the cloth'),
('0:05-0:12','OVER THE BOY, wide','लेकिन कमरे में एक ही आदमी है, और वो दूर कोने में कुर्सी पर बैठा है।','The boy looks to his side, then we see how far away the man is. He leans forward.','Rises over the boy, lands on the chair on "कुर्सी"'),
('0:12-0:16','CLOSE PASS, door and shutters','दरवाज़ा बंद है, खिड़कियाँ बंद हैं।','Heavy bolt across the door. Shutters latched, only thin lines of sun.','One pass: bolt on "दरवाज़ा", latch on "खिड़कियाँ"'),
('0:16-0:21','FLOOR, looking up at the bed','चादर नीचे गिर जाती है।','A last pull. The sheet lands right in front of us. The boy lies in full view, hands at his sides. 3 s silence.','Sinks to the floor with the sheet, then almost still'),
('0:21-0:28','FLOOR, beside the bed leg','फिर पलंग सरकता है, कमरे के बीच तक।','Bed legs scrape two lines into the floor. The man pulls his feet up.','Rides beside the leg to the middle of the room'),
('0:28-0:42','SIDE, bed height, wide','और फिर आठ साल का वो लड़का बिस्तर से ऊपर उठता है, हवा में, और धीरे से ज़मीन पर रख दिया जाता है।','He rises. Light passes under him. 3 s hang in silence. Then he is set down: feet, back, head last.','Rises with him, looks under him, comes down with him'),
('0:42-0:51','CLOSE, his face, then what he sees','लड़का कहता है, उसे एक हाथ महसूस हुआ। ऐसा हाथ, जो दिखता नहीं।','He touches his own side and looks past us. We look too: only dust, moving round a shape that is not there.','In to his face, then turns to the empty air on "दिखता नहीं"'),
('0:51-0:55','PASSAGE, eye level','ये किसी फ़िल्म का सीन नहीं है।','The man throws the door open. The family was listening: father steps in, mother runs past, aunt grips her diary, cook backs off.','Backs out through the door, along their faces, into the dark end'),
('0:55-1:05','OVER HIS SHOULDER, desk at night','ये बात उस आदमी ने अपने नाम के साथ लंदन की एक मशहूर पत्रिका को लिखकर भेजी थी।','Years later, grey now, he signs his real name. His hand shakes.','Out of the dark, in on the signature on "अपने नाम"'),
('1:05-1:11','PASSAGE, his back, minutes before it all','वो तो ये मानकर गया था कि घरवालों को धोखा हुआ है।','Back to 1:25 that day. Young, smiling, he pats the father\'s shoulder, sends the family out and walks in.','Back through the dark, follows him in; the door shuts behind us'),
('1:11-1:24','FROM THE CHAIR: your eyes','अब बताओ, उस कुर्सी पर अगर तुम होते, तो बैठे रहते, या भाग जाते?','His chair is empty. We sit in it. His watch lies on the arm. Silence... then a corner of the sheet lifts.','Turns, sits, then holds almost still: the only long hold'),
('1:24-1:27','TITLE','(no voice)','Black. The bolt slides shut. Title.','Still')]
# floor plan
def plan():
    s=R(60,40,640,400,'#efe6d2',1,INK,8)+R(60,440,980,130,'#d9ccb0',1,INK,8)+R(1040,300,300,270,'#c6c9d6',1,INK,8)
    s+=R(560,434,90,12,'#8a5a34',1,INK,2)+T(605,428,'door',INK,17)+''.join(R(x,33,110,14,'#ffd98a',1,INK,2)+T(x+55,26,'shut window',INK,17) for x in(210,430))
    s+=R(80,170,90,180,'#b98a5c',1,INK,3)+T(125,160,'bed starts here',INK,17)+R(300,170,90,180,'#b98a5c',.45,INK,3)+T(345,372,'bed ends here',INK,17)+P('M176 260 L292 260','none','#8a5a34',4)
    s+=R(620,60,56,56,'#7a5533',1,INK,3)+T(648,140,'chair',INK,17)+R(440,60,100,44,'#9b7a4e',1,INK,3)+T(490,124,'ink, paperweight',INK,16)+T(120,410,'toys',INK,17)+C(80,420,7,'#b3402e')+C(160,420,7,'#3f6b62')
    s+=T(250,545,'passage: the family listens here',INK,18)+R(1034,470,12,80,'#111')+T(960,545,'dark',INK,18)+T(1190,330,'his desk, years later',INK,18)+R(1140,400,110,60,'#7a5533',1,INK,3)
    pts=[(225,330),(255,150),(560,215),(400,404),(250,392),(470,300),(545,370),(720,490),(1110,490),(640,515),(648,88)]
    s+=P('M225 330 C205 230 210 170 255 150 S470 150 560 215 S540 400 400 404 S290 430 250 392 S250 380 330 390 S440 370 470 300 S520 330 545 370 S600 400 604 440 S640 485 720 490 L1110 490','none','#ff5a3c',5,.9)+P('M1110 505 L640 515 C590 515 590 470 598 440 C600 330 690 220 652 110','none','#2f6f8f',5,.95)+T(880,530,'way back (blue)','#2f6f8f',17)
    for i,(x,y) in enumerate(pts): s+=C(x,y,17,'#ff5a3c',INK,3)+T(x,y+6,str(i+1),'#fff',18,'middle','font-weight:800')
    return f'<svg viewBox="0 0 1400 600" width="100%">{s}</svg>'
cards=''.join(f'<div class="c"><svg viewBox="0 0 560 315" width="100%">{DEF}{a}</svg><div class="h"><b>{i+1}</b><span>{x[1]}</span><em>{x[0]}</em></div><p class="v">{x[2]}</p><p>{x[3]}</p><p class="m">Camera: {x[4]}</p></div>' for i,(a,x) in enumerate(zip(p,I)))
open(os.path.join(H,'out','storyboard.html'),'w').write(f'''<!DOCTYPE html><meta charset="utf-8"><title>Chapter 1 storyboard</title><style>
@font-face{{font-family:B;src:url(../../../../fonts/BALOO)}}
body{{margin:0;background:#17140f;color:#efe6d2;font-family:B,"Noto Sans Devanagari",sans-serif;width:1800px}}main{{padding:44px}}h1{{font-size:44px;margin:0}}.s{{color:#c8bda6;font-size:22px;margin:4px 0 24px}}
.g{{display:grid;grid-template-columns:repeat(3,1fr);gap:26px}}.c{{background:#25201a;border-radius:10px;overflow:hidden;padding-bottom:10px}}svg{{display:block}}.c p{{margin:6px 16px;font-size:18px;line-height:1.35}}.h{{display:flex;gap:12px;align-items:center;padding:10px 16px 0;font-size:18px;color:#ffd98a}}.h b{{background:#ff5a3c;color:#fff;border-radius:50%;width:32px;height:32px;display:grid;place-items:center;flex:none}}.h em{{margin-left:auto;font-style:normal;color:#c8bda6;white-space:nowrap}}.v{{font-size:21px!important;color:#fff}}.m{{color:#ff9a80}}
.pl{{background:#f7f0df;border-radius:10px;margin:0 0 30px;padding:16px}}</style><main><h1>Chapter 1: the closed room</h1><p class="s">11 angles, one unbroken camera, 1 min 27 s. Rough sketches for angle and position, not the final look. Red arrow = camera move.</p><div class="pl">{plan()}</div><div class="g">{cards}</div></main>'''.replace('BALOO',next((f for f in sorted(os.listdir(os.path.join(H,'../../../fonts'))) if 'aloo' in f.lower()),'none')))
