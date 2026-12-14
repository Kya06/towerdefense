"""Build the path and navigation samples together in Blender."""
points=[Vector(p) for p in json.loads((out/'trail.json').read_text())]
controls=[2*points[0]-points[1],*points,2*points[-1]-points[-2]]
route=[]
for a,b0,c,d in zip(controls,controls[1:],controls[2:],controls[3:]):
    for i in range(12):
        t=i/12
        route.append(b0+.5*t*((c-a)+t*((2*a-5*b0+4*c-d)+t*(3*b0-a-3*c+d))))
route.append(points[-1])
(out/'meadow-path.json').write_text(json.dumps([[round(p.x,4),round(p.y,4)] for p in route],separators=(',',':'))+'\n')
start('Trail')
# The centre is slightly crowned and both shoulders taper into the lawn.
profile=[(-1.48,.013),(-1.29,.028),(-1.06,.034),(.98,.034),(1.29,.028),(1.48,.013)]
vertices=[]
for i,p in enumerate(route):
    forward=(route[min(i+1,len(route)-1)]-route[max(i-1,0)]).normalized()
    normal=Vector((-forward.y,forward.x))
    for w,h in profile:
        q=p+normal*w*(1+.043*sin(i*.36)+.026*cos(i*.93+w))
        vertices.append((q.x,-q.y,h))
for k,colorHex in enumerate(['c49b58','dfa462','efbd7b','e4ac68','c49b58']):
    verts=[vertices[i+j] for i in range(k,len(vertices),6) for j in (0,1)]
    mesh(verts,[(j,j+1,j+3,j+2) for j in range(0,len(verts)-2,2)],colorHex,'Verge',(0,0,0))
save()

start('LilyPond')
for i,(r,h,col) in enumerate([(1,.014,'8ea646'),(.95,.021,'dfc481'),(.89,.031,'86e5cd'),(.82,.035,'49c8c0'),(.71,.038,'329fba')]):
    v=[(0,0,h)]
    for j in range(48):
        a=j*pi/24
        l=r*(1+.09*sin(3*a)+.038*sin(7*a))
        v.append((l*cos(a),l*.8*sin(a),h))
    mesh(v,[(0,j+1,(j+1)%48+1) for j in range(48)],col,'Pool',(0,0,0))
for i in range(17):
    a=2.4*i
    box((.66*sin(a)*cos(i),.48*cos(a),.04),(.058+.072*(i%3),.009,.002),'acfff0')
save()
start('Lily')
for i in range(3):
    x,y=[(0,0),(.62,.47),(-.49,.62)][i]
    r=[.52,.38,.27][i]
    v=[(x,y,0)]+[(x+r*cos(j*.39),y+r*sin(j*.39),.035) for j in range(16)]
    mesh(v,[(0,j,j+1) for j in range(1,16)],['429851','85c532','72bc39'][i],'Pad',(0,0,0))
for i in range(9):
    a=2*pi*i/9
    ball(radial(a,.19,.15),(.105,.228,.076),'ff8cb1' if i%2 else 'fff0e4',rot=(-.48,0,a),n=8)
ball((0,0,.24),.108,gold)
save()
start('Reeds')
for j in range(5):
    a=j*2.4
    h=1+.22*sin(j*4)
    rod(radial(a,.11,0),radial(a,.36,h),.025,'789333',n=5)
    ball(radial(a,.36,h),(.084,.084,.257),'974727',rot=(.24,0,a),n=8)
    leaf(a,.08,.04,.65,.085,.88,green)
save()
start('BerryCottage')
lathe((0,0,0),[(1.66,0),(1.61,.38),(1.37,2.52)],cream,n=18)
lathe((0,0,0),[(1.69,0),(1.69,.28)],wood)
cap(2.42,2.08,'e74833')
for a in [-1.12,1.12,2.3,-2.3]:
    ball(radial(a,1.53,1.38),(.49,.16,.54),wood,rot=(0,0,a))
    ball(radial(a,1.61,1.38),(.398,.154,.44),'ffbe38*',rot=(0,0,a))
    box(radial(a,1.778,1.38),(.84,.055,.084),wood,(0,0,a))
    box(radial(a,1.778,1.38),(.084,.055,.87),wood,(0,0,a))
ball((0,-1.47,.86),(.76,.42,1.23),wood)
ball((0,-1.57,.82),(.62,.39,1.11),'227878')
ball((.34,-1.94,.83),.105,gold)
box((0,-1.84,.079),(1.66,.68,.16),'b87646')
box((1,.47,3.8),(.46,.51,1.58),wood)
box((1,.47,4.52),(.64,.66,.23),'af5732')
for s in sides:
    for j in range(3):
        ball((s*(.99+.19*j),-1.42+.18*j,.28),(.32,.33,.31),pine,n=8)
        ball((s*(.99+.19*j),-1.48+.18*j,.52),.142,blush,n=8)
save()
start('HoneySkep')
lathe((0,0,0),[(1.03,0),(1.07,.26)],wood)
for j,r in enumerate([.91,.96,.93,.84,.69,.45,.22]):
    lathe((0,0,.24+j*.251),[(.94*r,0),(r,.074),(r,.195),(.9*r,.264)],['e68721','ffb331'][j%2])
ball((0,-.94,.78),(.237,.084,.25),ink)
box((0,-1,.54),(.72,.58,.087),wood)
save()
