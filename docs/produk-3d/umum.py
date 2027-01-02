import bpy,math
from mathutils import Vector as V
def gpu(sc,px,sampel):
    p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
    for d in p.devices:d.use=d.type=='OPTIX'
    sc.render.engine='CYCLES';c=sc.cycles;c.device='GPU';c.samples=sampel;c.use_adaptive_sampling=True;c.use_denoising=True;c.denoiser='OPTIX'
    sc.render.resolution_x,sc.render.resolution_y=px;sc.render.film_transparent=True
def lampu(sc):
    def area(n,pos,uk,w,warna):
        l=bpy.data.lights.new(n,'AREA');l.size=uk;l.energy=w;l.color=warna;o=bpy.data.objects.new(n,l);o.location=pos;o.rotation_euler=(V((0,0,1.12))-V(pos)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
    area('kunci',(-1.5,-1.6,2.3),.7,42,(1,.96,.9));area('isi',(1.9,-1.6,1.2),1.6,9,(.85,.92,1));area('tepi',(1.1,1.7,2.1),.8,38,(1,1,1));area('tepi2',(-1.6,1.4,1.3),.8,16,(.85,.92,1))
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.87,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.28
def kamera(sc,z=1.13,jarak=3.6,skala=.0,fokus=85):
    c=bpy.data.cameras.new('k');c.lens=fokus;o=bpy.data.objects.new('k',c);sc.collection.objects.link(o);sc.camera=o;p=bpy.data.objects.new('poros',None);p.location=(0,0,z);sc.collection.objects.link(p);o.parent=p;o.location=(0,-jarak,.12);o.rotation_euler=(math.radians(90-1.9),0,0);return p
