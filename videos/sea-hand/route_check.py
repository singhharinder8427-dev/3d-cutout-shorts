# Camera route of storyboard v1, tested before building: speed, turn, still stretches, walls.  python3 videos/sea-hand/route_check.py
# Metres, x along the ship, y up, z towards the quay. Seabed y=0, sea surface y=30. The ship lies upside down: toilet x -6..-4, corridor x -4..4, cabin x 4..8,
# rooms y 1..3.4 (old ceiling = floor). Side wall z=3 with a porthole (x 5.4..6.6, y 1.8..3) and a torn side hatch (x 1..3, y 1..3.2). Quay z 18.., y 31.
import json,os,math
W=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'words.json')))
w=lambda i:W[i]['start']; END=round(W[-1]['end']+.9,2)
def ship(t):    # height of the ship above its resting place: at the surface until "flips", on the bottom at "sea"
    a,b=w(7),w(16); u=min(1,max(0,(t-a)/(b-a))); return 28*(1-u*u*(3-2*u))
R=[]
def k(t,p,l,n,s=0):
    d=ship(t) if s else 0; R.append((t,(p[0],p[1]+d,p[2]),(l[0],l[1]+d,l[2]),n))
k(0,(-5.4,2.1,-.3),(-4.2,1.9,.2),'1 hand on the door handle',1); k(w(3),(-5.3,2.2,-.25),(-4.1,2.0,.4),'1 toilet',1); k(w(6),(-5.2,2.3,-.1),(-4.4,2.4,1.2),'1 ship',1)
k(w(8),(-5.2,1.9,.1),(-4.9,2.6,1.4),'1 over: the room turns',1); k(w(10)+.2,(-5.1,2.0,.4),(-4.9,2.5,2.4),'1 sinks: porthole',1); k(w(13)+.2,(-5.0,1.9,.5),(-4.6,2.1,2.0),'1 bottom',1); k(w(16)+.15,(-4.9,1.7,.2),(-4.0,1.6,.4),'1 sea',1)
k(w(18),(-4.7,2.0,.1),(-3,2.0,.1),'2 pitch'); k(w(20),(-4.3,2.2,0),(-2,1.6,0),'2 water'); k(w(22),(-3.8,2.3,0),(-1,1.7,.1),'2 in'); k(w(25),(-3.0,2.35,0),(0,2.1,0),'2 friends'); k(w(28),(-2.2,2.4,0),(1,2.2,0),'2 help')
k(w(31),(-1.6,2.4,0),(1.5,2.2,0),'3 shouting'); k(w(32),(-1.4,2.35,0),(1.5,2.1,0),'3 stops'); k(w(33)-.08,(-1.1,2.3,.05),(1.5,2.0,.1),'3 silence')
k(w(34),(-.8,2.2,.2),(.6,2.0,.7),'4 feel'); k(w(37),(1.6,1.9,.3),(4,1.9,.2),'4 into'); k(w(39),(3.6,1.8,.2),(6,2.0,.4),'4 cabin'); k(w(43),(5.2,2.2,.2),(6,3.0,.6),'4 pocket'); k(w(45),(5.5,2.85,.3),(6.6,2.9,.6),'4 air'); k(w(47),(5.4,2.7,.2),(6.3,3.3,.4),'4 four feet')
k(w(50),(5.4,2.8,.2),(6.4,2.3,.7),'5 water'); k(w(51),(5.4,2.9,.15),(6.5,2.6,.6),'5 rises'); k(w(54),(5.2,2.95,-.1),(6.5,2.3,.5),'5 stack'); k(w(56),(5.3,2.9,-.2),(6.5,2.5,.4),'5 mattresses'); k(w(58),(5.8,3.0,.0),(6.8,2.7,.4),'5 climb'); k(w(60),(6.3,3.05,.2),(7.0,2.8,.9),'5 top')
k(w(62),(6.35,2.95,.0),(6.6,2.5,.9),'6 looks down'); k(w(65),(6.2,3.0,.3),(6.8,2.8,.8),'6 one'); k(w(68),(6.4,2.95,.5),(6.75,2.82,.8),'6 Coke'); k(w(70),(6.2,3.0,.4),(6.3,2.7,1.2),'6 flashlights'); k(w(72),(6.15,2.95,.5),(6.1,2.7,1.2),'6 die'); k(w(75),(6.0,2.9,.8),(6.0,2.6,2.2),'6 day')
k(w(78),(6.0,2.6,1.9),(6.4,2.75,.9),'7 turns back'); k(w(80),(6.05,2.65,1.8),(6.4,2.8,.4),'7 Harrison: his face'); k(w(82),(6.0,2.5,2.3),(6.4,2.75,.4),'7 cook'); k(w(84),(6.0,2.4,3.6),(6.3,2.7,.4),'7 out of the porthole')
k(w(86),(6.5,9,8.5),(6.5,18,6),'7 Nigeria'); k(w(87),(7,17,11),(7,28,5),'7 on'); k(w(89),(7,29.0,13),(6,31.5,4),'7 26th'); k(w(90),(7,31.6,13.5),(5.5,32,4),'7 2013')
k(w(92),(6.8,30.8,12),(6,29,5),'8 see'); k(w(93),(6.6,26,11),(6,20,5),'8 100'); k(w(95),(6.4,18,10.5),(6,12,5),'8 down'); k(w(98),(6.2,8.5,10),(6,6,4),'8 squeezes'); k(w(100),(6.1,5.5,9),(6,4.4,3.5),'8 four rooms'); k(w(104),(6.0,2.6,5),(6.1,2.5,1),'8 into one'); k(w(107),(6.0,2.45,2.4),(6.3,2.8,.4),'8 can'); k(w(108)+.2,(6.0,2.6,1.7),(6.35,2.85,.4),'8 breathe')
k(w(110),(6.0,2.75,1.3),(6.3,2.9,.3),'9 60'); k(w(111),(5.9,2.6,1.6),(6.2,2.6,.2),'9 hours'); k(w(112),(5.95,2.4,2.6),(5.6,2.4,.5),'9 divers'); k(w(113),(5.6,2.5,4.2),(4.4,2.6,2.9),'9 turns along the hull'); k(w(114),(5.0,2.6,5.2),(2.6,2.6,6.4),'9 but'); k(w(117),(4.2,2.3,5.6),(2.4,2.1,6.0),'9 bodies')
k(w(119),(3.0,2.2,4.9),(2.2,2.0,2.6),'10 spots: with the diver'); k(w(121),(2.1,2.1,2.2),(2.6,2.1,.9),'10 through the hatch'); k(w(122)-.2,(2.5,2.0,.9),(4.4,2.2,.5),'10 the hand'); k(w(123),(3.2,2.0,.5),(5.0,2.4,.5),'10 reaches'); k(w(125),(3.9,2.1,.4),(5.2,2.5,.5),'10 almost'); k(w(128),(4.4,2.25,.4),(5.2,2.5,.5),'10 grabs'); k(w(129),(4.1,2.2,.3),(5.2,2.45,.5),'10 him: jerks back')
k(w(130),(4.8,2.2,1.1),(4.2,2.3,.3),'11 the diver shouts'); k(w(132),(5.1,2.3,1.3),(4.5,2.4,.3),'11 again'); k(w(133)+.2,(4.9,2.65,1.6),(5.9,2.8,.4),'11 his face'); k(w(133)+.65,(5.3,2.6,2.2),(6.1,2.85,.4),'11 holds')
k(w(134),(5.9,2.5,3.9),(6.1,3.2,.6),'12 out again'); k(w(136),(6.0,8,6.5),(6,18,5.5),'12 crewmates'); k(w(138),(6,21,8.2),(6,29,7),'12 up'); k(w(140),(6,28.4,9.5),(6,30.3,6.5),'12 home')
k(w(141),(6,30.8,10.5),(6,30.2,6.8),'13 He'); k(w(142),(6,31.6,12.5),(5.4,31.4,7.5),'13 swears'); k(w(144),(5.4,32.4,16.5),(4.6,32.2,20),'13 never'); k(w(147),(5.0,32.5,17.2),(4.0,32.3,20),'13 the sea'); k(w(149),(4.8,32.5,17.6),(3.2,32.3,20.4),'13 again')
k(w(152),(3.0,32.5,17.8),(1.4,32.3,20.6),'14 past the crates'); k(w(155),(1.4,32.5,18.2),(0,32.3,20.6),'14 diver'); k(w(159),(.6,32.5,18.4),(.3,32.4,20.7),'14 handing'); k(w(162),(.5,32.4,18.7),(.4,32.1,20.5),'14 diploma'); k(w(165),(.2,32.6,18.9),(.9,32.7,20.6),'14 the diver'); k(w(167),(.4,32.3,19.2),(.5,32.1,20.5),'14 grabbed'); k(END,(.45,32.25,19.5),(.5,32.1,20.5),'loop: hand on a handle')
def d(a,b): v=[q-p for p,q in zip(a,b)]; n=math.hypot(*v); return [c/n for c in v]
def wall(p,t):
    x,y,z=p; y-=ship(t)
    if not(-6.5<x<8.5 and .5<y<4): return 0
    if abs(z-3)<.1 and not(5.4<x<6.6 and 1.8<y<3) and not(1<x<3 and 1<y<3.2): return 'side wall'
    if abs(z-1)<.06 and x<1: return 'corridor wall'
    if (y<1.15 or y>3.3) and z<3: return 'floor or ceiling'
    if abs(x-4)<.06 and z<3 and not(-.6<z<.8): return 'cabin wall'
    return 0
bad=0;v=tr=path=0
for a,b in zip(R,R[1:]):
    dt=b[0]-a[0]
    if dt<=0: print('ORDER',a[3],b[3]);bad+=1;continue
    dist=math.dist(a[1],b[1]);da,db=d(a[1],a[2]),d(b[1],b[2]);ang=math.degrees(math.acos(max(-1,min(1,sum(p*q for p,q in zip(da,db))))))/dt
    path+=dist;v=max(v,dist/dt);tr=max(tr,ang)
    h={wall([p+(q-p)*u/200 for p,q in zip(a[1],b[1])],a[0]+dt*u/200) for u in range(201)}-{0} if ship(a[0])in(0,28) and ship(b[0])in(0,28) else set()
    f=[n for n,c in(('SPEED',dist/dt>25),('TURN',ang>260),('STILL',dist/dt<.2 and ang<6),('WALL '+str(h),bool(h))) if c]
    if f: bad+=1;print(f"{a[0]:6.2f}-{b[0]:6.2f} {dist/dt:5.1f} m/s {ang:5.0f} deg/s  {a[3]} -> {b[3]} {f}")
print(f'{len(R)} landings, {path:.0f} m, fastest {v:.1f} m/s, fastest turn {tr:.0f} deg/s, problems {bad}, film {END} s')
