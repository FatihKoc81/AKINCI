import sys; from birlestir import *
W,H=int(sys.argv[1]),int(sys.argv[2]); yol=sys.argv[3]
B={'tufek':('meydan-savasi.png',0,600,450,.44,0),'makineli':('deniz-savasi.png',400,560,470,.40,0),'fuze':('kale.png',0,560,800,.80,0),'mehter':('meydan-savasi.png',0,560,455,.42,0),'tank':('kale.png',0,780,800,.44,0)}
O=[]
for n,(im,x0,w0,yh,f,t) in B.items():
    a=ham(n); h,w,_=a.shape; O.append(bitir(kat(n,arka2(im,x0,w0,yh,f,w,h,1.2,t)),f'{yol}/{n}.jpg',W,H))
S=Image.new('RGB',(len(O)*(W+5),H)); [S.paste(o,(i*(W+5),0)) for i,o in enumerate(O)]; S.save('/tmp/g/hep.jpg',quality=88)
