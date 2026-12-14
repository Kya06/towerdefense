"""Blender 4.4. Build juvenile forms and assemble the six ages of each plant."""
from pathlib import Path
src=Path(__file__).with_name('harvest.py').read_text(encoding='utf-8-sig')
exec(src.split('for row,(name,fruit')[0])
original=assets
assets=original/'nursery'
assets.mkdir(exist_ok=True)
names=[row[1] for row in list(csv.reader((out/'towers.csv').read_text().splitlines()))[1:17]]  # Later models use canopy.py

def pea(l):
    lathe((0,0,.37),[(.32,0),(.42,.36),(.33,.64),(.49,1.04),(.46,1.26),(.27,1.53)],'9cdb48')
    face(-.443,1.519,.19)
    for s in sides:
        if l>=2:leaf(s*1.41,.03,.87,.82,.22,.52,green,lime)
        if l>=4:leaf(s*1.93,.11,1.52,.68,.22,.34,pine,lime)
        v=[];f=[];rim=[]
        for j in range(17):
            t=(j-8)/8
            w=(1-t*t)**.67+.025
            x,z=(.59+.1*l)*t,1.76+(.18+.09*l)*t*t-.02*l*t
            for y,h in [(0,0),(.33,.089),(.48,.316),(.39,.51),(.28,.337),(0,.182)]:
                v.append((x,s*y*w,z+h*w))
            rim.append(v[-3])
            if j:
                for k in range(6):
                    a,b0=6*j+k,6*j+(k+1)%6
                    f.append((a-6,b0-6,b0,a))
        f.extend([tuple(range(6)),tuple(range(101,95,-1))])
        mesh(v,f,'239553','Husk',(0,0,0))
        if l>=4:
            for a,z in zip(rim,rim[1:]):rod(a,z,.032,'bde847',n=6)
    for j in ([0] if l<3 else [-.5,.5] if l<5 else [-1,0,1]):
        x=.54*j;z=2.19+.013*l+.11*abs(j)-.05*j
        ball((x,0,z),.24+.014*l-.04*abs(j),'c5eb38')
        if l>=2:ball((x-.08,-.2,z+.19),(.06,.04,.04),'fff9bb')

def mushroom(i,l):
    r=.55+l*.08
    if i==1:
        lathe((0,0,.36),[(.44,0),(.61,.26),(.56,.64),(.43,1.04),(.56,1.35)],'ffdfa1')
        face(-.509,1.055)
        if l>=3:
            for s in sides:ball((s*.545,-.17,.85),(.158,.19,.24),milk,rot=(0,s*.42,0))
        r*=1.13
        ball((0,0,1.61),(r*.94,r*.94,.16),milk)
        lathe((0,0,1.57),[(r*.88,0),(r,.11),(r*.966,.28),(r*.81,.58),(r*.56,.82),(.34,.91)],'e93427',n=20)
        for j in range((l-1)*2):
            a=2*pi*j/((l-1)*2)
            ball(radial(a,r*.73,2.23),(.15,.15,.052),milk,rot=(.89,0,a))
        if l>=2:
            lathe((0,0,2.42),[(.32,0),(.34,.11),(.26,.17)],'583045')
            rod((0,0,2.54),(.04,0,2.6+.055*l),.062,'995433')
        if l>=4:ball((.04,0,2.6+.055*l),.08+.04*(l-4),'ff7611*')
        return
    col={6:'634e56',7:'4169c1',11:'342767'}[i]
    lathe((0,0,1.58),[(.72*r,0),(r,.14*r),(.94*r,.32*r),(.67*r,.64*r),(.36*r,.78*r),(.14*r,.8*r)],col,n=20)
    ball((0,0,1.65),(.98*r,.98*r,.152*r),milk,n=16)
    for j in range((l-1)*2):
        a=j*pi/(l-1)
        ball(radial(a,r*.79,1.58+r*.51),(.11*r,.11*r,.038*r),milk,rot=(.89,0,a),n=8)
    z=1.58+.74*r
    if i==6:
        for j in range(l):
            a=(j-(l-1)/2)*1.257
            rod(radial(a,r*.33,z-.11),radial(a,r*.56,z+.035*l),.13+.018*l,'b69888',.024,n=5)
    if i==7:
        f=.25+.125*l
        chain([(x*f,0,z+h*f) for x,h in [(-.24,0),(.178,.386),(-.176,.386),(.194,.834)]],.044+.007*l,'ffe71c*')
    if i==11:
        f=.28+.12*l
        chain([(x*f,0,z+h*f) for x,h in [(.242,0),(-.124,.155),(-.302,.508),(-.16,.857),(.173,1)]],.08+.009*l,'ffeb89*')
        if l>=4:ball((.17*f,0,z+.49*f),.029*l,'70deff*')

def fern(l):
    lathe((0,0,.39),[(.29,0),(.46,.43),(.5,.75),(.32,1),(.13,1.16)],'8ceadd')
    face(-.444,1.04,.195)
    for s in sides:
        for j in range(1+(l>=4)):
            def point(t):return (s*(.22+(.99-.43*j)*sin(t*1.54)),.18+j*.24,.6+t*(1.38+j*.75))
            for k in range(l+1):
                p=Vector(point((k+1)/7))
                rod(point(k/7),p,.045,'137c94')
                for d in sides:
                    v=Vector((s*d*.33,0,.32-d*.15))*(1-k*.063)
                    rod(p,p+v*.45,.035,'259ada',.125,n=5)
                    rod(p+v*.45,p+v,.125,['52d7f0','98fff9'][k%2],.004,n=5)
    for j in range(l):leaf(j*2*pi/l,0,1.35,.49,.21,.38,'2084bb')
    gem((0,0,1.48),.17+.035*l,.38+.16*l,'43cdff')

def garden(i,l):
    c=['289d68','f8a11e','9752ae','877889','665baf','1fbd9d','7fb42f','9f582f','443580'][i-3]
    lathe((0,0,.406),[(.346,0),(.542,.474),(.51,1.04),(.404,1.31)],c)
    face(-.479,1.254)
    if i in (6,7,11):mushroom(i,l)
    if i==3:
        ball((0,0,1.65),(.49,.49,.598),c)
        if l>=2:
            for s in sides:
                p=(s*(.49+.05*l),0,1.15+.1*l)
                chain([(s*.36,0,1),(p[0],0,1.18),p],.154,c)
                ball(p,.155,c)
        for j in range(2*l-1):
            a=j*2*pi/(2*l-1)
            rod(radial(a,.39,1.85),radial(a,.5+.045*l,2.14),.073,milk,.005)
        if l>=4:
            for j in range(l-2):ball(radial(j*2*pi/(l-2),.12,2.23),.118,'ff577c')
    if i==4:
        for j in range(l):
            r=(.87-.07*(j-1)**2)*(.72+.05*l)
            ball((0,0,1.64+.209*j),(r,r,.293),[gold,'ffce3c'][j%2])
        ball((0,-.8*(.72+.05*l),1.68 if l==1 else 1.87),(.17,.085,.16),ink)
    if i in (5,9):
        n=[0,3,4,5,7,9][l]
        r=.45+.036*l
        for j in range(n):
            a=j*2*pi/n
            ball((r*sin(a),0,2+r*cos(a)),(.21,.14,.21+.033*l),'e643ad' if i==5 else gold,rot=(0,a,0))
        ball((0,-.089,2),(.35+.03*l,.311,.35+.03*l),'bbf729' if i==5 else '843b1c')
        for j in range(l):
            a=j*2*pi/l
            ball((.22*sin(a),-.36,2+.22*cos(a)),.067,'6852a8' if i==5 else 'ffe25a')
    if i==8:
        h=2.04+.125*l
        chain([(0,0,1.51),(-.31,0,h-.41),(-.25,0,h),(.25,0,h+.06),(.412,0,h-.105)],.095,pine)
        r=.18+.061*l
        lathe((.412,0,h-.11-r*1.18),[(r,0),(r*.67,r*.42),(r*.45,r),(r*.17,r*1.2)],'64e7fa')
        if l>=3:ball((.412,0,h-.14-r*1.18),.026*l,'aaffff*')
    if i==10:
        r=.48+.06*l
        lathe((0,0,1.542),[(r,0),(r*.91,.561),(r,.64)],'d94a23')
        for z in ([2.172] if l<2 else [1.552,2.172]):rod((0,0,z),(0,0,z+.092),r+.03,milk,n=16)
        for s in ([] if l<3 else [-1] if l<5 else sides):
            rod((s*.413,0,.782),(s*.975,0,2.45),.072,'6a3422')
            if l>=4:ball((s*.975,0,2.45),.164,gold)

def harvest(i,l):
    if i==12:
        lathe((0,0,.4),[(.43,0),(.72,.19),(.88,1.01),(.85,1.19),(.77,1.19),(.69,.77),(.01,.77)],'e9a23c')
        for j in range(4+2*l):
            a=j*2*pi/(4+2*l)
            rod(radial(a,.62,.56),radial(a,.88,1.54),.041,'a55229')
        for z,r in [(.65,.75),(1.43,.9)]:lathe((0,0,z),[(r,0),(r,.08),(r-.08,.08),(r-.08,0)],'b96026')
        if l>=4:chain([(.92*cos(j*pi/12),.16,1.52+(.18*l)*sin(j*pi/12)) for j in range(13)],.071,'9b4726')
        n=[0,0,1,2,3,5][l]
        for j in range(n):berry(*radial(j*2*pi/n,.46 if n>1 else 0,1.7),.32,'ec2354' if j%2==0 else 'ad2855')
        face(-.83,1.13,.25)
    if i==13:
        r=.62+.05*l
        z=.39+1.12*r
        acorn(0,0,z,r,'d17c35')
        face(-r*.986,z+.04,.29*r)
        for j in range(min(l-1,2)):
            h=z+r*(.34+.12*j)
            rod((0,0,h),(0,0,h+.062),1.15*r,gold,n=16)
        if l>=4:
            box((0,-.75*r,z+.77*r),(.62,.42,.11),gold,(.57,0,0))
            box((0,-.8*r,z+.83*r),(.42,.13,.06),ink,(.57,0,0))
        if l>=5:leaf(1.7,.1,z+1.21*r,.44,.17,.14,green,lime)
    if i in (14,15):
        lathe((0,0,.39),[(.41,0),(.58,.42),(.47,.95),(.21,1.49)],'22a597' if i==14 else '9c254b')
        face(-.52,1.09)
        if l>=3:
            for s in sides:leaf(s*1.35,.24,.8,.82,.22,.59,pine,lime)
        r=.37+.1*l
        z=1.8+.07*l
        if i==14:
            n=[0,2,3,3,4,5][l]
            for j in range(n):
                a=j*2*pi/n+.32
                x=.56*r*sin(a);h=.56*r*cos(a)
                ball((x,0,z+h),(.22*r,.15*r,.6*r),'35dcee',rot=(0,a+.36,0))
                if l>=3:ball((.8*x,-.09*r,z+.8*h),(.075*r,.09*r,.39*r),milk,rot=(0,a+.36,0))
            ball((0,-.13*r,z),.28*r,sun)
        else:
            for j in range(l+2):
                a=j*2*pi/(l+2)
                ball((.48*r*sin(a),-.48*r*cos(a),z),(.38*r,.24*r,.68*r),'da1842' if j%2 else 'ff7844',rot=(.09*l,0,a))
            if l>=3:gem((0,0,z+.23*r),.24*r,r*(.5+.11*l),sun)
            ball((0,0,z-.43*r),(.59*r,.59*r,.23*r),pine)

for i,name in enumerate(names):
    for l in range(1,6):
        start(f'{name} L{l}')
        turf()
        ground=set(group.objects)
        for k in range(l+1):
            leaf(pi*(.5+2*k/(l+1)),.09,.38,.77,.24,.28,'118d99' if i==2 else green,lime if l>=4 else None)
        if i==0:pea(l)
        elif i==1:mushroom(i,l)
        elif i==2:fern(l)
        elif i<12:garden(i,l)
        else:harvest(i,l)
        # Keep the planting footprint fixed. Shorter stems develop above the soil.
        scale=.65+.058*l
        for o in group.objects:
            if o in ground:continue
            o.location=Vector((0,0,.38))+(o.location-Vector((0,0,.38)))*scale
            o.scale*=scale
        obj=save()
        obj.location=Vector((l*3.6,-i*4,0))
    b.ops.import_scene.gltf(filepath=str(original/(name+'.glb')))
    for obj in b.context.selected_objects:obj.location+=Vector((6*3.6,-i*4,0))
b.ops.wm.save_as_mainfile(filepath=str(out/'Nursery.blend'),compress=True)
