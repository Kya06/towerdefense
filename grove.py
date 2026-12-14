"""Blender 4.4 · export the Great Oak market and wearable variants."""
from pathlib import Path
src=Path(__file__).with_name('village.py').read_text(encoding='utf-8-sig')
helpers,guardian=src.split("start('Guardian')",1)
exec(helpers)
body,rest=guardian.split('cap(1.134',1)
staff='chain('+rest.split('chain(',1)[1].split('save()',1)[0]
bark='663829'
honey='ffb62e*'
teal='13766b'
def acorn(z,r):
    lathe((0,0,z),[(r*.72,0),(r,.115*r),(r,.32*r),(.89*r,.49*r),(.55*r,.79*r),(.19*r,.88*r)],'8f4620',n=16)
    for i in range(14):
        ball(radial(i*pi/7,r*.903,z+r*.28),(r*.156,r*.152,r*.212),'b86528',n=8)
    rod((0,0,z+.77*r),(.14*r,.08*r,z+1.16*r),r*.13,bark,r*.085)
    leaf(-1.37,0,z+.83*r,r*.985,r*.35,r*.215,'91c838',lime)
for variant in ['Acorn','Bluebell','Frog']:
    start(variant)
    exec(body+staff)
    if variant=='Acorn':
        acorn(1.134,.633)
    if variant=='Bluebell':
        lathe((0,0,1.19),[(.704,0),(.546,.2),(.394,.48),(.155,.65)],'7161d7',n=14)
        for i in range(9):
            a=i*2*pi/9
            ball(radial(a,.502,1.365),(.228,.158,.386),['8b7bff','a796ff'][i%2],rot=(.626,0,a))
        for i in range(5):leaf(i*1.257,0,1.84,.379,.136,-.185,green)
        rod((0,0,1.74),(.064,0,1.991),.056,pine)
    if variant=='Frog':
        ball((0,0,1.414),(.707,.632,.418),'77c538',n=16)
        for s in sides:
            ball((s*.379,-.27,1.75),.224,'8ad837')
            ball((s*.379,-.421,1.794),.131,milk)
            ball((s*.379,-.518,1.808),.079,ink)
            ball((s*.379-.03,-.584,1.844),.027,milk)
            ball((s*.4,-.498,1.456),(.089,.035,.051),blush)
            ball((s*.45,.174,1.271),(.24,.418,.131),'55a832')
            for j in range(3):ball((s*(.456+.072*j),.474,1.196),.062,'a0de49',n=8)
        chain([(-.128,-.613,1.489),(0,-.624,1.439),(.128,-.613,1.489)],.02,ink)
    save()

# Folded petals, each with a raised rim and a second colour near the disk.
for k,(name,outer,inner,n) in enumerate([('Cosmos','ff6681','fe305d',8),('Daisy','fffbed','ffda65',13),('Aster','bc91ff','7949e9',10),('Buttercup','ffca23','ff8024',6)]):
    start(name)
    rod((0,0,0),(.105,0,.81),.054,'39782b',.044, n=6)
    rod((.105,0,.81),(0,0,1.57),.048,'61ad2b',.043,n=6)
    for j in range(4):
        leaf(j*2.39+.72,0,.19+.236*j,.762-j*.071,.175,.397,['26853f','62b724'][j%2])
    center=Vector((0,0,1.57))
    # Local y is the upslope of the flower head.
    tilt=[.835,1.04,.74,.51][k]
    def pt(x,y,z):
        return center+Vector((x,y*cos(tilt)-z*sin(tilt),y*sin(tilt)+z*cos(tilt)))
    for i in range(n):
        a=2*pi*i/n
        vertices=[]
        for t,w,h in [(.073,.021,-.039),(.325,.134,.015),(.576,.173,.082),(.754,.133,.195),(.811,.013,.222)]:
            for d in [-1,0,1]:
                u=w*d*9/n
                v=t*(1+.073*sin(i*7))
                vertices.append(pt(v*cos(a)-u*sin(a),v*sin(a)+u*cos(a),h+.057*abs(d)+.03*sin(i*4)))
        faces=[(q,q+3,q+4,q+1) for q in range(12) if q%3!=2]
        o=mesh(vertices,faces,outer,'Petal',(0,0,0))
        o.data.materials.append(mat(inner))
        for poly in list(o.data.polygons)[:2]:poly.material_index=1
        mod=o.modifiers.new('Rim','SOLIDIFY');mod.thickness=.021
        b.context.view_layer.objects.active=o
        b.ops.object.modifier_apply(modifier=mod.name)
    ball(pt(0,0,.046),(.247,.247,.118),'e8961b',rot=(tilt,0,0))
    for j in range(10):
        a=j*.628
        ball(pt(.151*cos(a),.151*sin(a),.141),.053,'ffd845',n=8)
    ball(pt(0,0,.162),(.119,.119,.047),'fff18a',rot=(tilt,0,0),n=8)
    save()
start('Fern')
for j in range(9):
    leaf(.698*j,0,.027,1.47-.078*j,.238,.299+.127*j,['136948','319641','7ec02c'][j%3],'a2cf3f')
save()

def lantern(p,r):
    x,y,z=p
    ball(p,(r,r,r*1.29),'ffd45b*','Light',n=10)
    for s in sides:
        rod((x,y,z+s*r*.985),(x,y,z+s*r*1.44),.839*r,'a55924',.383*r)
    for j in range(4):
        a=j*1.571
        rod((x+r*.89*cos(a),y+r*.89*sin(a),z-r*.94),(x+r*.89*cos(a),y+r*.89*sin(a),z+r*.94),.061*r,'8a4625')
start('Lamppost')
lathe((0,0,0),[(.311,0),(.22,.6),(.129,.71),(.124,3.455)],bark,n=8)
chain([(0,0,3.171),(.511,0,3.522),(1,0,3.364),(1,0,2.973)],.075,'693820')
lantern((1,0,2.56),.311)
for j in range(4):leaf(j*1.57,.013,3.49,.62,.158,-.203,teal,lime)
save()
start('Bunting')
def cord(u):return ((u-.5)*12,0,-1.23*sin(pi*u))
for j in range(20):
    rod(cord(j/20),cord((j+1)/20),.034,bark,n=5)
    x,y,z=cord((j+.5)/20)
    if j%4==1:lantern((x,0,z-.264),.215)
    else:
        o=mesh([(x-.235,0,z+.04),(x+.235,0,z+.04),(x+.063,.11,z-.563),(x,0.06,z-.19)],[(0,1,2),(0,3,1),(0,2,3),(1,3,2)],['f44a43','ffb31e','0bb9ab','ffcb42'][j%4],'Pennant',(0,0,0))
save()
start('Noticeboard')
for s in sides:
    box((s*1.43,0,1.66),(.263,.373,3.32),bark)
    box((s*.938,0,3.464),(2.18,1.38,.215),teal,(0,s*.269,0))
    box((s*1.44,0,.254),(.46,.521,.498),'935631')
    lantern((s*1.747,-.306,2.732),.184)
for i in range(6):box((0,0,1.063+i*.372),(3,.287,.353),['a95d2c','bc7338'][i%2])
for j in range(3):
    x=(j-1)*.84
    box((x,-.174,1.976),(.746,.066,1.223),milk,(0,(j-1)*.074,0))
    ball((x,-.224,2.48),.073,'dc432e',n=8)
    for k in range(3):box((x,-.217,1.566+k*.129),(.345+k*.073,.035,.036),'b48555')
    ball((x,-.238,2.172),(.155,.043,.156),[green,'dd601c','4998cf'][j],n=8)
ball((0,-.581,3.538),(.382,.216,.373),gold)
box((0,-.83,3.648),(.089,.134,.255),milk)
ball((0,-.83,3.389),.052,milk)
save()
start('Button')
rod((0,0,0),(0,-.12,0),.427,'e77a13',n=16)
rod((0,-.122,0),(0,-.154,0),.357,'ffdc4f*',n=16)
for s in sides:
    for t in sides: ball((s*.118,-.154,t*.118),(.064,.021,.064),'6a351c',n=8)
save()
start('Springcap')
rod((0,0,0),(0,0,.236),.672,milk)
cap(.099,1.073,'26c6ad')
for s in sides:rod((0,0,1.001),(s*.356,0,.782),.066,'fffa6f*')
save()
start('Nut')
ball((0,0,.79),(.818,.818,.937),'c46c27')
acorn(1.009,.93)
save()

for k in range(2):
    start(['HatHouse','WispHouse'][k])
    c=['d84779','3653a7'][k]
    lathe((0,0,0),[(2.54,0),(2.174,1.671),(2.282,3.174)],['ffce91','9e82c6'][k],n=16)
    if k==0:
        acorn(2.94,3.179)
    else:
        lathe((0,0,2.944),[(3.224,0),(3.46,.219),(2.51,.541),(1.593,1.334),(.761,3.041),(.135,4.524)],c,n=18)
        ball((0,0,7.53),.316,'ffce57*')
        for j in range(18):
            a=j*.349
            ball(radial(a,2.71,3.469),.116,'91eeff*',n=8)
    for s in sides:
        box((s*1.756,-2.712,1.48),(.176,.184,2.96),bark)
        lantern((s*2.023,-2.564,2.155),.225)
    box((0,-2.126,1.64),(3.38,.326,2.275),'482738')
    for j in range(9):
        x=(j-4)*.47
        cloth=[c,milk][j%2]
        box((x,-2.547,2.958),(.469,1.464,.122),cloth,(.281,0,0))
        ball((x,-3.201,2.702),(.234,.114,.231),cloth,n=8)
        box((x,-2.685,.533),(.446,.398,1.066),'a5552d')
    box((0,-2.618,1.089),(4.34,.916,.188),bark)
    for i in range(3):
        x=(i-1)*1.163
        if k:
            ball((x,-2.624,1.522),(.318,.318,.397),['ffac28*','39ffc5*','fd64c9*'][i])
            rod((x,-2.624,1.773),(x,-2.624,2.057),.131,gold,.152)
        else:
            ball((x,-2.64,1.375),.255,milk)
            ball((x,-2.64,1.61),(.519,.519,.111),bark)
            ball((x,-2.64,1.724),(.353,.364,.298),[green,'b23928','764ed2'][i])
    save()

start('GreatOak')
lathe((0,0,-.116),[(7.52,0),(6.09,4),(5.453,10),(5.693,16),(4.462,24),(2.32,31)],'63382b','Trunk',24)
for j in range(24):
    a=j*pi/12
    c=['75402c','603126','814730','693527'][j%4]
    rod(radial(a,6.69,.019),radial(a+.074,5.232,9.253),.966,c,.627,n=7)
    rod(radial(a+.074,5.232,9.253),radial(a-.121,4.76,25),.629,c,.596,n=7)
    if j%3==0:
        rod(radial(a,5.924,2.01),radial(a,10.36,.018),1.344,c,.328)
        for k in range(3):
            ball(radial(a+.1*k,7.36+k*.367,1.49-.3*k),(1.235,1.553,.823),'519739',n=8)
    if j%2==0:
        z=16+j*.366
        end=radial(a,13.21,z+5.23)
        rod(radial(a,3,z-3),radial(a,9.368,z+.583),2.248,c,1.346)
        rod(radial(a,9.368,z+.583),end,1.361,c,.527)
        for k in range(3):
            ball(radial(a+.216*k,12.58-k*1.781,z+6.299+k*1.82),(6.84,5.62,4.83),['227650','419744','7fab34'][k],n=10)
        rod(end,radial(a,13.21,z-2.443),.061,bark)
        lantern(radial(a,13.21,z-2.886),.531)
ball((0,0,33),(12,11,8),'60a744',n=12)
# Spiral shelf fungi, candle windows, fairy doors.
for j in range(31):
    a=j*.324-1.6
    z=.94+j*.48
    r=6.01+max(0,4-z)*.33
    x,y,_=radial(a,r,z)
    ball((x,y,z),(1.56,1.376,.267),'ffb35a',n=12)
    ball((x,y,z+.158),(1.532,1.34,.24),'a33e22',n=12)
    if j%3==0:lantern(radial(a,r+.72,z+.711),.245)
for j in range(18):
    a=j*2.39; z=3.5+j*.878
    r=6.043 if z<12 else 5.651
    for extra,radius,c in [(0,.975,bark),(.255,.767,'ffb231*')]:
        ball(radial(a,r+extra,z),(radius,.32,radius*1.19),c,rot=(0,0,a))
    box(radial(a,r+.58,z),(.101,.148,1.886),bark,(0,0,a))
    box(radial(a,r+.58,z),(1.44,.15,.117),bark,(0,0,a))
# Owl tucked into the hollow above the market.
ball((0,-5.665,12.315),(2.732,.671,3.319),'351d23')
ball((0,-6.32,11.866),(1.928,1.448,2.128),'a65734')
ball((0,-7.366,11.51),(1.42,.545,1.499),'f7bc68')
for s in sides:
    rod((s*1.094,-6.577,13.057),(s*1.874,-6.407,14.611),.721,bark,.047)
    ball((s*.81,-7.403,12.736),(1.036,.671,1.084),milk)
    chain([(s*.284,-8.015,12.823),(s*.75,-8.104,12.595),(s*1.291,-8.005,12.828)],.099,ink)
    ball((s*1.714,-6.91,11.614),(.542,.814,1.383),bark)
    for k in range(3):ball((s*(.353+k*.25),-7.574,10.464),(.158,.428,.21),gold)
rod((0,-8.09,12.431),(0,-8.14,11.985),.269,gold,.021)
ball((0,-6.868,10.187),(2.988,2.105,.438),bark)
save()
start('RootArch')
for s in sides:
    pts=[(s*5.96,0,0),(s*5.04,0,3.24),(s*3.13,0,5.165),(0,0,5.753)]
    for j in range(3):
        rod(pts[j],pts[j+1],1.29-j*.164,bark,1.16-j*.164,n=9)
        ball(pts[j+1],1.156-j*.164,bark,n=8)
    for j in range(7):
        x=s*j*.81
        ball((x,.093,6.576-.063*x*x),(1.257,1.232,.734),[green,pine,'72ac32'][j%3],n=8)
    lantern((s*3.54,-.74,3.68),.336)
save()
for i,o in enumerate(list(scene.objects)):
    o.location=((i%5)*14,(i//5)*15,0)
    if o.name=='GreatOak':o.location=(-33,0,0)
b.ops.wm.save_as_mainfile(filepath=str(out/'GreatOak.blend'),compress=True)
