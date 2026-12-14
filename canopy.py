"""Blender 4.4. Six ages for each late campaign plant and two projectiles."""
from pathlib import Path
src = Path(__file__).with_name('growth.py').read_text(encoding='utf-8-sig')
exec(src.split('for i,name in enumerate(names):')[0])
root = assets

def orchid(l):
    for j in range(5 + (l >= 4) * 2):
        a = 2*pi*j/(5 + (l >= 4)*2)
        for y, r, c in [(0,.33,'ae57f7'),(-.1,.23,'ffabe7')]:
            ball((.65*sin(a),y,2.1+.65*cos(a)),(r,.18,.56),c,rot=(0,a,0))
    ball((0,-.24,2.1),(.57,.16,.68),gold)
    ball((0,-.31,2.1),(.49,.16,.59),'58dafc')
    ball((-.14,-.47,2.28),(.068,.025,.27),frost,rot=(0,.58,0))
    if l>=3:
        for s in sides:
            gem((s*.59,-.34,1.87),.14,.47,glow,s*.45)
    if l>=5:
        for s in sides:
            bloom(s*.89,-.21,1.44,.42,'b15fff',frost)

def cannon(l):
    # A puffball with a flared, hollow trumpet and a luminous spore inside.
    tube=lathe((0,.28,1.57),[(.32,0),(.72,.32),(.68,.75),(.48,1.07),(.62,1.44),(.57,1.58),(.43,1.58),(.34,1.13)],'bc412a')
    tube.rotation_euler.x=.84
    def point(h):return (0,.28-sin(.84)*h,1.57+cos(.84)*h)
    for j in range(min(l,4)):
        h=1.48-j*.29
        ring=lathe(point(h),[(.63,.0),(.65,.08),(.44,.08),(.44,0)],gold if j%2==0 else milk)
        ring.rotation_euler.x=.84
    rod(point(1.16),point(1.18),.4,ink)
    ball(point(1.25),.29,sun)
    for s in sides:
        ball((s*.62,0,1.71),(.23,.44,.47),'e79b37')
        if l>=4:gem((s*.69,.09,1.88),.17,.77,sun,s*.4)
    if l==6:
        for s in sides:ball((s*.83,-.18,1.76),.2,sun)

def oak(l):
    for j in range(5):
        a=j*2*pi/5
        rod(radial(a,.84,.42),radial(a,.24,1.03),.12,'854932',.22)
    for j in range(l+2):
        a=j*2*pi/(l+2)
        x,y,z=radial(a,.74,2.04+.21*(j%2))
        rod((0,0,1.3),(x,y,z),.18,'90432b',.11)
        ball((x,y,z),(.64,.62,.56),['439134','8bc833','237852'][j%3],n=9)
    ball((0,0,2.43),(.92,.9,.72),'80c53c',n=10)
    for s in sides:
        if l>=3:
            ball((s*.7,-.67,1.74),(.16,.15,.23),sun)
            ball((s*.7,-.67,1.87),(.21,.17,.12),'7d4122')
        if l>=5:leaf(s*1.52,.04,2.83,.77,.24,.53,lime,milk)

def eclipse(l):
    for j in range(6+l):
        a=j*2*pi/(6+l)
        ball((.71*sin(a),0,2.19+.71*cos(a)),(.22,.14,.53),'6541b6' if j%2 else 'b344bb',rot=(0,a+.36,0))
    ball((0,-.21,2.19),(.76,.19,.76),sun,n=20)
    ball((.07,-.29,2.23),(.62,.2,.62),night,n=20)
    for j in range(l):
        a=j*2*pi/l
        ball((.46*sin(a),-.46,2.23+.46*cos(a)),.057,glow,n=8)
    gem((0,-.53,1.96),.19,.55,frost)
    if l>=4:
        for s in sides:gem((s*.94,-.22,2.36),.13,.66,sun,s*.38)

for row,(name,plant,stem) in enumerate([
    ('Mirror Orchid',orchid,'289ea0'),('Spore Cannon',cannon,'ebac56'),
    ('Elder Oak',oak,'ac673c'),('Eclipse Bloom',eclipse,'7951ae')]):
    for l in range(1,7):
        assets=root if l==6 else root/'nursery'
        start(name if l==6 else f'{name} L{l}')
        turf()
        ground=set(group.objects)
        lathe((0,0,.37),[(.51,0),(.62,.46),(.53,.88),(.31,1.53)],stem)
        face(-.56,1.02)
        for j in range(l+2):
            leaf(pi*.5+j*2*pi/(l+2),.15,.42,.9,.26,.23+.08*(j%3),pine if j%2 else green,lime)
        plant(l)
        if l==6:
            for s in sides:gem((s*.33,-.04,3.04),.12,.44,gold,s*.39)
            gem((0,0,3.06),.17,.64,sun)
        scale=.64+.06*l
        for o in group.objects:
            if o in ground:continue
            base=Vector((0,0,.38))
            o.location=base+(o.location-base)*scale
            o.scale*=scale
        save().location=Vector((l*4,-row*4,0))
assets=root
start('Spore Comet')
ball((0,0,0),.29,'ff7924')
for j in range(6):ball(radial(j*pi/3,.26,0),.084,sun,n=8)
save().location=Vector((0,0,0))
start('Eclipse Seed')
ball((0,0,0),(.21,.09,.21),sun)
ball((.025,-.04,0),(.165,.1,.165),night)
save().location=Vector((0,-4,0))
b.ops.wm.save_as_mainfile(filepath=str(out/'Canopy.blend'),compress=True)
