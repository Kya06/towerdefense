"""Sunny Meadows scenery. Run in Blender 4.4 with --factory-startup."""
from pathlib import Path
exec(Path(__file__).with_name('village.py').read_text(encoding='utf-8-sig').split("start('Guardian')")[0])
wood='823e2b'
cream='ffe9ad'
start('HoneyMill')
lathe((0,0,0),[(2.35,0),(2.28,.6),(1.72,4.7),(1.52,6.1)],cream,n=24)
for h,r in [(.2,2.38),(.65,2.32),(3.3,2),(5.9,1.72)]:
    lathe((0,0,h),[(r,0),(r,.19)],wood,n=24)
for i in range(12):
    a=pi*i/6
    rod(radial(a,2.3,.5),radial(a,1.6,6),.104,wood)
    a+=pi/12
    for z,r in [(1.8,2.18),(4.5,1.87)]:
        ball(radial(a,r,z),(.39,.14,.61),wood,rot=(0,0,a))
        ball(radial(a,r+.09,z),(.295,.1,.504),'ffb932*',rot=(0,0,a))
        box(radial(a,r+.19,z),(.65,.06,.076),wood,(0,0,a))
        box(radial(a,r+.19,z),(.072,.06,1.04),wood,(0,0,a))
for z,r,h,c in [(5.9,2.48,1.47,'c64225'),(6.88,1.84,1.54,'f66528'),(7.84,1.14,1.34,'eb492b')]:
    lathe((0,0,z),[(r,0),(r,.15),(.28*r,h)],c,n=18)
    lathe((0,0,z),[(r+.04,0),(r+.04,.105)],gold,n=18)
rod((0,0,8.94),(0,0,10.38),.084,wood)
ball((0,0,9.25),.28,gold)
mesh([(0,0,10.35),(1.72,.1,10.05),(0,0,9.64)],[(0,1,2),(2,1,0)],'22adac','Flag',(0,0,0))
rod((0,0,5.55),(0,-2.62,5.55),.28,wood)
save()

start('MillSails')
for i in range(4):
    a=i*pi/2
    def sail(u,v,y=0):return (u*cos(a)-v*sin(a),y,u*sin(a)+v*cos(a))
    rod(sail(0,0),sail(4.88,0),.104,wood,.075)
    for j in range(6):
        u=1.36+j*.57
        box(sail(u,.57,.03),(.544,.98,.088),cream if j!=4 else 'ff9234',(pi/2,-a,0))
    rod(sail(1.04,1.07),sail(4.57,1.07),.05,wood)
    for u in [1.04,2.18,3.32,4.56]:
        rod(sail(u,0,-.05),sail(u,1.07,-.05),.042,wood)
ball((0,0,0),(.62,.38,.62),wood)
ball((0,-.25,0),(.465,.27,.465),gold)
ball((0,-.41,0),(.26,.17,.26),cream)
save()

for name,col in [('Hill','8eca41'),('FarHill','4baf70'),('MossPatch','68b94a'),('SunPatch','acda4a')]:
    start(name)
    if 'Hill' in name:ball((0,0,0),(1,.82,.59),col,n=18)
    else:lathe((0,0,0),[(1,0),(.92,.001)],col,n=12)
    save()

start('BlightHollow')
for y,r,c in [(0,2.76,night),(-.32,2.27,plum),(-.51,1.98,purple),(-.63,1.73,'371952'),(-.72,1.34,night)]:
    ball((0,y,1.24),(r,.32,r*1.22),c,n=18)
for s in sides:
    for i in range(5):
        a=.31*i
        x=s*2.53*cos(a)
        z=1.2+3.01*sin(a)
        ball((x,-.55,z),(.57,.61,.72),plum,rot=(0,-s*a,0),n=8)
        rod((x,-.62,z),(x*1.28,-.85,z+.64+.32*(i%2)),.32,night,.016)
        if i%2==0:ball((x,-1.12,z),(.16,.11,.21),glow,n=8)
    for i in range(4):
        x=s*(2.15+.41*i)
        rod((x,-.96,0),(x+s*.21,-1.12,.96+.6*(i%2)),.324,purple,.018,n=5)
    ball((s*.48,-1.11,1.91),(.23,.095,.43),glow,rot=(0,s*.44,0))
save()

start('Wheat')
for i in range(7):
    a=2*pi*i/7
    h=1.2+.22*sin(14*a+.47*i)
    rod(radial(a,.17,0),radial(a,.49,h),.026,'cf9a23',n=5)
    for j in range(3):
        ball(radial(a,.42+.054*j,h-.25+.161*j),(.116,.127,.21),['ee9612','ffc527','ffdf65'][j],rot=(.32,0,a),n=6)
save()
start('WayArrow')
for s in sides:
    box((s*.179,0,0),(.477,.114,.017),'fff1bb',(0,0,-s*.59))
save()
start('SunBanner')
rod((0,0,0),(0,0,3.32),.077,wood)
ball((0,0,3.37),.145,gold)
rod((-.64,0,3.06),(.64,0,3.06),.06,wood)
box((0,0,2.43),(1.04,.066,1.19),'158a83')
for s in sides:
    box((s*.464,-.044,2.43),(.036,.024,1.17),gold)
    for i in range(8):
        a=i*pi/4
        ball((.298*sin(a),s*.051,2.43+.298*cos(a)),(.062,.025,.115),cream,rot=(0,a,0),n=6)
    ball((0,s*.051,2.43),(.176,.046,.176),gold)
save()
exec((out/'valley.py').read_text(encoding='utf-8-sig'))
for i,o in enumerate(list(scene.objects)):
    if o.name!='Trail':o.location=((i%4)*13,40+(i//4)*14,0)
b.ops.wm.save_as_mainfile(filepath=str(out/'SunnyMeadows.blend'),compress=True)
