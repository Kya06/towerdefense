"""Blender 4.4. One source for the riverbanks, bridges, lane meshes and navigation."""
from pathlib import Path
import math, json,random
exec(Path(__file__).with_name('village.py').read_text(encoding="utf-8-sig").split("start('Guardian')")[0])
random.seed(37)
def spline(points):
    v=[Vector(p) for p in points]
    controls=[2*v[0]-v[1],*v,2*v[-1]-v[-2]]
    result=[]
    for a,b0,c,d in zip(controls,controls[1:],controls[2:],controls[3:]):
        for i in range(10):
            t=i/10
            result.append(b0+.5*t*((c-a)+t*((2*a-5*b0+4*c-d)+t*(3*b0-a-3*c+d))))
    return result+[v[-1]]
def strip(path,profile,cols):
    for j,col in enumerate(cols):
        verts=[]
        for i,p in enumerate(path):
            h=(path[min(len(path)-1,i+1)]-path[max(0,i-1)]).normalized()
            for width,z in profile[j:j+2]:
                pt=p+Vector((-h.y,h.x))*width
                verts.append((pt.x,-pt.y,z))
        mesh(verts,[(k,k+1,k+3,k+2) for k in range(0,len(verts)-2,2)],col,'Bank',(0,0,0))

def waterline(z):return -4+1.6*sin(z*.125)
def lakewidth(z):return 14.8+3.1*cos(z*.106)+1.2*sin(z*.24)
start('CreekWater')
edge=[(-1.07,.009),(-1,.018),(-.95,.023),(-.87,.031),(-.75,.035),(-.47,.038),(.47,.038),(.75,.035),(.87,.031),(.95,.023),(1,.018),(1.07,.009)]
for j,col in enumerate(['36594b','997e58','95cfac','52cbb5','19a5ad','127695','19a5ad','52cbb5','95cfac','997e58','36594b']):
    v=[]
    for z in range(-48,52):
        for f,h in edge[j:j+2]:v.append((waterline(z)+f*lakewidth(z),-z,h))
    mesh(v,[(i,i+1,i+3,i+2) for i in range(0,len(v)-2,2)],col,'Shallows',(0,0,0))
save()
start('Wetland')
box((0,0,-.52),(164,158,1.04),'437c61')
save()
start('CreekPaths')
routes=[]
for s in [-1,1]:
    x=waterline(s*13)
    branch=spline([(-52,21*s),(-47,21*s),(-42,15*s),(-44,7*s),(-36,4*s),(-31,11*s),(-35,20*s),(-29,24*s),(x-22,13*s),(x-18,13*s),(x,13*s),(x+18,13*s),(x+22,13*s),(24,17*s),(31,12*s),(27,5*s),(28,0)])
    tail=spline([(28,0),(35,0),(40,-6),(37,-14),(43,-19),(48,-12),(45,-4),(42,3),(46,12),(46,18)])
    routes.append([[round(p.x,4),round(p.y,4)] for p in branch+tail[1:]])
    for route in [branch[:91],branch[110:],*([tail] if s<0 else [])]:
        strip(route,[(-1.48,.014),(-1.22,.024),(1.22,.024),(1.48,.014)],['825944','c58b58','825944'])
save()
(out/'creek-paths.json').write_text(json.dumps(routes,separators=(',',':'))+'\n')
start('AlderBridge')
for j in range(69):
    x=(j-34)*.54
    box((x,0,.053),(.525,3.98+.15*sin(j*6.5),.11),['aa5635','c07d42','a9663c','de9652'][j%4])
    for s in sides:
        ball((x,1.58*s,.116),(.057,.057,.024),'533325',n=6)
for s in sides:
    y=1.89*s
    for j in range(-6,7):
        x=j*3
        rod((x,y,-.15),(x,y,1.14),.15,'723e29')
        for h in [.69,.82]:rod((x,y,h),(x,y,h+.09),.177,'ffe4a0')
        rod((x,y,1.14),(x,y,1.19),.14,'ecac68')
        if j<6:
            chain([(x,y,1),(x+1.5,y,.68),(x+3,y,1)],.057,'e7b874')
        if j%3==0:
            ball((x,y,1.43),(.235,.235,.32),'ffbd52*')
            lathe((x,y,1.7),[(.35,0),(.09,.23)],'135c61',n=8)
save()
start('CreekFalls')
for j in range(13):
    x=(j-6)*.67
    path=[(0,12.4),(1.5,12.29),(2.1,11.67),(2.5,10.1),(2.89,6),(3.8,.4),(4.9,.12)]
    v=[]
    for y,z in path:
        for side in [-1,1]:v.append((x+side*.37,-y-.09*sin(j*2.4),z+.04*cos(j)))
    mesh(v,[(i,i+1,i+3,i+2) for i in range(0,len(v)-2,2)],['7edff1','49bfe1','d6ffff','8ff8ff','42c8ee'][j%5],'Cascade',(0,0,0))
    for k in range(2):
        ball((x,-4-k*.76,random.random()*.61),(.96,.88,.51+random.random()*.55),'d9fffa' if k else '95f5ed',n=8)
save()
start('StreamGlint')
for j in range(3):
    ball((.17*j,.44*j,0),(.046+.03*j,.53-j*.1,.012),'b5fff8*',n=6)
save()
start('FallFoam')
ball((0,0,0),(.065,.046,.78),'deffff*',n=6)
save()
start('Basalt')
lathe((0,0,0),[(1,0),(.97,.57),(.81,.92),(.49,1.02)],'466177',n=7)
lathe((0,0,.81),[(.9,0),(.85,.18),(.66,.27),(.38,.29)],'499767',n=7)
save()
start('SkippingStone')
ball((0,0,.15),(1,.81,.36),'607880',n=9)
ball((0,0,.3),(.91,.73,.254),'a7bebb',n=9)
save()
start('CreekIris')
for j in range(3):
    a=j*2.094
    h=2.3-.39*j
    x,y,_=radial(a,.48,h)
    rod((0,0,0),(x,y,h),.055,'378b65')
    for k in range(5):
        d=k*1.256
        ball((x+.28*sin(d),y-.28*cos(d),h),(.215,.47,.12),'8873e8' if k%2 else 'b2a1ff',rot=(-.26,0,d),n=8)
    ball((x,y,h+.09),(.22,.22,.15),'ffcd44')
for j in range(6):leaf(j*pi/3,.03,.01,.58,.18,1.53,'328f61','96da4d')
save()
start('CreekCrown')
for s in sides:
    chain([(s*.52,-.65,1.04),(s*.9,-.85,1.73),(s*1.06,-.95,2.38)],.109,'f2a82f')
    rod((s*.78,-.23,1.26),(s*1.55,-.58,1.74),.243,'3cd9ec*',.01)
    ball((s*.64,-.39,1.39),(.43,.58,.18),'eeae34',rot=(0,s*.55,0))
for i in range(5):
    x=(i-2)*.24
    rod((x,-.76,1.33),(x*1.29,-.76,2.21-.15*(i%2)),.172,'ffd658',.02)
ball((0,-.96,1.86),(.145,.118,.181),'44efff*')
save()

# A cathedral of fluted trunks. Bracket mushrooms, aerial roots, hanging vine curtains.
start('FloodCedar')
for i in range(14):
    a=2*pi*i/14
    r=3.45+.2*cos(i*3)
    col=['513334','613d35','573638','704836'][i%4]
    pts=[radial(a,r+2.4,.1),radial(a,r+.68,5),radial(a,r,17),radial(a+.06,r-.64,36),radial(a+.17,r-1,54)]
    for j in range(4):rod(pts[j],pts[j+1],[1.83,1.39,1.22,1.11][j],col,[1.39,1.22,1.11,1][j],n=6)
    if i%2==0:
        q=[radial(a,3.55,9),radial(a,6.1,3.4),radial(a+.1,9.3,1.16),radial(a+.21,12.6,.02)]
        for j in range(3):rod(q[j],q[j+1],2-j*.5,'5d3c32',1.45-j*.54)
        for j in range(4):
            p=radial(a+.06,5.6+j,4.4-j*.84)
            ball(p,(1.6,1.3,.81),'498443',n=8)
    if i%3==1:
        z=13+4*(i%4)
        tip=radial(a,13,z+6)
        rod(radial(a,2,z),radial(a,7,z+5),1.85,col,1.32)
        rod(radial(a,7,z+5),tip,1.36,col,.6)
        for j in range(6):
            pos=radial(a+j*.16-.44,11+j*.7,z+7+sin(j)*2)
            ball(pos,(6.8,5.3,3.25),['1b674e','368553','609b47'][j%3],n=9)
            x,y,h=pos
            for k in range(3):
                l=3+random.random()*10
                rod((x+k*.6,y,h),(x+k*.6+.22,y,h-l),.087,'296244',.03,n=5)
                for t in range(4):
                    ball((x+k*.6+.28*(-1)**t,y,h-l+t*.75),(.34,.14,.72),'77ae4b',rot=(0,(-1)**t*.54,0),n=6)
    for j in range(2):
        x,y,h=radial(a,4.3,5+i*1.17+j*1.5)
        ball((x,y,h),(1.55,1.95,.42),'ffcf84',rot=(0,0,a),n=10)
        ball((x,y,h+.18),(1.42,1.84,.54),'cc633c',rot=(0,0,a),n=10)
save()
start('GiantLotus')
for j in range(3):
    for k in range(9-j):
        a=k*2*pi/(9-j)+j*.34
        ball(radial(a,1.1-.27*j,.56+.42*j),(.49,1.28-.16*j,.25),['e65d8e','ff9dae','fff2e1'][j],rot=(-.42-j*.26,0,a),n=10)
ball((0,0,1.41),(.56,.56,.47),'ffb330')
for j in range(14):
    a=j*2.4
    rod(radial(a,.36,1.3),radial(a,.59,1.97),.042,'ffc928')
    ball(radial(a,.59,1.97),.125,'ffdb56*',n=6)
save()
start('RaftLeaf')
v=[(0,0,.08)]
for j in range(37):
    a=.2+j*(2*pi-.4)/36
    v.append((3.45*sin(a),-3.14*cos(a),.22+.1*sin(a*4)))
    if j%3==0:rod((0,0,.1),v[-1],.047,'92c83c',.015,n=5)
mesh(v,[(0,j,j+1) for j in range(1,37)],'489442','Pad',(0,0,0))
for j in range(4):ball(radial(j*1.65+.6,1.7,.215),(.28,.28,.159),'c0fffa',n=8)
save()
start('MarshFan')
for j in range(8):
    a=j*2.4
    leaf(a,.04,.05,1.9+1.4*sin(j)**2,.66,3.9+cos(j)*2.1,['2d9974','41ac6c','307d5c'][j%3],'9edb60')
for i in range(3):
    a=i*2.095
    p=radial(a,1.5,6.6+i*.8)
    rod((0,0,0),p,.115,'609e45',.08)
    ball(p,(.33,.33,1.32),'9e532c',rot=(.18,0,a))
save()
start('Damsel')
for i in range(7):ball((0,i*.22,0),(.143-i*.011,.2,.13-i*.009),'34ddd9*' if i%2==0 else '234459',n=8)
for side in sides:
    ball((side*.15,-.21,0),.15,'faff83*',n=8)
    for t in [-1,1]:
        ball((side*.69,.19+t*.257,.04),(.8,.169,.04),'9ae8ff*',rot=(0,side*.17,side*t*.26),n=8)
save()
start('FallenBough')
q=[(-18,0,-1),(-13,0,7),(-8,0,11),(0,0,12),(10,0,10),(15,0,6),(18,0,-1)]
for j in range(len(q)-1):
    rod(q[j],q[j+1],1.7,'523736',1.62)
    for k in range(5):
        t=k/5
        x,y,z=Vector(q[j]).lerp(Vector(q[j+1]),t)
        ball((x,0,z+1.2),(1.94,1.81,.94),'638c3c',n=8)
        if k%2==0:
            rod((x,-1,z),(x,-1,z-3-k),.08,'236641')
            ball((x,-1,z-3-k),(.31,.28,.6),'ffba39*',n=8)
save()
for j,obj in enumerate(list(scene.objects)):
    if obj.name not in ['CreekWater','CreekPaths','Wetland']:obj.location=Vector((65+(j%5)*31,40-(j//5)*31,0))
b.ops.wm.save_as_mainfile(filepath=str(out/'PebbleCreek.blend'),compress=True)
