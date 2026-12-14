"""Blender 4.4. Spiderwood meshes and shared route samples."""
from pathlib import Path
exec(Path(__file__).with_name('creek.py').read_text(encoding="utf-8-sig").split('def waterline')[0])
random.seed(146)
path=spline([(0,-25),(2,-15),(-3,-6),(-16,3),(-26,13),(-37,12),(-44,2),(-39,-12),(-27,-17),(-17,-10),(-13,4),(-4,14),(11,18),(22,12),(21,0),(12,-9),(16,-20),(29,-22),(40,-12),(36,1),(32,13),(39,22),(49,24)])
(out/'spider-path.json').write_text(json.dumps([[round(x,3),round(z,3)] for x,z in path]))
start('WitchRoad')
strip(path,[(-1.89,.02),(-1.63,.036),(-1.54,.038),(1.54,.038),(1.63,.036),(1.89,.02)],['352746','ac8dd5','79628b','ac8dd5','352746'])
for i,p in enumerate(path[1:-1]):
    a=math.atan2(*(path[i+2]-path[i]))
    if i%4==0:
        for sign in sides:
            h=a+sign*.71
            box((p.x-.31*sin(h),-p.y+.31*cos(h),.058),(.108,.79,.023),'e3cdff*',(0,0,h))
    for sign in sides:
        x=p.x+sign*1.72*cos(a);y=-p.y+sign*1.72*sin(a)
        ball((x,y,.04),(.13,.21,.08),'43355c' if i%3 else '9a8abe',rot=(0,0,a),n=6)
save()
start('DuskFloor')
box((0,0,-.3),(240,240,.6),'203d49')
for j in range(290):
    x=random.uniform(-58,58);y=random.uniform(-39,39)
    ball((x,y,0),(random.uniform(1,6),random.uniform(1,4),.012),['234854','24344b','253d52'][j%3],n=8)
save()
silk='aab7ea'
def web(flat=False):
    def pt(i,k):
        a=i*pi/6
        r=k*(1+.08*sin(i*8))
        return (r*cos(a),r*sin(a)*.8,.019) if flat else (r*cos(a),.04*k,r*sin(a))
    for i in range(12):
        rod(pt(i,.015),pt(i,1.04),.009 if flat else .005,silk,n=5)
        for j in range(1,6):
            a=pt(i,j*.155);b0=pt(i+1,j*.155)
            mid=pt(i+.5,j*.132)
            for u in [a,b0]:rod(u,mid,.007 if flat else .0035,'8f87ca' if flat else silk,n=4)
start('SnareSilk')
web(True)
save()
start('HangingLace')
web()
save()
start('GrimOak')
lathe((0,0,0),[(5.6,-2),(4.9,1),(3.68,6),(3.2,17),(2.4,32),(1.5,49)],'392b46',n=11)
for j in range(9):
    a=j*2*pi/9
    rod(radial(a,2.1,7),radial(a,6.6,-.6),1.6,'47324f',.69)
    h=11+j%4*4
    chain([radial(a,1,h),radial(a,7,h+2),radial(a,10,h+7),radial(a,17,h+9)],1.02,'342642')
    ball(radial(a,11,h+11),(8,7,4),['152941','172037','223250'][j%3],n=8)
    for k in range(4):
        z=3.1+j*.74+.7*k
        ball(radial(a,4.2-.064*z,z),(1.05,1.44,.32),'6f5483',rot=(0,0,a),n=9)
save()
start('WidowGate')
for s in sides:
    chain([(s*7,0,-1),(s*5.7,0,6),(s*3.2,0,10),(0,0,11)],2.4,'39223f')
    for j in range(3):
        x=s*(4.7+1.55*j)
        chain([(s*3,0,8),(x,-1,11-j*.66),(x*1.6,-2,7-j),(x*1.7,-3,0)],.82,'231635')
    for j in range(2):
        rod((s*(2.15+j),-2,7.8),(s*(1.85+1.05*j),-2.8,4.35+j),.71,'dbc4de',.021)
ball((0,1.5,1.1),(6.1,1.42,8),'0e0a21',n=16)
ball((0,-.95,9.7),(5.5,2.25,3.8),'2e1b41',n=14)
for s in sides:
    for x,z,r in [(1.13,9.2,.83),(3.02,9.65,.53),(3.86,10.45,.36),(1.99,10.95,.32)]:
        ball((x*s,-3.02+.053*x*x,z),(r,.38,r*1.1),'ff2988*',n=12)
        ball((x*s-.13,-3.36+.053*x*x,z+.23*r),r*.24,'ffe9fa*',n=8)
save()
start('SilkPod')
rod((0,0,1.7),(0,0,25),.037,silk)
ball((0,0,.4),(.85,.85,1.6),'b7aad3',n=10)
for j in range(7):
    z=j*.34-.62
    r=.91*math.sqrt(1-((z-.4)/1.66)**2)
    lathe((0,0,z),[(r*.96,0),(r,.08),(r*.94,.16)],'7d749e',n=10).rotation_euler.x=.19*(-1)**j
for s in sides: ball((s*.18,-.84,.5),(.1,.078,.18),'ff428d*',n=8)
save()
for name,capCol,spot in [('GhostCap','1199ba','70ffff*'),('HexCap','8734ab','ff62d9*')]:
    start(name)
    lathe((0,0,0),[(.39,0),(.18,.42),(.14,1.41),(.32,1.6)],'8987bf',n=9)
    lathe((0,0,1.46),[(.12,0),(1,.19),(.99,.26)],spot,n=14)
    lathe((0,0,1.71),[(1.03,0),(.91,.34),(.57,.71),(.19,.88),(.035,.91)],capCol,n=14)
    for i in range(9):
        a=i*2.4
        ball(radial(a,.74 if i%2 else .45,2.24 if i%2 else 2.49),(.1,.125,.055),spot,rot=(.69,0,a),n=7)
    save()
start('SickleFern')
for i in range(9):
    a=i*2.4
    leaf(a,0,0,.88,.17,.48+.41*sin(5*a),['29536a','267369','493879'][i%3],'60b9b8')
save()
start('ThornSnag')
for i in range(5):
    a=i*2.4
    chain([radial(a,.22,0),radial(a,.84,1.13),radial(a,.62,1.8)],.17,'44244b')
    rod(radial(a,.62,1.8),radial(a,.79,2.53+.32*sin(a)),.19,'d34c99',.01)
save()
for boss in [False,True]:
    start('Broodmother' if boss else 'Dusk Spider')
    ball((0,.58,.91),(.99,1.03,.86),night,n=14)
    ball((0,-.57,.79),(.81,.75,.66),'402055',n=14)
    for s in sides:
        for j in range(4):
            y=j*.55-.94
            knee=(s*(1.65-.13*abs(j-1.5)),1.28*y,1.32+.16*sin(j))
            rod((s*.44,y*.59,.78),knee,.17,plum,.125)
            rod(knee,(s*(1.91-.17*abs(j-1.5)),1.93*y,.04),.14,night,.018)
            ball(knee,.157,'ab49a6',n=7)
        for x,y,z,r in [(.29,-1.23,.84,.215),(.58,-1.05,1,.145),(.44,-.93,1.27,.10),(.17,-1,1.28,.094)]:
            ball((s*x,y,z),r,'ff338b*' if boss else glow,n=9)
        rod((s*.32,-1.18,.54),(s*.21,-1.43,.18),.113,'f9d7e7',.016)
        if boss:
            for j in range(3):
                rod((s*.46,-.47+j*.57,1.15),(s*(.96-j*.16),-.47+j*.66,2.19+.26*j),.28,'b0438f',.01)
            rod((s*.19,-1.23,.47),(s*.55,-1.67,.66),.116,'ffe2a4',.021)
    for j in range(3):ball((0,.16+.36*j,1.675),(.45-.1*j,.128,.088),'ff4ea2*',n=8)
    save()
for j,o in enumerate(scene.objects):
    if o.name not in ['WitchRoad','DuskFloor']:o.location=((j%5)*32,70+38*(j//5),2)
b.ops.wm.save_as_mainfile(filepath=str(out/'Spiderwood.blend'),compress=True)
