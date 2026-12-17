from pathlib import Path
import numpy as np,subprocess
from scipy.ndimage import gaussian_filter
rng=np.random.default_rng(108)
n=1024
def field(s,vertical=1):
 t=gaussian_filter(rng.standard_normal((n,n)).astype('f'),(s*vertical,s),mode='wrap')
 return t/t.std()
def save(a,kind):
 b=np.clip(a*255,0,255).astype('uint8')
 for sz in (512,1024):
  f='public/crossing/night/'+kind+('-lite' if sz==512 else '')+'.webp'
  subprocess.run(['node','-e',"require('sharp')(require('fs').readFileSync(0),{raw:{width:1024,height:1024,channels:3}}).resize(+process.argv[1]).webp({quality:85}).toFile(process.argv[2])",str(sz),f],input=b.tobytes(),check=True)
large=field(34);lines=field(4,4); bruise=field(10,1.8)
vein=np.exp(-((field(13,2)+.18*lines+.04*field(2))*9)**2)
scar=field(1.35,5);detail=field(.38)
s=.75+.086*large+.075*lines+.052*bruise+.044*scar+.042*detail-.21*vein
save(np.stack([s+.04*bruise,s-.023*large-.031*vein,s+.012*lines],axis=-1),'dermis')
h=lines*1.1+scar*.4+.13*detail-.29*vein
dy,dx=np.gradient(h)
save(.5+.5*np.stack([-dx,dy,np.ones_like(h)],axis=-1)/np.sqrt(1+dx*dx+dy*dy)[:,:,None],'grain')
save(np.stack([.93+.055*lines-.24*vein,.56+.089*large-.083*lines-.034*detail-.24*vein,.04+0*s],axis=-1),'pores')