import sys,json
import numpy as np
from PIL import Image, ImageFilter
CANVA='/mnt/project-files/turk-oyunu-3/gorseller/canva/'
def ham(ad):
    k=json.load(open(f'/tmp/{ad}.json')); a=np.fromfile(f'/tmp/{ad}.ham',np.float32).reshape(int(k['h']),int(k['w']),4); return a
def ton(x):
    x=np.maximum(x,0); y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return np.clip(y,0,1)**(1/2.2)
def arka(ad,kutu,w,h,bulanik=0,kaz=1.0):
    im=Image.open(CANVA+ad).convert('RGB').crop(kutu).resize((w,h),Image.LANCZOS)
    if bulanik: im=im.filter(ImageFilter.GaussianBlur(bulanik))
    return np.asarray(im).astype(np.float32)/255*kaz
def bitir(rgb,cik,W=360,H=480,vin=.45,doy=1.08,kon=1.08,sicak=(1.03,1.0,.94),keskin=60):
    h,w,_=rgb.shape; g=rgb.mean(2,keepdims=True); rgb=g+(rgb-g)*doy; rgb=(rgb-.45)*kon+.45; rgb=rgb*np.array(sicak)
    yy,xx=np.mgrid[0:h,0:w]; r=np.hypot((xx/w-.5)*1.15,(yy/h-.46)); rgb=rgb*(1-vin*np.clip((r-.36)/.42,0,1)**1.6)[...,None]
    rs=np.random.RandomState(3); rgb=rgb+rs.normal(0,.012,(h,w,1))
    im=Image.fromarray((np.clip(rgb,0,1)*255).astype(np.uint8)).resize((W,H),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.1,keskin,2)); im.save(cik,quality=86,optimize=True); return im
def arka2(ad,x0,w0,yh,f,w,h,bulanik=1.2,ters=False):
    k=w/w0; top=yh-f*h/k; im=Image.open(CANVA+ad).convert('RGB').crop((x0,int(top),x0+w0,int(top+h/k)))
    im=im.resize((w,h),Image.LANCZOS).filter(ImageFilter.GaussianBlur(bulanik))
    if ters: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    return np.asarray(im).astype(np.float32)/255
def kat(ad,b):
    a=ham(ad); A=a[...,3:4]; return ton(a[...,:3]/np.maximum(A,1e-3))*A+b*(1-A)
