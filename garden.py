"""Run with Blender 4.4 in background mode. Only exports the three garden props."""
from pathlib import Path
exec(Path(__file__).with_name('village.py').read_text(encoding='utf-8-sig').split("start('Guardian')")[0])

def hoop(p, radius, thickness, c, vertical=True):
    b.ops.mesh.primitive_torus_add(major_radius=radius, minor_radius=thickness,
        major_segments=32, minor_segments=8, location=p, rotation=(pi/2 if vertical else 0,0,0))
    return finish(b.context.object,c,'Ring')

# A field naturalist's kiosk with a magnifying glass and an enamel bug sign.
start('BugLibrary')
lathe((0,0,0),[(2.4,0),(2.28,1),(2,2.9),(2.3,3.35)],'ebb77a',n=24)
cap(3.21,3.24,'207c87')
box((0,-2.27,1.63),(3.55,.28,2.12),'45283a')
for s in sides:
    rod((s*1.82,-2.67,0),(s*1.82,-2.67,2.92),.14,'743524')
    ball((s*1.82,-2.67,2.22),(.19,.19,.3),'ffb938*')
    for j in range(3):
        x=s*(.76+j*.27)
        h=.6+.22*((j+(s==1))%3)
        box((x,-2.61,1.05+h/2),(.25,.36,h),['4b95b4','ba4652','318775'][j])
        box((x,-2.61,1.19),(.254,.37,.056),gold)
for j in range(9):
    x=(j-4)*.478
    c=['7b439c','fff1bd'][j%2]
    box((x,-2.59,2.84),(.48,1.65,.116),c,(.329,0,0))
    ball((x,-3.36,2.54),(.24,.08,.23),c)
    box((x,-2.69,.48),(.47,.49,.96),['97532e','ad6038'][j%2])
box((0,-2.77,.98),(4.39,.87,.17),'673625')
for s in sides:
    box((s*.31,-2.92,1.16),(.63,.56,.14),milk,(.23,-s*.2,0))
rod((.78,-3.38,3.17),(1.73,-3.38,2.22),.16,'753727')
hoop((0,-3.38,3.94),1.08,.12,gold)
rod((0,-3.32,3.94),(0,-3.44,3.94),1,'213257',n=32)
ball((0,-3.5,3.86),(.59,.22,.59),plum)
for s in sides:
    chain([(s*.27,-3.52,4.27),(s*.48,-3.52,4.59)],.047,'dab4ff')
    ball((s*.49,-3.52,4.61),.106,glow)
    ball((s*.24,-3.72,3.93),(.122,.07,.175),glow)
    ball((s*.24,-3.77,3.98),.053,milk)
    for i in range(2):
        rod((s*.36,-3.56,3.81-i*.25),(s*.74,-3.56,3.94-i*.32),.06,'c187ef')
save()

# A giant enamel watering can, with an open handle and perforated brass rose.
start('WateringCan')
lathe((0,0,0),[(4.6,0),(5,.44),(5,8.9),(4.85,9.3),(4.5,9.3),(4.45,8.65)],'298f92',n=32)
for z in [.45,8.98]:
    hoop((0,0,z),4.97,.2,'ffc35c',False)
hoop((-4.64,0,4.8),4.25,.58,'27747e')
chain([(-4.3,0,9),(-3.2,0,13),(3.2,0,13),(4.3,0,9)],.42,'21586b')
rod((3.6,0,2),(12,0,10),1.7,'33a4a4',.89,n=16)
rod((11.8,0,9.8),(13.5,0,11.5),1,'e8a13e',2.52,n=20)
rod((13.5,0,11.5),(13.7,0,11.7),2.52,'ffda7c',n=20)
for i in range(12):
    a=pi*i/6
    ball((13.71+1.1*cos(a),1.55*sin(a),11.71-1.1*cos(a)),.18,'784828',n=8)
for i in range(8):
    a=pi*i/4
    ball((1.56*sin(a),-4.9,4.6+1.56*cos(a)),(.59,.18,1.12),milk,rot=(0,a,0))
ball((0,-5,4.6),.89,gold)
save().location.x=22

# A discarded terracotta sleeve with a clear, walkable bore along game Z.
start('PotTunnel')
for i in range(24):
    a=2*pi*i/24
    box((4.8*sin(a),0,1.4+4.8*cos(a)),(1.31,9,.5),'c75e3b' if i%2 else 'd46e44',(0,a,0))
for y in [-4.3,4.3]:
    hoop((0,y,1.4),4.82,.52,'f29359')
    hoop((0,y*.78,1.4),5.03,.12,milk)
save().location.x=-18
b.ops.wm.save_as_mainfile(filepath=str(out/'Garden.blend'))
