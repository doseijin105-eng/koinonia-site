import cv2,numpy as np,glob,os
from scipy import ndimage as nd
J='/home/claude/koinonia-site/jonah/';S=J+'assets/';A=J+'assets_seinen/'
def hexc(h):h=h.lstrip('#');return np.array([int(h[i:i+2],16) for i in(4,2,0)],np.float32)/255
def load(n):return cv2.imread(S+n+'.webp',-1)
def save(n,i,q=90):cv2.imwrite(A+n+'.webp',i,[cv2.IMWRITE_WEBP_QUALITY,q])
def fill(rgb,a):
    m=a<200;i=nd.distance_transform_edt(m,return_distances=False,return_indices=True);return rgb[i[0],i[1]]
def relight(im,shadow='#16264a',light='#ffe2b4',rim='#8fe6ff',lx=-.7,ly=-.7,amb=.62,sat=1.12,line=5.0,rimw=4.5,gain=1.0,rimk=.85,flat=.22):
    h,w=im.shape[:2];k=h/300
    im=cv2.copyMakeBorder(im,8,8,8,8,cv2.BORDER_CONSTANT,value=(0,0,0,0))
    a=im[...,3];rgb=fill(im[...,:3],a)
    f=cv2.edgePreservingFilter(rgb,flags=1,sigma_s=14,sigma_r=flat).astype(np.float32)/255
    L=cv2.cvtColor(rgb,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    ln=np.clip((cv2.GaussianBlur(L,(0,0),2.4*max(k,.7))-L)*line,0,1)[...,None]
    g=f.mean(2,keepdims=True);f=np.clip(g+(f-g)*sat,0,1)
    f=np.clip(f*f*(3-2*f)*.6+f*.4,0,1)
    d=nd.distance_transform_edt(a>128).astype(np.float32);D=cv2.GaussianBlur(np.minimum(d,26*k),(0,0),6*k)
    gy,gx=np.gradient(D);n=np.sqrt(gx*gx+gy*gy)+1e-3;nx,ny=-gx/n,-gy/n;str_=np.clip(n*1.6,0,1)
    dirl=(nx*lx+ny*ly)*str_
    y=np.linspace(0,1,f.shape[0],dtype=np.float32)[:,None]
    sh=np.clip(.62+dirl*.55-.16*y,0,1);sh=np.where(sh>.55,.75+.25*(sh-.55)/.45,.35+.4*np.clip(sh/.55,0,1)**1.5)
    sh=cv2.GaussianBlur(sh.astype(np.float32),(0,0),1.2)[...,None]
    c=f*(hexc(shadow)*(1-sh)*1.5+hexc(light)*sh)*(amb+.55)*gain
    c=c*(1-ln*.72)
    r=np.clip(1-(d-1)/(rimw*k),0,1)*np.clip(dirl*1.5,0,1);c=c+(r[...,None]**1.2)*hexc(rim)*rimk
    ol=np.clip(1-(d-.6)/(1.6*k),0,1)[...,None]*np.clip(1-dirl[...,None]*2,0,1);c=c*(1-ol*.75)+hexc('#07111c')*ol*.75
    o=np.dstack([np.clip(c*255,0,255).astype(np.uint8),a]);return o[8:-8,8:-8]
storm=dict(shadow='#1a2f52',light='#cfe0ea',rim='#ffe0a0',lx=.55,ly=-.85,amb=.62,sat=1.0)
dusk=dict(shadow='#2a2350',light='#ffd3a0',rim='#ffb468',lx=-.8,ly=-.5,amb=.66,sat=1.08)
if __name__=='__main__':
    save('ship',relight(load('ship'),**{**storm,'line':6,'rimw':3,'amb':.56,'flat':.18}),92)
    for n in('crate_box','crate_barrel','crate_jar'):save(n,relight(load(n),**{**storm,'rimw':7,'amb':.72}))
    for n in('sailor1_pull','sailor1_stand','sailor2_pull','sailor2_stand'):save(n,relight(load(n),**{**storm,'amb':.7}))
    for f in glob.glob(S+'ppl_*.webp')+[S+x+'.webp' for x in('king_cross','king_kneel','cow','cow_sack','sheep','sheep_sack')]:
        n=os.path.basename(f)[:-5];save(n,relight(load(n),**dusk))
    save('palace',relight(load('palace'),**{**dusk,'line':7,'rimw':3,'amb':.5,'flat':.15}),92)
    for i in range(1,5):
        o=relight(load(f'house_{i}'),**{**dusk,'lx':0,'ly':0,'amb':.36,'line':7,'rimw':5,'rimk':0,'flat':.3});w=o.shape[1]
        x=np.arange(w)/w;sd=.86+.24*np.exp(-(x/.10)**2)-.36*np.clip((x-.70)/.30,0,1);o[...,:3]=np.clip(o[...,:3]*sd[None,:,None],0,255);save(f'house_{i}',o)
    o=load('jonah_sleep');hsv=cv2.cvtColor(o[...,:3],cv2.COLOR_BGR2HSV);red=((hsv[...,0]<8)|(hsv[...,0]>172))&(hsv[...,1]>120);o[...,:3][red]=(o[...,:3][red]*.35).astype(np.uint8);save('jonah_sleep',relight(o,shadow='#1c2850',light='#ffdca6',rim='#ffcf80',amb=.6))
    # 遠くの町:青い影と、灯りのともる窓
    t=load('town_far');L=cv2.cvtColor(t[...,:3],cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    c=(hexc('#2b2a55')*(1-L[...,None])+hexc('#7a5a80')*L[...,None])*255
    rs=np.random.RandomState(4);A_=t[...,3];h,w=L.shape
    for _ in range(150):
        x,y=rs.randint(4,w-6),rs.randint(20,h-8)
        if A_[y-6,x]>200:cv2.rectangle(c,(x,y),(x+2,y+4),(110,200,255),-1)
    save('town_far',np.dstack([np.clip(c,0,255).astype(np.uint8),A_]))
    # 空
    s=load('sky_storm')[...,:3];s=cv2.resize(s,(1280,724),interpolation=cv2.INTER_CUBIC);f=cv2.edgePreservingFilter(s,flags=1,sigma_s=22,sigma_r=.2).astype(np.float32)/255
    L=f.mean(2);B=cv2.GaussianBlur(L,(0,0),30);L2=np.clip(.40+(L-B)*2.6+(B-.5)*.7,0,1)[...,None]
    c=np.where(L2<.5,hexc('#050d18')*(1-L2*2)+hexc('#24465e')*L2*2,hexc('#24465e')*(2-L2*2)+hexc('#b9d6d8')*(L2*2-1))
    y,x=np.mgrid[0:724,0:1280].astype(np.float32);gl=np.exp(-(((x-840)/230)**2+((y-120)/110)**2))[...,None]
    c=c+gl*(.25+L2)*hexc('#d8a24a')*.75;cv2.imwrite(A+'sky_storm.webp',np.clip(c*255,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
    s=load('sky_calm')[...,:3];s=cv2.resize(s,(1280,724),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255;L=s.mean(2);dL=(L-cv2.GaussianBlur(L,(0,0),45))[...,None]
    v=np.linspace(0,1,724)[:,None,None];st=[(0,'#122746'),(.35,'#2f5f7c'),(.62,'#d08a5c'),(.775,'#ffd48a'),(.79,'#54808f'),(1,'#1f4558')]
    c=np.zeros((724,1,3),np.float32)
    for (p,a),(q,b) in zip(st,st[1:]):
        m=((v>=p)&(v<=q));k=(v-p)/(q-p);c=np.where(m,hexc(a)*(1-k)+hexc(b)*k,c)
    c=np.repeat(c,1280,1)+dL*1.5;cv2.imwrite(A+'sky_calm.webp',np.clip(c*255,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])

    # お話の絵(560x630)
    I=J+'img_seinen/';W=lambda n,i:cv2.imwrite(I+n+'.webp',np.clip(i,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
    def pic(n,**k):
        i=cv2.imread(J+f'img/{n}.webp');q=np.dstack([i,np.full(i.shape[:2],255,np.uint8)]);r=relight(q,lx=0,ly=0,rimk=0,line=6,flat=.16,**k)[...,:3].astype(np.float32)
        y,x=np.mgrid[0:r.shape[0],0:r.shape[1]];v=1-.6*((x/r.shape[1]-.5)**2+(y/r.shape[0]-.5)**2)*1.7;return cv2.resize(r*v[...,None],(560,630))
    W('s2',pic('s2',shadow='#0d1c33',light='#b9d0dc',amb=.62,sat=.8));W('s7',pic('s7',shadow='#2a2146',light='#ffcf98',amb=.74,sat=1.05))
    def over(b,sp,h,cx,by):
        q=cv2.resize(sp,(round(sp.shape[1]*h/sp.shape[0]),h),interpolation=cv2.INTER_AREA);x0=cx-q.shape[1]//2;y0=by-h
        X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(560,x0+q.shape[1]),min(630,by);c=q[Y0-y0:Y1-y0,X0-x0:X1-x0];a=c[...,3:]/255.;b[Y0:Y1,X0:X1]=b[Y0:Y1,X0:X1]*(1-a)+c[...,:3]*a
    def glow(b,cx,cy,r,col,k):
        y,x=np.mgrid[0:630,0:560];b+=np.exp(-((x-cx)**2+(y-cy)**2)/(2*r*r))[...,None]*hexc(col)*255*k
    def city(blur=0):
        y=np.linspace(0,1,630);st=[(0,'#0f1536'),(.3,'#46376a'),(.55,'#c86f58'),(.66,'#ffbe78'),(1,'#ffbe78')]
        c=np.stack([np.interp(y,[p for p,_ in st],[hexc(h)[k]*255 for _,h in st]) for k in range(3)],-1)[:,None].repeat(560,1).astype(np.float32)
        rs=np.random.RandomState(2)
        for _ in range(70):cv2.circle(c,(rs.randint(560),rs.randint(230)),1,(210,230,250),-1)
        glow(c,440,90,34,'#ffe2ae',.35);cv2.circle(c,(440,90),21,(216,240,255),-1,cv2.LINE_AA)
        t=cv2.imread(A+'town_far.webp',-1);over(c,t[:,80:640],140,280,440)
        over(c,cv2.imread(A+'palace.webp',-1),330,280,476);c[472:]=np.linspace(1,.35,158)[:,None,None]*hexc('#5a4557')*255
        for x in(70,490):
            glow(c,x,440,46,'#ff9a48',.75);cv2.line(c,(x,446),(x,500),(26,16,20),6,cv2.LINE_AA);cv2.ellipse(c,(x,434),(7,15),0,0,360,(90,190,255),-1,cv2.LINE_AA);cv2.ellipse(c,(x,438),(3,8),0,0,360,(200,242,255),-1,cv2.LINE_AA)
        glow(c,280,440,40,'#ff9a48',.35)
        return cv2.GaussianBlur(c,(0,0),blur) if blur else c
    P=lambda n:relight(cv2.imread(f'/home/claude/mihon/{n}.png',-1),shadow='#232552',light='#ffe3c0',rim='#ffb468',lx=-.8,ly=-.4,amb=.66,sat=1.08,line=2.0,rimw=2.6,flat=.08)
    c=city();over(c,P('shout2'),430,280,612);W('s6',c)
    c=city(1.8);over(c,P('jonah_stand'),470,400,622);W('s8',c)
    for n,k,h in(('stand','jonah_stand',360),('happy','jonah_stand',360),('shout','shout2',360),('up','shout2',360),('kneel','jonah_kneel',360)):
        o=P(k);save('jonah_'+n,cv2.resize(o,(round(o.shape[1]*h/o.shape[0]),h),interpolation=cv2.INTER_AREA),92)
