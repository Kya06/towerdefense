"""Blender 4.4. The hive, resin trail, flight markers and corrupted swarm."""
from pathlib import Path
exec(Path(__file__).with_name('creek.py').read_text(encoding="utf-8-sig").split('def waterline')[0])
ground=[(-50,16),(-41,15),(-32,21),(-21,22),(-15,13),(-20,5),(-34,1),(-37,-10),(-27,-19),(-14,-16),(-7,-7)]
air=[(-13,-34),(-15,-25),(-8,-16),(-3,-8)]
merge=[(0,0),(11,4),(20,-3),(18,-13),(26,-19),(36,-15),(38,-3),(31,7),(28,15),(35,22),(48,20)]
tail=spline(merge)
lanes=[spline(branch+merge[:2])[:-11]+tail for branch in [ground,air]]
(out/'honey-paths.json').write_text(json.dumps([[[round(x,3),round(z,3)] for x,z in path] for path in lanes]))
start('AmberRoad')
strip(lanes[0],[(-1.83,.022),(-1.53,.036),(-1.41,.039),(1.41,.039),(1.53,.036),(1.83,.022)],['ae6131','fff185','eab05b','fff185','ae6131'])
for i in range(2,len(lanes[0])-2,3):
    x,z=lanes[0][i]
    lathe((x,-z,.039),[(.43,0),(.39,.012)],'f6c471',n=6)
for i in range(1,len(lanes[1])-len(tail),2):
    p=lanes[1][i]
    dx,dz=lanes[1][i+1]-p
    for s in sides:
        a=math.atan2(dx,dz)+s*.62
        box((p.x-.32*sin(a),-p.y+.32*cos(a),.088),(.16,.88,.04),'e2a4ff*',(0,0,a))
save()
start('HoneyPool')
for r,z,c in [(1.07,.03,'ab5922'),(1.02,.04,'ffe364'),(.99,.052,'ff9416'),(.83,.054,'e77411')]:
    lathe((0,0,0),[(r,0),(r,z)],c,n=32).scale.y=.8
for i in range(18):
    a=i*2.4
    x,y,z=radial(a,.74+.16*sin(a*7),.056)
    ball((x,y*.8,z),(.032,.016,.009),'ffe588',n=8)
save()
# Build an open hexagonal wax cell with a deep, bevelled lip.
def cell(x,y,z,r,full):
    v=[]
    for rad,depth in [(1,0),(1,.31),(.79,.39),(.71,.32),(.71,.23 if full else .02)]:
        for i in range(6):
            a=pi*i/3
            v.append((x+r*rad*cos(a),y-r*depth,z+r*rad*sin(a)))
    for j,c in enumerate(['ae5021','ffbc30','ffe680','c76214']):
        k=j*6
        mesh(v[k:k+12],[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)],c,'Wax',(0,0,0))
    mesh(v[-6:],[tuple(range(6))],'ff9207' if full else '602642','Nectar',(0,0,0))
    if full:
        ball((x-.3*r,y-.25*r,z+.28*r),(.14*r,.035*r,.068*r),'fff29c',n=8)
for name,rows in [('CrownComb',3),('WildComb',1)]:
    start(name)
    for i in range(-rows,rows+1):
        for j in range(-rows,rows+1):
            if abs(i+j)>rows:continue
            x,z=1.5*i,1.732*(j+i*.5+rows)+.94
            cell(x,0,z,1,random.random()<.58)
            if j==max(-rows,-rows-i):
                h=random.uniform(.33,1.42)
                rod((x,-.32,z-.68),(x,-.32,z-h-.55),.14,'ffaf0d',.08)
                ball((x,-.32,z-h-.55),(.106,.1,.18),'ffd12c')
    save()
start('HiveSpire')
for i in range(9):
    z=.88+i*1.52
    r=5.8*(1-((i-3.5)/6)**2)
    lathe((0,0,z),[(r*.8,-1),(r,-.51),(r,.34),(r*.82,.93)],['d47722','ef9720','ffbb33'][i%3],n=18)
ball((0,-5.7,5.6),(2.02,.5,2.4),'ffcc44')
ball((0,-5.91,5.6),(1.73,.54,2.07),'381632')
for s in sides:
    for j in range(4):
        x=s*(2.08+j*.58)
        rod((x,-4.88,8.5),(x,-5.31,6.12+j*.41),.24,'ffcc23',.1)
for j in range(8):leaf(j*pi/4,.01,13,3.8,.91,1.5,pine,lime)
rod((0,0,13),(0,0,39),.72,'623725',.48)
for s in sides:
    chain([(0,0,26),(8*s,0,29),(25*s,-1,36)],1.26,'653b27')
save()
start('WaxHill')
lathe((0,0,0),[(3.7,-2),(3.64,4),(3.43,4.35),(3.2,4.47)],'924635',n=6)
lathe((0,0,4.3),[(3.64,0),(3.64,.52),(3.24,.75)],'e69729',n=6)
lathe((0,0,5),[(3.28,0),(3.17,.16)],'ffcb44',n=6)
save()
start('GiantSun')
rod((0,0,0),(.25,0,10),.32,'447438',.22)
for j in range(5):leaf(j*2.37,0,1.7+j*1.24,3.1,.82,1.6,green,lime)
for i in range(18):
    a=i*pi/9
    ball((2.12*cos(a),-.21,10+2.12*sin(a)),(1.57,.32,.61),'ffdd27' if i%2 else 'ff9412','Petal',(0,-a,0),10)
ball((0,-.55,10),(1.71,.53,1.71),'9a4421',n=16)
for j in range(38):
    a=j*2.4;r=.22*math.sqrt(j)
    ball((cos(a)*r,-1.07+.12*r*r,10+sin(a)*r),.152,'ffb72b' if j%3 else '713224',n=6)
save()
start('Briar')
for i in range(5):
    a=i*2.4
    rod(radial(a,.16,0),radial(a,.91,1.4+.68*sin(a)),.36,'592149',.065)
    rod(radial(a,.91,1.4+.68*sin(a)),radial(a,.94,1.86+.68*sin(a)),.09,'f56ac1',.001)
save()
start('PollenBell')
for j in range(5):
    a=j*2*pi/5
    leaf(a,.01,0,.82,.22,.46,pine,green)
rod((0,0,0),(.09,0,1.34),.067,'559136',.042)
for j in range(6):
    a=j*pi/3
    ball(radial(a,.21,1.33),(.156,.18,.326),'f58e23' if j%2 else 'fff287','Bell',(0,.12,a),8)
ball((0,0,1.56),.197,'ffdd48*',n=8)
save()
start('NectarShard')
for i in range(4):
    a=1.57*i
    x,y,z=radial(a,.21,0)
    lathe((x,y,z),[(.164,0),(.22,.31),(.16,.71+i*.125),(.01,.89+i*.125)],'ffae10' if i%2 else 'ffcd36*',n=5).rotation_euler=(.24*cos(a),.24*sin(a),0)
save()
start('HoneyTuft')
for j in range(7):
    leaf(j*2.4,0,0,.68,.16,.3+.44*random.random(),['93b635','c6c735','e69517'][j%3])
save()
for queen in [False,True]:
    start('Queen Wasp' if queen else 'Blight Wasp')
    ball((0,.72,.81),(.58,1.04,.57),night,n=14)
    for j in range(3):
        ball((0,.46+j*.4,.81),(.605-.061*j,.176,.574-.048*j),'f1a223' if queen else 'b463d1')
    ball((0,-.1,.92),(.57,.65,.59),plum)
    ball((0,-.78,1.02),(.73,.57,.65),'372148',n=16)
    for s in sides:
        ball((s*.32,-1.245,1.05),(.226,.168,.27),glow,n=12)
        ball((s*.35,-1.38,1.13),.082,'fff0ff*',n=8)
        chain([(s*.24,-.88,1.46),(s*.42,-.9,1.87),(s*.68,-.94,1.96)],.048,night)
        for j in range(3):
            chain([(s*.36,-.37+j*.37,.83),(s*.71,-.46+j*.47,.47),(s*.58,-.54+j*.58,.19)],.056,night)
        rod((s*.28,-1.21,.72),(s*.14,-1.31,.43),.093,milk,.006)
    if queen:
        lathe((0,-.73,1.54),[(.52,0),(.61,.24)],gold,n=8)
        for j in range(7):
            a=j*2*pi/7
            rod((.49*sin(a),-.73-.49*cos(a),1.71),(.6*sin(a),-.73-.6*cos(a),2.18),.172,gold,.02)
            ball((.6*sin(a),-.73-.6*cos(a),2.18),.087,glow,n=8)
        ball((0,-1.31,1.7),.17,'65fff2*')
    save()
start('RiverShell')
for s in sides:
    for j in range(3):
        x=s*(.38+j*.25)
        rod((x,.32,1.42-j*.12),(x*1.25,.67,2.1-.18*j),.18,'56badf',.015,n=5)
    rod((s*.12,-1.34,.953),(s*.723,-1.105,1.172),.16,'72c8f5',.082,'Brow')
ball((0,-1.655,1.52),(.115,.08,.19),'70fbfd*',n=8)
save()
start('WaspWing')
for j in range(2):
    a=.24+j*.72
    ball((.92*cos(a),.92*sin(a),0),(.99,.37,.056),'cfabff' if j else 'b8edff','Wing',(0,0,a))
    rod((0,0,.035),(1.76*cos(a),1.76*sin(a),.035),.044,'81469b',.012)
save()
for i,o in enumerate(scene.objects):
    if o.name!='AmberRoad':o.location=((i%5)*16,60+(i//5)*26,0)
b.ops.wm.save_as_mainfile(filepath=str(out/'HoneycombHills.blend'),compress=True)
