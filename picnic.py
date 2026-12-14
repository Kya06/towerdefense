"""Blender 4.4. The Forgotten Picnic, crumb trail and royal ant colony."""
from pathlib import Path
exec(Path(__file__).with_name('creek.py').read_text(encoding="utf-8-sig").split('def waterline')[0])
random.seed(72)
path=spline([(0,-31),(-3,-21),(0,-11),(0,-3),(-7,3),(-18,1),(-23,-10),(-34,-14),(-44,-6),(-42,6),(-33,12),(-20,10),(-12,18),(-1,23),(11,19),(14,8),(20,1),(29,3),(33,12),(44,13),(49,3),(44,-7),(32,-9),(23,-15),(25,-25),(38,-29),(51,-22)])
(out/'picnic-path.json').write_text(json.dumps([[round(x,3),round(z,3)] for x,z in path]))
start('Gingham')
# Flush woven squares, stitched hem and short fringes.
for k,c in enumerate(['732b45','a24d5b','cd8677']):
    v=[];f=[]
    for i in range(-14,14):
        for j in range(-10,10):
            if (i%2+j%2)!=k:continue
            n=len(v)
            v.extend([(4*(i+x),4*(j+y),0) for x,y in [(0,0),(1,0),(1,1),(0,1)]])
            f.append((n,n+1,n+2,n+3))
    mesh(v,f,c,'Check',(0,0,0))
for s in sides:
    box((s*55,0,.005),(.4,80,.01),'f3bf97')
    box((0,s*39,.005),(112,.4,.01),'f3bf97')
save()
start('BiscuitTrail')
strip(path,[(-1.91,.02),(-1.6,.037),(-1.48,.04),(1.48,.04),(1.6,.037),(1.91,.02)],['73364b','ffc26e','d28c55','ffc26e','73364b'])
for i in range(1,len(path)-1):
    p=path[i];a=math.atan2(*(path[i+1]-path[i-1]))
    if i%4==0:
        for s in sides:
            h=a+s*.68
            box((p.x-.33*sin(h),-p.y+.33*cos(h),.093),(.15,.83,.03),'fff6b8*',(0,0,h))
    side=(-1)**i*(1.55+random.random()*.46)
    ball((p.x+cos(a)*side,-p.y+sin(a)*side,.07),(.14,.21,.128),'ffcc78' if i%3 else '9c4929',n=6)
save()
start('BerryFizz')
# Local x is the cylinder axis. Raised citrus stripe and a berry crest.
def band(a,z,r,c):
    rod((a,0,0),(z,0,0),r,c,n=36)
band(-8.4,8.4,3.98,'d62b41')
for s in sides:
    band(8.35*s,8.91*s,3.71,'a6b0bd')
    band(8.81*s,9*s,3.91,'dceafb')
    band(9*s,9.045*s,3.44,'8897ad')
    band(7.84*s,8.32*s,4.01,'ffbb2a')
    band(7.46*s,7.65*s,4.01,'fff8db')
    band(5.34*s,5.49*s,4.01,'ffbd45')
    ball((9.08*s,0,1.43),(.05,1.42,.97),'1c2033')
    ball((9.14*s,0,-.52),(.11,.76,1.24),'e6effc')
    ball((9.27*s,0,-.92),(.03,.43,.48),'5c677e')
    for j in range(7):
        a=j*2.4
        ball((s*(3.46+.33*j),-3.99*cos(a*.12),3.99*sin(a*.12)),.09+.18*(j%3)/3,'ffe199',n=8)
ball((0,-3.91,0),(2.93,.29,2.93),'ffce44',n=32)
ball((0,-4.04,0),(2.62,.28,2.62),'fff4c4',n=32)
for s in sides:
    ball((s*.78,-4.34,-.53),(.91,.18,.96),'b51448',n=16)
    ball((s*.99,-4.51,-.22),(.19,.035,.23),'ffb3aa',n=8)
    rod((s*.75,-4.37,.11),(.18,-4.37,1.62),.095,'335341')
ball((-.48,-4.39,1.37),(.95,.12,.43),'47ab54',rot=(0,.33,0))
save()
start('JamCookie')
lathe((0,0,0),[(2.82,0),(3,.16),(3,.89),(2.73,1.08)],'bf612f',n=20)
lathe((0,0,1.06),[(2.71,0),(2.58,.08)],'eda653',n=20)
for j in range(16):
    ball(radial(j*2.4,2.33*math.sqrt(j/16),1.136),(.24,.23,.091),'552634',n=7)
save()
start('Strawberry')
profile=[(.48,0),(1.46,1),(2.52,2.87),(2.91,4.36),(2.68,5.32),(1.9,5.89),(.25,5.96)]
lathe((0,0,0),profile,'ed2443',n=20)
for j,(r,h) in enumerate(profile[1:-1]):
    for i in range(11):
        a=i*2*pi/11+j*.27
        ball(radial(a,r-.025,h),(.108,.116,.22),'ffe586',rot=(.42-j*.19,0,a),n=7)
for j in range(9):leaf(j*2*pi/9,0,6,2.88,.69,-.48,'399343','87d244')
rod((0,0,5.89),(.68,.21,7.09),.34,'3e882c',.19)
save()
start('ClubStack')
for i,(z,r,c) in enumerate([(0,1.32,'b95c25'),(1.13,.34,'ffd980'),(1.46,.5,'4da222'),(1.88,.66,'da3437'),(2.48,.36,'ffd22e'),(2.81,.84,'c75456'),(3.58,.43,'70ae33'),(3.96,1.57,'bf632b'),(5.47,.24,'f6b85d')]):
    w=10.4 if i in [2,4,6] else 9.84
    box((0,0,z+r/2),(w,w,r),c,(0,0,.13*sin(i*3.4)))
for i in range(18):
    a=2*pi*i/18
    ball(radial(a,4.91/max(abs(sin(a)),abs(cos(a))),1.67),(1.32,.89,.41),'8ed232',rot=(0,.29,a),n=8)
for i in range(24):
    ball((random.uniform(-4,4),random.uniform(-4,4),5.72),(.13,.25,.06),'ffe7a7',rot=(0,0,i),n=7)
rod((0,0,5.7),(0,0,12),.13,'ffe6a1')
box((1.1,0,11),(2.21,.12,1.51),'e53b35')
save()
start('PicnicBasket')
for j in range(12):
    box((0,0,.67+1.18*j),(29,17,1.14),['a35226','c07134'][j%2])
for s in sides:
    for j in range(-6,7):
        for k in range(6):
            box((j*2.15,s*8.48,.7+2.36*k+1.18*(j%2)),(1.57,.35,1.23),'dc9449')
for j in range(2):box((0,0,13.7+j*.83),(30+j,18+j,.78),'75352a')
for i in range(16):
    def handle(t):return (13.5*cos(t*pi/16),0,14.55+13.5*sin(t*pi/16))
    rod(handle(i),handle(i+1),.85,'9e5229',n=9)
ball((0,-8.87,1.4),(4.5,.87,5.8),'39172d',n=18)
ball((0,-9.16,1.2),(3.86,.86,5.26),'180f26',n=18)
for i in range(7):
    for s in sides:
        ball((s*(.45+i*.21),-10.08,1.34+.67*i),.136,'ff37b1*',n=7)
save()
start('JamSpill')
for r,z,c in [(1,.035,'ff408b'),(.935,.052,'7c1348'),(.76,.054,'b51260')]:
    lathe((0,0,0),[(r,0),(r,z)],c,n=28).scale.y=.8
for i in range(9):
    a=i*2.4
    ball((.84*cos(a),.66*sin(a),.054),(.059,.035,.007),'ff79d2*',n=8)
save()
start('SweetThorn')
for j in range(5):
    a=j*2.4
    rod(radial(a,.18,0),radial(a,.67,1.27),.225,'49153b',.18)
    rod(radial(a,.67,1.27),radial(a,.49,1.94+.49*cos(a)),.21,'ff2885*',.01)
save()
start('Crumb')
ball((0,0,.14),(.32,.23,.25),'e39c4e',n=6)
ball((.38,.18,.1),(.12,.19,.15),'ffdc85',n=6)
save()
start('WildBlade')
for i in range(7):
    a=i*2.4
    leaf(a,.04,0,3.6,.64,5.1+2.54*sin(i*4.1),'328360' if i%2 else '4c9552','95c449')
save()
for emperor in [False,True]:
    start('Ant Emperor' if emperor else 'Sugar Raider')
    for s in sides:
        for j in range(3):
            y=(j-1)*.52
            knee=(s*.93,y*1.35,.84)
            rod((s*.32,y,.57),knee,.137,plum)
            rod(knee,(s*1.18,y*1.81,.04),.13,night,.055)
            ball(knee,.157,gold if emperor else 'ac63c3',n=7)
        chain([(s*.24,-.71,1.4),(s*.48,-.62,1.96),(s*.85,-.83,2.17)],.068,night)
        ball((s*.85,-.83,2.17),.123,glow,n=8)
    ball((0,0,.76),(.65,.75,.6),plum)
    ball((0,.97,.94),(.81,.98,.79),night)
    for j in range(3):ball((0,.63+j*.28,1.04),(.81,.111,.74),gold if emperor else 'df4da8')
    ball((0,-.78,.97),(.92,.74,.77),'412354',n=16)
    for s in sides:
        ball((s*.4,-1.426,1.04),(.255,.136,.208),glow,rot=(0,-s*.33,0))
        rod((s*.18,-1.36,1.22),(s*.71,-1.19,1.44),.13,gold if emperor else '793d89',.063)
        rod((s*.46,-1.38,.73),(s*.74,-1.73,.42),.134,'fff4bc',.018)
    if emperor:
        lathe((0,-.8,1.55),[(.58,0),(.71,.34)],gold,n=10)
        for j in range(7):
            a=2*pi*j/7
            rod((.58*sin(a),-.8-.58*cos(a),1.84),(.78*sin(a),-.8-.78*cos(a),2.52),.216,gold,.013)
        ball((0,-1.53,1.94),.21,'ff3abc*',n=8)
    else:
        box((0,.76,1.94),(.89,.94,.88),'fff3ef',(.2,.19,.13))
    save()
for j,o in enumerate(scene.objects):
    if o.name not in ['BiscuitTrail','Gingham']:o.location=((j%4)*34,74+39*(j//4),0)
b.ops.wm.save_as_mainfile(filepath=str(out/'ForgottenPicnic.blend'),compress=True)
