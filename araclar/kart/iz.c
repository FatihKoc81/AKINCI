// küçük yol izleyici: üçgen sahne + güneş + gök + duman/alev hacmi  -> ham float RGBA
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <pthread.h>
#include <stdint.h>
typedef struct{float x,y,z;}V;
#define v3(a,b,c) ((V){a,b,c})
static inline V ad(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sb(V a,V b){return v3(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V ml(V a,float s){return v3(a.x*s,a.y*s,a.z*s);} static inline V mv(V a,V b){return v3(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V cr(V a,V b){return v3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline V nm(V a){float l=sqrtf(dt(a,a));return l>0?ml(a,1/l):a;} static inline float mn(float a,float b){return a<b?a:b;} static inline float mx(float a,float b){return a>b?a:b;}
static inline V mixv(V a,V b,float t){return ad(ml(a,1-t),ml(b,t));} static inline float ss(float a,float b,float x){float t=mn(1,mx(0,(x-a)/(b-a)));return t*t*(3-2*t);}
typedef struct{V p[3],n[3],c[3];float r,m,e;}Tri; typedef struct{V a,b;int l,n;}Nd; // n>0 yaprak
static Tri*T;static int N;static int*ix;static Nd*nd;static int nn;static V*ce;
typedef struct{V c,r;float d,e;V col;float ns,sd;}Vol; static Vol vo[400];static int nv;
static V sun,suncol,zen,hor,gro;static float sunr;static V eye,U_,W_,F_;static float fv;static int WW,HH,SPP;static float*out;static float expo,volstep;
typedef struct{uint64_t s;}Rn; static inline float rf(Rn*r){r->s=r->s*6364136223846793005ULL+1442695040888963407ULL;uint32_t x=((r->s>>18)^r->s)>>27,q=r->s>>59;x=(x>>q)|(x<<((-q)&31));return (x>>8)*(1.f/16777216);}
static float hs(int x,int y,int z){uint32_t h=x*374761393u+y*668265263u+z*2147483647u*3u+z*1274126177u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777215.f;}
static float gu(V p){float fx=floorf(p.x),fy=floorf(p.y),fz=floorf(p.z);int X=fx,Y=fy,Z=fz;float x=p.x-fx,y=p.y-fy,z=p.z-fz;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 float a=hs(X,Y,Z)*(1-x)+hs(X+1,Y,Z)*x,b=hs(X,Y+1,Z)*(1-x)+hs(X+1,Y+1,Z)*x,c=hs(X,Y,Z+1)*(1-x)+hs(X+1,Y,Z+1)*x,d=hs(X,Y+1,Z+1)*(1-x)+hs(X+1,Y+1,Z+1)*x;return (a*(1-y)+b*y)*(1-z)+(c*(1-y)+d*y)*z;}
static float fbm(V p,int o){float s=0,a=.5,t=0;for(int i=0;i<o;i++){s+=a*gu(p);t+=a;p=ad(ml(p,2.03f),v3(3.1,1.7,5.3));a*=.5;}return s/t;}
static V sky(V d){float t=d.y;V c=t>0?mixv(hor,zen,powf(t,.45)):mixv(hor,gro,mn(1,-t*6));float s=dt(d,sun);if(s>0)c=ad(c,ml(suncol,.10f*powf(s,24)+.03f*powf(s,4)));return c;}
static void bb(int a,int n,V*lo,V*hi){V l=v3(1e9,1e9,1e9),h=v3(-1e9,-1e9,-1e9);for(int i=a;i<a+n;i++)for(int k=0;k<3;k++){V p=T[ix[i]].p[k];l=v3(mn(l.x,p.x),mn(l.y,p.y),mn(l.z,p.z));h=v3(mx(h.x,p.x),mx(h.y,p.y),mx(h.z,p.z));}*lo=l;*hi=h;}
#define AX(v,k) (((float*)&(v))[k])
static int kur(int a,int n){int me=nn++;V l,h;bb(a,n,&l,&h);nd[me].a=l;nd[me].b=h;if(n<=4){nd[me].l=a;nd[me].n=n;return me;}
 V cl=v3(1e9,1e9,1e9),ch=v3(-1e9,-1e9,-1e9);for(int i=a;i<a+n;i++){V p=ce[ix[i]];cl=v3(mn(cl.x,p.x),mn(cl.y,p.y),mn(cl.z,p.z));ch=v3(mx(ch.x,p.x),mx(ch.y,p.y),mx(ch.z,p.z));}
 int bk=-1,bs=0;float bc=1e30;for(int k=0;k<3;k++){float e=AX(ch,k)-AX(cl,k);if(e<1e-7)continue;int cn[16]={0};V lo[16],hi[16];for(int i=0;i<16;i++){lo[i]=v3(1e9,1e9,1e9);hi[i]=v3(-1e9,-1e9,-1e9);}
  for(int i=a;i<a+n;i++){int q=(AX(ce[ix[i]],k)-AX(cl,k))/e*15.999f;cn[q]++;for(int j=0;j<3;j++){V p=T[ix[i]].p[j];lo[q]=v3(mn(lo[q].x,p.x),mn(lo[q].y,p.y),mn(lo[q].z,p.z));hi[q]=v3(mx(hi[q].x,p.x),mx(hi[q].y,p.y),mx(hi[q].z,p.z));}}
  float ar[16];int cr_[16];V L=v3(1e9,1e9,1e9),H=v3(-1e9,-1e9,-1e9);int c=0;for(int i=15;i>0;i--){L=v3(mn(L.x,lo[i].x),mn(L.y,lo[i].y),mn(L.z,lo[i].z));H=v3(mx(H.x,hi[i].x),mx(H.y,hi[i].y),mx(H.z,hi[i].z));c+=cn[i];V d=sb(H,L);ar[i]=c?d.x*d.y+d.y*d.z+d.z*d.x:0;cr_[i]=c;}
  L=v3(1e9,1e9,1e9);H=v3(-1e9,-1e9,-1e9);c=0;for(int i=0;i<15;i++){L=v3(mn(L.x,lo[i].x),mn(L.y,lo[i].y),mn(L.z,lo[i].z));H=v3(mx(H.x,hi[i].x),mx(H.y,hi[i].y),mx(H.z,hi[i].z));c+=cn[i];if(!c||!cr_[i+1])continue;V d=sb(H,L);float s=(d.x*d.y+d.y*d.z+d.z*d.x)*c+ar[i+1]*cr_[i+1];if(s<bc){bc=s;bk=k;bs=i;}}}
 int m;if(bk<0)m=a+n/2;else{float e=AX(ch,bk)-AX(cl,bk);m=a;for(int i=a;i<a+n;i++){int q=(AX(ce[ix[i]],bk)-AX(cl,bk))/e*15.999f;if(q<=bs){int t=ix[i];ix[i]=ix[m];ix[m]=t;m++;}}if(m==a||m==a+n)m=a+n/2;}
 kur(a,m-a);int r=kur(m,a+n-m);nd[me].l=r;nd[me].n=0;return me;}
typedef struct{float t,u,v;int i;}H_;
static int izle(V o,V d,float tm,H_*h,int any){V iv=v3(1/(fabsf(d.x)<1e-9?1e-9:d.x),1/(fabsf(d.y)<1e-9?1e-9:d.y),1/(fabsf(d.z)<1e-9?1e-9:d.z));int st[64],sp=0;st[sp++]=0;h->t=tm;h->i=-1;
 while(sp){int k=st[--sp];Nd*q=&nd[k];float x0=(q->a.x-o.x)*iv.x,x1=(q->b.x-o.x)*iv.x,y0=(q->a.y-o.y)*iv.y,y1=(q->b.y-o.y)*iv.y,z0=(q->a.z-o.z)*iv.z,z1=(q->b.z-o.z)*iv.z;
  float a=mx(mx(mn(x0,x1),mn(y0,y1)),mn(z0,z1)),b=mn(mn(mx(x0,x1),mx(y0,y1)),mx(z0,z1));if(b<0||a>b||a>h->t)continue;
  if(q->n){for(int i=q->l;i<q->l+q->n;i++){Tri*t=&T[ix[i]];V e1=sb(t->p[1],t->p[0]),e2=sb(t->p[2],t->p[0]),p=cr(d,e2);float dd=dt(e1,p);if(fabsf(dd)<1e-12)continue;float id=1/dd;V s=sb(o,t->p[0]);float u=dt(s,p)*id;if(u<0||u>1)continue;V r=cr(s,e1);float v=dt(d,r)*id;if(v<0||u+v>1)continue;float tt=dt(e2,r)*id;if(tt>1e-4f&&tt<h->t){h->t=tt;h->u=u;h->v=v;h->i=ix[i];if(any)return 1;}}}
  else{ // yakın çocuk önce
   int l=k+1,r=q->l;V cl=ad(nd[l].a,nd[l].b),crr=ad(nd[r].a,nd[r].b);if(dt(sb(cl,crr),d)>0){st[sp++]=l;st[sp++]=r;}else{st[sp++]=r;st[sp++]=l;}}}
 return h->i>=0;}
static float yog(V p,float*em,V*col){float s=0;*em=0;V c=v3(0,0,0);for(int i=0;i<nv;i++){V q=sb(p,vo[i].c);q=v3(q.x/vo[i].r.x,q.y/vo[i].r.y,q.z/vo[i].r.z);float r=dt(q,q);if(r>1.4f)continue;r=sqrtf(r);V np=ad(ml(p,vo[i].ns),v3(vo[i].sd,vo[i].sd*.7f,0));float n=fbm(np,5);float d=ss(1.0f,.35f,r+(n-.5f)*1.7f)*vo[i].d;if(d<=0)continue;s+=d;*em+=d*vo[i].e*ss(.3f,.75f,n+.45f*(1-r));c=ad(c,ml(vo[i].col,d));}if(s>0)*col=ml(c,1/s);return s;}
static void vkes(V o,V d,float*a,float*b){float A=1e9,B=-1;for(int i=0;i<nv;i++){V oc=sb(o,vo[i].c);float R=1.18f*mx(vo[i].r.x,mx(vo[i].r.y,vo[i].r.z));float bb_=dt(oc,d),c=dt(oc,oc)-R*R,D=bb_*bb_-c;if(D<0)continue;D=sqrtf(D);if(-bb_+D<0)continue;A=mn(A,mx(0,-bb_-D));B=mx(B,-bb_+D);}*a=A;*b=B;}
static float gol(V p){float a,b;vkes(p,sun,&a,&b);if(b<=0)return 1;float od=0,L=b-a,st=L/7;V c;float e;for(int i=0;i<7;i++)od+=yog(ad(p,ml(sun,a+(i+.5f)*st)),&e,&c)*st;return expf(-od);}
static V alevrenk(float e){return v3(e*1.0f,e*e*.32f/(1+e*.25f)+e*.22f,e*e*.05f/(1+e*.3f)+e*.03f);}
static void onb(V n,V*a,V*b){*a=nm(fabsf(n.x)>.7f?cr(n,v3(0,1,0)):cr(n,v3(1,0,0)));*b=cr(n,*a);}
static V yolla(V o,V d,Rn*r,float*al,float*dep){V L=v3(0,0,0),th=v3(1,1,1);*al=1;for(int b=0;b<4;b++){H_ h;if(!izle(o,d,1e9,&h,0)){if(b==0){*al=0;*dep=1e9;return L;}V s=sky(d);L=ad(L,mv(th,s));break;}if(b==0)*dep=h.t;
  Tri*t=&T[h.i];float w=1-h.u-h.v;V p=ad(o,ml(d,h.t)),n=nm(ad(ad(ml(t->n[0],w),ml(t->n[1],h.u)),ml(t->n[2],h.v))),g=nm(cr(sb(t->p[1],t->p[0]),sb(t->p[2],t->p[0])));V c=ad(ad(ml(t->c[0],w),ml(t->c[1],h.u)),ml(t->c[2],h.v));
  if(dt(g,d)>0)g=ml(g,-1);if(dt(n,g)<0)n=ml(n,-1);
  float ro=t->r,me=t->m; if(t->e>0){L=ad(L,mv(th,ml(c,t->e)));if(b==0||1)break;}
  if(ro<1.5f){ // yüzey: kir, çizik, dokuma
   float a=fbm(ml(p,3.1f),4),q=fbm(ml(p,23.f),3),k=gu(ml(p,120.f));if(me>.3f){c=ml(c,.62f+.55f*a);ro=mn(1,ro*(.7f+.9f*q));if(q>.62f){c=mixv(c,v3(.16,.10,.06),(q-.62f)*1.6f);me*=.7f;}}else c=ml(c,(.66f+.4f*a+.18f*q)*(.86f+.28f*k));
   V bu=v3(gu(ml(p,60.f))-.5f,gu(ml(ad(p,v3(9,3,1)),60.f))-.5f,gu(ml(ad(p,v3(2,7,5)),60.f))-.5f);n=nm(ad(n,ml(bu,me>.3f?.10f:.30f)));if(dt(n,g)<.02f)n=nm(ad(n,ml(g,.1f)));}
  else ro=1;
  V po=ad(p,ml(g,2e-3f));V vv=ml(d,-1);float nv_=mx(.02f,dt(n,vv));V f0=mixv(v3(.04,.04,.04),c,me);
  // güneş
  {V a_,b_;onb(sun,&a_,&b_);float r1=sqrtf(rf(r))*sunr,r2=6.2831853f*rf(r);V l=nm(ad(sun,ad(ml(a_,r1*cosf(r2)),ml(b_,r1*sinf(r2)))));float nl=dt(n,l);if(nl>0&&dt(g,l)>0){H_ z;if(!izle(po,l,1e9,&z,1)){float vs=nv?gol(po):1;V hh=nm(ad(l,vv));float al_=mx(.04f,ro*ro),nh=mx(0,dt(n,hh)),dd=nh*nh*(al_*al_-1)+1,D=al_*al_/(3.14159f*dd*dd),k=al_/2,G=1/((nl*(1-k)+k)*(nv_*(1-k)+k)*4),fr=powf(1-mx(0,dt(hh,vv)),5);V F=ad(f0,ml(sb(v3(1,1,1),f0),fr*(1-ro*.7f)));V df=ml(c,(1-me)/3.14159f);L=ad(L,mv(th,mv(ml(suncol,nl*vs),ad(df,ml(F,mn(D*G,30))))));}}}
  // alev ışığı
  for(int i=0;i<nv;i++)if(vo[i].e>0){V q=sb(vo[i].c,po);float D2=dt(q,q);if(D2>400||rf(r)>.35f)continue;V l=ml(q,1/sqrtf(D2));float nl=dt(n,l);if(nl<=0)continue;float R=vo[i].r.x;H_ z;if(izle(po,l,mx(.01f,sqrtf(D2)-R*.8f),&z,1))continue;V lc=ml(alevrenk(vo[i].e*.55f),R*R*1.1f/(D2+R*R)/.35f*nl);L=ad(L,mv(th,mv(lc,ad(ml(c,1-me*.6f),ml(f0,.3f)))));}
  float ps=me>.5f?.85f:.12f+.25f*(1-ro);if(rf(r)<ps){float al_=mx(.03f,ro*ro),x=rf(r),y=6.2831853f*rf(r),ct=sqrtf((1-x)/(1+(al_*al_-1)*x)),st=sqrtf(mx(0,1-ct*ct));V a_,b_;onb(n,&a_,&b_);V hh=ad(ad(ml(a_,st*cosf(y)),ml(b_,st*sinf(y))),ml(n,ct));V l=sb(d,ml(hh,2*dt(d,hh)));if(dt(l,g)<=0)break;float fr=powf(1-mx(0,dt(hh,vv)),5);V F=ad(f0,ml(sb(v3(1,1,1),f0),fr*(1-ro*.7f)));th=ml(mv(th,F),1/ps);d=nm(l);}
  else{float x=rf(r),y=6.2831853f*rf(r),q=sqrtf(x);V a_,b_;onb(n,&a_,&b_);d=nm(ad(ad(ml(a_,q*cosf(y)),ml(b_,q*sinf(y))),ml(n,sqrtf(1-x))));th=ml(mv(th,ml(c,1-me)),1/(1-ps));if(dt(d,g)<=0)break;}
  o=po;float mm=mx(th.x,mx(th.y,th.z));if(mm<.02f)break;if(b>1){float pp=mn(.95f,mm);if(rf(r)>pp)break;th=ml(th,1/pp);}}
 float m=mx(L.x,mx(L.y,L.z));if(m>12)L=ml(L,12/m);return L;}
static int satir=0;static pthread_mutex_t mt=PTHREAD_MUTEX_INITIALIZER;
static void*isci(void*z){for(;;){pthread_mutex_lock(&mt);int y=satir++;pthread_mutex_unlock(&mt);if(y>=HH)return 0;Rn r={y*7919ull+12345};rf(&r);for(int x=0;x<WW;x++){V s=v3(0,0,0);float A=0,dmin=0;V vs=v3(0,0,0);float va=0;int VS=nv?mx(4,SPP/8):0;
  for(int i=0;i<SPP;i++){float px=((x+rf(&r))/WW*2-1)*fv*WW/HH,py=-((y+rf(&r))/HH*2-1)*fv;V d=nm(ad(F_,ad(ml(U_,px),ml(W_,py))));float a,D=1e9;V c=yolla(eye,d,&r,&a,&D);
   if(nv&&i<VS){float t0,t1;vkes(eye,d,&t0,&t1);t1=mn(t1,D);V vl=v3(0,0,0);float tr=1;if(t1>t0){float st=volstep,t=t0+rf(&r)*st;for(;t<t1&&tr>.01f;t+=st){float e;V co;V p=ad(eye,ml(d,t));float q=yog(p,&e,&co);if(q<=0)continue;float ab=1-expf(-q*st);V li=ad(ml(suncol,.30f*gol(p)),ml(ad(zen,hor),.42f));V k=ad(mv(co,li),alevrenk(e/mx(q,1e-3f)));vl=ad(vl,ml(k,tr*ab));tr*=1-ab;}}vs=ad(vs,vl);va+=1-tr;}
   s=ad(s,ml(c,1));A+=a;}
  s=ml(s,1.f/SPP);A/=SPP;if(VS){vs=ml(vs,1.f/VS);va/=VS;s=ad(ml(s,1-va),vs);A=1-(1-A)*(1-va);}
  float*o=out+4*(y*WW+x);o[0]=s.x*expo;o[1]=s.y*expo;o[2]=s.z*expo;o[3]=A;}}}
int main(int c,char**a){FILE*f=fopen(a[1],"rb");int h[2];fread(h,4,2,f);N=h[0];nv=h[1];T=malloc(sizeof(Tri)*N);fread(T,sizeof(Tri),N,f);fread(vo,sizeof(Vol),nv,f);float P[40];fread(P,4,40,f);fclose(f);
 WW=P[0];HH=P[1];SPP=P[2];eye=v3(P[3],P[4],P[5]);V to=v3(P[6],P[7],P[8]);fv=tanf(P[9]*3.14159265f/360);sun=nm(v3(P[10],P[11],P[12]));suncol=v3(P[13],P[14],P[15]);sunr=P[16];zen=v3(P[17],P[18],P[19]);hor=v3(P[20],P[21],P[22]);gro=v3(P[23],P[24],P[25]);expo=P[26];volstep=P[27];
 F_=nm(sb(to,eye));U_=nm(cr(F_,v3(0,1,0)));W_=cr(U_,F_);
 ix=malloc(4*N);ce=malloc(sizeof(V)*N);for(int i=0;i<N;i++){ix[i]=i;ce[i]=ml(ad(ad(T[i].p[0],T[i].p[1]),T[i].p[2]),1/3.f);}nd=malloc(sizeof(Nd)*2*N);kur(0,N);
 out=calloc(WW*HH*4,4);pthread_t th[8];for(int i=0;i<4;i++)pthread_create(&th[i],0,isci,0);for(int i=0;i<4;i++)pthread_join(th[i],0);
 f=fopen(a[2],"wb");fwrite(out,16,WW*HH,f);fclose(f);fprintf(stderr,"%d ucgen\n",N);return 0;}
