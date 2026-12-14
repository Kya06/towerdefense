"""Blender 4.4. The two paths add new silhouettes to each level-three plant."""
from pathlib import Path
src=Path(__file__).with_name('growth.py').read_text(encoding="utf-8-sig")
exec(src.split('for i,name in enumerate(names):')[0])
paletteA=['ffc21c','ff522a','53bfff','7fc32c','ffb435','ab58ff','ff6325','37e4fc','80ee83','ffbd21','ff5448','ffa731']
paletteB=['28dfbc','c764e6','ba8aff','ff588a','4cc4ff','8fed46','7462bf','ab72ff','6ec6ff','ed6da5','33dccc','6ca2ff']
def seedpod(s,x,y,z,c):
    ball((x,y,z),(.64,.256,.267),c,rot=(0,-s*.43,0),n=10)
    for k in [-1,0,1]:ball((x+k*.30,y-.055,z+.201+s*k*.138),.183,c if k else milk,n=8)
def bee(x,y,z,c):
    ball((x,y,z),(.26,.26,.34),c,n=8)
    ball((x,y,z),(.279,.278,.091),ink,n=8)
    for s in sides:
        ball((x+s*.21,y+.095,z+.19),(.14,.08,.23),'c6faff',rot=(0,s*.77,0),n=8)
        ball((x+s*.089,y-.224,z+.115),.044,ink,n=6)
def spire(x,y,z,c,s):
    gem((x,y,z),.265,1.22,c,s*.35)
    gem((x+.16*s,y-.11,z+.06),.17,.77,milk,s*.76)
def ember(x,y,z,c):
    ball((x,y,z),(.45,.44,.37),c,n=10)
    rod((x,y,z+.25),(x+.11,y,z+.51),.056,ink)
    ball((x+.11,y,z+.51),.117,sun,n=8)
def motif(i,s,x,y,z,c):
    if i==0:seedpod(s,x,y,z,c)
    if i==1:ember(x,y,z,c)
    if i==2:spire(x,y,z-.43,c,s)
    if i==3:
        for j in [-1,0,1]:gem((x,y,z-.26),.146,.982,c,s*(.63+j*.49))
    if i==4:bee(x,y,z,c)
    if i in (5,9):bloom(x,y,z,.61,c,sun if i==9 else 'caff40*')
    if i==6:
        gem((x,y,z-.59),.466,1.21,c,s*.21)
        gem((x+s*.28,y-.22,z-.37),.18,.85,gold,s*.54)
    if i==7:
        chain([(x-.22*s,y,z-.57),(x+.24*s,y,z+.04),(x-.15*s,y,z+.04),(x+.31*s,y,z+.68)],.103,c)
    if i==8:
        bell(x,y,z-.21,.426)
        ball((x,y,z+.34),.22,c,n=8)
    if i==10:
        drum(x,y,z-.24,.438)
        ball((x,y,z+.28),(.454,.454,.13),c,n=10)
    if i==11:
        crescent(x,y,z,.47,c)
for i,name in enumerate(names):
    for path in 'AB':
        a=path=='A'
        c=(paletteA if a else paletteB)[i]
        trim='ffcf53*' if a else '82fff4*'
        for lvl in [4,5,6]:
            start(f'{name} L{lvl}{path}')
            if lvl==4:
                for s in sides:
                    x,z=(s*1.41,2.77) if a else (s*1.57,1.19)
                    chain([(s*.43,.13,1.09),(s*1.06,.22,z-.56),(x,.085,z)],.096,c)
                    motif(i,s,x,.05,z,c)
                    for j in range(2):
                        ball((s*(.87+.34*j),-.25,.76),(.16,.18,.55),c,rot=(0,s*1.1,0),n=8)
            if lvl==5:
                for s in sides:
                    if a:
                        for j in range(3):
                            ball((s*(1.15+.18*j),.49,1.8-.29*j),(.75,.16,.145),trim if j==1 else c,rot=(0,-s*(.64-j*.22),0),n=8)
                    else:
                        for j in range(3):
                            gem((s*(.78+j*.26),.49,1.98-j*.21),.224,1.77-j*.19,trim if j==1 else c,s*(.34+.23*j))
                if i==0:seedpod(1,0,-.52,2.84,c)
                else:
                    for j in range(5):
                        angle=j*pi/4
                        ball((.77*cos(angle),-.47,2+.71*sin(angle)),.142,trim if j%2==0 else c,n=8)
            if lvl==6:
                if a:
                    for s in sides:
                        chain([(s*1.42,.19,2.74),(s*1.21,.25,3.54),(s*.52,.24,4.02),(0,.24,4.13)],.089,c)
                    motif(i,1,0,.07,4.13,c)
                    for j in [-1,0,1]:gem((.26*j,.29,4.17),.16,.81-.24*abs(j),trim,.51*j)
                else:
                    for s in sides:
                        rod((s*.74,.31,2.37),(s*1.25,.25,3.7),.093,c)
                        motif(i,s,s*1.25,.15,3.72,c)
                    gem((0,.24,3.18),.343,1.32,trim)
                for j in range(10):
                    ang=j*pi/5
                    gem(radial(ang,1.03,.22),.143,.43,trim if j%2 else c,.24*sin(ang))
            save()
# The source scene is a gallery of all 108 assembled forms.
for i,name in enumerate(names):
    base=[]
    for suffix in ['',' L2',' L3']:
        b.ops.import_scene.gltf(filepath=str(assets/(name+suffix+'.glb')))
        base.extend(list(b.context.selected_objects))
    for j in range(9):
        path='A' if j<6 else 'B'
        level=j+1 if j<6 else j-2
        parts=base[:min(level,3)]+[b.data.objects[f'{name} L{n}{path}'] for n in range(4,level+1)]
        for src in parts:
            obj=src.copy()
            scene.collection.objects.link(obj)
            obj.location+=Vector((j*5+j//3*1.2,-i*7,0))
    for obj in base:b.data.objects.remove(obj,do_unlink=True)
    for n in [4,5,6]:
        for path in 'AB':
            obj=b.data.objects[f'{name} L{n}{path}']
            obj.hide_set(True);obj.hide_render=True
b.ops.wm.save_as_mainfile(filepath=str(out/'TowerPaths.blend'),compress=True)
