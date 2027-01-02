import bpy,math,random,bmesh,time,sys
from mathutils import Vector as V
from mathutils.geometry import delaunay_2d_cdt,intersect_point_tri_2d
from mathutils.bvhtree import BVHTree
BT=sys.argv[1] if len(sys.argv)>1 else 'dasar';JK,RM,JS=BT=='jaket',BT=='rompi',BT=='jersey'
PL,TL,AZ,SD,TR,HB,VD=(.62,.120,1.376,31,39,.242,.066) if JK else (.25,.185,1.362,32,33,.268,.215 if RM else .112 if JS else .066)
random.seed(4);NF=84;t0=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;L=sc.collection.objects.link
# peraga
bm=bmesh.new()
def loft(rings,n=48):
    R=[[bm.verts.new(f(i/n*2*math.pi)) for i in range(n)] for f in rings]
    for a,b in zip(R,R[1:]):
        for i in range(n):bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    bm.faces.new(R[0][::-1]);bm.faces.new(R[-1])
el=lambda w,d,z,y=0:(lambda a:(w*math.cos(a),y+d*math.sin(a),z))
loft([el(.168,.118,.72),el(.172,.120,.86),el(.152,.104,1.02),el(.166,.112,1.16),el(.180,.118,1.27),el(.182,.104,1.35),el(.160,.084,1.415),el(.105,.068,1.448),el(.064,.060,1.470),el(.057,.058,1.50),el(.056,.057,1.60)])
for s in(1,-1):
    a=V((s*.165,0,AZ));b=a+V((s*math.cos(math.radians(SD)),0,-math.sin(math.radians(SD))))*(.68 if JK else .50);d=(b-a).normalized();u=V((0,1,0));w=d.cross(u)
    loft([(lambda an,p=a.lerp(b,t),r=r:tuple(p+u*math.cos(an)*r+w*math.sin(an)*r)) for t,r in((-.02,.045),(.08,.058),(.3,.053),(.7,.040 if JK else .045),(1,.030 if JK else .04))])
m=bpy.data.meshes.new('badan');bm.to_mesh(m);bm.free();badan=bpy.data.objects.new('badan',m);L(badan)
r=badan.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.008;q=badan.modifiers.new('s','SMOOTH');q.iterations=14;q.factor=.6
dg=bpy.context.evaluated_depsgraph_get();m=bpy.data.meshes.new_from_object(badan.evaluated_get(dg));badan.modifiers.clear();badan.data=m
pohon=BVHTree.FromPolygons([v.co for v in m.vertices],[p.vertices for p in m.polygons])
# pola datar, separuh kanan
def bez(a,b,c,d,n):return[((1-t)**3*a[0]+3*(1-t)**2*t*b[0]+3*(1-t)*t*t*c[0]+t**3*d[0],(1-t)**3*a[1]+3*(1-t)**2*t*b[1]+3*(1-t)*t*t*c[1]+t**3*d[1]) for t in[i/n for i in range(n+1)]]
def garis(a,b,n):return[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n+1)]
H=.0105
leher=(.070,1.480);bahu=(.205,1.440);ujung=(.225+.848*PL,1.424-.53*PL);bawahl=(.208,1.118);ketiak=(.262,1.205)
atas=bez(leher,(.11,1.470),(.17,1.458),(.225,1.424),15)+garis((.225,1.424),ujung,24 if not JK else 58)[1:]
buka=garis(ujung,(.212+.0,1.118),17)
# lengan: bukaan tegak lurus arah lengan
d=V((ujung[0]-.225,ujung[1]-1.424)).normalized();nrm=V((d.y,-d.x));
if nrm.x>0:nrm=-nrm
lb=(ujung[0]+nrm.x*TL-.0,ujung[1]+nrm.y*TL)
buka=garis(ujung,lb,16)
ketiak=(.258,1.205) if lb[0]>.2 else ketiak
print('ujung lengan',lb)
bawah=bez(lb,(lb[0]+(-d.x)*.03,lb[1]-d.y*.03),(.252,1.20),(.250,1.165),6) if False else None
# ketiak harus di dalam lengan bawah: geser badan ke kiri lengan
sisi_atas=(.2711,1.1770) if JK else (lb[0]-d.x*.08,lb[1]-d.y*.08)
print('ketiak',sisi_atas)
lengb=garis(lb,sisi_atas,38 if JK else 10)
sisi=bez(sisi_atas,(sisi_atas[0]-.02,sisi_atas[1]-.03),(.258,1.02),(HB,.775),36)
if RM:
    atas=bez(leher,(.10,1.472),(.15,1.462),(.192,1.446),12);buka=bez((.192,1.446),(.160,1.37),(.178,1.19),(.258,1.160),30);lengb=[buka[-1]];sisi=bez(buka[-1],(.256,1.10),(.258,1.0),(HB,.775),36)
hem=bez(sisi[-1],(.17,.748),(.09,.745),(0,.745),26)
def panel(dalam):
    lh=garis((0,1.480-dalam),leher,20 if dalam>.15 else 13) if dalam>.1 else bez((0,1.480-dalam),(.045,1.480-dalam),(.070,1.480-dalam*.55),leher,12)
    kn=lh+atas[1:]+buka[1:]+lengb[1:]+sisi[1:]+hem[1:-1]
    jenis=['o']*(len(lh)-1)+['j']*len(atas)+['o']*(len(buka)-2)+['j']*(len(lengb)+len(sisi)-1)+['o']*(len(hem)-2)
    full=kn+[(-x,z) for x,z in kn[::-1] if abs(x)>1e-6 ];jf=jenis+[j for (x,z),j in list(zip(kn,jenis))[::-1] if abs(x)>1e-6]
    # titik tengah bawah
    i=len(kn);full.insert(i,(0,.745));jf.insert(i,'o')
    return full,jf
def jala(full):
    poly=[V(p) for p in full];n=len(poly)
    def dalam(p):
        c=False
        for i in range(n):
            a,b=poly[i],poly[i-1]
            if(a.y>p.y)!=(b.y>p.y) and p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x:c=not c
        return c
    def jarak(p):
        return min((p-(a+(b-a)*max(0,min(1,(p-a).dot(b-a)/(b-a).length_squared)))).length for a,b in((poly[i],poly[i-1]) for i in range(n)) if abs((a.x+b.x)/2-p.x)<.03 or True)
    pts=list(poly);z=.735;k=0
    while z<1.51:
        x=-.84+(H/2 if k%2 else 0)
        while x<.84:
            p=V((x+random.uniform(-1,1)*H*.12,z+random.uniform(-1,1)*H*.12))
            if dalam(p) and jarak(p)>H*.55:pts.append(p)
            x+=H
        z+=H*.866;k+=1
    v,e,f,ov,_,_=delaunay_2d_cdt(pts,[(i,(i+1)%n) for i in range(n)],[],1,1e-7)
    return v,f,ov
verts=[];flat=[];faces=[];sis=[];peta={}
for s,dl in((-1,VD),(1,.008)):
    full,jf=panel(dl);v,f,ov=jala(full);idx=[]
    jahit=[ (o and min(o)<len(full) and jf[min(o)]=='j') for o in ov]
    nb=[set() for _ in v]
    for t in f:
        for a in t:nb[a].update(b for b in t if b!=a)
    lo=[]
    for p in v:
        h=pohon.ray_cast(V((p.x,s*1.,p.y)),V((0,-s,0)))[0];lo.append(abs(h.y)+.009 if h else 0)
    h=[0 if j else max(l,.03) for l,j in zip(lo,jahit)]
    for _ in range(500):h=[0 if jahit[i] else max(lo[i],sum(h[j] for j in nb[i])/len(nb[i])) for i in range(len(v))]
    for i,p in enumerate(v):
        k=(round(p.x,5),round(p.y,5))
        if jahit[i] and k in peta:idx.append(peta[k]);continue
        idx.append(len(verts));verts.append((p.x,s*h[i],p.y));flat.append((p.x,0,p.y));sis.append(s)
        if jahit[i]:peta[k]=idx[-1]
    for t in f:
        t=[idx[a] for a in t];faces.append((t,s))
from collections import Counter
ce=Counter(tuple(sorted((f[i],f[i-1]))) for f,_ in faces for i in range(3));tepi={a for e,n in ce.items() if n==1 for a in e}
leherset=lambda i:i in tepi
me=bpy.data.meshes.new('kemeja');me.from_pydata(verts,[],[f for f,_ in faces]);
uv=me.uv_layers.new(name='pola')
for p,(_,s) in zip(me.polygons,faces):
    for l in p.loop_indices:
        a=flat[me.loops[l].vertex_index];uv.data[l].uv=(a[0]+(2 if s>0 else 0),a[2])
at=me.attributes.new('sisi','INT','FACE')
for i,(_,s) in enumerate(faces):at.data[i].value=s
baju=bpy.data.objects.new('kemeja',me);L(baju)
bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
print('titik',len(verts),'muka',len(faces),'%.1f'%(time.time()-t0))
baju.shape_key_add(name='Basis');rs=baju.shape_key_add(name='datar')
for i,a in enumerate(flat):rs.data[i].co=(a[0],sis[i]*.0 ,a[2])
rs.value=0
badan.shape_key_add(name='Basis');LG=9
for j in range(1,LG+1):
    sk=badan.shape_key_add(name=f'l{j}')
    for i,v in enumerate(badan.data.vertices):
        s=1 if v.co.x>0 else -1;P=V((s*.170,0,AZ));r=v.co-P;t=max(0,min(1,(abs(v.co.x)-.150)/.07)) if r.length<.62 and v.co.z>1.02 else 0
        d32=V((s*math.cos(math.radians(SD)),0,-math.sin(math.radians(SD))));samping=r.dot(d32);t=max(0,min(1,(samping+.01)/.07));t=t*t*(3-2*t)
        if (r-d32*samping).length>.085:t=0
        a=s*t*math.radians(TR)*j/LG;sk.data[i].co=P+V((r.x*math.cos(a)+r.z*math.sin(a),r.y,-r.x*math.sin(a)+r.z*math.cos(a)))
    F0,F1=8,52;langkah=(F1-F0)/LG;f=F0+langkah*j
    for ff,val in((f-langkah,0),(f,1))+(((f+langkah,0),) if j<LG else ()):sk.value=val;sk.keyframe_insert('value',frame=ff)
c=badan.modifiers.new('c','COLLISION');badan.collision.thickness_outer=.004;badan.collision.cloth_friction=1.2
k=baju.modifiers.new('kain','CLOTH');S=k.settings;S.quality=6;S.mass=.25;S.tension_stiffness=S.compression_stiffness=22;S.shear_stiffness=9;S.bending_stiffness=3.2;S.tension_damping=S.compression_damping=8;S.bending_damping=.9;S.air_damping=1.5;S.rest_shape_key=rs
vg=baju.vertex_groups.new(name='leher');vg.add([i for i,a in enumerate(flat) if abs(a[0])<.0705 and a[2]>1.480-(VD+.0005 if sis[i]<0 else .0085) and leherset(i)],1,'REPLACE');S.vertex_group_mass='leher'
vk=baju.vertex_groups.new(name='keras');ar=V(ujung);dd=V((.848,-.53))
for i,a in enumerate(flat):
    if a[2]<.775 or (V((abs(a[0]),a[2]))-ar).dot(dd)>(9 if RM else -.05 if JK else -.028) or (sis[i]<0 and abs(a[0])<.018):vk.add([i],1,'REPLACE')
S.vertex_group_bending='keras';S.bending_stiffness_max=14
K=k.collision_settings;K.collision_quality=3;K.distance_min=.004;K.use_self_collision=True;K.self_distance_min=.004;K.self_friction=4
N=NF;k.point_cache.frame_start=1;k.point_cache.frame_end=N
for f in range(1,N+1):
    sc.frame_set(f)
    if f%25==0:
        e=baju.evaluated_get(bpy.context.evaluated_depsgraph_get());z=[v.co.z for v in e.data.vertices];x=[v.co.x for v in e.data.vertices];y=[v.co.y for v in e.data.vertices];print(f,'%.0fs'%(time.time()-t0),[round(a,3) for a in(min(x),max(x),min(y),max(y),min(z),max(z))],flush=True)
e=baju.evaluated_get(bpy.context.evaluated_depsgraph_get());hasil=bpy.data.meshes.new_from_object(e);bd=bpy.data.meshes.new_from_object(badan.evaluated_get(bpy.context.evaluated_depsgraph_get()));bo=bpy.data.objects.new('badan_akhir',bd);L(bo);bo.hide_render=True;h=bpy.data.objects.new('hasil',hasil);L(h);bpy.data.objects.remove(baju);bpy.data.objects.remove(badan)
bpy.ops.wm.save_as_mainfile(filepath=f'sim-{BT}.blend')
