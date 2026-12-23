# Camera route of storyboard v1, tested before building: speed, turn, still stretches, walls.  python3 videos/elevator-fall/route_check.py
# Metres, x east, y up, z towards the street. Shaft A x=-1.2 (her own car), shaft B x=1.2 (the car that falls), both at z -1..1. 80th floor y=40, lobby y=0,
# basement y=-5, window wall z=9 (engine hole: x -2..3.5, y 39..43.5), street beyond it, hospital door z=24.
import json,os,math
W=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'words.json')))
w=lambda i:W[i]['start']; END=round(W[-1]['end']+.9,2)
def car(t):   # floor height of the falling car: drops from 14.0, hangs in stopped time 19.2-32.0, then the air slows it into the pit
    if t<14: return 40
    if t<19.2: return 40-6*((t-14)/5.2)**1.3
    if t<32: return 34
    return max(-5,34-39*((t-32)/(w(135)-32))) if t<w(135) else -5
C=lambda t,x,y,z:(x,car(t)+y,z)
R=[]
def k(t,p,l,n,fr=0): R.append((t,C(t,*p) if fr else p,C(t,*l) if fr else l,n))
k(0,(-1.2,41.5,-.6),(-1.1,41.3,8),'1 glove on the lever')
k(w(5),(-1.15,41.52,-.2),(-1,41.5,8),'1 gate opens'); k(w(8),(-1.0,41.55,.3),(-.6,41.6,8),'1 man turns')
k(w(10),(-.9,41.55,.75),(.4,42,9),'1 bomber'); k(w(11),(-.9,41.55,.6),(.4,42,9),'1 smashes'); k(w(14),(-1.1,41.3,.1),(.2,41.7,8),'1 blown back')
k(w(17),(-.8,41.2,1.3),(.4,41.1,5),'2 throws'); k(w(19),(.2,40.5,4.0),(-1.0,41.0,.5),'2 out'); k(w(20),(.2,40.45,3.9),(-.1,40.6,2.8),'2 burned'); k(w(22),(.2,40.5,3.9),(.3,41.6,2.6),'2 alive')
k(w(24),(.6,41.1,3.4),(1.3,41.9,2.4),'3 rush'); k(w(27),(1.2,41.2,1.0),(1.9,41.7,2.6),'3 through the doors'); k(w(31),(1.2,41.3,-.5),(1.2,41.5,6),'3 doors'); k(w(32)+.25,(1.2,41.35,-.35),(1.2,41.5,6),'3 close')
k(w(34),(1.2,41.45,-.1),(1.2,42.2,1.2),'4 safe'); k(w(37),(1.2,42.2,-.2),(1.2,46,-.05),'5 roof hatch'); k(w(39),(1.25,43.3,-.35),(1.2,47,.1),'5 snap')
k(w(40),(1.2,41.7,-.4),(1.2,42.2,1.2),'6 drop'); k(w(42),(1.2,1.6,-.4),(1.4,2.2,1.2),'6 75',1); k(w(43),(1.2,1.65,-.45),(1.0,1.6,3),'6 floors',1)
k(w(44),(1.0,1.6,-.1),(2.2,1.45,-.2),'6 yelling',1); k(w(46),(1.2,1.5,.3),(1.2,.0,-.3),'6 pounding',1); k(w(49),(1.2,1.35,.3),(1.2,0,-.4),'6 floor',1)
k(w(52),(1.2,1.4,-.5),(2.1,2.0,1.1),'6 brake jaws',1); k(w(55),(1.25,1.45,-.4),(2.1,2.0,1.1),'6 gone',1)
k(w(57),(1.2,36.2,1.7),(1.2,35.2,0),'7 out of the falling car'); k(w(60),(.8,40.9,2.4),(.8,41.4,9),'7 up to the hole'); k(w(61),(.8,41.2,4.2),(.8,41.6,9),'7 July 28th')
k(w(62)+.2,(1,41.4,10.5),(1,41.4,16),'7 1945 page'); k(w(64),(4,40.5,23),(1,42.5,9),'7 turns back'); k(w(66),(4,39.8,26),(1,45,9),'7 Empire State'); k(w(67)+.1,(3.2,40.8,18),(1,42,5),'7 Building')
k(w(69),(1.3,40.6,2.6),(1.0,37.5,.5),'8 back in'); k(w(70)+.1,(1.25,38.4,2.4),(1.2,35.6,0),'8 Betty Lou Oliver'); k(w(72),(1.0,35.5,1.75),(1.2,35.4,0),'8 20'); k(w(77),(1.8,35.4,1.7),(1.0,35.2,0),'8 last day'); k(w(78),(1.7,35.8,2.0),(1.1,35.5,0),'8 work')
k(w(82),(1.3,40.7,2.5),(1.0,41.4,9),'9 smoke runs backwards'); k(w(84),(1.2,41.2,6.0),(.6,42,14),'9 to the hole'); k(w(86),(3.0,42,14),(-3,44,28),'9 lost'); k(w(88),(3.4,42.2,14.5),(-1,43.6,26),'9 fog')
k(w(90),(3.4,42.2,14),(0,42.2,14),'9 engine'); k(w(93),(1.8,42,11.5),(.2,41.5,4),'9 flies ahead'); k(w(95),(1,41.6,6.2),(.2,41.3,0),'9 tore through'); k(w(97),(.4,41.6,2.6),(1.2,42.2,0),'9 shafts'); k(w(98)+.3,(.2,41,1.7),(1.2,38,0),'9 cables fall')
for n,dy,z in ((102,1.6,1.2),(104,.6,.9),(107,-1.4,.9),(109,-1.8,.9),(110,-2.0,.9)):
    t=w(n); k(t,(-1.1,car(t)+dy,z),(1.2,car(t)+(1 if n<106 else -.7),0),'10 '+W[n]['w'])
k(w(113),(-.6,-1.5,2.6),(1.2,-3.8,2.6),'10 bike'); k(w(115),(-.4,-3.4,4.4),(1.4,-3.9,2.8),'10 pump'); k(w(117),(.2,-3.6,3.9),(1.5,-3.9,2.8),'10 thumb'); k(w(120),(.1,-3.55,4.0),(1.5,-3.6,2.8),'10 end')
k(w(124),(.4,-3.6,3.9),(1.2,-3.4,0),'11 bottom'); k(w(127),(.7,-3.9,3.0),(1.2,-4.0,0),'11 cables'); k(w(130),(.9,-4.2,2.4),(1.2,-4.3,0),'11 pile up'); k(w(133),(1.2,-4.1,2.5),(1.2,-3.6,0),'11 spring')
k(w(135),(1.0,-3.5,4.4),(1.2,-3.5,0),'12 hits'); k(w(137),(2.6,-3.4,4.3),(1.2,-3.6,0),'12 round the pillar'); k(w(140),(2.7,-3.2,2.9),(1.3,-4.2,1.1),'12 neck'); k(w(141),(2.4,-3.0,2.8),(1.3,-4.2,1.2),'12 back'); k(w(143),(1.9,-2.9,2.7),(1.2,-4.2,1.3),'12 pelvis'); k(w(145),(1.6,-3.3,2.5),(1.2,-4.1,1.2),'12 lives')
k(w(147),(3.6,-2.4,7),(3.4,-.5,12),'13 up the ramp'); k(w(149),(2.6,1.5,14),(1.4,1.6,24),'13 four months'); k(w(152),(1.6,1.45,19.6),(1.0,1.3,24),'13 hospital'); k(w(154),(.4,1.35,18.6),(1.0,1.2,22),'13 crutches')
k(w(155),(-1.4,1.4,15.6),(-.2,1.3,19.5),'13 goes'); k(w(156),(-2.0,1.5,13.0),(-.8,1.3,16.5),'13 straight'); k(w(157),(-1.6,1.5,6.0),(-1.2,1.4,11),'13 back'); k(w(158),(-1.2,1.5,-.4),(-1.1,1.4,5),'13 into the car'); k(w(159)+.15,(-1.2,1.6,-.6),(-1.1,1.6,4),'13 rides')
k(w(162),(-1.2,17.6,-.6),(-1.1,17.7,3),'13 all'); k(w(164),(-1.2,32.6,-.6),(-1.1,32.6,4),'13 way'); k(w(167),(-1.2,41.3,-.9),(-1.1,41.6,8),'13 top'); k(END,(-1.2,41.5,-.6),(-1.1,41.3,8),'loop')
def d(a,b): v=[q-p for p,q in zip(a,b)]; n=math.hypot(*v); return [c/n for c in v]
def wall(p):
    x,y,z=p
    if abs(z-9)<.12 and y>-5 and not(-2<x<3.5 and 39<y<43.5) and not(-3<x<0 and 0<y<4) and not(2.4<x<4.6 and -4<y<1.5): return 'street wall'
    if abs(y-39.8)<.1 and 1.0<z<9 : return '80th floor slab' if not(z<2.8) else 0
    if abs(y+.2)<.1 and 1.0<z<9 and not(z<2.8): return 'lobby slab'
    return 0
bad=0;v=tr=path=0
for a,b in zip(R,R[1:]):
    dt=b[0]-a[0]
    if dt<=0: print('ORDER',a[3],b[3]);bad+=1;continue
    dist=math.dist(a[1],b[1]);da,db=d(a[1],a[2]),d(b[1],b[2]);ang=math.degrees(math.acos(max(-1,min(1,sum(p*q for p,q in zip(da,db))))))/dt
    path+=dist;v=max(v,dist/dt);tr=max(tr,ang)
    h={wall([p+(q-p)*u/400 for p,q in zip(a[1],b[1])]) for u in range(401)}-{0}
    f=[n for n,c in(('SPEED',dist/dt>25),('TURN',ang>260),('STILL',dist/dt<.2 and ang<6),('WALL '+str(h),bool(h))) if c]
    if f: bad+=1;print(f"{a[0]:6.2f}-{b[0]:6.2f} {dist/dt:5.1f} m/s {ang:5.0f} deg/s  {a[3]} -> {b[3]} {f}")
print(f'{len(R)} landings, {path:.0f} m, fastest {v:.1f} m/s, fastest turn {tr:.0f} deg/s, problems {bad}, film {END} s')
