# The camera route of storyboard v1, tested before building: distances, speeds, turns, wall crossings, framing and clearances.
#   python3 videos/turning-office/route_check.py      (needs numpy; metres, x east, y up, z south; the street is z 0 to 9)
import json, os
import numpy as np
W=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'words.json'))); W=W if isinstance(W,list) else W['words']; w=lambda i:W[i]['start']
sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(min(1,max(0,(x-a)/(b-a))))
# ---- the building: long side 14 m, 9 m deep, 8 floors of 3.2 m. State over film time: slides west 7 m, turns 28 -> 90 degrees, slides west 18 m
def bld(T):
    th=28*sm(.2,3.9,T)+57*sm(w(161)+.2,w(170)+.2,T)+5*sm(w(178),w(182),T); x=6-7*sm(w(136),w(142)+.3,T)-18*sm(59.6,67.0,T)
    return np.array([x,-10.]),np.radians(th)
def ax(th): return np.array([np.cos(th),np.sin(th)]),np.array([-np.sin(th),np.cos(th)])   # e along the front, n out of the front door
def loc(T,p): C,th=bld(T); e,n=ax(th); d=np.array([p[0],p[2]])-C; return np.array([d@e,p[1],d@n])
def wor(T,l): C,th=bld(T); e,n=ax(th); q=C+l[0]*e+l[2]*n; return np.array([q[0],l[1],q[1]])
L=lambda T,x,y,z:tuple(wor(T,(x,y,z)))
ball0=lambda u:L(20,u,6.1+13-np.sqrt(169-u*u),6.5)                                    # riding plane, 2 m off the front wall
R=[ # time, camera, look, note
(0.00,(2.5,1.65,10.3),(8.6,5.0,-9),'1 mug on the hood, building turning'),(w(3)-.05,(7.4,1.7,4.3),(8.7,1.6,.6),'1 architect'),
(w(8)+.1,(20.5,15.5,15.5),(7.6,11.4,-8.2),'1 whole building'),(w(9)+.5,(20.4,15.6,15.0),(7.4,11.4,-8.2),'1 sideways'),(w(12),(17.0,14.8,11.5),(1.0,2.0,6.5),'1 ball and truck'),(w(17),(9.6,11.0,2.6),(6.5,10.4,-5.0),'1 banner, save'),
(w(20)+.2,L(6.5,-2,8.2,6.6),L(6.5,-1.6,7.9,0),'1 at the window'),(w(22),L(7.5,-1.5,8.0,1.2),L(7.5,3,7.7,.2),'1 in the room'),(w(24),L(8.2,3.9,7.72,1.6),L(8.2,4,7.4,4.0),'1 cup, window behind'),(8.95,L(8.95,4,7.95,5.4),(3.6,1.2,6.9),'2 out of the window'),
(w(29),(3.4,1.75,2.9),(3.6,1.2,6.9),'2 boss'),(w(34),(2.0,1.7,3.6),(1.2,1.2,7.2),'2 along the sign to the helper'),(w(35)+.1,(3.9,1.75,4.2),(3.6,1.3,6.9),'3 boss close'),(w(39)-.1,(6.1,1.7,7.4),(3.6,1.35,6.9),'3 half circle'),(w(44)-.1,(4.6,1.65,9.6),(3.95,1.45,6.0),'3 building behind him'),
(w(48)-.15,(8.2,1.3,1.2),(9.3,.8,-1.6),'4 roller'),(w(53),(8.6,1.0,.6),(9.4,.7,-1.9),'4 paper flattened'),(w(57),(4.5,2.2,1.2),(4.2,1.0,-1.6),'5 model table'),(w(64),(3.6,1.75,.1),(4.1,1.05,-1.6),'5 push, the tower lands'),(w(70),(5.0,1.55,-.1),(4.3,1.0,-1.6),'5 arc, it wobbles'),(w(75),(4.6,2.0,.5),(4.2,.95,-1.6),'5 fist'),(w(78)+.2,(4.1,1.6,-.2),(4.3,1.1,-1.7),'5 spare'),
(w(82),(5.6,7.9,2.4),tuple(np.array(ball0(4.4))+np.array([0,1.2,0])),'6 ball comes in'),(w(88),tuple(np.array(ball0(-4.2))+np.array([-.4,1.6,4.6])),tuple(np.array(ball0(-4.2))+np.array([0,1.35,0])),'6 past the windows'),(w(94),tuple(np.array(ball0(4.0))+np.array([-1.2,1.7,3.6])),tuple(np.array(ball0(4.0))+np.array([0,1.6,0])),'6 mine!'),
(w(98),(6.6,1.4,1.5),(7.0,.5,-1.6),'7 pipe trench'),(w(99)+.1,(6.9,1.0,.5),(7.1,.6,-1.7),'7 push, the pipe comes out'),(w(102)+.1,(5.2,1.3,1.0),(4.6,.8,-1.4),'7 across to the cable drum'),(w(105)+.1,(6.9,1.7,1.9),(7.0,1.0,-1.8),'7 back to the hose'),(w(109),L(34.8,2.0,8.2,6.0),L(34.8,2.0,7.9,0),'7 up the cable'),(w(111),L(35.4,1.8,7.95,-.6),L(35.4,1.6,7.6,-3.8),'7 switchboard'),
(w(112)+.35,L(36.4,2.0,8.1,6.4),L(36.4,3,6,2),'8 back out'),(w(117),(12.6,1.5,1.0),(12.6,1.1,-5.4),'8 row of men'),(w(123)-.05,(12.9,1.3,1.5),(10.4,8.0,-6.0),'8 tilt up'),(w(126),(10.7,.5,-1.2),(10.0,.32,-2.6),'8 chalk marks'),(w(133),(10.6,.48,-1.25),(9.95,.32,-2.65),'8 second notch'),
(w(136),L(42.8,4.6,7.6,6.0),L(42.8,-6,7.4,8.5),'9 up the wall, along the street'),(w(140),L(44.1,4.1,8.0,2.6),L(44.1,1.5,7.6,8.0),'9 inside, street sliding'),(w(144),L(45.6,3.2,7.75,1.7),L(45.6,4,7.3,3.2),'9 cup'),(w(147),L(46.7,4.0,7.62,3.95),L(46.7,4,7.25,3.0),'9 round the cup'),
(47.2,L(47.2,4.0,7.95,5.6),L(47.2,4,7.4,3.0),'10 back out of the window'),(w(151),L(48,2.4,2.0,10.2),L(48,.2,1.4,4.8),'10 front door'),(w(161),(.2,1.75,4.9),(-3.3,1.25,-2.0),'11 yells at the entrance'),(w(172),(-1.9,1.75,5.6),(-2.35,1.4,-2.0),'11 brick wall'),
(w(178),(-11,13,5),(-4.2,2.0,-4.2),'12 turned'),(w(182)+.2,(-11.4,12.6,4.6),(-4.4,1.6,-3.8),'12 90 degrees'),(w(190),(-11.8,8.8,-8.4),(-5.5,7.9,-9.6),'12 phones'),
(w(196),(-3.6,1.5,.9),(-3.7,1.2,3.2),'13 bowl'),(w(201),(-4.2,1.42,2.3),(-3.5,1.15,3.3),'13 rim of the bowl'),(w(208),(-2.5,1.55,1.1),(-3.0,1.3,3.5),'13 hands it over'),(63.2,(-1.7,1.6,3.6),(-2.7,1.4,11.6),'14 past the architect'),(w(212),(-2.9,1.7,7.9),(-2.7,1.45,11.6),'14 his face'),(w(213)+.1,(-2.8,1.6,9.0),(-2.7,1.35,11.6),'14 push, suspenders snap'),(w(218),(-2.4,2.0,7.6),(.8,5.6,14),'14 ball drawn back'),
(w(224),(.9,6.4,9.4),(.8,3.6,-4),'15 behind the ball'),(w(228),(.7,6.0,3.4),(-.6,.6,-9.5),'15 empty lot'),(w(229)+.15,(.6,6.0,2.9),(-19,7.5,-10),'15 there it is'),(w(233),(8,6.6,-3),(-4,6.6,-6),'16 ball past the crowd'),(w(236),(8.5,6.9,-4.0),(-1,6.5,-6.6),'16 hangs'),
(w(239)+.05,(4.4,2.6,13.6),(-.2,1.5,9.0),'16 truck'),(w(243)+.15,(2.2,1.8,12.7),(-.6,1.5,10.3),'16 mug on his head'),(w(245)+.35,(2.0,1.75,12.5),(-.6,1.45,10.3),'16 holds on him'),(75.0,(2.3,.7,10.2),(3.0,.45,8.45),'loop mug')]
bad=0; prev=None; yaw=lambda a,b:np.degrees(np.arctan2(b[0]-a[0],-(b[2]-a[2])))
print('  time  move  metres  m/s  turn/s'); 
for k,(T,p,l,n) in enumerate(R):
    if prev:
        d=np.linalg.norm(np.subtract(p,prev[1])); dt=T-prev[0]; dy=(yaw(p,l)-yaw(prev[1],prev[2])+180)%360-180; f='' 
        if d/dt>25 or abs(dy)/dt>200 or dt<=0: f=' <<<'; bad+=1
        x=[]                                                                             # where does the straight path go through a wall?
        a=None
        for u in np.linspace(0,1,241):
            q=loc(prev[0]+u*dt,np.array(prev[1])+u*np.subtract(p,prev[1])); ins=abs(q[0])<7 and abs(q[2])<4.5 and q[1]<25.6
            if a is not None and ins!=a[0]: x.append(f"{'in' if ins else 'out'} at front {q[0]:+.1f} m, height {q[1]:.1f}" if abs(abs(q[2])-4.5)<.4 and q[2]>0 else f"WALL {np.round(q,1)}")
            a=(ins,q)
        print(f"{T:6.2f} {dt:5.2f} {d:6.1f} {d/dt:5.1f} {abs(dy)/dt:6.0f}  {n}{f}{'   ['+'; '.join(x)+']' if x else ''}")
    prev=(T,p,l)
print('over limit:',bad); V=[(np.linalg.norm(np.subtract(b[1],a[1]))/(b[0]-a[0]),np.linalg.norm(np.subtract(b[1],a[1])),abs((yaw(b[1],b[2])-yaw(a[1],a[2])+180)%360-180)/(b[0]-a[0])) for a,b in zip(R,R[1:])]; held=[f'{a[0]:.1f}-{b[0]:.1f} s ({v[1]/(b[0]-a[0]):.2f} m/s)' for a,b,v in zip(R,R[1:],V) if v[1]/(b[0]-a[0])<.25 and v[2]<8]; print('slowest stretches (under 0.25 m/s and 8 deg/s):',held or 'none'); print(f'{len(R)} landings, path {sum(v[1] for v in V):.0f} m, fastest {max(v[0] for v in V):.1f} m/s, fastest turn {max(v[2] for v in V):.0f} deg/s')
def proj(T,cam,look,pt,fov=65):
    c=np.array(cam,float); f=np.array(look,float)-c; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f); d=np.array(pt,float)-c; z=d@f; t=np.tan(np.radians(fov/2)); return (.5+.5*(d@r)/z/(t*9/16),.5-.5*(d@u)/z/t,z)
def show(name,T,cam,look,pts,fov=65):
    print(f'\n{name} (t={T:.2f}, lens {fov})'); 
    for k,q in pts.items(): X,Y,z=proj(T,cam,look,q,fov); print(f"   {k:28s} across {X:5.2f}  down {Y:5.2f}  {z:5.1f} m {'' if 0<=X<=1 and 0<=Y<=1 and z>0 else '  OUT'}")
g=lambda s:next(r for r in R if s in r[3])
def corners(T): return {f'building {a}{b} {"top" if y else "foot"}':L(T,x,25.6*y,z) for a,x in (('W',-7),('E',7)) for b,z in (('S',4.5),) for y in (0,1)}
r=g('whole building'); show('Whole building at "building"',r[0],r[1],r[2],corners(r[0]),75)
r=R[0]; show('Frame 0',0,r[1],r[2],{'mug':(3.0,1.35,8.45),'architect head':(8.7,1.5,.6),'nearest corner foot':L(0,7,0,4.5),'front door':L(0,0,1.5,4.5),'3rd floor window':L(0,2,8,4.5)})
r=g('building behind him'); show('Boss with the building behind',r[0],r[1],r[2],{'boss head':(3.6,1.36,6.9),'front wall 3rd floor':L(r[0],0,8,4.5),'corner':L(r[0],7,3,4.5)})
r=g('6 past the windows'); show('On the ball',r[0],r[1],r[2],{'ball':ball0(-4.2),'boss head on it':np.add(ball0(-4.2),(0,.85+1.36,0)),'operator in window -4':L(r[0],-4,7.8,3.6),'operator in window -2':L(r[0],-2,7.8,3.6)})
for nm in ('11 yells','11 brick'): r=g(nm); T=r[0]; show(nm,T,r[1],r[2],{'boss head':(-3.4,1.36,.6),'front door':L(T,0,1.5,4.5),'ad on the brick side':L(T,7,3.4,1.6),'brick corner W':L(T,7,2,4.5),'brick corner E':L(T,7,2,-4.5)})
r=g('12 90 degrees'); show('90 degrees',r[0],r[1],r[2],{'flag corner':L(r[0],7,.3,4.5),'front wall middle':L(r[0],0,6,4.5),'brick side middle':L(r[0],7,6,0)})
r=g('15 empty lot'); show('Empty lot',r[0],r[1],r[2],{'lot centre':(-1,0,-10),'90 mark':(-5.5,0,-3),'ball':(.8,5.0,-1.5),'building nearest edge':L(r[0],0,8,-4.5)})
r=g('there it is'); show('There it is',r[0],r[1],r[2],{'building 3rd floor':L(r[0],0,8,-4.5),'roof edge':L(r[0],7,25.6,-4.5)})
r=g('16 hangs'); show('Ball past the crowd',r[0],r[1],r[2],{'ball':(.8,7.0,-6),'windows behind':L(r[0],0,8,-4.5),'windows behind top':L(r[0],0,14,-4.5)})
r=g('16 truck'); show('Crunch',r[0],r[1],r[2],{'truck':(.85,.8,8.2),'boss head':(-.6,1.36,10.4),'building foot':L(r[0],7,0,-4.5),'building top':L(r[0],7,25.6,-4.5),'3rd floor':L(r[0],3,8,-4.5)})
# clearances
th=np.radians(np.linspace(28,90,200)); C=np.array([-1,-10]); m=min(np.linalg.norm(C+7*ax(t)[0]+4.5*ax(t)[1]-np.array([-3.4,.6])) for t in th); print('\ncorner passes the boss at',round(m,2),'m')
th=np.radians(np.linspace(0,28,100)); C=np.array([6,-10]); print('corner passes the architect at',round(min(np.linalg.norm(C+7*ax(t)[0]+4.5*ax(t)[1]-np.array([8.7,.6])) for t in th),2),'m')
t=27.2; Lc=t-4.4; z=np.linspace(-11.5,9.2,300); h=t-np.sqrt(Lc**2-z**2); print('ball over the truck on the wind-up: bottom at',round(h[np.argmin(abs(z-3.2))]-.85,2),'m, truck 2.1 m; ball reaches',round(5-11.5,1),'at height',round(h[0],1),'m, wall used to stand at z -5.5 to -3')
e,n=ax(np.radians(28)); print('lowest ball over the door canopy:',round(6.1-.85-3.4,2),'m; ball surface to the wall',round(2-.85,2),'m')
