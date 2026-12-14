"""Blender 4.4. Campaign creatures, facing -Y with their feet at the origin."""
from pathlib import Path
exec(Path(__file__).with_name('village.py').read_text(encoding='utf-8-sig').split("start('Guardian')")[0])
assets = assets / 'fauna'
assets.mkdir(exist_ok=True)
black, coal, white = '10131b', '292e39', 'fffdf2'

def eyes(w, y, z, r, rim):
    for s in sides:
        ball((s*w,y,z),(r*1.14,r*.74,r*1.29),rim,'Eye rim')
        ball((s*w,y-r*.22,z),(r,r*.83,r*1.16),'090d16','Compound eye')
        ball((s*w-r*.25,y-r,z+r*.39),r*.32,white,'Reflection',n=8)

def legs(w, h, color, joint, length=1):
    for s in sides:
        for i in (-1,0,1):
            y=i*.55*length
            a=(s*.28,y*.74,h*.79)
            k=(s*(w-.12*abs(i)),y*1.29,h)
            foot=(s*(w+.19-.09*abs(i)),1.87*y,.066)
            rod(a,k,.095,color,.076)
            rod(k,foot,.085,color,.042)
            ball(k,.099,joint,'Joint',n=8)
            ball(foot,(.092,.143,.066),color,'Foot',n=8)

def feelers(color, tip, height=2):
    for s in sides:
        end=(s*.78,-1.19,height)
        chain([(s*.23,-.83,1.27),(s*.41,-.67,height-.14),end],.046,color)
        ball(end,(.066,.104,.073),tip,'Antenna',n=8)

def jaws(c):
    for s in sides:
        rod((s*.31,-1.25,.67),(s*.29,-1.53,.47),.108,c,.085)
        rod((s*.29,-1.53,.47),(s*.08,-1.6,.53),.09,c,.012)

start('Black Ant')
legs(.86,.76,black,coal)
ball((0,-.04,.69),(.4,.55,.42),coal,'Thorax')
ball((0,.54,.73),(.22,.24,.22),black,'Waist')
ball((0,1.12,.87),(.58,.68,.55),'1c202b','Abdomen',n=16)
ball((0,-.82,.9),(.69,.62,.62),'222630','Head',n=16)
eyes(.35,-1.29,1,.182,'515863')
feelers(black,coal)
jaws('272127')
save()

# A chestnut chafer with paired ribbed wing cases and clubbed antennae.
start('Beetle')
legs(1.03,.62,'3e241e','75412a')
ball((0,.29,.63),(.97,1.13,.53),'452921','Body')
for s in sides:
    ball((s*.354,.53,.92),(.65,1.05,.68),'a94a20','Wing case',(0,s*.22,0),16)
    for j in range(3):
        x=.19+.245*j
        z=1.58-.11*j*j*.52
        ball((s*x,.56,z-.115),(.047,.55,.124),'d67835','Ridge',(0,s*.28,0))
    chain([(s*.51,-.99,.91),(s*.87,-1.2,1.18),(s*.92,-1.32,1.39)],.048,'4e2e1b')
    ball((s*.92,-1.32,1.39),(.094,.082,.14),'71381c','Club')
ball((0,-.46,.92),(.91,.55,.55),'67311d','Collar',n=16)
ball((0,-.97,.71),(.68,.53,.47),'43231b','Head',n=16)
eyes(.39,-1.34,.81,.165,'be7944')
save()

# A single tapered foot, rising to the head and falling away to a pointed tail.
start('Slug')
def slug_body(profile,c,name):
    verts,faces=[],[]
    for i,(y,w,z,h) in enumerate(profile):
        for j in range(16):
            a=pi*j/8
            verts.append((w*cos(a),y,z+h*sin(a)))
            if i:
                k=16*i+j
                t=16*i+(j+1)%16
                faces.append((k-16,k,t,t-16))
    faces.extend([tuple(range(16)),tuple(range(len(verts)-16,len(verts)))])
    mesh(verts,faces,c,name,(0,0,0))
slug_body([(-1.39,.06,.15,.07),(-1.12,.69,.15,.14),(-.54,.92,.16,.15),
           (.43,.84,.16,.15),(1.43,.46,.12,.1),(2.09,.03,.045,.02)],'f4c27a','Foot')
slug_body([(-1.46,.13,.69,.19),(-1.28,.55,.65,.59),(-.89,.73,.77,.70),
           (-.4,.74,.72,.64),(.32,.68,.54,.46),(1.3,.4,.34,.25),(2.06,.02,.08,.04)],'c97a37','Body')
ball((0,-.03,.86),(.76,.88,.51),'de9145','Mantle',n=16)
for s in sides:
    rod((s*.32,-.98,1.19),(s*.65,-1.19,1.93),.143,'d98a40',.09)
    rod((s*.43,-1.26,.59),(s*.76,-1.58,.65),.087,'e6a059',.044)
    ball((s*.76,-1.58,.65),.069,'e6a059')
    for j in range(5):
        ball((s*(.712-.023*j*j),-.25+.38*j,.87-.095*j),(.05,.101,.063),'985025','Speckle',n=8)
eyes(.65,-1.19,1.96,.169,'95522c')
save()

# River beetles have overlapping blue carapaces and a translucent-looking mineral crest.
for boss in (False,True):
    start('Crown Beetle' if boss else 'River Beetle')
    legs(1.13,.71,'103654','28afc4')
    ball((0,.28,.74),(1,1.23,.68),'0d465e','Body')
    for j in range(3):
        y=.93-.48*j
        ball((0,y,.97),(.89+.06*j,.61,.59+.038*j),'1688b2' if j!=1 else '146595','Plate',n=16)
        ball((0,y+.115,.984),(.894+.06*j,.55,.57+.038*j),'43d8de','Waterline',n=16)
    ball((0,-.78,.79),(.91,.73,.61),'105078','Head',n=16)
    eyes(.42,-1.35,.8,.192,'70f6ec')
    for s in sides:
        rod((s*.1,-1.42,1.06),(s*.79,-1.15,1.24),.135,'56dfe6',.055)
        for j in range(3):
            x=s*(.38+j*.25)
            rod((x,.26,1.39-j*.1),(x*1.3,.74,2.1-.18*j),.21,'63e3ef',.008,n=5)
        rod((s*.55,-1.18,.53),(s*.3,-1.55,.37),.125,'9af9f7',.014)
    if boss:
        for s in sides:
            rod((s*.66,-.16,1.16),(s*1.34,-.53,1.84),.254,'7dfffa',.013,n=5)
        lathe((0,-.76,1.21),[(.61,0),(.72,.27),(.72,.35)],gold,n=10)
        for j in range(5):
            x=(j-2)*.28
            rod((x,-1.04,1.45),(x*1.36,-1.04,2.38-.24*(j%2)),.22,'ffcd45',.012,n=5)
        ball((0,-1.466,1.56),(.16,.103,.23),'43ffff*','Jewel')
    else:
        rod((0,-1.17,1.04),(0,-1.35,1.76),.2,'a4fff9',.013,n=5)
    save()

for queen in (False,True):
    start('Queen Wasp' if queen else 'Honey Wasp')
    amber='ff9614' if queen else 'ffc523'
    ball((0,.85,.86),(.56,1.04,.56),black,'Abdomen',n=16)
    for j in range(3):
        r=.592-.046*j*j
        ball((0,.62+j*.44,.86),(r,.19,r),amber,'Band',n=16)
    rod((0,1.76,.86),(0,2.26,.63),.15,black,.012)
    ball((0,-.12,.93),(.58,.65,.56),'422615','Thorax')
    ball((0,-.78,1.02),(.734,.61,.65),amber,'Head',n=16)
    eyes(.397,-1.237,1.04,.248,'4b2b18')
    feelers(black,amber,1.93)
    for s in sides:
        for j in range(3):
            chain([(s*.36,-.37+j*.37,.83),(s*.71,-.46+j*.47,.47),(s*.58,-.54+j*.58,.19)],.056,black)
        rod((s*.23,-1.28,.72),(s*.09,-1.42,.51),.111,'412217',.015)
    if queen:
        lathe((0,-.73,1.54),[(.52,0),(.61,.26)],'ef7216',n=6)
        for j in range(6):
            a=j*pi/3
            rod((.49*sin(a),-.73-.49*cos(a),1.71),(.6*sin(a),-.73-.6*cos(a),2.21),.202,'ffcb32',.015)
        ball((0,-1.32,1.76),(.16,.119,.2),'bb3714','Amber',n=8)
    save()

for emperor in (False,True):
    start('Ant Emperor' if emperor else 'Sugar Raider')
    legs(1.03,.87,'662122',gold if emperor else 'ed5737')
    ball((0,0,.76),(.6,.65,.56),'b62a20','Thorax')
    ball((0,1.04,.91),(.79,.87,.72),'881528','Abdomen')
    ball((0,-.85,.99),(.91,.73,.74),'d63620','Head',n=16)
    eyes(.4,-1.434,1.06,.205,'782018')
    feelers('832023',gold if emperor else 'ff8662',2.12)
    jaws('581318')
    # A red and cream gingham neckerchief.
    for j in range(16):
        a=j*pi/8
        ball((.65*sin(a),-.24+.09*cos(a),.92+.59*cos(a)),(.16,.194,.151),white if j%2 else 'ec1e25','Check',n=8)
    if emperor:
        lathe((0,-.85,1.55),[(.61,0),(.73,.34)],gold,n=10)
        for j in range(7):
            a=2*pi*j/7
            rod((.58*sin(a),-.85-.58*cos(a),1.84),(.78*sin(a),-.85-.78*cos(a),2.52),.216,gold,.013)
        ball((0,-1.57,1.94),(.17,.13,.23),'d80530','Strawberry')
        for s in sides:
            rod((0,-1.6,2.09),(s*.17,-1.61,2.21),.086,'84b632',.01)
            rod((s*.17,-1.49,1.27),(s*.77,-1.21,1.51),.123,gold,.052)
    else:
        cube=box((0,.89,2.02),(1.04,1.05,1.05),'fff6e8',(.17,.1,.17))
        bevel=cube.modifiers.new('Sugar edges','BEVEL')
        bevel.width=.087
        b.context.view_layer.objects.active=cube
        b.ops.object.modifier_apply(modifier=bevel.name)
        for s in sides:
            ball((s*.56,-1.36,.8),(.12,.06,.079),'fff2ce','Crumbs',n=8)
    save()

# Newly hatched spiders still carry a pale silk casing.
start('Spiderling')
ball((0,.63,.88),(.85,.89,.86),'b092e3','Silk')
ball((0,-.52,.83),(.88,.77,.79),'543071','Head',n=16)
for s in sides:
    for j in range(4):
        y=j*.5-.76
        k=(s*(1.17-.09*abs(j-1.5)),1.12*y,.96)
        rod((s*.48,y*.71,.71),k,.14,'774191',.094)
        rod(k,(s*1.41,1.71*y,.058),.11,'41205a',.038)
    for x,y,z,r in [(.325,-1.23,.86,.265),(.64,-1.02,1.13,.124),(.26,-1.04,1.36,.097)]:
        ball((s*x,y,z),r,'ff8fdf*','Eye',n=10)
    rod((s*.29,-1.18,.54),(s*.21,-1.39,.28),.101,'ffedef',.013)
save()

for i,o in enumerate(scene.objects):
    o.location=((i%3)*4,(i//3)*4.6,0)
b.ops.wm.save_as_mainfile(filepath=str(out/'Fauna.blend'),compress=True)
