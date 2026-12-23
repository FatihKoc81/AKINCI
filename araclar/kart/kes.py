import sys,math
from birlestir import *
from PIL import ImageDraw
rs=np.random.RandomState(11); W,H=360,480
Ks=Image.open(CANVA+'kusatma.png').convert('RGB'); Me=Image.open(CANVA+'meydan-savasi.png').convert('RGB')
def c(im,x,y,w,o=2): h=int(w*4/3); return im.crop((int(x),int(y),int(x+w),int(y+h))).resize((W*o,H*o),Image.LANCZOS)
def yaz(im,ad,**k): return bitir(np.asarray(im).astype(np.float32)/255,ad,W,H,vin=.38,doy=1.06,kon=1.06,sicak=(1.02,1,.97),keskin=45,**k)
yol=sys.argv[1]; O=[]
O.append(yaz(c(Ks,752,1668,352),f'{yol}/g_top.jpg'))
O.append(yaz(c(Ks,1136,762,396),f'{yol}/g_mancinik.jpg'))
O.append(yaz(c(Ks,18,1062,330),f'{yol}/g_sancak.jpg'))
O.append(yaz(c(Me,455,430,320),f'{yol}/u_deli.jpg'))
O.append(yaz(c(Ks,1196,1236,336),f'{yol}/u_boru.jpg'))
# ok yağmuru: okçu safı + gökte giden oklar
o=3; im=c(Me,0,300,430,o); w,h=im.size
kat_=Image.new('RGBA',(w,h),(0,0,0,0))
for i in range(46):
    t=rs.uniform(0,1); x=t*w*1.15-.1*w+rs.normal(0,40); y=h*(.40-.62*t+.42*t*t)+rs.normal(0,.09)*h; der=rs.uniform(.35,1)**1.3
    if y>h*(.40-.12*t): continue
    a=math.atan2(-.62+.84*t,1.0)*.95; L=der*250; dx,dy=math.cos(a),math.sin(a); nx,ny=-dy,dx
    lay=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(lay); k=max(2,der*7.5); al=int(150+100*der)
    d.line([(x-dx*L*.5,y-dy*L*.5),(x+dx*L*.42,y+dy*L*.42)],fill=(74,48,26,al),width=int(k)); d.line([(x-dx*L*.5+nx*-k*.3,y-dy*L*.5-abs(ny)*k*.3),(x+dx*L*.42,y+dy*L*.42-k*.3)],fill=(190,140,86,al),width=max(1,int(k*.4)))
    tx,ty=x+dx*L*.5,y+dy*L*.5; bx,by=x+dx*L*.38,y+dy*L*.38; d.polygon([(tx,ty),(bx+nx*k*1.1,by+ny*k*1.1),(bx-nx*k*1.1,by-ny*k*1.1)],fill=(196,200,204,al))
    for s in (-1,1):
        p0=(x-dx*L*.5,y-dy*L*.5); p1=(x-dx*L*.40,y-dy*L*.40); d.polygon([p0,(p0[0]+nx*s*k*1.3-dx*k,p0[1]+ny*s*k*1.3-dy*k),(p1[0]+nx*s*k*1.1-dx*k*1.5,p1[1]+ny*s*k*1.1-dy*k*1.5),p1],fill=(206,190,164,al))
    if der<.5: lay=lay.filter(ImageFilter.GaussianBlur(1.6))
    kat_=Image.alpha_composite(kat_,lay)
im=Image.alpha_composite(im.convert('RGBA'),kat_).convert('RGB'); O.append(yaz(im,f'{yol}/g_ok.jpg'))
# kanat süslerini gökyüzüyle doldur
def doldur(ad,cokgen,kaynak,cik,yum=4):
    im=Image.open('/home/claude/akinci/www/img/'+ad).convert('RGB'); a=np.asarray(im).astype(np.float32); m=Image.new('L',im.size,0); d=ImageDraw.Draw(m)
    for p in cokgen: d.polygon(p,fill=255)
    M=np.asarray(m)>0; b=a.copy(); b[M]=a[~M].mean(0)
    for n in (64,32,16,8,4,2,1)*1:
        for _ in range(140):
            q=(np.roll(b,n,0)+np.roll(b,-n,0)+np.roll(b,n,1)+np.roll(b,-n,1))/4
            b[M]=q[M]
    # doku: kaynak bölgenin ince ayrıntısı
    x,y,ww,hh=kaynak; s=im.crop((x,y,x+ww,y+hh)); s=np.asarray(s.resize((ww,hh))).astype(np.float32); al=np.asarray(Image.fromarray(s.astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))).astype(np.float32); ince=s-al; kare=np.concatenate([ince,ince[:,::-1]],1); kare=np.concatenate([kare,kare[::-1]],0); H_,W_,_=a.shape; T=np.tile(kare,(H_//kare.shape[0]+1,W_//kare.shape[1]+1,1))[:H_,:W_]
    ma=np.asarray(m.filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)[...,None]/255; r=a*(1-ma)+(b+T*.9)*ma
    Image.fromarray(np.clip(r,0,255).astype(np.uint8)).save(cik,quality=90); return Image.open(cik).resize((W,H))
O.append(doldur('p_mihal.jpg',[[(0,48),(20,20),(60,60),(88,84),(92,100),(88,128),(96,140),(92,160),(72,176),(40,160),(10,120),(0,90)],[(183,20),(200,18),(212,50),(217,100),(214,132),(205,104),(196,82),(186,70),(180,50)]],(228,60,70,70),f'{yol}/p_mihal.jpg'))
S=Image.new('RGB',(len(O)*(W+5),H)); [S.paste(x,(i*(W+5),0)) for i,x in enumerate(O)]; S.save('/tmp/g/kes2.jpg',quality=88)
