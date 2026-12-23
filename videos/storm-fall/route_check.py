# Camera route of storyboard v1, tested before building: speed, turn, distance to him, still stretches.  python3 videos/storm-fall/route_check.py
# Metres, x along the jet (nose +x), y up, z towards the lens. Jet at y=95, cloud from y=80 down to y=22, tree at the origin, road along z=7. he(t) = his chest.
import json,os,math
W=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'words.json')))
w=lambda i:W[i]['start']
END=54.2
H=[(0,96),(w(31),96),(9.6,99),(w(44),97),(w(57),90),(w(62),80),(w(67),70),(w(76),66),(w(80),65),(w(88),75),(w(89),75.5),(w(92),64),(w(94)+.4,74),(w(104),66),(w(113),60),(w(119),64),(w(126),62),(w(131),21),(w(134),15),(w(137),6.2),(w(139),5.4),(END,5.4)]
def he(t):
    for a,b in zip(H,H[1:]):
        if t<=b[0]: u=(t-a[0])/(b[0]-a[0]); u=u*u*(3-2*u); return a[1]+(b[1]-a[1])*u
R=[(0,(2.2,96.4,3.2),(.2,96,0),'1 cockpit, engine dying'),(w(3),(-1.5,97,4.6),(-3,95.4,0),'1 flame-out at the tail'),(w(5),(-3,99.5,10),(0,95,0),'1 nine miles up'),(w(9),(2.5,100,7),(2,90,-6),'1 over the nose'),(w(15),(3.6,99,4.2),(3.5,84,-9),'1 the storm'),
(w(17),(1.6,96.8,2.6),(.3,95.8,0),'2 he grabs'),(w(21),(1.1,96.1,1.5),(.35,95.6,0),'2 lever'),(w(24),(.75,96.0,1.05),(.35,95.7,0),'2 snaps'),(w(28),(1.3,96.5,2.0),(.1,96.2,0),'2 in your hand'),
(w(31),(1.8,97,3.6),(0,97,0),'3 eject'),(9.6,(1.4,99.6,4.4),(0,99,0),'3 up with the seat'),
(w(34),(.7,99.2,2.4),(0,99,0),'4 frost'),(w(36),(.5,98.7,1.9),(0,98.8,0),'4 below zero'),(w(40),(-1.2,98.1,2.6),(-.2,97.9,0),'4 rips'),(w(43),(-1.7,98.2,3.2),(-1,98,.6),'4 glove'),
(w(46),(-.9,96.9,2.0),(0,96.3,0),'5 pack'),(w(50),(-.5,95.0,1.5),(0,94.6,0),'5 dial 10,000'),(w(54),(.8,93.2,3.2),(0,92,0),'5 just have to'),(w(57),(1.2,92.5,4.2),(0,89.6,0),'5 fall'),
(w(62),(.6,82.5,4.6),(0,79.5,0),'6 dark'),(w(67),(-1.4,70.5,4.2),(0,70.6,0),'7 opens'),(w(70),(-2.6,74.5,6.2),(0,66,-1),'7 way too high'),(w(74),(-1.0,67.4,2.0),(0,66.4,0),'7 fooled'),
(w(77),(0,66.2,3.0),(0,66.2,0),'8 now'),(w(80),(.4,65.8,4.2),(0,66.2,0),'8 up'),
(w(83),(1.6,65.6,6.6),(0,67.8,0),'9 throws'),(w(86),(2.6,67.5,8.6),(0,72,0),'9 thousands'),(w(89),(2.2,70,8.0),(0,74.6,0),'9 drops'),(w(92),(.8,68,6.8),(0,64.8,0),'9 again'),(w(94)+.4,(-.4,71,5.6),(0,73.8,0),'9 up again'),
(w(96)+.4,(-.5,73.2,2.6),(0,72.8,0),'10 hail'),(w(99),(-1.6,72,3.6),(0,71.2,0),'10 lightning'),(w(101),(-2.6,70,5.6),(0,69.6,0),'10 past'),(w(104),(-1.4,66.5,7.6),(0,66.8,0),'10 blue sheets'),
(w(107),(.4,64.6,4.4),(0,64.2,0),'11 rain'),(w(110),(1.0,62.7,2.8),(0,62.5,0),'11 heavy'),(w(113),(.9,60.5,2.0),(0,60.3,0),'11 drown'),(w(117),(.3,63.3,3.2),(0,63,0),'12 own chute'),(w(120),(-.6,64.6,4.0),(0,64.2,0),'12 lands'),(w(125),(-.9,62.4,2.8),(0,62.4,0),'12 wet'),(w(126)+.4,(-1.0,60,3.2),(0,58.6,0),'12 bedsheet'),
(w(129),(-1.6,34.5,5.0),(0,35.5,0),'13 falling out'),(w(131),(-1.8,22.4,5.0),(0,21.2,0),'13 warm'),(w(134),(-2.8,16.8,4.6),(0,10,-1),'13 trees'),(w(137),(-2.4,7.6,4.4),(0,6.3,0),'13 hit'),(w(139),(-1.6,5.9,3.0),(0,5.4,0),'13 headfirst'),
(w(142),(-.7,5.4,1.9),(0,5.2,0),'14 fall took'),(w(143),(-.3,5.3,1.4),(.1,5.1,0),'14 watch'),(w(144)+.3,(.6,5.0,3.0),(0,5.2,0),'14 minutes'),
(w(147),(3.0,2.4,8.6),(2.2,1.4,4.4),'15 roadside'),(w(149),(4.2,1.3,9.2),(4.6,.8,6.6),'15 1959'),(w(151),(3.0,1.5,8.2),(2.0,1.3,5.0),'15 Marine'),(w(154),(2.4,1.35,6.7),(2.0,1.1,5.0),'15 Rankin'),
(w(157),(2.6,4.5,9.0),(1.4,8,-2),'16 up over the trees'),(w(159),(1.6,9.6,8.6),(-1,12.4,0),'16 better'),(w(162),(1.0,13.2,4.2),(.3,12.8,0),'16 back'),(w(164),(1.4,14.1,2.2),(.3,13.6,0),'16 work'),(END,(2.2,15.4,3.2),(.2,15.0,0),'loop: same framing as frame 0')]
def ang(a,b):
    u=[q-p for p,q in zip(a[1],a[2])];v=[q-p for p,q in zip(b[1],b[2])]
    c=sum(x*y for x,y in zip(u,v))/math.hypot(*u)/math.hypot(*v); return math.degrees(math.acos(max(-1,min(1,c))))
bad=0;mv=mt=L=0;mg=99
for a,b in zip(R,R[1:]):
    dt=b[0]-a[0]
    if dt<=0: print('ORDER',a[3],'->',b[3],round(dt,2));bad+=1;continue
    d=math.dist(a[1],b[1]);s=d/dt;y=ang(a,b)/dt;L+=d;mv=max(mv,s);mt=max(mt,y);g=99
    if b[0]<w(145):
        for k in range(41):
            u=k/40;p=[m+(n-m)*u for m,n in zip(a[1],b[1])];g=min(g,math.dist(p,(0,he(a[0]+dt*u),0)))
        mg=min(mg,g)
    f=[n for n,c in(('SPEED',s>30),('TURN',y>200),('CLOSE',g<.8),('STILL',s<.25 and y<8)) if c]
    if f: bad+=1;print(f"{a[0]:6.2f}-{b[0]:6.2f} {s:5.1f} m/s {y:4.0f} deg/s near {g:.2f}  {a[3]} -> {b[3]} {f}")
print(f'{len(R)} landings, {L:.0f} m, fastest {mv:.1f} m/s, fastest turn {mt:.0f} deg/s, nearest to him {mg:.2f} m, problems {bad}')
