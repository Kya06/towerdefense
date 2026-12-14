"""Run in Blender 4.4 with blender -b --factory-startup -P build.py."""
import bpy as b
from math import sin, cos, pi, radians
from mathutils import Vector
from pathlib import Path
import sys

out = Path(__file__).resolve().parent
assets = out / 'models'
assets.mkdir(exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
scene = b.context.scene
b.context.preferences.filepaths.save_version = 0
palette = {}
def color(s):
    return [((int(s[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)] + [1]
def mat(c):
    if c not in palette:
        m = b.data.materials.new(c)
        m.use_nodes = True
        p = m.node_tree.nodes.get('Principled BSDF')
        m.diffuse_color = p.inputs['Base Color'].default_value = color(c[:6])
        p.inputs['Roughness'].default_value = .38 if c == ink else .52
        if c.endswith('*'):
            p.inputs['Emission Color'].default_value = color(c[:6])
            p.inputs['Emission Strength'].default_value = 2
        palette[c] = m
    return palette[c]

ink, milk, gold, blush = '241932','fff1bd','ffac24','ff7c68'
green, lime, pine = '52ac35','adde39','137755'
night, plum, purple, glow = '261d46','513466','a539ce','ef59ff*'
sides = (-1,1)
def start(name):
    global group
    group = b.data.collections.new(name)
    scene.collection.children.link(group)
    b.context.view_layer.active_layer_collection = b.context.view_layer.layer_collection.children[name]
def finish(o,c,name):
    o.name = name
    o.data.materials.append(mat(c))
    return o
def ball(pos,size,c,name='Bud',rot=(0,0,0),n=12):
    b.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=max(6,n//2),location=pos,rotation=rot)
    o = b.context.object
    o.scale = (size,)*3 if isinstance(size,(int,float)) else size
    return finish(o,c,name)
def mesh(v,f,c,name,pos):
    d = b.data.meshes.new(name)
    d.from_pydata(v,[],f)
    d.update()
    o = b.data.objects.new(name,d)
    group.objects.link(o)
    o.location = pos
    return finish(o,c,name)
def lathe(pos,profile,c,name='Stem',n=16):
    v = [(r*cos(a*2*pi/n),r*sin(a*2*pi/n),z) for r,z in profile for a in range(n)]
    f = [tuple(reversed(range(n)))]
    for j in range(len(profile)-1):
        for i in range(n):
            k,l = j*n+i,j*n+(i+1)%n
            f.append((k,l,l+n,k+n))
    f.append(tuple(range(len(v)-n,len(v))))
    return mesh(v,f,c,name,pos)
def rod(a,z,r,c,end=None,name='Twig',n=8):
    d = Vector(z)-Vector(a)
    o = lathe(a,[(r,0),(end if end is not None else r,d.length)],c,name,n)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()
    return o
def chain(coords,r,c):
    for a,z in zip(coords,coords[1:]):
        rod(a,z,r,c)
    for a in coords[1:-1]:
        ball(a,r*1.04,c,n=8)
def radial(a,r,z):
    return (sin(a)*r,-cos(a)*r,z)
def leaf(a,r,z,length,w,h,c,vein=None):
    v,f,line = [],[],[]
    for i,(t,width) in enumerate([(0,.08),(.3,.82),(.62,1),(.85,.55),(1,.015)]):
        x,y,u = radial(a,r+length*t,z+h*t+sin(pi*t)*w*.56)
        line.append((x,y,u+w*.31*width))
        for dx,dz in [(-1,0),(0,-.22),(1,0),(0,.31)]:
            v.append((x+cos(a)*w*width*dx,y+sin(a)*w*width*dx,u+dz*w*width))
        if i:
            for j in range(4):
                k,l = 4*i+j,4*i+(j+1)%4
                f.append((k-4,k,l,l-4))
    f.extend([(0,1,2,3),(19,18,17,16)])
    mesh(v,f,c,'Leaf',(0,0,0))
    if vein:
        for i in range(3):
            rod(line[i],line[i+1],w*(.07-.015*i),vein,w*(.055-.015*i),'Vein',5)
def face(y,z,x=.22):
    for s in sides:
        ball((s*x,y,z),(.068,.055,.113),ink,'Eye')
        ball((s*x-.014,y-.049,z+.035),.023,'ffffff','Spark')
        ball((s*x*1.5,y+.055,z-.115),(.092,.044,.052),blush,'Freckle')
    chain([(-.078,y-.038,z-.085),(0,y-.05,z-.128),(.078,y-.038,z-.085)],.016,ink)
def turf():
    lathe((0,0,0),[(.79,0),(.94,.1),(.98,.23),(.86,.31)],'915037','Soil',14)
    lathe((0,0,0),[(.93,.16),(1,.25),(.92,.37),(.64,.4)],'78b632','Moss',14)
    for i in range(9):
        a = i*2*pi/9
        ball(radial(a,.83,.3),(.21,.17,.125),[lime,green,'90c32d'][i%3],'Moss tuft',n=8)
        if i in (1,4,8):
            x,y,z = radial(a,.84,.43)
            for k in range(5):
                ball((x+.08*cos(k*1.257),y+.08*sin(k*1.257),z),(.07,.07,.045),milk,'Petal',n=8)
            ball((x,y,z+.04),.058,gold,'Pollen',n=8)
def save():
    b.ops.object.select_all(action='DESELECT')
    for o in group.objects:
        o.select_set(True)
    b.context.view_layer.objects.active = group.objects[0]
    b.ops.object.transform_apply(location=False,rotation=True,scale=True)
    b.ops.object.join()
    o = b.context.object
    o.name = o.data.name = group.name
    b.ops.object.origin_set(type='ORIGIN_CURSOR')
    b.ops.object.mode_set(mode='EDIT')
    b.ops.mesh.select_all(action='SELECT')
    b.ops.mesh.normals_make_consistent(inside=False)
    b.ops.object.mode_set(mode='OBJECT')
    if 'draft' not in sys.argv:
        b.ops.export_scene.gltf(filepath=str(assets/(o.name+'.glb')),use_selection=True,export_format='GLB',export_animations=False)
    return o

start('Pea Sprout')
turf()
for i in range(8):
    leaf(i*pi/4,.04,.36,.91,.32,.27+.18*(i%2),[pine,green][i%2],lime)
lathe((0,0,.37),[(.32,0),(.42,.36),(.33,.64),(.49,1.04),(.46,1.26),(.27,1.53)],'9cdb48','Stalk',18)
face(-.443,1.519,.19)
for s in sides:
    leaf(s*1.41,.03,.87,.82,.22,.52,green,lime)
    leaf(s*1.93,.11,1.52,.68,.22,.34,pine,lime)
# A split crescent pod. Raised lips flank the exposed seed row.
for s in sides:
    v,f,rim=[],[],[]
    for i in range(17):
        t=(i-8)/8
        w=(1-t*t)**.67+.025
        x,z=1.19*t,1.76+.74*t*t-.12*t
        for y,h in [(0,0),(.33,.089),(.48,.316),(.39,.51),(.28,.337),(.0,.182)]:
            v.append((x,s*y*w,z+h*w))
        rim.append(v[-3])
        if i:
            for j in range(6):
                k,l=6*i+j,6*i+(j+1)%6
                f.append((k-6,k,l,l-6))
    f.extend([tuple(range(6)),tuple(range(101,95,-1))])
    mesh(v,f,'239553','Husk',(0,0,0))
    for a,z in zip(rim,rim[1:]):
        rod(a,z,.032,'bde847',name='Pod seam',n=6)
for i in sides+(0,):
    x=.581*i
    z=2.28+.134*abs(i)-.061*i
    r=.336-.047*abs(i)
    ball((x,0,z),r,'c5eb38','Pea',n=16)
    ball((x-.09,-.68*r,z+.67*r),(.067,.041,.045),'fff9bb','Seed mark')
chain([(-1.17,0,2.61),(-1.22,0,2.87),(-1.077,0,3.051),(-.83,0,3.057),(-.747,0,2.916),(-.86,0,2.84)],.039,pine)
for i in range(5):
    a=2*pi*i/5
    ball((-.813+.119*cos(a),-.069,2.86+.119*sin(a)),(.111,.077,.111),milk,'Pea blossom',n=10)
ball((-.813,-.14,2.86),.101,gold,'Pollen')
pea = save()

start('Boomshroom')
turf()
for i in range(7):
    leaf(i*.898,.08,.36,.83,.3,.38,green,lime)
lathe((0,0,.36),[(.44,0),(.61,.26),(.56,.64),(.43,1.04),(.56,1.35)],'ffdfa1','Stalk',20)
face(-.509,1.055)
for s in sides:
    ball((s*.545,-.17,.85),(.158,.19,.24),milk,'Paw',(0,s*.42,0))
lathe((0,0,1.44),[(.34,0),(.86,.03),(1.05,.14),(1.09,.24),(.89,.34)],milk,'Gills',24)
lathe((0,0,1.57),[(1.02,0),(1.16,.11),(1.12,.28),(.94,.58),(.65,.82),(.34,.91)],'e93427','Blast cap',24)
for i in range(10):
    a=i*pi/5
    r,z,t,size = (.84,2.235,.89,.185) if i%2 else (1.078,1.922,1.05,.116)
    ball(radial(a,r,z),(size,size,.052),milk,'Spot',(t,0,a))
lathe((0,0,2.42),[(.32,0),(.34,.11),(.26,.17)],'583045','Fuse collar')
chain([(0,0,2.54),(.02,0,2.77),(.21,0,2.91)],.069,'995433')
ball((.22,0,2.93),.155,'ff7611*','Ember')
for i in range(7):
    a = i*2*pi/7
    rod((.22+.16*cos(a),0,2.93+.16*sin(a)),(.22+.34*cos(a),0,2.93+.34*sin(a)),.046,'ffca32*',.008,'Spark')
boom = save()

start('Frost Fern')
turf()
for i in range(10):
    leaf(.628*i,.05,.35,.96,.29,.26+.29*(i%2),['118d99','36cbba'][i%2],'abfff4')
lathe((0,0,.39),[(.29,0),(.46,.43),(.5,.75),(.32,1),(.13,1.16)],'8ceadd','Bulb')
face(-.444,1.04,.195)
for s in sides:
    for j in range(2):
        def fern(t):
            return (s*(.22+(.99-.43*j)*sin(t*1.54)),.18+j*.24,.6+t*(1.38+j*.75))
        for i in range(7):
            a=Vector(fern(i/7))
            z=Vector(fern((i+1)/7))
            rod(a,z,.045,'137c94',.036)
            for d in sides:
                delta=Vector((s*d*.33,0,.32-d*.15))*(1-i*.063)
                mid=z+delta*.45
                rod(z,mid,.035,'259ada',.125,'Frond',5)
                rod(mid,z+delta,.125,['52d7f0','98fff9'][i%2],.004,'Frond',5)
for i in range(6):
    leaf(i*pi/3,0,1.35,.49,.21,.38,'2084bb','8affff')
lathe((0,0,1.57),[(.018,0),(.38,.47),(.31,.78),(.01,1.29)],'43cdff','Ice heart',6)
for i in range(6):
    a = i*pi/3
    rod(radial(a,.39,2.04),radial(a,.32,2.35),.021,'baffff*')
ball((0,-.35,2.19),(.084,.045,.147),'dcffff*','Glint',n=8)
frost = save()

def fungus(p,h,tilt):
    d = Vector((sin(tilt),0,cos(tilt)))
    z = Vector(p)+d*h
    rod(p,z,h*.14,'d78afa',h*.09)
    cap = lathe(z,[(h*.38,-h*.075),(h*.48,0),(h*.34,h*.24),(h*.15,h*.32)],purple,'Blight',10)
    cap.rotation_euler.y = tilt
    ball(z+d*h*.31,h*.105,glow,'Spore',n=8)
def bugface(y,z,w):
    for s in sides:
        for dy,scale,c in [(0,1.42,ink),(-.052,1,glow)]:
            ball((s*w,y+dy,z),(.139*scale,.081*scale,.179*scale),c,'Eye',(0,s*.47,s*.32))
        ball((s*w-.03,y-.129,z+.052),.038,'fffaff*')
def legs(w,base):
    for s in sides:
        for i in range(3):
            y=(i-1)*.52+base
            hip=(s*.32,y,.51)
            knee=(s*(w-.11*abs(i-1)),y*1.35,.61)
            foot=(s*(w+.15-.1*abs(i-1)),y*1.78,.082)
            rod(hip,knee,.108,plum,.09)
            rod(knee,foot,.103,night,.052)
            ball(knee,.117,night,'Knee',n=8)
            ball(foot,(.119,.174,.082),night,'Foot',n=8)
start('Blight Ant')
legs(.84,0)
ball((0,.03,.62),(.46,.59,.43),plum,'Thorax')
ball((0,.81,.87),(.58,.69,.59),night,'Abdomen',n=16)
for y,z,r in [(.79,.87,.592),(1.05,.88,.554)]:
    ball((0,y,z),(r,.087,r+.009),'8f39b5','Stripe',n=16)
ball((0,-.764,.847),(.705,.634,.62),'463059','Head',n=16)
bugface(-1.29,1.016,.29)
for s in sides:
    tip=(s*.71,-.86,1.971)
    chain([(s*.24,-.71,1.34),(s*.4,-.64,1.78),tip],.048,night)
    ball(tip,.106,glow,'Sensor')
    a=(s*.39,-1.23,.647)
    mid=(s*.35,-1.51,.465)
    rod(a,mid,.096,night,.134)
    rod(mid,(s*.117,-1.58,.568),.134,night,.009)
fungus((.13,.77,1.35),.47,.38)
fungus((-.13,.92,1.33),.32,-.48)
ant=save()

start('King Slug')
for i in range(12):
    ball(radial(i*pi/6,.755,.154),(.314,.414,.154),'9d55bf','Frill')
ball((0,.27,.39),(1.03,1.25,.39),'694097','Foot',n=20)
ball((0,.96,.53),(.71,1.03,.49),plum,'Tail')
lathe((0,-.18,.231),[(.85,0),(.979,.31),(.887,.91),(.741,1.22),(.457,1.374)],'523575','Mantle',20)
for s in sides:
    a=(s*.48,-.48,1.29)
    z=(s*.85,-.71,1.93)
    rod(a,z,.176,plum,.126)
    ball(z,.279,night,'Eyestalk',n=16)
    ball((s*.85,-.931,1.964),(.166,.098,.185),glow,'Eye')
    ball((s*.85-.046,-1.016,2.035),.05,'fffaff*')
    for j in range(3):
        ball((s*(.55+j*.093),-.88+j*.068,.94-j*.135),.069,'be66de')
    fungus((s*.72,.41,.979),.485,s*.58)
    fungus((s*.64,.73,.89),.319,s*.24)
ball((0,-1.107,.789),(.369,.079,.194),ink,'Scowl')
for s in sides:
    rod((s*.204,-1.17,.92),(s*.17,-1.195,.758),.076,milk,.009,'Fang')
lathe((0,-.14,1.52),[(.42,0),(.489,.097),(.474,.151),(.53,.342)],gold,'Crown',16)
for i in range(8):
    a=i*pi/4
    x,y,z=radial(a,.516,1.832)
    p=(x,y-.14,z)
    q=(x*1.19,y*1.19-.14,z+.29+.115*(1-i%2))
    rod(p,q,.205,gold,.021,'Crown point',4)
    ball(q,.064,'ffe15c')
    ball((x,y-.14,z-.066),(.077,.059,.11),glow,'Jewel',(0,0,a),8)
king=save()

start('Armored Beetle')
legs(1.035,.13)
ball((0,.265,.723),(.97,1.066,.684),night,'Body',n=16)
for s in sides:
    ball((s*.342,.41,.944),(.681,.991,.754),'423970','Wing case',(0,s*.19,0),16)
    for i in range(3):
        y=.01+.396*i
        ball((s*.9,y,1.248-abs(i-1)*.114),(.065,.103,.155),purple,'Mark',(0,s*.81,0))
    fungus((s*.635,.55,1.497),.396,s*.42)
ball((0,-.656,.736),(.85,.687,.641),'322854','Head',n=16)
bugface(-1.259,.788,.362)
for s in sides:
    rod((s*.151,-1.284,.482),(s*.603,-1.584,.667),.142,plum,.024,'Tusk')
    rod((s*.12,-1.297,.953),(s*.723,-1.026,1.172),.142,'574883',.075,'Brow')
chain([(0,-1.12,1),(0,-1.467,1.418),(0,-1.46,1.715)],.158,night)
for s in sides:
    rod((0,-1.46,1.667),(s*.276,-1.482,2.048),.163,night,.015,'Horn')
ball((0,-1.625,1.509),(.072,.038,.149),glow,'Rune',n=8)
beetle=save()

start('Studio')
for o,x,y,angle in [(pea,-3.39,3.37,12),(boom,0,3.37,-12),(frost,3.39,3.37,-15),
                    (ant,-3.39,-3.03,29),(king,0,-3.03,7),(beetle,3.39,-3.03,-24)]:
    o.location=(x,y,0)
    o.rotation_euler.z=radians(angle)
b.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.005))
finish(b.context.object,'a8cebc','Backdrop')
scene.world=b.data.worlds.new('Sky')
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.51,.62,.85,1)
def aim(o,target):
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
for pos,power,size,tint in [((-5,-5,9),1350,5,(1,.82,.67)),((4,4,7),1700,4,(1,.94,.71)),((5,-6,5),550,5,(.63,.84,1))]:
    b.ops.object.light_add(type='AREA',location=pos)
    light=b.context.object
    light.data.energy=power
    light.data.shape='DISK'
    light.data.size=size
    light.data.color=tint
    aim(light,(0,0,1))
b.ops.object.camera_add(location=(0,-20,11.8))
cam=scene.camera=b.context.object
aim(cam,(0,0,1.14))
cam.data.type='ORTHO'
cam.data.ortho_scale=11.65
scene.render.engine='CYCLES'
scene.cycles.samples=48
scene.cycles.use_denoising=True
scene.render.resolution_x=2400
scene.render.resolution_y=1660
scene.view_settings.exposure=-.56
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.filepath='//Sporebound.png'
b.ops.object.select_all(action='DESELECT')
for screen in b.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.shading.color_type='MATERIAL'
if 'draft' not in sys.argv:
    b.ops.wm.save_as_mainfile(filepath=str(out/'Sporebound.blend'),compress=True)
prefs=b.context.preferences.addons['cycles'].preferences
if any(d.type=='OPTIX' for d in prefs.get_devices_for_type('OPTIX')):
    prefs.compute_device_type='OPTIX'
    for d in prefs.devices:
        d.use=d.type=='OPTIX'
    scene.cycles.device='GPU'
if 'draft' in sys.argv:
    scene.render.resolution_percentage=40
    scene.cycles.samples=8
scene.render.filepath=str(out/('draft.png' if 'draft' in sys.argv else 'Sporebound.png'))
b.ops.render.render(write_still=True)



