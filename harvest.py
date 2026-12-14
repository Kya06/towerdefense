"""Blender 4.4. Four plants, each with nine cumulative model stages."""
from pathlib import Path
src=Path(__file__).with_name('growth.py').read_text(encoding='utf-8-sig')
exec(src.split('for i,name in enumerate(names):')[0])

def berry(x,y,z,r,c):
    ball((x,y,z),(r,r,1.08*r),c,n=10)
    ball((x-r*.28,y-r*.87,z+r*.39),r*.17,milk,n=6)
    for k in range(4):
        a=k*pi/2
        ball((x+r*.34*cos(a),y+r*.34*sin(a),z+r*.93),(r*.59,r*.19,r*.13),lime,rot=(0,0,a),n=8)

def acorn(x,y,z,r,c):
    lathe((x,y,z),[(r*.06,-1.25*r),(.77*r,-.69*r),(r,.31*r),(.83*r,.56*r)],c,n=12)
    lathe((x,y,z),[(1.1*r,.28*r),(1.13*r,.49*r),(.8*r,.88*r),(.12*r,1.03*r)],'864024',n=12)
    rod((x,y,z+r),(x+.23*r,y,z+1.48*r),r*.14,pine)
    for k in range(8):
        a=k*pi/4
        ball((x+r*.9*sin(a),y-r*.9*cos(a),z+r*.64),.161*r,'c77937',n=6)

def fan(x,y,z,r,c):
    for k in range(5):
        a=k*2*pi/5
        ball((x+r*.56*sin(a),y,z+r*.56*cos(a)),(.22*r,.15*r,.6*r),c,rot=(0,a+.36,0),n=10)
        ball((x+r*.44*sin(a),y-.09*r,z+r*.44*cos(a)),(.075*r,.09*r,.39*r),milk,rot=(0,a+.36,0),n=8)
    ball((x,y-.13*r,z),.28*r,sun,n=10)

def rosebud(x,y,z,r,c):
    for k in range(8):
        a=k*pi/4
        ball((x+.48*r*sin(a),y-.48*r*cos(a),z),(.38*r,.24*r,.68*r),c if k%2 else 'ff7844',rot=(.51,0,a),n=10)
    for j in [-1,0,1]:
        gem((x+j*.22*r,y,z+.23*r),.24*r,r*(1.12-.33*abs(j)),sun,.34*j)
    ball((x,y,z-.43*r),(.59*r,.59*r,.23*r),pine)

for row,(name,fruit,c,alt,stem) in enumerate([
    ('Berry Basket',berry,'ec2354','8756fe','e9a23c'),
    ('Acorn Vault',acorn,'ffb435','45ddbb','d17c35'),
    ('Wind Lily',fan,'35dcee','ae81ff','22a597'),
    ('Ember Rose',rosebud,'da1842','d13aff','9c254b')]):
    layers={}
    start(name)
    turf()
    for j in range(8):leaf(j*pi/4,.12,.39,.91,.26,.23+.24*(j%2),pine if j%2 else green,lime)
    if row==0:
        lathe((0,0,.4),[(.43,0),(.72,.19),(.88,1.01),(.85,1.19)],stem)
        for j in range(14):
            a=j*pi/7
            rod(radial(a,.62,.56),radial(a,.88,1.54),.041,'a55229')
        for z,r in [(.65,.75),(1.43,.9),(1.55,.93)]:rod((0,0,z),(0,0,z+.08),r,'b96026',n=16)
        chain([(.92*cos(j*pi/12),.16,1.52+1.22*sin(j*pi/12)) for j in range(13)],.071,'9b4726')
        for j in range(6):berry(*radial(j*pi/3,.55,1.77),.32,c if j%2 else 'ad2855')
        berry(0,0,2.08,.38,c)
        face(-.83,1.13,.25)
    elif row==1:
        acorn(0,0,1.41,.94,stem)
        face(-.929,1.45,.29)
        for h in [1.73,1.84]:rod((0,0,h),(0,0,h+.062),1.08,gold,n=16)
        box((0,-.7,2.13),(.65,.52,.11),gold,(.57,0,0))
        box((0,-.75,2.19),(.48,.13,.06),ink,(.57,0,0))
        leaf(1.7,.1,2.58,.74,.26,.19,green,lime)
    else:
        lathe((0,0,.39),[(.41,0),(.58,.42),(.47,.95),(.21,1.49)],stem)
        face(-.52,1.09)
        for s in sides:
            leaf(s*1.35,.24,.8,.82,.22,.59,pine,lime)
        fruit(0,0,2.22,.91 if row==2 else 1.07,c)
    layers[1]=save()
    for level,path in [(2,''),(3,'')]+[(l,p) for p in 'AB' for l in [4,5,6]]:
        start(f'{name} L{level}{path}')
        tint=alt if path=='B' else c
        trim=frost if path=='B' else sun
        if level==2:
            for s in sides:
                chain([(s*.37,0,.59),(s*1.12,.08,.92),(s*1.17,0,1.29)],.084,pine)
                fruit(s*1.17,0,1.43,.35,c)
        if level==3:
            for j in range(10):
                a=j*pi/5
                ball(radial(a,.79,.53),(.17,.13,.12),gold if j%2 else milk,n=8)
            for s in sides:leaf(s*2.15,.42,.71,1.16,.31,1.52,green,lime)
        if level==4:
            for s in sides:
                x,z=(s*1.14,2.88) if path=='A' else (s*1.69,1.98)
                chain([(s*.36,.32,1),(s*1.01,.31,z-.45),(x,.12,z)],.096,stem)
                fruit(x,0,z,.48,tint)
        if level==5:
            for s in sides:
                for j in range(3):
                    a=.37+.37*j
                    ball((s*(1.1+.19*j),.34,2.12-.27*j),(.19,.13,.79),trim if j==1 else tint,rot=(0,s*a,0),n=8)
                for k in range(3):gem((s*(.78+.22*k),-.5,.44),.13,.7-.1*k,trim,s*.41)
        if level==6:
            for s in sides:
                chain([(s*.51,.47,1.92),(s*1.32,.42,2.82),(s*.9,.4,3.54),(0,.31,3.85)],.087,trim)
            if path=='A':fruit(0,0,3.87,.64,tint)
            else:
                for s in sides:fruit(s*.91,.15,3.62,.49,tint)
                gem((0,0,3.48),.34,1.07,trim)
        layers[(level,path) if path else level]=save()
    for col,key in enumerate(layers):
        level,path=key if isinstance(key,tuple) else (key,'')
        for i in range(1,level+1):
            o=layers[i if i<4 else (i,path)].copy()
            scene.collection.objects.link(o)
            o.location=Vector((col*5,-row*6,0))
    for o in layers.values():o.hide_set(True);o.hide_render=True
b.ops.wm.save_as_mainfile(filepath=str(out/'Harvest.blend'),compress=True)
