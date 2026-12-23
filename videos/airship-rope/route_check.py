# Camera route of storyboard v1, tested before building: speed, turn, clearance, still stretches.  python3 videos/airship-rope/route_check.py
# Metres in the SHIP's frame: the ship and rope stay put, the GROUND falls away (alt). Rope on x=0,z=0; belly at y=26, hatch at (0,26,0); car at x=5..9, y 23..26.
import json,os,math
W=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'words.json')));w=lambda i:W[i]['start']
END=49.8
ALT=[(0,0),(w(11),0),(w(23),4.6),(w(30),9),(w(41),30),(w(55),60),(w(70),110),(w(82),180),(w(103),300),(w(114),300),(w(120),7),(w(124),9),(w(129),60),(w(137),220),(END,300)]
def alt(t):
    for (a,p),(b,q) in zip(ALT,ALT[1:]):
        if a<=t<=b: u=(t-a)/(b-a); return p+(q-p)*u if min(p,q)<1 else math.exp(math.log(p)+(math.log(q)-math.log(p))*u)   # even zoom, not even metres
    return ALT[-1][1]
R=[(0,(.5,1.5,1.3),(0,1.35,0),'1 hands on the rope'),(w(4),(1.5,1.0,2.8),(0,3.2,-.4),'1 giant'),(w(5)+.3,(2.4,1.1,4.6),(0,7,-1.5),'1 airship'),(w(8)+.1,(2.0,1.2,4.0),(0,2.6,-.6),'1 rope'),(w(11)+.1,(1.6,1.9,3.4),(0,2.0,0),'1 shoots'),(w(14),(1.9,3.0,3.3),(0,1.4,0),'1 sky'),
(w(16),(.9,2.7,1.9),(-.1,.9,0),'2 let go'),(w(19),(.6,2.6,1.7),(0,1.7,0),'2 hang on'),
(w(23),(1.6,1.2,3.2),(.7,-1.6,.2),'3 drops'),(w(26),(2.2,-2.6,4.2),(1.0,-6,.6),'3 lands'),(w(28),(2.0,-4.2,4.0),(1.0,-8.0,.6),'3 arm'),
(w(33),(1.5,.9,2.5),(0,1.3,0),'4 one second'),(w(36),(.9,2.7,1.8),(0,.9,0),'4 too long'),(w(41),(.5,3.3,1.3),(.1,-6,-.4),'4 too high'),(w(43),(.6,3.2,1.6),(.1,-3,-.4),'4 jump'),
(w(45),(1.9,1.8,3.0),(.2,1.5,0),'5 two sailors'),(w(50),(1.6,1.7,2.3),(.5,1.6,0),'5 grip'),(w(52),(1.8,1.3,2.6),(1.0,-1.2,.4),'5 caps drift'),(w(55),(1.7,.9,3.0),(1.1,-3.0,.4),'5 deaths'),
(w(58),(.8,.8,4.4),(0,1.4,0),'6 only one'),(w(60),(-.6,1.2,5.6),(0,1.6,0),'6 left'),
(w(65),(-1.0,1.9,2.0),(0,1.75,0),'7 Bud, face'),(w(68),(-1.4,1.7,2.1),(0,1.6,0),'7 teenage'),(w(72),(-1.4,3.0,2.6),(-.3,-4,-1.2),'7 SAN DIEGO roof'),(w(73)+.2,(-1.0,3.6,3.0),(0,-4,-1.4),'7 hold roof'),(w(75)+.1,(2.6,14,4.6),(4.6,19,-.4),'7 up the rope'),(w(77),(5.6,24.6,2.0),(6.2,24.0,-.3),'7 logbook 1932'),(w(77)+.8,(5.8,24.55,1.7),(6.2,24.0,-.3),'7 hold log'),
(w(81),(6.0,24.9,.6),(6.0,27.6,-1.0),'8 ladder'),(w(83),(5.6,28.4,.6),(4.4,32,-2.4),'8 cell swells'),(w(86),(5.0,28.8,.8),(3.6,32,-2.6),'8 helium'),(w(90),(4.3,28.2,.7),(3.0,27.8,-2.2),'8 burned'),(w(92),(3.6,28.0,.2),(2.6,27.7,-2.2),'8 40 tons'),(w(98),(1.0,28.2,1.0),(0,24,-.1),'8 hatch'),(w(101),(.7,26.6,.9),(0,10,-.2),'8 down the rope'),
(w(103),(.9,20,1.3),(0,2,0),'9 at'),(w(105),(1.2,5.2,2.2),(0,1.4,0),'9 2,000 feet'),(w(107)+.2,(1.7,1.6,2.7),(0,1.2,0),'9 straddles'),(w(110),(1.5,1.0,2.4),(0,.8,0),'9 peg'),(w(115),(.9,1.5,1.7),(0,1.2,0),'9 ties'),(w(117),(.8,1.5,1.5),(0,1.3,0),'9 on'),
(w(118),(1.5,2.3,2.6),(0,-1.2,0),'10 landing'),(w(120),(2.5,.7,4.4),(0,-1.6,0),'10 smash'),(w(124),(2.2,1.0,4.0),(0,.6,0),'10 ground'),
(w(127),(1.1,3.5,1.7),(0,1.7,0),'11 yells up'),(w(131),(.8,3.4,1.3),(0,1.8,0),'11 hell'),(w(135),(.7,3.5,1.4),(0,1.8,0),'11 land'),(w(136),(.9,3.6,1.7),(0,1.8,0),'11 me'),
(w(140),(2.6,3.4,5.4),(0,3.0,0),'12 hour'),(w(142),(2.2,8.0,5.0),(0,7.6,0),'12 swings'),(w(146),(1.9,21.5,3.0),(0,21.5,0),'12 crew'),(w(147),(1.0,24.2,1.1),(0,25.4,0),'12 winches'),(w(149),(.95,27.7,1.15),(-.3,27.4,-.3),'12 inside'),
(w(151),(1.0,28.0,2.2),(-.3,27.7,-.4),'13 hung on'),(w(155),(.7,28.0,1.8),(-.3,27.8,-.4),'13 said'),(w(157),(.5,28.1,1.7),(-.2,27.8,-.4),'13 wouldnt'),(w(160),(.9,27.9,2.1),(0,27.6,-.3),'13 again'),(w(162),(1.05,28.05,2.4),(0,27.5,-.2),'13 love'),(w(164)+.2,(.8,27.75,1.7),(0,27.4,-.1),'13 money'),(END,(.5,27.5,1.3),(0,27.35,0),'13 hands = frame 0')]
def ang(a,b):
    n=lambda p,q:[(j-i)/math.dist(p,q) for i,j in zip(p,q)]
    return math.degrees(math.acos(max(-1,min(1,sum(i*j for i,j in zip(n(*a),n(*b)))))))
def gap(p,t):
    x,y,z=p; g=math.hypot(x,z)                                # rope
    if y<26.2 and not math.hypot(x,z)<1.6 and not(4.6<x<7.4 and abs(z)<2.4): g=min(g,26.2-y)   # belly skin, open at the hatch and at the ladder
    return min(g,y+alt(t))                                    # ground
bad=path=v=tr=0;mg=99
for a,b in zip(R,R[1:]):
    dt=b[0]-a[0]
    if dt<=0: print('ORDER',a[3],b[3]);bad+=1;continue
    d=math.dist(a[1],b[1]);y=ang((a[1],a[2]),(b[1],b[2]))/dt;path+=d;v=max(v,d/dt);tr=max(tr,y)
    g=min(gap([p+(q-p)*u/40 for p,q in zip(a[1],b[1])],a[0]+dt*u/40) for u in range(41));mg=min(mg,g)
    f=[n for n,c in(('SPEED',d/dt>25),('TURN',y>200),('CLOSE',g<.5),('STILL',d/dt<.2 and y<8 and dt>.5)) if c]
    if f: bad+=1;print(f'{a[0]:6.2f}-{b[0]:6.2f} {d/dt:5.1f} m/s {y:5.0f} deg/s gap {g:.2f}  {a[3]} -> {b[3]} {f}')
print(f'{len(R)} landings, {path:.0f} m, fastest {v:.1f} m/s, fastest turn {tr:.0f} deg/s, nearest {mg:.2f} m, problems {bad}')
