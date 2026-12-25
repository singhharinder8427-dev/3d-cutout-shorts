# Camera route of storyboard v1, tested before building: speed, turn, clearance, still stretches.  python3 videos/clasped-graves/route_check.py
# Metres, x east, y up, z towards the lens. Wall on x=0 from z=-4.6 back to -20, 2.4 m high; graves at x=-0.8 / +0.8, z=-7; hands at y=3.
import json,os,math
W=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'words.json')));W=W['words'] if isinstance(W,dict) else W
w=lambda i:W[i]['start']
END=59.2
R=[(0,(3.2,1.3,-3.2),(.4,2.2,-7),'1 rose leaves her hand'),(w(4),(1.2,3.6,-2.6),(-.6,1.6,-7),'1 over the wall'),(w(7),(-1.6,3.6,-2.4),(-.9,.6,-6.6),'1 his grave'),(w(11),(-2.4,1.5,-4.0),(-.9,.4,-6.8),'1 rose lands'),(w(13),(.2,4.2,-2.6),(1.0,1.6,-6.4),'1 back over'),(w(18),(2.6,1.6,-3.4),(1.2,1.5,-6.3),'1 her face'),
(w(21),(10,7,8),(20,5,-4),'2 1842'),(w(24),(20,5,9),(24,3,-4),'2 square'),(w(27),(24.5,1.7,3.4),(25,1.4,-1),'2 she'),(w(28),(25.4,1.3,2.9),(25.2,1.2,-1),'2 falls'),(w(32),(26,1.5,2.7),(25.3,1.4,-1),'2 colonel'),
(w(34),(27.6,2.2,6),(28.5,2.6,-2),'3 her church'),(w(36),(23.4,2.2,6),(22,2.6,-2),'3 his church'),(w(39),(26.4,1.5,4.8),(27,1.5,0),'3 family'),(w(41),(26.6,1.5,3.7),(27,1.5,0),'3 furious'),
(w(43),(23.9,1.35,.9),(23.6,1.15,-1.2),'4 hands clasp'),(15.4,(23,2,4.6),(23.4,1.6,-1),'4 anyway'),
(w(47),(21.6,1.7,4.2),(21,1.6,-.5),'5 town'),(w(49),(21.3,1.5,3.9),(21.3,1.4,-1),'5 whispers'),(w(52),(20.6,1.5,3.8),(20.4,1.3,-1),'5 together'),(w(54),(19.8,1.5,3.8),(19.6,1.3,-1),'5 38'),(w(56),(17.3,1.5,3.8),(17.2,1.3,-1),'6 last pillar'),(w(60),(15.3,1.5,3.4),(15.2,1.3,-1),'6 alone'),
(w(63),(11,2.2,3.5),(4,2,-3),'6 to the cemetery'),(w(65),(5,1.8,3),(.4,1.6,-3.5),'6 warden'),(w(67),(1.4,1.6,.4),(0,1.6,-3.5),'6 rule'),
(w(68),(0,6.5,1.5),(-4,.5,-10),'7 Protestants'),(w(72),(.4,7,1),(4,.5,-10),'7 Catholics'),(w(78),(0,4.8,-.5),(0,1.8,-10),'7 wall'),(w(81),(0,3.6,-3),(0,2.3,-10),'7 between'),
(w(84),(-3.4,1.9,-2.8),(-.9,.3,-7),'8 buried'),(w(87),(-2.6,1.5,-3.4),(-.8,1,-7),'8 against the wall'),(w(89),(.6,3.8,-2.4),(2.4,1.2,-5),'8 she turns away'),(w(92),(3.4,1.8,-.4),(3.6,1.2,-5),'8 alone'),(w(94),(6.2,2.2,.4),(8.5,1.6,-5),'9 eight years'),
(w(97),(8.6,1.65,-5.3),(11.6,1.2,-6.6),'9 into the window'),(w(99),(10.7,1.55,-5.2),(11.7,1.1,-7),'9 bedside'),(w(105),(12.0,1.6,-5.2),(4.6,1.6,-9),'9 vault'),(w(108),(11.4,1.5,-5.1),(4.6,1.6,-9),'9 waiting'),
(w(110),(10.5,1.5,-5.3),(11.7,1.1,-7),'10 no'),(w(112),(10.6,1.35,-5.6),(11.7,.9,-7),'10 key falls'),(w(114)+.1,(10.2,1.6,-5.5),(4,1.4,-6.6),'11 her finger'),(w(117)+.2,(7.4,1.9,-5.2),(1,1,-7),'11 out'),(w(120),(3.2,1.4,-4.6),(1,.5,-7),'11 the spot'),(w(122),(.4,4.4,-2.9),(0,1.2,-7),'11 both sides'),(w(123),(-.2,4.6,-2.6),(0,1.2,-7),'11 his'),
(w(126),(0,1.9,-1.4),(0,.6,-7),'12 ground'),(w(130),(-.9,1.4,-1.8),(-.4,.6,-7),'12 his'),(w(134),(.7,1.35,-2.0),(.3,.7,-7),'12 hers'),(w(136),(.3,1.3,-2.3),(0,1.8,-7),'13 look'),(w(137)+.2,(0,1.4,-2.6),(0,3,-7),'13 up'),
(w(143),(-.9,2.9,-3.6),(-.4,3,-7),'14 wall top'),(w(146),(-1.4,3.2,-5),(-.5,3.1,-7),'14 stone hand'),(w(148),(-1,3.5,-5.2),(-.1,3.1,-7),'14 out'),(w(154),(1.3,3.4,-5.2),(.5,3.1,-7),'14 hers'),(w(160),(.9,3.3,-5.6),(.25,3.1,-7),'14 cuff'),(w(162),(0,3.25,-5.9),(0,3.1,-7),'14 hold'),
(w(167),(-.3,3.6,-4.4),(0,3,-7),'15 130 years'),(w(169),(0,5.5,0),(0,2,-7),'15 wide'),(w(172),(.5,4.3,-1.3),(0,2.7,-7),'15 still'),(w(174),(1.2,3.2,-2.6),(.2,2.9,-7),'15 go'),(END,(3.2,1.3,-3.2),(.4,2.2,-7),'loop')]
yaw=lambda a,b:math.degrees(math.atan2(b[0]-a[0],-(b[2]-a[2])))
def gap(p):
    x,y,z=p; g=math.hypot(max(abs(x)-.15,0),max(y-2.4,0),max(z+4.6,0))
    for gx in(-.8,.8): g=min(g,math.hypot(max(abs(x-gx)-.5,0),max(y-3.1,0),max(abs(z+7)-.45,0)))
    if 9.4<x<9.6 and not(-7.4<z<-4.2 and .4<y<2.5) and -8<z<-3 and y<6: g=0      # through a house wall, not the open window
    if 9.5<x<13.5 and abs(z+3)<.15 and y<6: g=0
    return g
bad=0;v=tr=path=0;mg=99
for a,b in zip(R,R[1:]):
    dt=b[0]-a[0]
    if dt<=0: print('ORDER',a[3],b[3]);bad+=1;continue
    d=math.dist(a[1],b[1]);y=abs((yaw(b[1],b[2])-yaw(a[1],a[2])+180)%360-180)/dt;path+=d;v=max(v,d/dt);tr=max(tr,y)
    g=min(gap([p+(q-p)*u/60 for p,q in zip(a[1],b[1])]) for u in range(61));mg=min(mg,g)
    f=[n for n,c in(('SPEED',d/dt>25),('TURN',y>200),('CLOSE',g<.5),('STILL',d/dt<.25 and y<8)) if c]
    if f: bad+=1;print(f"{a[0]:6.2f}-{b[0]:6.2f} {d/dt:5.1f} m/s {y:5.0f} deg/s gap {g:.2f}  {a[3]} -> {b[3]} {f}")
print(f'{len(R)} landings, {path:.0f} m, fastest {v:.1f} m/s, fastest turn {tr:.0f} deg/s, nearest {mg:.2f} m, problems {bad}')
