"""Paper check of the storyboard's ONE camera curve, sampled 30 times a second: speed, turn, bobbing, walls, the bed, nearness, framing.
Metres. The shared wall is the plane z=0: your room z>0, Sonu's room z<0. y is up."""
import math
END = 54.74
# time, camera, what it looks at
R = [
 (0.0,(0.55,1.18,0.44),(0.08,1.16,0.14)), (1.0,(1.12,1.20,0.86),(0.02,1.2,0.28)), (2.1,(1.22,1.22,1.42),(0.02,1.2,0.34)), (3.1,(0.72,1.22,1.72),(0.06,1.2,0.26)), (4.0,(0.55,1.23,1.22),(0.10,1.2,0.10)),
 (5.3,(0.70,1.24,0.86),(0.20,1.32,0.04)), (7.1,(1.06,1.24,0.92),(0.02,1.24,0.38)), (8.6,(1.0,1.24,1.0),(0.05,1.2,0.28)),
 (10.1,(0.9,1.22,1.12),(0.20,0.80,0.06)), (12.2,(1.0,1.22,1.24),(-0.02,1.20,0.46)),
 (13.4,(0.58,1.22,1.62),(-1.95,0.50,1.62)), (16.8,(0.10,1.22,1.66),(-1.95,0.45,1.62)),
 (18.5,(0.72,1.22,1.12),(0.07,1.16,0.12)), (20.0,(0.92,1.22,1.04),(0.0,1.24,0.38)), (22.6,(1.06,1.22,1.0),(0.0,1.24,0.36)),
 (25.6,(0.72,1.24,0.86),(0.0,1.26,0.18)), (27.6,(0.50,1.85,0.80),(0.25,2.15,0.0)),
 (29.4,(0.30,2.40,0.22),(0.12,2.30,-1.4)), (30.9,(0.26,2.40,-0.16),(0.05,2.20,-1.6)), (31.6,(0.28,2.40,0.02),(0.05,2.05,-1.5)),
 (33.0,(0.55,1.62,1.02),(0.0,1.30,0.24)), (34.3,(0.90,1.24,1.02),(0.0,1.24,0.38)), (35.9,(0.98,1.22,0.96),(0.06,1.19,0.22)),
 (38.0,(0.86,1.22,0.92),(0.04,1.21,0.26)), (39.6,(0.95,1.20,1.16),(0.0,1.18,0.42)), (40.9,(0.78,0.95,1.62),(0.0,0.90,0.50)),
 (41.9,(0.42,0.42,1.92),(0.0,0.28,0.55)), (44.3,(0.16,0.34,1.52),(0.0,0.26,0.10)),
 (45.9,(0.45,0.62,2.05),(0.05,0.62,0.75)), (47.7,(1.42,1.0,0.60),(-1.3,0.95,0.80)),
 (49.8,(0.62,0.50,1.80),(0.02,0.30,0.55)), (51.1,(0.16,0.31,1.42),(0.0,0.25,0.40)), (53.3,(0.13,0.30,1.22),(0.0,0.24,0.38)),
 (54.1,(0.50,0.80,0.98),(0.05,0.60,0.12)), (END,(0.55,1.18,0.44),(0.08,1.16,0.14))]
# word time, what must be in the picture, where it is
SEE = [(0.05,'fist',(0.06,1.17,0.05)),(2.1,'your face',(0,1.27,0.42)),(2.1,'fist',(0.06,1.17,0.05)),(3.8,'fist',(0.06,1.17,0.05)),(5.4,'chalk drawing',(0.22,1.34,0)),
 (7.3,'your face',(0,1.27,0.42)),(10.2,'low wall',(0.2,0.78,0)),(12.0,'your face',(0,1.27,0.42)),(13.4,'mother',(-1.95,0.35,1.62)),(17.0,'mother',(-1.95,0.35,1.62)),
 (18.7,'hand on wall',(0.06,1.17,0.03)),(20.9,'your face',(0,1.27,0.42)),(23.2,'your face',(0,1.27,0.42)),(25.7,'ear on the wall',(0.02,1.27,0.18)),(27.9,'ventilator',(0.28,2.4,0)),
 (30.9,'still fan',(0.0,2.45,-1.6)),(33.6,'your face',(0,1.27,0.42)),(35.9,'fist',(0.06,1.17,0.05)),(38.4,'your face',(0,1.27,0.42)),(41.9,'gap under the bed',(0,0.25,0.9)),
 (44.4,'hand prints',(0.05,0.28,0.04)),(45.9,'feet',(0.12,0.6,0.85)),(47.8,'your face',(0,1.27,0.45)),(47.8,'mother behind',(-1.95,0.35,1.62)),(51.6,'its face',(0,0.24,0.5)),(53.4,'its face',(0,0.24,0.5)),(54.7,'fist',(0.06,1.17,0.05))]
FOV, ASPECT, VENT = 60, 1080/1920, (-0.35, 0.95, 2.08, 2.72)      # ventilator: x low, x high, y low, y high
n = len(R); t = [r[0] for r in R]; Y = [[r[1][d] if d < 3 else r[2][d-3] for r in R] for d in range(6)]
def slopes(v):
    s=[(v[i+1]-v[i])/(t[i+1]-t[i]) for i in range(n-1)]; o=[0]*n
    for i in range(1,n-1):
        if s[i-1]*s[i]>0:
            h0,h1=t[i]-t[i-1],t[i+1]-t[i]; a,b=2*h1+h0,h1+2*h0; o[i]=(a+b)/(a/s[i-1]+b/s[i])
    return o
M=[slopes(v) for v in Y]
def at(T):
    i=0
    while i<n-2 and t[i+1]<T: i+=1
    h=t[i+1]-t[i]; u=(T-t[i])/h; u2,u3=u*u,u*u*u
    v=[(2*u3-3*u2+1)*Y[d][i]+(u3-2*u2+u)*h*M[d][i]+(3*u2-2*u3)*Y[d][i+1]+(u3-u2)*h*M[d][i+1] for d in range(6)]
    return v[:3],v[3:]
unit=lambda v:(lambda k:[x/k for x in v])(math.sqrt(sum(x*x for x in v)))
def see(T,p):
    c,l=at(T); f=unit([l[i]-c[i] for i in range(3)]); r=unit([-f[2],0,f[0]]); u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]]
    d=[p[i]-c[i] for i in range(3)]; z=sum(a*b for a,b in zip(d,f)); k=math.tan(math.radians(FOV/2))
    if z<=0: return None
    return 0.5+sum(a*b for a,b in zip(d,r))/z/k/ASPECT/2, 0.5-sum(a*b for a,b in zip(d,u))/z/k/2, z
bad=[]; N=int(END*30); P=[at(i/30) for i in range(N+1)]; D=[unit([l[i]-c[i] for i in range(3)]) for c,l in P]
fast=(0,0); spin=(0,0); length=0; near=(9,0)
for i in range(1,N+1):
    a,b=P[i-1][0],P[i][0]; T=i/30; d=math.dist(a,b); length+=d; w=math.degrees(math.acos(max(-1,min(1,sum(x*y for x,y in zip(D[i-1],D[i]))))))*30
    fast=max(fast,(d*30,T)); spin=max(spin,(w,T)); near=min(near,(math.dist(b,(0,1.27,0.42)),T))
    if a[2]*b[2]<0 or abs(b[2])<0.06:
        if not (VENT[0]+.15<b[0]<VENT[1]-.15 and VENT[2]+.1<b[1]<VENT[3]-.1): bad.append(f'{T:.2f} s: lens in the shared wall at x={b[0]:.2f} y={b[1]:.2f}')
    if -1.05<b[0]<0.95 and 0<b[2]<1.0 and b[1]<0.68: bad.append(f'{T:.2f} s: lens in or under the bed box {[round(x,2) for x in b]}')
if fast[0]>4.5: bad.append('too fast')
if spin[0]>250: bad.append('turns too fast')
def flips(v,eps):
    c=0; s=0; ref=v[0]
    for x in v:
        if s>=0 and x>ref: ref=x; s=1
        elif s<=0 and x<ref: ref=x; s=-1
        elif abs(x-ref)>eps: c+=1; s=-s; ref=x
    return c
hf=flips([c[1] for c,_ in P],0.03); tf=flips([math.degrees(math.asin(d[1])) for d in D],1.5)
sec=[(round(math.dist(P[s*30][0],P[s*30+30][0]),2),round(math.degrees(math.acos(min(1,sum(x*y for x,y in zip(D[s*30],D[s*30+30]))))),1)) for s in range(4)]
print(f'{n} landings, {length:.1f} m, fastest {fast[0]:.1f} m/s at {fast[1]:.1f} s, fastest turn {spin[0]:.0f} deg/s at {spin[1]:.1f} s, nearest your face {near[0]:.2f} m at {near[1]:.1f} s')
print(f'height changes direction {hf} times = {hf/END*10:.1f} per 10 s (max 3); tilt {tf} = {tf/END*10:.1f} per 10 s (max 7)'); print('first 4 s (metres, degrees):',sec)
for i,(m,g) in enumerate(sec):
    if m<0.5 and g<8: bad.append(f'opening second {i}: {m} m, {g} deg is too still')
for T,name,p in SEE:
    q=see(T,p); ok=q and 0.06<q[0]<0.94 and 0.1<q[1]<0.8
    print(f'  {T:5.1f} s {name:18s}', 'behind the lens' if not q else f'x {q[0]*100:.0f}% y {q[1]*100:.0f}% at {q[2]:.2f} m', '' if ok else '  <-- OUT')
    if not ok: bad.append(f'{T} s: {name} not in the picture')
print('\n'.join(dict.fromkeys(bad)) or 'no problems found')
