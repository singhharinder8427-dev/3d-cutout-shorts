"""Paper check of the storyboard's camera route: speed, turn rate, round wall, cradle, people, and who is really in the narrow frame. Metres.
Round room, radius 3.1, centre (0,0). x: + = window/grandmother side, - = the beds. z: + = the door, - = back wall. The cradle hangs at the centre and swings along z."""
import math
R = [  # time, camera (x,y,z), look (x,y,z), vertical lens angle
 (0.0,(1.15,1.1,.75),(0,.95,0),65),(1.4,(1.2,1.1,.55),(-.15,1.0,-.05),65),(2.6,(1.2,1.1,.2),(0,.9,-.1),65),(3.45,(1.3,1.12,-1.15),(1.9,1.3,-2.45),65),
 (4.5,(.95,1.12,.35),(.5,1.25,-1.9),62),(6.9,(.8,1.12,-.15),(.4,1.32,-2.3),62),(8.4,(.82,1.12,-.05),(.6,1.28,-2.0),62),(9.2,(.95,1.12,.1),(2.1,1.15,-.6),62),
 (10.2,(.92,1.12,.25),(2.25,1.2,-.8),62),(11.0,(.5,1.12,1.5),(.5,1.1,-1.0),74),(12.0,(1.05,1.12,-.35),(1.75,1.25,-2.3),65),(12.9,(1.1,1.12,-.6),(1.8,1.28,-2.4),65),
 (14.2,(1.05,1.12,.5),(0,1.5,0),65),(15.4,(.95,1.12,.55),(0,1.6,0),62),(16.6,(.95,1.12,.6),(0,.85,0),62),(17.7,(1.05,1.12,1.0),(.75,1.4,-.95),65),
 (19.4,(1.0,1.12,.8),(.8,1.5,-.95),62),(21.0,(1.1,1.12,.7),(1.0,1.25,-1.0),65),(22.3,(1.3,1.12,-1.1),(1.85,1.25,-2.4),65),(23.4,(1.3,1.12,-1.15),(1.85,1.25,-2.4),65),
 (24.5,(1.3,1.12,-.85),(-.3,1.0,-.2),65),(25.5,(1.05,1.12,-1.25),(-.55,1.0,-.35),65),(26.8,(-.75,1.12,-1.8),(-1.35,1.0,-.5),62),(28.4,(-1.95,1.15,-1.15),(-.1,1.1,-.02),65),
 (29.7,(-1.85,1.15,-1.1),(0,1.2,.16),62),(31.0,(-.55,1.12,-2.55),(-.72,1.05,-.2),75),(33.2,(-.6,1.12,-2.4),(-.76,1.05,-.2),75),(34.3,(-.95,1.12,-1.5),(-1.35,1.0,-.5),62),
 (35.5,(-.6,1.12,-2.45),(-.72,1.0,-.2),75),(37.6,(-.6,1.12,-2.35),(-.76,1.0,-.2),75),(39.0,(-.85,1.12,-1.75),(-1.35,1.0,-.5),60),(40.7,(-.8,1.12,-1.7),(-1.35,1.0,-.5),60),
 (42.3,(-.35,1.12,-1.5),(-1.75,1.02,-.4),62),(44.4,(-.45,1.12,-1.45),(-1.8,1.02,-.35),60),(46.0,(-1.1,1.12,-1.4),(-2.3,1.05,-.15),62),(47.7,(-1.25,1.12,-1.25),(-2.25,.85,-.12),58),
 (48.5,(-1.25,1.12,-1.25),(-2.25,.88,-.12),58),(49.4,(-1.15,1.12,-1.25),(0,.8,0),62),(50.7,(-1.05,1.12,-1.2),(0,1.1,0),58),(51.9,(-.95,1.12,-1.2),(0,.85,0),55),
 (53.6,(-.3,1.12,-1.75),(0,.8,0),60),(55.0,(1.15,1.12,-1.0),(0,.85,0),63),(56.1,(1.3,1.11,.2),(0,.93,0),65),(57.0,(1.15,1.1,.75),(0,.95,0),65)]
SEE = [  # time, what must be in the picture, where its middle is
 (.3,'cradle',(0,.9,0)),(1.4,'you',(-1.35,1.0,-.5)),(3.45,'window',(1.95,1.3,-2.4)),(4.7,'mother and baby',(.5,1.3,-1.9)),(7.6,'mother',(.75,1.35,-1.75)),(7.6,'thought mirror 1',(.25,1.45,-3.05)),
 (9.3,'grandmother',(2.1,1.15,-.55)),(9.9,'thought mirror 2',(2.8,1.35,-1.25)),(9.9,'grandmother',(2.1,1.15,-.55)),(11.0,'cradle',(.0,.9,.0)),(11.0,'mother',(1.35,1.35,-1.05)),
 (12.2,'you',(1.45,1.0,-1.95)),(12.2,'window',(1.95,1.3,-2.4)),(14.2,'mother',(-.55,1.4,0)),(14.5,'rope',(0,1.5,0)),(16.6,'cradle',(0,.8,0)),(18.8,'grandmother',(.75,1.35,-.95)),
 (18.8,'you',(1.35,1.0,-1.2)),(22.8,'you',(1.5,1.0,-1.95)),(22.8,'window',(1.95,1.3,-2.4)),(24.7,'cradle',(0,.75,0)),(26.8,'you',(-1.35,1.0,-.5)),(29.4,'hand on rope',(0,1.25,0)),(29.4,'you',(-1.35,1.0,-.5)),
 (31.4,'you',(-1.35,1.0,-.5)),(31.4,'hand on rope',(0,1.25,0)),(36.6,'you',(-1.35,1.0,-.5)),(36.6,'hand on rope',(0,1.1,0)),(39.8,'you',(-1.35,1.0,-.5)),(43.6,'you',(-1.35,1.0,-.5)),(43.6,'mother',(-2.3,1.05,-.1)),
 (46.2,'mother',(-2.3,1.05,-.1)),(47.8,'baby',(-2.25,.75,-.1)),(49.4,'cradle',(0,.6,0)),(50.8,'hand on rope',(0,1.05,0)),(51.7,'arm out of the cloth',(0,.8,0)),(54.0,'cradle',(0,.65,0)),(56.6,'cradle',(0,.9,0))]
bad = []
sub = lambda a,b: [q-p for p,q in zip(a,b)]
def ease(u): return u*u*(3-2*u)
def cam(t):
    for p,q in zip(R,R[1:]):
        if t <= q[0]:
            u = ease((t-p[0])/(q[0]-p[0])); m = lambda a,b: a+(b-a)*u
            A,B = [math.atan2(k[2][0]-k[1][0], -(k[2][2]-k[1][2])) for k in (p,q)]; B = A+(B-A+math.pi)%(2*math.pi)-math.pi     # heading, the short way round
            tl = [math.atan2(k[2][1]-k[1][1], math.hypot(k[2][0]-k[1][0],k[2][2]-k[1][2])) for k in (p,q)]
            return [m(a,b) for a,b in zip(p[1],q[1])], m(A,B), m(*tl), m(p[3],q[3])
prev, fast, spin, length, dirs, lastv = cam(0), 0, 0, 0, 0, 0
N = 57*30
for i in range(1,N+1):
    t = i/30; c = cam(min(t,57.0)); d = math.dist(prev[0],c[0]); w = math.degrees(abs((c[1]-prev[1]+math.pi)%(2*math.pi)-math.pi)); length += d
    if d*30 > fast: fast, tf = d*30, t
    if w*30 > spin: spin, ts = w*30, t
    if d*30 > 4.5: bad.append(f'{t:.1f} s: {d*30:.1f} m/s')
    if w*30 > 330: bad.append(f'{t:.1f} s: turn {w*30:.0f} deg/s')
    x,y,z = c[0]
    if math.hypot(x,z) > 2.75: bad.append(f'{t:.1f} s: lens too near the round wall')
    if abs(x) < .55 and abs(z) < 1.2: bad.append(f'{t:.1f} s: lens inside the swing of the cradle ({x:.2f}, {z:.2f})')
    v = c[0][1]-prev[0][1]
    if abs(v) > 1e-5:
        if lastv*v < 0: dirs += 1
        lastv = v
    prev = c
for t,name,p in SEE:
    c,A,T,f = cam(t); dx,dy,dz = sub(c,p); a = math.degrees((math.atan2(dx,-dz)-A+math.pi)%(2*math.pi)-math.pi); half = math.degrees(math.atan(math.tan(math.radians(f/2))*9/16))
    dist = math.dist(c,p); v = math.degrees(math.atan2(dy,math.hypot(dx,dz))-T)
    if abs(a) > half-2 or abs(v) > f/2-3: bad.append(f'{t} s: {name} is out of the picture ({a:+.0f} deg, limit {half:.0f}; up/down {v:+.0f}, limit {f/2:.0f})')
    if dist < .55: bad.append(f'{t} s: lens {dist:.2f} m from {name}')
print(f'{len(R)} landings, {length:.1f} m, fastest {fast:.1f} m/s at {tf:.1f} s, fastest turn {spin:.0f} deg/s at {ts:.1f} s, height {min(r[1][1] for r in R)}-{max(r[1][1] for r in R)} m, changes of up/down {dirs}, loop gap {math.dist(R[0][1],R[-1][1]):.2f} m')
print('\n'.join(dict.fromkeys(bad)) or 'no problems found')
