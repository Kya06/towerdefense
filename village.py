import json
from pathlib import Path
exec(Path(__file__).with_name('build.py').read_text(encoding='utf-8-sig').split("start('Pea Sprout')")[0])
def box(p,d,c,rot=(0,0,0)):
    b.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot)
    b.context.object.scale=d
    return finish(b.context.object,c,'Plank')
def cap(z,r,c):
    o=lathe((0,0,z),[(.72*r,0),(r,.14*r),(.94*r,.32*r),(.67*r,.64*r),(.36*r,.78*r),(.14*r,.8*r)],c,'Cap',20)
    ball((0,0,z+.07*r),(.98*r,.98*r,.152*r),milk,'Rim',n=20)
    for i in range(13):
        a=i*2*pi/13
        k,h,t=(.789,.514,.894) if i%2 else (.472,.743,.43)
        ball(radial(a,r*k,z+h*r),(.127*r,.126*r,.038*r),milk,'Spot',(t,0,a),10)
    ball((0,0,z+.802*r),(.19*r,.19*r,.041*r),milk)
start('Guardian')
for s in sides:
    ball((s*.169,0,.135),(.15,.193,.135),'663331','Boot')
    ball((s*.32,0,.542),(.104,.139,.223),milk,'Paw',(0,-s*.35,0))
ball((0,0,.48),(.344,.284,.365),'108077','Coat')
ball((0,0,.92),(.461,.406,.39),'ffe1ae','Head',n=16)
face(-.37,.96,.167)
ball((0,0,.706),(.414,.373,.122),'ffac1d','Scarf')
box((0,.299,.476),(.421,.214,.408),'864322')
ball((0,.33,.593),(.235,.128,.116),'be6630')
box((0,.451,.529),(.099,.04,.11),gold)
cap(1.134,.752,'ea3926')
leaf(.92,.44,1.58,.382,.123,.216,green,lime)
chain([(.447,-.21,.16),(.51,-.128,1.061),(.622,-.124,1.193)],.047,'794323')
ball((.622,-.124,1.201),.108,'ffce41*')
save()
for i,name in enumerate(['Thorn Cactus','Bell Hive','Toxic Bloom','Flintcap','Stormcap','Dew Bell','Sun Cup','Drumroot','Moonshroom']):
    start(name)
    turf()
    c=['289d68','f8a11e','9752ae','877889','665baf','1fbd9d','7fb42f','9f582f','443580'][i]
    for j in range(6):
        leaf(j*pi/3,.1,.367,.77,.24,.28,green,lime)
    lathe((0,0,.406),[(.346,0),(.542,.474),(.51,1.04),(.404,1.31)],c)
    face(-.479,1.254)
    if i==0:
        ball((0,0,1.65),(.49,.49,.598),c)
        for s in sides:
            chain([(s*.36,0,1),(s*.748,0,1.22),(s*.748,0,1.77)],.174,c)
            ball((s*.748,0,1.77),.174,c)
        for j in range(9):
            rod(radial(j*.698,.39,1.85),radial(j*.698,.752,2.14),.073,milk,.005)
        for j in range(6):
            ball(radial(j*1.047,.139,2.248),.142,'ff577c')
    if i==1:
        for j in range(5):
            r=.87-.07*(j-1)**2
            ball((0,0,1.64+.209*j),(r,r,.293),[gold,'ffce3c'][j%2])
        ball((0,-.833,1.876),(.188,.083,.194),ink)
        for s in sides:
            ball((s*.926,0,2.12),(.168,.226,.389),'cef8ff',rot=(0,s*.64,0))
    if i in (2,6):
        for j in range(10):
            a=j*pi/5
            ball((.65*sin(a),0,2+.65*cos(a)),(.22,.15,.415),['e643ad',gold][i==6],rot=(0,a,0))
        ball((0,-.089,2),(.532,.311,.53),['bbf729','843b1c'][i==6])
        for j in range(7):
            a=j*.898
            ball((.287*sin(a),-.35,2+.287*cos(a)),.067,['6852a8','ffe25a'][i==6])
    if i in (3,4,8):
        cap(1.58,1.026,['634e56','4169c1','342767'][[3,4,8].index(i)])
        if i==3:
            for j in range(5):
                rod(radial(j*1.257,.37,2.166),radial(j*1.257,.572,2.648),.245,'b69888',.046,n=5)
        if i==4:
            chain([(-.24,0,2.29),(.178,0,2.676),(-.176,0,2.676),(.194,0,3.124)],.088,'ffe71c*')
        if i==8:
            chain([(.242,0,2.268),(-.124,0,2.423),(-.302,0,2.776),(-.16,0,3.125),(.173,0,3.268)],.136,'ffeb89*')
            ball((.17,0,2.756),.191,'70deff*')
    if i==5:
        chain([(0,0,1.51),(-.402,0,2.237),(-.252,0,2.738),(.25,0,2.8),(.412,0,2.571)],.108,pine)
        lathe((.412,0,1.88),[(.564,0),(.376,.235),(.25,.588),(.093,.687)],'64e7fa')
        ball((.412,0,1.811),.146,'aaffff*')
    if i==7:
        lathe((0,0,1.542),[(.842,0),(.791,.561),(.852,.64)],'d94a23')
        for z in [1.552,2.172]:
            rod((0,0,z),(0,0,z+.092),.87,milk,n=16)
        for s in sides:
            rod((s*.413,0,.782),(s*.975,0,2.45),.072,'6a3422')
            ball((s*.975,0,2.45),.164,gold)
    save()

start('Workshop')
lathe((0,0,0),[(2.42,0),(2.32,1),(2.01,2.84),(2.38,3.41)],'ffcf82','House',24)
cap(3.21,3.24,'df4331')
for s in sides:
    box((s*1.841,-2.62,1.461),(.16,.18,2.92),'76432a')
    ball((s*1.841,-2.62,2.973),.169,gold)
    for z in [.26,2.51]:
        box((s*1.841,-2.62,z),(.235,.25,.192),gold)
    for j in range(2):
        x=s*(2.07-j*.21)
        ball((x,-.968,1.816),(.53,.43,.623),'91452a')
        ball((x,-1.052,1.816),(.482,.441,.532),'ffce42*')
box((0,-2.268,1.65),(3.48,.21,2.04),'562e24')
for j in range(9):
    x=(j-4)*.478
    c=['139a8a','fff4c2'][j%2]
    box((x,-2.586,2.837),(.48,1.65,.116),c,(.329,0,0))
    ball((x,-3.36,2.536),(.242,.082,.261),c)
    box((x,-2.691,.478),(.466,.492,.956),['ae5426','bb6027'][j%2])
box((0,-2.774,.977),(4.39,.87,.17),'723721')
for j in range(3):
    x=(j-1)*1.269
    rod((x,-2.762,1.06),(x,-2.762,1.407),.195,'bd572e',.273)
    for k in range(5):
        a=k*1.257
        ball((x+.187*sin(a),-2.762+.187*cos(a),1.49),(.128,.102,.248),lime,rot=(.59,0,a))
    ball((x,-2.77,1.79),.226,['ff657e','ffbb27','75deff'][j])
save()

start('Gate')
for s in sides:
    for j in range(4):
        box((s*1.954,0,.354+.702*j),(.712,.839,.686),['687779','84958a'][j%2])
    for z in [.23,2.692]:
        box((s*1.954,0,z),(.936,1.122,.41),'c4b998')
    for j in range(4):
        a=(j+.5)*pi/9
        box((s*1.954*cos(a),0,2.866+1.954*sin(a)),(.712,.882,.732),'95a798',(0,-s*a,0))
    for j in range(7):
        a=j*.155
        ball((s*2.15*cos(a),.18,2.97+2.036*sin(a)),(.432,.539,.429),[green,lime,pine][j%3],n=8)
    rod((s*1.956,-.61,1.248),(s*1.956,-.61,2.018),.076,'794328')
    ball((s*1.956,-.628,2.11),(.163,.16,.284),'ffbc24*')
box((0,0,4.885),(.827,1.056,.931),'e6b951')
box((0,-.574,4.885),(.427,.151,.427),'86ffff*',(0,.785,0))
for j in range(3):
    r=1.784-j*.199
    c=['60fbea*','27c9df','367bc6'][j]
    ball((0,-j*.061,2.779),(r,.105,r),c,n=24)
    box((0,-j*.061,1.392),(2*r,.191,2.794),c)
save()

start('Heartshroom')
turf()
lathe((0,0,.35),[(1.038,0),(.87,.86),(.682,2.189)],milk)
cap(2.26,1.84,'ed4361')
for s in sides:
    ball((s*.144,-.863,1.531),(.227,.131,.368),'ff385d*',rot=(0,s*.61,0))
save()
start('Tree')
lathe((0,0,0),[(1.34,0),(.884,1.54),(.697,5.021),(.432,8)],'75402a',n=9)
for i in range(6):
    a=i*1.047
    rod(radial(a,.6,.656),radial(a,2.228,.01),.589,'75402a',.038,n=6)
    rod((0,0,3.87),radial(a,2.163,6.248),.421,'75402a',.258)
    ball(radial(a,2.05,6.84+i%2), (2.43,2.58,2.36),['339557','6db540','25865a'][i%3],n=9)
ball((0,0,9),(3.641,3.118,2.744),'99cb41',n=10)
save()
start('Shrub')
for i in range(5):
    ball(radial(i*1.257,.52,.322),(.721,.65,.544+i*.095),[green,'88bf32',pine][i%3],n=8)
save()
start('Fence')
for s in sides:
    box((s*1.134,0,.57),(.229,.225,1.14),'905031')
    rod((s*1.134,0,1.14),(s*1.134,0,1.325),.172,'d9954e',.018,n=4)
for h in [.357,.896]:
    box((0,0,h),(2.762,.154,.174),'d5914e')
save()
start('Grass')
for i in range(5):
    a=i*1.256
    rod(radial(a,.058,0),radial(a,.18,.218+i*.035),.064,[lime,'559e25'][i%2],.002,n=4)
save()
for i,c in enumerate([milk,'ff7772','ffcd24']):
    start('Flower'+str(i))
    rod((0,0,0),(0,0,.539),.035,pine)
    for j in range(6):
        a=j*1.047
        ball((.17*sin(a),-.109*cos(a),.539+.131*cos(a)),(.103,.116,.14),c,n=8)
    ball((0,-.074,.588),.109,gold,n=8)
    save()
start('Rock')
ball((0,0,.185),(.672,.528,.471),'92a294',n=8)
save()
start('Toadstool')
rod((0,0,0),(0,0,.495),.159,milk,.122)
cap(.438,.416,'e84521')
save()
start('Cloud')
for j in range(5):
    ball(((j-2)*1.362,0,0),(2.03,1.872,2.625-abs(j-2)*.684),'fffdf4',n=10)
save()
start('Ground')
box((0,0,-.26),(145,145,.52),'87c94a')
save()
start('Paving')
ball((0,0,0),(1,.8,.025),'f9ce87',n=12)
save()
# Arrange a contact sheet in the source scene without changing exported origins.
for i,o in enumerate(list(scene.objects)):
    o.location=((i%6)*9,(i//6)*10,0)
    if o.name == 'Ground':
        o.hide_set(True)
b.ops.wm.save_as_mainfile(filepath=str(out/'Village.blend'),compress=True)

