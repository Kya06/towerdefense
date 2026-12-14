"""Blender 4.4. Build two cumulative growth stages per tower and a gallery."""
from pathlib import Path
import csv
exec(Path(__file__).with_name('village.py').read_text(encoding='utf-8-sig').split("start('Guardian')")[0])
names=[row[1] for row in list(csv.reader((out/'towers.csv').read_text().splitlines()))[1:13]]  # Later towers use harvest.py
sun='ffcb43*'
frost='81ffff*'
rose='ff5982'
def gem(p,r,h,c,tilt=0):
    o=lathe(p,[(.05*r,0),(r,.25*h),(.8*r,.7*h),(.01,h)],c,n=5)
    o.rotation_euler.y=tilt

def bloom(x,y,z,r,col,core):
    for j in range(7):
        a=j*2*pi/7
        ball((x+r*.62*sin(a),y,z+r*.62*cos(a)),(.22*r,.15*r,.42*r),col,rot=(0,a,0),n=8)
    ball((x,y-.08,z),(.39*r,.24*r,.39*r),core,n=10)

def bell(x,y,z,r):
    lathe((x,y,z),[(r,0),(r*.68,.14),(r*.4,.47),(.04,.55)],'36c4ec',n=10)
    rod((x,y,z),(x,y,z+.064),r*1.03,frost,n=10)
    ball((x,y,z-.076),.125,sun,n=8)

def drum(x,y,z,r):
    rod((x,y,z),(x,y,z+.52),r,'b63222',n=12)
    for h in [0,.49]:rod((x,y,z+h),(x,y,z+h+.072),r*1.05,gold,n=12)
    for j in range(6):
        a=j*pi/3
        rod((x+r*sin(a),y-r*cos(a),z),(x+r*sin(a),y-r*cos(a),z+.53),.03,milk,n=5)
def wings(s,z,col):
    for j in range(3):
        ball((s*(1.07+.097*j),.28,z-.32*j),(.202,.129,.69-.08*j),col,rot=(0,s*(.63+.29*j),0),n=10)
def crescent(x,y,z,r,c):
    pts=[(x+r*cos(a),y,z+r*sin(a)) for a in [1.32,2.1,2.8,3.54,4.24,4.96]]
    chain(pts,r*.235,c)
    ball((x,y,z),r*.34,frost,n=8)

for i,name in enumerate(names):
    for level in [2,3]:
        start(name+' L'+str(level))
        if level==2:
            # Secondary blooms, chambers and branches grow out of the stalk.
            for s in sides:
                if i==0:
                    chain([(s*.29,.09,.75),(s*.93,0,1.04),(s*1.18,0,1.52)],.103,pine)
                    ball((s*1.14,0,1.46),(.48,.32,.21),'29a25c',rot=(0,-s*.4,0))
                    for k in sides:ball((s*(1.13+.172*k),-.04,1.65+.07*k),.202,'d4f451')
                if i==1:
                    rod((s*.44,0,.62),(s*1.1,0,1.23),.185,milk)
                    ball((s*1.07,0,1.18),(.467,.46,.171),milk)
                    ball((s*1.07,0,1.29),(.491,.48,.31),'ff6617')
                    ball((s*1.07,0,1.58),.105,sun)
                if i==2:
                    for j in range(3):
                        gem((s*(.47+.21*j),-.34,.51),.223,1.46-.31*j,['3d84f2','40c8ff',frost][j],s*(.28+.17*j))
                if i==3:
                    rod((s*.74,0,1.67),(s*1.12,0,2.28),.206,'39b461',.152)
                    bloom(s*1.12,-.064,2.32,.42,rose,sun)
                    for j in range(3):gem((s*.77,0,1.15+j*.25),.095,.49,milk,s*1.12)
                if i==4:
                    for j in range(2):
                        ball((s*(1.03+.13*j),.34,1.69-.39*j),(.25,.136,.62),'88e7ff',rot=(0,s*(.97+.54*j),0))
                if i in (5,9):
                    rod((s*.29,.14,.58),(s*1.13,.14,1.39),.104,pine)
                    bloom(s*1.13,.02,1.39,.51,rose if i==5 else 'ff8425','b5ff31*' if i==5 else sun)
                if i==6:
                    for j in range(3):gem((s*(.46+.166*j),0,.41),.29,1.35-j*.19,['715061','ad6754','ff9a37'][j],s*(.36+j*.18))
                if i==7:
                    wings(s,2.29,'69bfff')
                    gem((s*.83,-.31,1.67),.21,1.06,sun,s*.38)
                if i==8:
                    chain([(s*.31,.22,.93),(s*.82,.23,1.94),(s*1.12,.2,1.83)],.079,pine)
                    bell(s*1.12,.21,1.28,.392)
                if i==10:
                    rod((s*.3,0,.76),(s*1.04,0,1.22),.129,'734121')
                    drum(s*1.03,0,1.05,.429)
                if i==11:
                    crescent(s*1.02,0,1.42,.416,'b5a8ff')
                    chain([(s*.33,.12,.8),(s*.77,.09,1.24)],.098,'7452bb')
        else:
            # Mature form. A luminous centre and a distinct upper silhouette.
            for j in range(6):
                a=j*pi/3
                leaf(a,.26,.38,1.04,.214,.39,'24966c',sun)
            if i==0:
                for s in sides:
                    chain([(s*.72,.21,2.29),(s*1.27,.28,2.83),(s*.62,.28,3.26)],.074,green)
                    bloom(s*.62,.23,3.2,.408,'ffb935',milk)
                bloom(0,.27,3.45,.54,milk,sun)
            if i==1:
                for j in range(9):
                    a=j*pi*2/9
                    gem(radial(a,.64,2.22),.214,.51+.46*(j%2),'ff8c1f*',.44*sin(a))
                gem((.184,.18,2.71),.268,1.06,sun)
            if i==2:
                for j in range(6):
                    a=j*pi/3
                    rod((0,.04,3.04),(.84*sin(a),.04,3.04+.84*cos(a)),.067,frost)
                    for s in sides:
                        rod((.49*sin(a),.04,3.04+.49*cos(a)),(.49*sin(a)+.31*sin(a+s*.87),.04,3.04+.49*cos(a)+.31*cos(a+s*.87)),.041,frost)
                gem((0,-.04,2.54),.31,1.06,'518dff')
            if i==3:
                for j in range(-2,3):gem((j*.174,.08,2.08),.196,1.32-.196*abs(j),'f8be3e',j*.38)
                bloom(0,-.29,2.61,.62,'ed4077',sun)
            if i==4:
                lathe((0,0,2.5),[(.38,0),(.69,.46),(.67,.54)],gold,n=12)
                for j in range(6):
                    a=j*pi/3
                    gem(radial(a,.52,2.91),.223,.58,sun)
                    ball(radial(a,.67,2.85),.123,'46cad4')
            if i in (5,9):
                for j in range(12):
                    a=(j+.5)*pi/6
                    ball((1.056*sin(a),.217,2.12+1.056*cos(a)),(.218,.159,.59),'bc42ed' if i==5 else 'ff7a16',rot=(0,a,0),n=8)
                for j in range(6):
                    a=j*pi/3
                    ball((.548*sin(a),-.2,2+.548*cos(a)),.106,'acff49*' if i==5 else sun,n=8)
            if i==6:
                for j in range(-2,3):gem((.31*j,.16,2.13),.266,1.55-.29*abs(j),'ff7629*' if j%2 else 'b58e7d',j*.36)
            if i==7:
                for s in sides:
                    chain([(s*.61,.21,2.22),(s*1.16,.19,2.96),(s*.82,.18,2.96),(s*1.34,.16,3.64)],.088,sun)
                ball((.18,0,3.27),.297,frost)
            if i==8:
                chain([(-.34,.16,2.2),(-.98,.16,3.16),(-.56,.16,3.57),(.13,.16,3.38)],.107,pine)
                bell(-.88,-.012,2.43,.564)
                bloom(.12,0,3.34,.431,milk,sun)
            if i==10:
                for s in sides:wings(s,2.83,'f55b29')
                drum(0,.21,2.23,.59)
                for j in range(-1,2):gem((.28*j,.24,2.78),.16,.94-.23*abs(j),sun,j*.49)
            if i==11:
                for s in sides:wings(s,2.78,'9871ed')
                for j in range(14):
                    a=j*pi/7
                    ball((1.04*cos(a),.29,2.67+1.04*sin(a)),.106,sun,n=8)
        save()
# Keep full assembled models for inspection in the source gallery.
for i,name in enumerate(names):
    b.ops.import_scene.gltf(filepath=str(assets/(name+'.glb')))
    base=list(b.context.selected_objects)
    for j in range(3):
        for src in base+[b.data.objects[name+' L'+str(n)] for n in range(2,j+2)]:
            obj=src.copy()
            scene.collection.objects.link(obj)
            obj.location+=Vector(((i%4)*13+j*4,(i//4)*6,0))
    for obj in base:b.data.objects.remove(obj,do_unlink=True)
    for n in [2,3]:b.data.objects[name+' L'+str(n)].hide_set(True)
b.ops.wm.save_as_mainfile(filepath=str(out/'TowerGrowth.blend'),compress=True)
