# Memotong, mengecilkan, dan menamai hasil render untuk public/putar/<jenis>
import json,os,sys
from concurrent.futures import ThreadPoolExecutor as E
from PIL import Image
asal,tuju=sys.argv[1:3];letak={}
def satu(a):
    lp,i=a;im=Image.open(f'{asal}/{lp}/{i:02}.png').convert('RGBA');os.makedirs(f'{tuju}/{lp}',exist_ok=True);f=f'{tuju}/{lp}/{i}.webp'
    if lp in('kain','benang'):
        al=im.getchannel('A');al=al.point(lambda v:0 if v<14 else v);l=im.convert('L').point(lambda v:round(255*(1-(1-v/255)**1.3)));im=Image.merge('RGBA',(l,l,l,al));im.save(f,quality=74 if lp=='kain' else 35,alpha_quality=80 if lp=='kain' else 25,method=6);return
    b=im.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox()
    if not b or (b[2]-b[0])*(b[3]-b[1])<60:return
    b=(max(0,b[0]-1),max(0,b[1]-1),min(900,b[2]+1),min(1000,b[3]+1));im.crop(b).save(f,quality=60 if lp=='tetap' else 82,alpha_quality=45 if lp=='tetap' else 85,method=6);letak.setdefault(lp,{})[i]=[b[0],b[1],b[2]-b[0],b[3]-b[1]]
k=[(lp,i) for lp in('kain','benang','dada_kiri','dada_kanan','lengan_kiri','lengan_kanan','punggung','tetap') for i in range(72) if os.path.exists(f'{asal}/{lp}/{i:02}.png')]
with E(8) as e:list(e.map(satu,k))
json.dump({a:dict(sorted(b.items())) for a,b in letak.items()},open(f'{tuju}/letak.json','w'),separators=(',',':'))
