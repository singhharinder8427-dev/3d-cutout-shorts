# Camera route of storyboard v1, tested before building: speeds, turns, clearance to the tower, still stretches.  python3 videos/pisa-tower/route_check.py
# Metres, x east (the tower leans east), y up, z towards the lens. Tower: 28 m tall, radius 3.6, foot at the origin.
import json, os, math
W=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'words.json')));w=lambda i:W[i]['start']
sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(min(1,max(0,(x-a)/(b-a))))
def tilt(T): return math.radians(8+0.5*sm(w(64),w(67),T)-3*sm(w(148),w(155)+.3,T))
ENG,SEL,PIT,TAB,CARD=(-6.4,1.2,5.4),(9,1.3,5.6),(-5,-1.2,3.2),(12.2,.8,8.6),(7.6,1.5,7.0)
R=[(0,(-8.6,.7,8.4),(-5.6,1.1,4.6),'1 drill already throwing dirt'),(w(4),(-8.2,1.0,8.8),(-5.4,1.4,4.4),'1 dirt flies'),(w(9),(-9.0,6,18),(0,13,0),'1 up the tower'),(w(15),(-3,17,24),(1.5,15,0),'1 whole tower, leaning'),(w(20),(5,12,22),(3,13,0),'1 over the lean side'),(w(22)+.3,(8.5,4.5,15),(9,1.6,5.6),'1 falls to the stall'),
(w(28),(9.4,1.6,9.6),SEL,'2 seller'),(w(32),(8.7,1.2,8.6),(8.8,.9,5.9),'2 tray'),(w(35),(9.6,.6,8.5),(8.6,.3,6.4),'2 towers bounce'),(w(38),(10.0,1.6,8.0),SEL,'3 his face'),(w(43),(9.6,1.6,7.9),(8.7,1.35,5.6),'3 hole?'),
(w(47),(-3.6,1.6,9.6),ENG,'4 engineer'),(w(51),(-4.6,1.5,8.6),(-6.4,1.6,5.4),'4 longer drill'),(w(55),(-6,4,17),(0,9,0),'5 up'),(w(58),(1,10,25),(1.4,13,0),'5 weight'),(w(64),(8,15,24),(2,15,0),'5 leans'),(w(67),(10.5,9,18),(5,14,0),'5 shadow on the stall'),
(w(71),(10.4,1.9,10),SEL,'6 seller, morning'),(w(77),(9.6,1.6,8.6),(8.8,1.4,5.7),'6 flat tower'),(w(83),(10.1,1.55,8.2),SEL,'6 taunt'),(w(87),(9.2,1.55,8.3),(8.7,1.35,5.7),'6 next week'),
(w(90),(8.3,1.5,8.6),CARD,'7 postcard rack'),(w(93),(7.75,1.5,7.75),CARD,'7 paper theatre'),(w(101),(7.5,1.52,7.6),(7.62,1.52,7),'7 paper tower leans'),(w(105),(4.5,1.7,10.8),(1.5,1.3,7.4),'8 joins his walk'),(w(110),(-3.0,1.7,10.6),(-4.4,1.3,6.4),'8 walks with him'),(w(113),(-6.0,2.6,11.5),(-2,6,0),'8 the high side'),(w(118),(-6.4,.5,7.6),(-5.2,-.6,3.6),'8 pit edge'),(w(125),(-5.7,-.5,6.0),PIT,'8 one scoop'),
(w(128),(-5.0,-.9,5.4),(-4.4,-1.3,3.0),'9 drill bites'),(w(132),(-5.6,2.4,8.4),(-2.5,4,0),'9 stones creak'),(w(136),(-1,5.5,17),(1.5,1.6,7.2),'9 the square'),(w(139),(1,3,14),(2.2,1.4,7.4),'9 held breath'),
(w(143),(-4.4,-.4,6.2),PIT,'10 tunnel shuts'),(w(148),(-6.2,1.0,9.0),(-3.4,.6,1),'10 high side sinks'),(w(152),(-6,9,22),(0,13,0),'10 tower'),(w(155),(-2,14,26),(.8,14.5,0),'10 up'),
(w(160),(-7,6,17),(-9.5,1.4,7),'11 dirt pile'),(w(163),(-9.6,2.2,13),(-10,1.4,7),'11 70 tons'),(w(169),(-4,16,22),(.6,22,0),'11 top'),(w(173),(1,25.5,13),(2,26.6,0),'11 17 inches'),
(w(178),(11.0,2.6,13),TAB,'12 table'),(w(183),(11.6,.9,10.8),(12.2,.5,8.6),'12 short leg'),(w(188),(13.0,.8,10.7),(12.2,.6,8.6),'12 long leg'),(w(189)+.4,(13.0,1.4,10.8),(12.2,.95,8.6),'12 cup level'),
(w(194),(9,4.5,19),(2,12,0),'13 still leaning'),(w(201),(4.4,2.0,14.5),(3.4,1.4,9),'13 ticket queue'),(w(207),(3.0,1.8,13),(3.6,1.6,9),'13 straight tower'),
(w(211),(7.6,1.7,10.6),SEL,'14 shovel'),(w(218),(10.4,1.8,11.2),(9.2,1.3,5.8),'14 crooked stall'),(w(225),(10.8,.7,9.4),(9.8,.4,5.8),'14 wrong side'),(w(230),(9.9,1.6,10.6),(9.2,1,6),'15 crash'),(w(234),(9.0,.9,9.6),(8.8,.5,6.6),'15 flat on his side'),(w(239)+.3,(8.9,.75,9.0),(8.8,.45,6.7),'15 holds on him'),(75.0,(8.0,.8,9.0),(6,1.2,5.6),'loop: turns to the drill')]
yaw=lambda a,b:math.degrees(math.atan2(b[0]-a[0],-(b[2]-a[2])));bad=0;far=[];v=0;tr=0;path=0
def gap(T,p):                                   # distance from the lens to the tower's skin
    if p[1]<0: return math.hypot(p[0],p[2])-3.6
    return math.hypot(p[0]-math.tan(tilt(T))*p[1],p[2])-3.6-.4 if p[1]<29 else 9
mg=9
for a,b in zip(R,R[1:]):
    dt=b[0]-a[0]
    if dt<=0: print('ORDER',a[3],b[3]);bad+=1;continue
    d=math.dist(a[1],b[1]);y=abs((yaw(b[1],b[2])-yaw(a[1],a[2])+180)%360-180)/dt;path+=d;v=max(v,d/dt);tr=max(tr,y)
    g=min(gap(a[0]+u/50*dt,[p+(q-p)*u/50 for p,q in zip(a[1],b[1])]) for u in range(51));mg=min(mg,g)
    f=[n for n,c in (('SPEED',d/dt>25),('TURN',y>200),('CLOSE',g<.6),('STILL',d/dt<.25 and y<8)) if c]
    if f: bad+=1;print(f"{a[0]:6.2f}-{b[0]:6.2f}  {d/dt:5.1f} m/s {y:5.0f} deg/s gap {g:.1f}  {a[3]} -> {b[3]}  {f}")
print(f'{len(R)} landings, {path:.0f} m, fastest {v:.1f} m/s, fastest turn {tr:.0f} deg/s, nearest to the tower {mg:.1f} m, problems {bad}')
