"""Blender 4.4. Reuse the original village modelling helpers and hat designs."""
from pathlib import Path
src=Path(__file__).with_name('grove.py').read_text(encoding='utf-8-sig')
intro,caps=src.split('for variant in ',1)
exec(intro)
import textwrap

# Animate rigid pieces around local pivots. Keep hats interchangeable.
def piece(name,origin=(0,0,0)):
    b.ops.object.select_all(action='DESELECT')
    for o in group.objects:o.select_set(True)
    b.context.view_layer.objects.active=group.objects[0]
    b.ops.object.transform_apply(location=False,rotation=True,scale=True)
    b.ops.object.join()
    obj=b.context.object
    scene.cursor.location=origin
    b.ops.object.origin_set(type='ORIGIN_CURSOR')
    scene.cursor.location=(0,0,0)
    obj.name=obj.data.name=name
    b.ops.object.mode_set(mode='EDIT')
    b.ops.mesh.select_all(action='SELECT')
    b.ops.mesh.normals_make_consistent(inside=False)
    b.ops.object.mode_set(mode='OBJECT')
    return obj

start('Body')
exec('ball((0,0,.48)'+body.split('ball((0,0,.48)',1)[1])
torso=piece('Coat',(0,0,.42))
for variant in ['Guardian','Acorn','Bluebell','Frog']:
    start('Cap'+variant)
    if variant=='Guardian':
        cap(1.134,.752,'ea3926')
        leaf(.92,.44,1.58,.382,.123,.216,green,lime)
    else:
        recipe=caps.split('    exec(body+staff)',1)[1].split('    save()',1)[0]
        exec(textwrap.dedent(recipe))
    hat=piece('Hat'+variant)
    hat.parent=torso
    hat.location.z=-.42
    hat.hide_set(variant!='Guardian')
arms=[];feet=[]
for s in sides:
    start('Arm'+str(s))
    ball((s*.344,0,.536),(.122,.124,.218),milk,'Paw',(0,-s*.35,0))
    ball((s*.339,0,.626),(.14,.147,.147),'108077','Sleeve')
    if s==1:exec(staff)
    arm=piece('ArmL' if s>0 else 'ArmR',(s*.302,0,.68))
    arm.parent=torso;arm.location.z-=.42
    arms.append(arm)
    start('Boot'+str(s))
    ball((s*.174,-.031,.137),(.162,.221,.137),'663331','Boot')
    ball((s*.174,-.034,.061),(.158,.202,.061),'432420','Sole')
    ball((s*.174,0,.247),(.119,.114,.166),'ffdfa5','Leg')
    ball((s*.174,.014,.213),(.159,.153,.063),'a95227','Cuff')
    feet.append(piece('BootL' if s>0 else 'BootR',(s*.174,0,.135)))

scene.render.fps=30
scene.frame_start=1;scene.frame_end=21
for frame in range(1,22):
    a=2*pi*(frame-1)/20
    torso.location=(.043*sin(a),0,.42+.066*sin(a)**2)
    torso.rotation_euler=(.054+.024*cos(2*a),.066*sin(a),.111*cos(a))
    for obj,side in zip(arms,sides):
        obj.rotation_euler=(side*.69*cos(a),-side*.082*sin(a)**2,0)
        obj.keyframe_insert('rotation_euler',frame=frame)
    for obj,side in zip(feet,sides):
        lift=max(0,side*sin(a))
        obj.location=(side*.174,-side*.291*cos(a),.135+.191*lift)
        obj.rotation_euler=(-.384*lift*cos(a),0,side*.064)
    for obj in [torso,*feet]:
        obj.keyframe_insert('location',frame=frame)
        obj.keyframe_insert('rotation_euler',frame=frame)
scene.frame_set(1)
b.ops.wm.save_as_mainfile(filepath=str(out/'GuardianWalk.blend'),compress=True)
for obj in scene.objects:obj.hide_set(False)
b.ops.export_scene.gltf(filepath=str(assets/'GuardianWalk.glb'),export_format='GLB',export_animations=True,export_animation_mode='SCENE',export_frame_range=True)

# Plaza mosaics and a carved threshold for the gate.
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
palette={}
b.context.preferences.filepaths.save_version=0
def arc(r,width,z,c,steps=48):
    for i in range(steps):
        a=(i+.5)*2*pi/steps
        box(radial(a,r,z),(2*pi*r/steps*.967,width,.022),c,(0,0,a))
start('SunDial')
lathe((0,0,0),[(2.46,0),(2.42,.045)],'d99b58',n=48)
arc(2.26,.27,.055,'ffe1a0')
arc(1.954,.05,.06,'ffe4a3')
arc(.65,.12,.06,'ffda89',24)
for i in range(12):
    a=i*pi/6
    v=[radial(a,.74,.072),radial(a-.205,1.13,.072),radial(a,1.82 if i%2==0 else 1.52,.072),radial(a+.206,1.13,.072)]
    mesh(v+[(0,0,.025)],[(3,2,1,0),(0,1,4),(1,2,4),(2,3,4),(3,0,4)],'ffdc89' if i%2 else 'fff0b0','Ray',(0,0,0))
lathe((0,0,.045),[(.46,0),(.46,.018)],'ffe5a0',n=24)
save()
start('Waystone')
lathe((0,0,0),[(.48,-.012),(.517,.028),(.46,.068)],'f8cf91',n=8).scale.y=.66
save()
start('StarGate')
# A single split basalt step. Light shows through the cut stone from below.
lathe((0,0,0),[(2.13,0),(2.12,.11),(1.99,.16)],'34415b',n=24)
lathe((0,0,.142),[(1.99,0),(1.94,.04)],'485b71',n=24)
lathe((0,0,.18),[(1.937,0),(1.933,.065)],'33dfff*','Crystal core',n=24)
stone=lathe((0,0,.205),[(2,.0),(2,.026),(1.9,.064)],'253451',n=24)

def cleave(points):
    # Cut past both faces, leaving an uninterrupted path down to the core.
    n=len(points)
    verts=[(x,y,z) for z in (.19,.32) for x,y in points]
    faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
    faces.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
    cutter=mesh(verts,faces,'253451','Chisel',(0,0,0))
    b.context.view_layer.objects.active=cutter
    b.ops.object.mode_set(mode='EDIT')
    b.ops.mesh.select_all(action='SELECT')
    b.ops.mesh.normals_make_consistent(inside=False)
    b.ops.object.mode_set(mode='OBJECT')
    cut=stone.modifiers.new('Fracture','BOOLEAN')
    cut.object=cutter
    cut.operation='DIFFERENCE'
    b.context.view_layer.objects.active=stone
    b.ops.object.modifier_apply(modifier=cut.name)
    b.data.objects.remove(cutter,do_unlink=True)

# Angular, hand-cut letter edges, with small stone islands inside P and A.
for outline in [
    [(-1.48,-.88),(-1.52,-.41),(-1.49,-.32),(-1.53,.32),(-.98,.34),(-.84,.17),(-.86,-.25),(-.99,-.39),(-1.32,-.4),(-1.3,-.74)],
    [(-.75,.28),(-.56,.36),(-.59,-.13),(-.56,-.21),(-.57,-.66),(-.12,-.64),(-.21,-.86),(-.77,-.83)],
    [(-.105,-.86),(.08,-.32),(.065,-.25),(.29,.33),(.51,.37),(.86,-.87),(.64,-.82),(.56,-.56),(.195,-.57),(.105,-.79)],
    [(.685,.34),(.94,.28),(1.15,-.14),(1.39,.31),(1.6,.37),(1.23,-.33),(1.23,-.73),(1.035,-.89),(1.06,-.34)]
]: cleave(outline)
def shard(points):
    n=len(points)
    mesh([(x,y,z) for z in (.24,.269) for x,y in points],
         [tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],
         '253451','Letter counter',(0,0,0))
shard([(-1.32,-.205),(-1.09,-.19),(-1.034,.09),(-1.31,.123)])
shard([(.254,-.37),(.512,-.37),(.396,.061)])

# Fractures start inside the glyphs and taper to hairlines.
for path in [
    [(-1.44,.1),(-1.67,.24),(-1.64,.38),(-1.89,.56)],
    [(-1.39,-.56),(-1.62,-.51),(-1.78,-.68),(-2.01,-.66)],
    [(-.97,.25),(-.9,.5),(-1.06,.64),(-.91,.79)],
    [(-.66,-.76),(-.82,-1.03),(-.73,-1.14),(-1.13,-1.58)],
    [(-.76,-1.16),(-.59,-1.26),(-.51,-1.51)],
    [(.06,-.72),(-.02,-1.07),(.13,-1.24),(-.13,-1.62),(-.07,-1.98)],
    [(.12,-1.24),(.36,-1.29),(.54,-1.59)],
    [(.33,.22),(.19,.52),(.36,.78),(.22,.96)],
    [(1.15,-.55),(1.45,-.66),(1.48,-.87),(1.8,-1.03)],
    [(1.46,.21),(1.66,.08),(1.78,.16),(2.05,.05)],
    [(.69,-.74),(.89,-1.04),(.79,-1.18),(1.02,-1.45)]
]:
    edges=[]
    for i,(x,y) in enumerate(path):
        tangent=Vector(path[min(i+1,len(path)-1)])-Vector(path[max(0,i-1)])
        dx,dy=tangent.normalized()*(.033*(1-i/(len(path)-1))+.002)
        edges.append(((x-dy,y+dx),(x+dy,y-dx)))
    cleave([a for a,_ in edges]+[b for _,b in reversed(edges)])
bevel=stone.modifiers.new('Chipped edges','BEVEL')
bevel.width=.012
bevel.segments=1
bevel.use_clamp_overlap=False
b.context.view_layer.objects.active=stone
b.ops.object.modifier_apply(modifier=bevel.name)
for s in sides:
    for j in range(4):
        x=s*(2.397+j*.277);z=.52+(.5 if j==1 else 0)-.071*j
        lathe((x,0,0),[(.188,0),(.23,z*.67),(.021,z)],['63e4ff*','6ba0f6'][j%2],n=5).rotation_euler.y=s*.188
save()
start('StarMoth')
for s in sides:
    for j in range(2):
        o=ball((s*(.225-j*.03),j*.273-.1,.109),(.225-j*.05,.254-j*.046,.042),['75fbff*','9f91ff*'][j],n=8)
        o.rotation_euler=(0,-s*.52,s*.34)
    rod((0,-.17,.071),(s*.113,-.373,.18),.013,gold,n=5)
ball((0,0,.067),(.049,.264,.05),'835334',n=8)
save()
for j,o in enumerate(scene.objects):o.location=(j*6,0,0)
b.ops.wm.save_as_mainfile(filepath=str(out/'Plaza.blend'),compress=True)
