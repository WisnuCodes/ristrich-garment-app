import bpy,math,random,bmesh,sys
from umum import *
from mathutils.geometry import delaunay_2d_cdt,barycentric_transform
from mathutils.bvhtree import BVHTree
J=sys.argv[1]
KM,KS,PO,JS,JK,RM=[J==x for x in('kemeja','kaos','polo','jersey','jaket','rompi')]
PL,TL,HB,VD=(.62,.120,.242,.066) if JK else (.25,.185,.268,.215 if RM else .112 if JS else .066)
random.seed(2);bpy.ops.wm.open_mainfile(filepath=f"sim-{'dasar' if J in('kemeja','kaos','polo') else J}.blend");sc=bpy.context.scene;L=sc.collection.objects.link
h=bpy.data.objects['hasil'];h.modifiers.clear()
bm=bmesh.new();bm.from_mesh(h.data);sl=bm.faces.layers.int['sisi'];bm.verts.ensure_lookup_table()
jh={v.index for v in bm.verts if len({f[sl] for f in v.link_faces})==2};w={i:1. for i in jh};ring_=jh
for b in(.75,.5,.25):
    ring_={e.other_vert(bm.verts[i]).index for i in ring_ for e in bm.verts[i].link_edges}-set(w);w.update({i:b for i in ring_})
for _ in range(14):
    P={i:(sum(((e.other_vert(bm.verts[i])).co for e in (bm.verts[i].link_edges if not bm.verts[i].is_boundary else [e for e in bm.verts[i].link_edges if e.is_boundary])),V())/(len(bm.verts[i].link_edges) if not bm.verts[i].is_boundary else 2)) for i in w}
    for i,q in P.items():bm.verts[i].co=bm.verts[i].co.lerp(q,.5*w[i])
tp=[v for v in bm.verts if v.is_boundary and (v.co.z<1.38 or RM) and abs(v.co.x)>(.09 if v.co.z>1.2 else -1)]
for _ in range(10):
    P=[(v,sum((e.other_vert(v).co for e in v.link_edges if e.is_boundary),V())/2) for v in tp]
    for v,q in P:v.co=v.co.lerp(q,.5)
bm.to_mesh(h.data);bm.free()
s=h.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2;s.uv_smooth='PRESERVE_BOUNDARIES'
me=bpy.data.meshes.new_from_object(h.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(h)
for p in me.polygons:p.use_smooth=True
uv=me.uv_layers['pola'].data
# arah normal harus keluar
f0=min(me.polygons,key=lambda p:(p.center-V((0,-.13,1.2))).length)
if f0.normal.y>0:me.flip_normals()
baju=bpy.data.objects.new('baju',me);L(baju);uv=me.uv_layers['pola'].data
me.calc_loop_triangles();P2=[V((d.uv.x,d.uv.y,0)) for d in uv];T=[tuple(t.loops) for t in me.loop_triangles];bv=BVHTree.FromPolygons(P2,T)
VN=[n.vector.copy() for n in me.vertex_normals];LV=[l.vertex_index for l in me.loops]
def peta(x,z,s=-1,off=0):
    q=V((x+(2 if s>0 else 0),z,0));c,_,i,_=bv.find_nearest(q);a,b,d=T[i]
    f=lambda A:barycentric_transform(c,P2[a],P2[b],P2[d],*A)
    n=f([VN[LV[k]] for k in(a,b,d)]).normalized();return f([me.vertices[LV[k]].co for k in(a,b,d)])+n*off,n
D3=BVHTree.FromPolygons([v.co for v in me.vertices],[p.vertices for p in me.polygons])
# bahan
def bahan(n,warna,kasar=.82,kain=True,sheen=.25):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;K=m.node_tree.links.new;b=N['Principled BSDF'];b.inputs['Base Color'].default_value=(*warna,1);b.inputs['Roughness'].default_value=kasar
    if kain:
        b.inputs['Sheen Weight'].default_value=sheen;b.inputs['Sheen Roughness'].default_value=.45;b.inputs['Specular IOR Level'].default_value=.25
        u=N.new('ShaderNodeUVMap');u.uv_map='pola';RJ=not KM;mp=N.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.radians(58));K(u.outputs[0],mp.inputs[0])
        w=N.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=115;w.inputs['Distortion'].default_value=.6;w.inputs['Detail'].default_value=1;K(mp.outputs[0],w.inputs[0])
        no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=420;K(u.outputs[0],no.inputs['Vector'])
        bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.10 if RJ else .22;bp.inputs['Distance'].default_value=.0006;K(w.outputs['Fac'],bp.inputs['Height']);K(bp.outputs[0],b.inputs['Normal'])
        mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs['A'].default_value=(*[c*(.90 if RJ else .80) for c in warna],1);mx.inputs['B'].default_value=(*[min(1,c*(1.10 if RJ else 1.22)) for c in warna],1)
        ad=N.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=.45;K(w.outputs['Fac'],ad.inputs[0]);ng=N.new('ShaderNodeMath');ng.operation='MULTIPLY';ng.inputs[1].default_value=.55;K(no.outputs['Fac'],ng.inputs[0]);K(ng.outputs[0],ad.inputs[2]);K(ad.outputs[0],mx.inputs['Factor']);K(mx.outputs['Result'],b.inputs['Base Color'])
    return m
def rib(n,warna,arah):
    m=bahan(n,warna);N=m.node_tree.nodes;K=m.node_tree.links.new;u=next(x for x in N if x.type=='UVMAP');w=N.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=62;w.bands_direction='X'
    mp=N.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.radians(arah));K(u.outputs[0],mp.inputs[0]);K(mp.outputs[0],w.inputs[0]);b=next(x for x in N if x.type=='BUMP');b.inputs['Strength'].default_value=.85;b.inputs['Distance'].default_value=.0012;K(w.outputs['Fac'],b.inputs['Height'])
    return m
NAVY=(.72,.72,.72);AMBER=(.85,.85,.85);KUNING=(.90,.36,.015);TUA=(.008,.014,.032)
mk=bahan('kain',NAVY);ma=bahan('benang',AMBER,.6,False);mp_=bahan('putih',(.92,.91,.88),.7,False);mb=bahan('kancing',(.85,.85,.85),.28,False);mku=bahan('kuning',KUNING,.6);mtu=bahan('tua',TUA,.75);ml=bahan('lubang',(.05,.04,.03),.9,False)
me.materials.clear();me.materials.append(mk)
mr=rib('rib',NAVY,0);mre=bahan('reflektif',(.80,.82,.84),.35,False)
if JK:
    # rib di ujung badan dan pergelangan; batasnya tertutup jahitan
    for a in(0,32,-32):me.materials.append(rib(f'rib{a}',NAVY,a) if a else mr)
    for p in me.polygons:
        q=sum((me.uv_layers['pola'].data[l].uv for l in p.loop_indices),V((0,0)))/len(p.loop_indices);x=q.x-(2 if q.x>1 else 0)
        if q.y<.805 and abs(x)<.27:p.material_index=1
        elif abs(x)*.848-q.y*.53>(.225+.848*PL)*.848-(1.424-.53*PL)*.53-.058:p.material_index=2 if x>0 else 3
so=baju.modifiers.new('t','SOLIDIFY');so.thickness=.0026 if JK else .0011;so.offset=-1
def jadi(n,vs,fs,uvs,mat,tebal=.0013,halus=0):
    m=bpy.data.meshes.new(n);m.from_pydata(vs,[],fs);o=bpy.data.objects.new(n,m);L(o);m.materials.append(mat);u=m.uv_layers.new(name='pola')
    for l in m.loops:u.data[l.index].uv=uvs[l.vertex_index]
    for p in m.polygons:p.use_smooth=True
    if halus:a=o.modifiers.new('s','SUBSURF');a.levels=a.render_levels=halus
    if tebal:
        t=o.modifiers.new('t','SOLIDIFY');t.thickness=tebal;t.offset=1;b=o.modifiers.new('b','BEVEL');b.width=tebal*.38;b.segments=2;b.limit_method='ANGLE';b.angle_limit=math.radians(50)
    return o
def tambal(n,poly,s=-1,off=.0006,tebal=.0013,mat=mk,H=.005,pf=None,ug=0):
    pf=pf or (lambda x,z,o=0:peta(x,z,s,o))
    R=[]
    for i in range(len(poly)):
        a,b=V(poly[i-1]),V(poly[i]);k=max(1,round((b-a).length/H));R+=[a.lerp(b,j/k) for j in range(k)]
    nn=len(R);pts=list(R)
    def dlm(p):
        c=False
        for i in range(nn):
            a,b=R[i],R[i-1]
            if(a.y>p.y)!=(b.y>p.y) and p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x:c=not c
        return c
    x0,x1=min(p.x for p in R),max(p.x for p in R);z0,z1=min(p.y for p in R),max(p.y for p in R)
    for i in range(1,int((x1-x0)/H)+1):
        for j in range(1,int((z1-z0)/H)+1):
            p=V((x0+i*H,z0+j*H))
            if dlm(p) and min((p-q).length for q in R)>H*.6:pts.append(p)
    v,_,f,*_=delaunay_2d_cdt(pts,[(i,(i+1)%nn) for i in range(nn)],[],1,1e-7)
    vs=[];
    for p in v:vs.append(pf(p.x,p.y,off)[0])
    fs=[tuple(t) for t in f];a,b,c=[vs[i] for i in fs[0]];N=pf(v[fs[0][0]].x,v[fs[0][0]].y)[1]
    if (b-a).cross(c-a).dot(N)<0:fs=[t[::-1] for t in fs]
    return jadi(n,vs,fs,[(p.x+(3.1+ug if n.startswith('saku') else ug),p.y) for p in v],mat,tebal)
benang=bpy.data.curves.new('jahitan','CURVE');benang.dimensions='3D';benang.bevel_depth=.00048;benang.bevel_resolution=1;benang.materials.append(ma);L(bpy.data.objects.new('jahitan',benang))
def setik3(tt,pj=.0030,jeda=.0013):
    # tt: daftar (titik,normal)
    ac=[0]
    for a,b in zip(tt,tt[1:]):ac.append(ac[-1]+(b[0]-a[0]).length)
    def di(s):
        for i in range(1,len(ac)):
            if ac[i]>=s:
                t=(s-ac[i-1])/max(1e-9,ac[i]-ac[i-1]);return tt[i-1][0].lerp(tt[i][0],t),tt[i-1][1].lerp(tt[i][1],t)
        return tt[-1]
    s=0
    while s+pj<ac[-1]:
        sp=benang.splines.new('POLY');sp.points.add(3)
        for k,(u,of) in enumerate(((0,-.0003),(.2,.0004),(.8,.0004),(1,-.0003))):
            p,n=di(s+pj*u);sp.points[k].co=(*(p+n*of),1)
        s+=pj+jeda
def setik(pts,s=-1,off=.0003,**k):
    R=[]
    for a,b in zip(pts,pts[1:]):
        a,b=V(a),V(b);q=max(1,round((b-a).length/.004));R+=[a.lerp(b,j/q) for j in range(q)]
    R.append(V(pts[-1]));setik3([peta(p.x,p.y,s,off) for p in R],**k)
bez=lambda a,b,c,d,n=24:[tuple((1-t)**3*V(a)+3*(1-t)**2*t*V(b)+3*(1-t)*t*t*V(c)+t**3*V(d)) for t in[i/n for i in range(n+1)]]
# lidah kancing atau ritsleting
_sk=bez((.258,1.160),(.256,1.10),(.258,1.0),(HB,.775),40) if RM else bez((.2711,1.1770),(.2511,1.147),(.258,1.02),(HB,.775),40)
def lebar(z):
    a=min(_sk,key=lambda q:abs(q[1]-z));return a[0]*.9985
zl=1.4135
if KM or PO:
    zb0=.7455 if KM else 1.262
    tambal('lidah',[(-.017,zb0),(.017,zb0),(.017,zl+.001),(-.017,zl+.001)],tebal=.0017,H=.0055)
    for x in(-.0128,.0128):setik([(x,zl-.002),(x,zb0+.003)],off=.0024)
    if PO:
        for z in(1.267,1.279):setik([(-.0128,z),(.0128,z)],off=.0024)
if JK or RM:
    za=1.480-VD-.003;tambal('rits',[(-.0105,.747),(.0105,.747),(.0105,za),(-.0105,za)],tebal=.0012,H=.005);tambal('gigi',[(-.0028,.747),(.0028,.747),(.0028,za),(-.0028,za)],off=.0016,tebal=.0014,mat=ma,H=.004)
    for x in(-.0085,.0085,-.0135,.0135):setik([(x,za-.004),(x,.750)],off=.0020)
    tambal('gigi',[(-.0042,za-.012),(.0042,za-.012),(.0032,za-.045),(-.0032,za-.045)],off=.0032,tebal=.0016,mat=ma,H=.004)
if JK:
    for sg in(1,-1):
        P=[(.022,.815),(.150,.815),(.150,.880),(.108,.965),(.022,.965)];tambal('saku',[(sg*x,z) for x,z in P][::sg],tebal=.0022,off=.0009,ug=sg*.5)
        i=.0045;setik([(sg*x,z) for x,z in((.022+i,.815),(.022+i,.965-i),(.108-i*.6,.965-i),(.150-i,.880-i*.2),(.150-i,.815+i),(.022+i,.815+i))],off=.0032)
if RM:
    for sg in(1,-1):
        P=[(.050,.945),(.168,.945),(.168,1.045),(.050,1.045)];tambal('saku',[(sg*x,z) for x,z in P][::sg],tebal=.0016,off=.0009,ug=sg*.5)
        i=.0045;setik([(sg*x,z) for x,z in((.050+i,1.045),(.050+i,.945+i),(.168-i,.945+i),(.168-i,1.045))],off=.0027);setik([(sg*(.050+i),1.028),(sg*(.168-i),1.028)],off=.0027)
    for s_ in(-1,1):
        for sg in(1,-1):
            dl=.0 if s_<0 else 0;tambal('pita',[(sg*x,z) for x,z in((.092,1.105),(.137,1.105),(.137,1.452),(.092,1.462))][::sg],s_,off=.0007,tebal=.0009,mat=mre)
            for x in(.0945,.1345):setik([(sg*x,1.136),(sg*x,1.445)],s_,off=.0018)
        for z,w in((1.085,.254),(.865,.262)):
            tambal('pita',[(-lebar(z),z),(lebar(z),z),(lebar(z+.046),z+.046),(-lebar(z+.046),z+.046)],s_,off=.0019,tebal=.0009,mat=mre)
            for q in(.0028,.0432):setik([(x/100*w/.26,z+q) for x in range(-25,26)],s_,off=.0031)
if JS:
    for s_ in(-1,1):
        for z0,t in((.845,.040),(.905,.014)):tambal('jalur',[(-lebar(z0),z0),(lebar(z0+.135),z0+.135),(lebar(z0+.135+t),z0+.135+t),(-lebar(z0+t),z0+t)],s_,off=.0005,tebal=.0004,mat=ma)
# dua saku berpenutup
katup=[];i=.0042
if KM:
    W,Hh,Z=.053,.122,1.262
    for X in(.105,-.105):
        tambal('saku',[(X-W,Z),(X+W,Z),(X+W,Z-Hh+.016),(X+W-.016,Z-Hh),(X-W+.016,Z-Hh),(X-W,Z-Hh+.016)],tebal=.0016,off=.0009)
        setik([(X-W+i,Z-.002),(X-W+i,Z-Hh+.016+i*.4),(X-W+.016+i*.4,Z-Hh+i),(X+W-.016-i*.4,Z-Hh+i),(X+W-i,Z-Hh+.016+i*.4),(X+W-i,Z-.002)],off=.0026)
        w=W+.002;tambal('saku_katup',[(X-w,Z+.006),(X+w,Z+.006),(X+w,Z-.028),(X,Z-.047),(X-w,Z-.028)],tebal=.0017,off=.0034,ug=.5)
        setik([(X-w+i,Z+.004),(X-w+i,Z-.028+i*.5),(X,Z-.047+i*1.15),(X+w-i,Z-.028+i*.5),(X+w-i,Z+.004)],off=.0052);setik([(X-w+.002,Z+.002),(X+w-.002,Z+.002)],off=.0052);katup.append((X,Z-.033))
# sepanjang sambungan atas: a = jarak dari leher, u<0 depan, u>0 belakang
sm=[V(q) for q in bez((.070,1.480),(.11,1.470),(.17,1.458),(.225,1.424),30)]+[V((.225+.848*PL*j/30,1.424-.53*PL*j/30)) for j in range(1,31)]
sl=[0]
for p,q in zip(sm,sm[1:]):sl.append(sl[-1]+(q-p).length)
def atasan(sg):
    def f(a,u,o=0):
        j=next((j for j in range(1,len(sl)) if sl[j]>=a),len(sl)-1);t=(a-sl[j-1])/(sl[j]-sl[j-1]);P=sm[j-1].lerp(sm[j],t);D=(sm[min(j+1,len(sm)-1)]-sm[max(0,j-2)]).normalized();n=V((D.y,-D.x))
        A=P+n*max(abs(u),.0008);p,nn=peta(sg*A.x,A.y,1 if u>0 else -1,o);B=P+n*max(abs(u),.0008);q,n2=peta(sg*B.x,B.y,-1 if u>0 else 1,o)
        w=max(0,.5-abs(u)/.012)   # halus melewati puncak bahu
        return p.lerp(q,w*(1 if abs(u)<.006 else 0)),nn.lerp(n2,w).normalized()
    return f
lidah_b=[]
def halus_bahu(f,A0=.03,A1=.178,U=.024,na=22,nu=12):
    G=[[f(A0+(A1-A0)*i/na,-U+2*U*k/nu) for k in range(nu+1)] for i in range(na+1)];P=[[q[0] for q in r] for r in G];N=[[q[1] for q in r] for r in G]
    for it in range(10):
        for X in(P,N):
            B=[[q.copy() for q in r] for r in X]
            for i in range(na+1):
                for k in range(nu+1):
                    X[i][k]=(B[max(0,i-1)][k]+B[min(na,i+1)][k]+B[i][k]*2)/4 if it%3 else (B[i][max(0,k-1)]+B[i][min(nu,k+1)]+B[i][k]*2)/4
        for i in range(na+1):
            for k in range(nu+1):
                c,nn,_,_=D3.find_nearest(P[i][k]);dd=(P[i][k]-c).dot(nn)
                if dd<0:P[i][k]-=nn*dd
    def h(a,u,o=0):
        x=max(0,min(na-1e-6,(a-A0)/(A1-A0)*na));y=max(0,min(nu-1e-6,(u+U)/(2*U)*nu));i,k=int(x),int(y);x-=i;y-=k
        L2=lambda X:X[i][k].lerp(X[i+1][k],x).lerp(X[i][k+1].lerp(X[i+1][k+1],x),y)
        n=L2(N).normalized();return L2(P)+n*o,n
    return h
for sg in((1,-1) if KM else ()):
    f=halus_bahu(atasan(sg));w=.0185;a0,a1=.040,.172
    tambal('bahu',[(a1,-w-.002),(a0+.012,-w),(a0,0),(a0+.012,w),(a1,w+.002)],tebal=.0015,off=.0012,pf=f,ug=6+sg)
    g_=i;L_=[(a1,-w-.002+g_),(a0+.012+g_*.4,-w+g_),(a0+g_,0),(a0+.012+g_*.4,w-g_),(a1,w+.002-g_)];R=[]
    for p,q in zip(L_,L_[1:]):
        k=max(2,round((V(q)-V(p)).length/.004));R+=[f(*V(p).lerp(V(q),j/k),.0029) for j in range(k)]
    setik3(R);lidah_b.append(f(a0+.016,.0,.0027))
# kelim, lengan, lubang lengan, pas bahu
d=V((.848,-.53));n=V((-.53,-.848));U=V((.225,1.424))+d*PL
hem=lambda x:.745+(.03*(abs(x)/HB)**3)
ket=(.2711,1.1770)
for s in(-1,1):
    for g in((.018,) if KM else (.062,) if JK else (.018,.0225)):setik([(x/100*HB/.268,(hem(x/100*HB/.268)+g) if not JK else .806) for x in range(-26,27)],s)
    for sg in(1,-1):
        if RM:
            AR=bez((.192,1.446),(.160,1.37),(.178,1.19),(.258,1.160),30)
            for g in(.005,.009):setik([(sg*(x-g),z-g*.3*(z<1.25)) for x,z in AR[1:-1]],s)
            continue
        for g in((.058,.0615) if JK else (.020,.0235)):
            a=U-d*g+n*.004;b=U-d*g+n*(TL-.004);setik([(sg*a.x,a.y),(sg*b.x,b.y)],s)
        kr=bez((.222,1.424),(.198,1.36),(.200,1.25),ket);pita=[(x-.0075,z) for x,z in kr]
        tambal('kampuh',[(sg*x,z) for x,z in kr[2:-1]+pita[2:-1][::-1]][::sg],s,tebal=.0010,H=.004)
        for g in(.0016,.0060):setik([(sg*(x-g),z) for x,z in kr[(2 if KM else 1):-2]],s,off=.0017)
if KM:
    pas=lambda x:1.372-.012*(1-(x/.2)**2)
    xs=[i/100 for i in range(-21,22)];tambal('pas',[(x*.985,pas(x)) for x in xs]+[(x*.985,pas(x)+.008) for x in xs[::-1]],1,tebal=.0010,H=.004)
    for g in(.0018,.0062):setik([(x*.99,pas(x)+g) for x in xs],1,off=.0017)
# kancing
def kancing(p,n,rr=.0057):
    bm=bmesh.new();prof=[(0,.0012),(.0030,.0012),(.0040,.0016),(.0049,.0023),(.0056,.0020),(.0058,.0011),(.0052,.0002),(0,0)];prof=[(a*rr/.0057,b) for a,b in prof];k=40;R=[]
    for r,z in prof:R.append([bm.verts.new((r*math.cos(j/k*6.28318),r*math.sin(j/k*6.28318),z)) for j in range(k)] if r else [bm.verts.new((0,0,z))])
    for A,B in zip(R,R[1:]):
        for j in range(k):
            q=[A[j%len(A)],A[(j+1)%k%len(A)],B[(j+1)%k%len(B)],B[j%len(B)]];q=list(dict.fromkeys(q))
            if len(q)>2:bm.faces.new(q)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);m=bpy.data.meshes.new('kc');bm.to_mesh(m);bm.free();m.materials.append(mb)
    for f in m.polygons:f.use_smooth=True
    o=bpy.data.objects.new('kc',m);L(o);o.location=p;o.rotation_mode='QUATERNION';q=n.to_track_quat('Z','Y');o.rotation_quaternion=q
    for a,b in(((-1,-1),(1,1)),((-1,1),(1,-1))):
        sp=benang.splines.new('POLY');sp.points.add(3)
        for j,(t,z) in enumerate(((0,.0009),(.2,.0020),(.8,.0020),(1,.0009))):
            c=V(a).lerp(V(b),t)*.00125;sp.points[j].co=(*(p+q@V((c.x,c.y,z))),1)
for z in((1.335,1.245,1.155,1.065,.975,.885,.800) if KM else (1.365,1.315) if PO else ()):
    p,nn=peta(0,z,-1,.0023);kancing(p,nn)
for X,z in katup:
    p,nn=peta(X,z,-1,.0052);kancing(p,nn)
for p,nn in lidah_b:kancing(p,nn)
# kerah
tepi={}
bm=bmesh.new();bm.from_mesh(me);lp=[v for v in bm.verts if v.is_boundary and v.co.z>1.480-VD-.02 and abs(v.co.x)<.085];ls=set(lp)
mulai=min(lp,key=lambda v:abs(v.co.x)+(0 if v.co.y<0 else 9));urut=[mulai];pr=None
while True:
    c=urut[-1];nx=[e.other_vert(c) for e in c.link_edges if e.is_boundary and e.other_vert(c) is not pr and e.other_vert(c) in ls]
    if len(urut)==1:nx=[x for x in nx if x.co.x>c.co.x]
    if not nx or nx[0] is mulai:break
    pr=c;urut.append(nx[0])
ring=[v.co.copy() for v in urut];bm.free();ring.append(ring[0].copy())
ac=[0]
for a,b in zip(ring,ring[1:]):ac.append(ac[-1]+(b-a).length)
TT=ac[-1];print('lingkar leher',round(TT,3),'titik',len(ring))
def cin(s):
    s=max(0,min(TT,s))
    for i in range(1,len(ac)):
        if ac[i]>=s:return ring[i-1].lerp(ring[i],(s-ac[i-1])/max(1e-9,ac[i]-ac[i-1]))
N=150;gap=.0035;pus=V((0,sum(p.y for p in ring)/len(ring),0));ring2=[cin(TT*i/N) for i in range(N+1)]
for _ in range(2 if VD>.1 else 6):ring2=[ring2[0]]+[(ring2[i-1]+ring2[i]*2+ring2[i+1])/4 for i in range(1,N)]+[ring2[-1]]
ease=lambda t:t*t*(3-2*t)
def lembar(nm,G,mat,tebal,ox):
    a,b=len(G),len(G[0]);vs=[q for r in G for q in r];fs=[(i*b+k,(i+1)*b+k,(i+1)*b+k+1,i*b+k+1) for i in range(a-1) for k in range(b-1)]
    return jadi(nm,vs,fs,[(ox+i/N*TT,k*.005) for i in range(a) for k in range(b)],mat,tebal,1)
if KM or PO:
    kaki=[];daun=[];K1=6;K2=12
    for i in range(N+1):
        u=i/N;p=ring2[i];dp=min(u,1-u)*TT;dep=ease(max(0,1-dp/.11))   # 1 di depan
        keluar=V((p.x,p.y-pus.y,0)).normalized();sg=1 if u<.5 else -1
        tg=(ring2[min(N,i+1)]-ring2[max(0,i-1)]).normalized()*sg   # menjauhi tengah depan
        ta=.033-.006*dep;atas=p+V((0,0,ta))-keluar*(.002+.004*(1-dep));kaki.append([p.lerp(atas,k/K1)+keluar*(.0012-.0025*(k==0)) for k in range(K1+1)])
        Lf=.047+.030*ease(max(0,1-dp/.075));se=.034*ease(max(0,1-dp/.06));k0=[];c=atas+keluar*.0015
        for k in range(K2+1):
            t=k/K2
            lengk=.0045*math.sin(min(1,t*5)*math.pi/2)
            q=c+V((0,0,.0035*math.sin(min(1,t*6)*math.pi)))+keluar*(lengk+t*Lf*(.50-.10*dep))-V((0,0,1))*t*Lf*(.80+.10*dep)+tg*se*t
            k0.append(q)
        daun.append(k0)
    # jarak daun ke kain
    for it in range(14):
        for i in range(N+1):
            for k in range(2,K2+1):
                q=daun[i][k];c,nn,_,_=D3.find_nearest(q)
                dd=(q-c).dot(nn);mn=.0042+.004*(1-k/K2)
                if dd<mn and q.z<1.515:daun[i][k]=q+nn*(mn-dd)
        if it<13:
            B=[[q.copy() for q in r] for r in daun]
            for i in range(1,N):
                for k in range(2,K2):daun[i][k]=B[i][k]*.5+(B[i-1][k]+B[i+1][k]+B[i][k-1]+B[i][k+1])*.125
                daun[i][K2]=B[i][K2]*.6+(B[i-1][K2]+B[i+1][K2])*.2
    def celah(G,g):  # celah kecil di tengah depan
        return [[q+V((g*max(0,1-min(i,N-i)/5)*(1 if i<N/2 else -1),0,0)) for q in r] for i,r in enumerate(G)]
    lembar('kaki',kaki,mk,.0016,4);daun=celah(daun,gap);lembar('daun',daun,mk,.0019,5)
    def nd(i,k):
        a=daun[min(N,i+1)][k]-daun[max(0,i-1)][k];b=daun[i][min(K2,k+1)]-daun[i][k-1];return a.cross(b).normalized()
    s0=1 if nd(N//4,8).dot(V((daun[N//4][8].x,daun[N//4][8].y,0)))>0 else -1
    def td(i,k,t):  # titik di antara baris
        q=daun[i][k].lerp(daun[i][k+1],t);nn=nd(i,k)*s0;return q+nn*.0021,nn
    print('arah daun',s0)
    if s0<0:
        for nm in('kaki','daun'):bpy.data.objects[nm].data.flip_normals()
    ii=1
    jl=[]
    for k in range(1,K2):jl.append(td(ii,k,0))
    ek=[td(i,K2-1,.05) for i in range(ii,N-ii+1)];jl+=ek+[td(N-ii,k,0) for k in range(K2-1,0,-1)]
    setik3(jl)
    p=(kaki[0][3]+kaki[N][3])/2;kancing(p+V((0,-.0022,0)),V((0,-1,.15)).normalized())

def keluar(p):return V((p.x,p.y-pus.y,0)).normalized()
if KS or JS or RM:
    # rib leher: naik sedikit dan condong ke dalam; rompi hanya bisban
    tg,da=(.0125,.0115) if not RM else (.006,.0015);G=[]
    for p in ring2:
        k=keluar(p);G.append([p+k*(.0016+.0010*math.sin(t*math.pi))-V((0,0,.004))+ (V((0,0,tg+.004))-k*da)*t for t in[j/6 for j in range(7)]])
    o=lembar('rib',G,mr if not RM else mk,.0022,4)
    for g in((-.0055,-.0090) if not RM else (-.0065,)):setik3([(p+keluar(p)*.0016+V((0,0,g)),keluar(p)) for p in ring2[1:-1]])
if JK:
    # tudung yang rebah di punggung: naik dari leher, membulat, lalu jatuh paling panjang di tengah belakang
    G=[];nk=26
    for i,p in enumerate(ring2):
        u=i/N;dp=min(u,1-u)*2;k=keluar(p);e=dp*dp*(3-2*dp);tinggi=.040+.012*e;jatuh=.050+.105*e**1.5;tebal_=.013+.020*e;r=[]
        for j in range(nk+1):
            t=j/nk
            if t<.28:q=p+V((0,0,tinggi*t/.28))+k*(.001+.004*math.sin(t/.28*math.pi))
            elif t<.55:
                a=(t-.28)/.27*math.pi;q=p+V((0,0,tinggi))+k*(tebal_*(1-math.cos(a)))+V((0,0,tebal_*.75*math.sin(a)))
            else:
                v=(t-.55)/.45;q=p+V((0,0,tinggi-jatuh*v))+k*(2*tebal_+.034*e*math.sin(v*math.pi*.62)+.022*(1-e)*v)
            r.append(q+V((0,0,.0016*math.sin(u*41+t*5)*e*t)))
        G.append(r)
    for it in range(16):
        for i in range(N+1):
            for j in range(8,nk+1):
                q=G[i][j];c,nn,_,_=D3.find_nearest(q);dd=(q-c).dot(nn);mn=.005+.012*(1-j/nk)
                if dd<mn and q.z<1.53:G[i][j]=q+nn*(mn-dd)
        if it<15:
            B=[[q.copy() for q in r] for r in G]
            for i in range(1,N):
                for j in range(3,nk):G[i][j]=B[i][j]*.5+(B[i-1][j]+B[i+1][j]+B[i][j-1]+B[i][j+1])*.125
                G[i][nk]=B[i][nk]*.6+(B[i-1][nk]+B[i+1][nk])*.2
    lembar('tudung',G,mk,.0030,4)
    nn_=lambda i,j:(G[min(N,i+1)][j]-G[max(0,i-1)][j]).cross(G[i][min(nk,j+1)]-G[i][j-1]).normalized()
    sg_=1 if nn_(N//2,nk-4).dot(keluar(G[N//2][nk-4]))>0 else -1
    if sg_<0:bpy.data.objects['tudung'].data.flip_normals()
    setik3([(G[i][nk-1]+nn_(i,nk-1)*sg_*.0033,nn_(i,nk-1)*sg_) for i in range(2,N-1)])
    for sg in(1,-1):
        c=bpy.data.curves.new('kc_tali','CURVE');c.dimensions='3D';c.bevel_depth=.0024;c.bevel_resolution=3;c.materials.append(ma);o=bpy.data.objects.new('kc_tali',c);L(o);sp=c.splines.new('POLY')
        T_=[(sg*(.030+.010*math.sin(t*2.2)+.004*t),1.418-.185*t) for t in[j/30 for j in range(31)]];sp.points.add(30)
        for j,(x,z) in enumerate(T_):sp.points[j].co=(*peta(x,z,-1,.0045)[0],1)
        x,z=T_[-1];c2=c.copy();c2.splines.clear();c2.bevel_depth=.0040;o2=bpy.data.objects.new('kc_ujung',c2);L(o2);sp=c2.splines.new('POLY');sp.points.add(1);sp.points[0].co=(*peta(x,z+.004,-1,.0052)[0],1);sp.points[1].co=(*peta(x,z-.014,-1,.0052)[0],1)
# sablon punggung
def teks(t,f,uk,x,z,s,mat,jar=1,off=.0031):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.font=bpy.data.fonts.load('//'+f) if False else bpy.data.fonts.load(bpy.path.abspath('//'+f));c.size=uk;c.align_x='CENTER';c.space_character=jar;c.resolution_u=6;o=bpy.data.objects.new('t',c);L(o);m=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o)
    bm=bmesh.new();bm.from_mesh(m);xs=[v.co.x for v in bm.verts];ys=[v.co.y for v in bm.verts]
    for ax,a,b in((0,min(xs),max(xs)),(1,min(ys),max(ys))):
        q=a+.004
        while q<b:
            co=[0,0,0];no=[0,0,0];co[ax]=q;no[ax]=1;bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no);q+=.004
    bmesh.ops.triangulate(bm,faces=bm.faces)
    N_=[]
    for v in bm.verts:
        # dari belakang, kanan layar = -x
        p,nn=peta(x+(-v.co.x if s>0 else v.co.x),z+v.co.y,s,off);v.co=p;N_.append(nn)
    bm.to_mesh(m);bm.free();m.materials.clear();m.materials.append(mat)
    for f_ in m.polygons:f_.use_smooth=True
    m.normals_split_custom_set_from_vertices(N_);o=bpy.data.objects.new('sablon',m);L(o)
if JS:
    for s_,z,u in((-1,1.075,.175),(1,1.030,.165)):teks('10','Poppins-Bold.ttf',u,0,z,s_,ma,off=.0012);bpy.context.scene.collection.objects[-1].name='jalur_no'
def namai(awal,n):
    for o in sc.collection.objects:
        if o.name not in awal:o['lapis']=n
def perisai(cx,cz,t,pf,off,tebal=.0012):
    w=t*.42
    P=lambda k,d=0:[(cx+x*(w-d)*1.0,cz+z*(t/2-d)) for x,z in k]
    K=[(-1,.86),(-.5,.90),(0,1),(.5,.90),(1,.86),(1,0),(.86,-.38),(.5,-.72),(0,-1),(-.5,-.72),(-.86,-.38),(-1,0)]
    tambal('lg',P(K),off=off,tebal=tebal,mat=mtu,H=.003,pf=pf);tambal('lg',P(K,.0016),off=off+.0005,tebal=tebal,mat=mku,H=.003,pf=pf)
    for z in(.26,-.06,-.38):
        l=.52-.16*(z<-.2);tambal('lg',P([(-l,z-.085),(l,z+.115),(l,z+.275),(-l,z+.075)]),off=off+.0011,tebal=tebal,mat=mtu,H=.003,pf=pf)
for nm,X in(('dada_kiri',.105),('dada_kanan',-.105)):
    aw={o.name for o in sc.collection.objects};perisai(X,1.303,.048,lambda x,z,o=0:peta(x,z,-1,o),.0019 if RM else .0006);namai(aw,nm)
for nm,sg in((('lengan_kiri',1),('lengan_kanan',-1)) if not RM else ()):
    f=atasan(sg);aw={o.name for o in sc.collection.objects}
    # tegak: atas perisai ke arah bahu
    perisai(0,0,.060,lambda x,z,o=0,f=f,sg=sg:f(.262-z,x*sg if True else x,o),.0008);namai(aw,nm)
aw={o.name for o in sc.collection.objects}
K=lambda w,h,r=.008:[(-w,-h+r),(-w+r,-h),(w-r,-h),(w,-h+r),(w,h-r),(w-r,h),(-w+r,h),(-w,h-r)]
zb=1.235
tambal('lg',[(x,zb+z) for x,z in K(.128,.046)],1,off=.0006,tebal=.0014,mat=mku,H=.005);tambal('lg',[(x,zb+z) for x,z in K(.1245,.0425,.007)],1,off=.0012,tebal=.0014,mat=mtu,H=.005)
teks('NAMA TIM','Poppins-Bold.ttf',.046,0,zb-.0165,1,mp_);namai(aw,'punggung')
for o in list(sc.collection.objects):
    if o.name.startswith('badan'):bpy.data.objects.remove(o)
for o in sc.collection.objects:
    if 'lapis' not in o:o['lapis']='benang' if o.name.startswith(('kc','jahitan','gigi','jalur')) else 'tetap' if o.name.startswith('pita') else 'kain'
lampu(sc);kamera(sc,z=1.125 if JK else 1.110,jarak=2.62 if JK else 2.28);sc.view_settings.view_transform='Standard';sc.view_settings.exposure=.08
bpy.ops.wm.save_as_mainfile(filepath=f'{J}.blend')
