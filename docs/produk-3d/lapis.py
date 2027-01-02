import bpy,math,sys,os,time
from umum import *
J=sys.argv[4];LAP=['kain','benang','dada_kiri','dada_kanan','lengan_kiri','lengan_kanan','punggung']+(['tetap'] if J=='rompi' else [])
if J=='rompi':LAP=[x for x in LAP if 'lengan' not in x]
mana=sys.argv[1].split(',') if sys.argv[1]!='semua' else LAP;sudut=eval(sys.argv[2]);dr=sys.argv[3]
bpy.ops.wm.open_mainfile(filepath=f'{J}.blend');sc=bpy.context.scene;p=bpy.data.objects['poros'];t=time.time()
for lp in mana:
    gpu(sc,(900,1000),56 if lp=='kain' else 32);sc.render.use_persistent_data=True;os.makedirs(f'{dr}/{lp}',exist_ok=True)
    for o in sc.collection.objects:
        if 'lapis' not in o:continue
        a=o['lapis'];o.hide_render=not(a==lp or a=='kain');o.is_holdout=a!=lp
    for i in sudut:
        f=f'{dr}/{lp}/{i:02}.png'
        if os.path.exists(f):continue
        p.rotation_euler.z=math.radians(i*5);sc.render.filepath='//'+f;bpy.ops.render.render(write_still=True)
    print('LAPIS',lp,round(time.time()-t),flush=True)
