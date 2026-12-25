"""ヨナ青年版:ニネベの町の人・壁・宮殿・お話の絵(s6・s7・s8)を、Gemini の元の絵から切り出す。
使い方: リポジトリの上で  python3 tools/jonah-art/nineveh.py <元の絵のフォルダ>
元の絵(白い背景の PNG):cross.png(腕を組む6人) kneel.png(ひざまずく6人) walls.png(壁4つ) palace.png / s6.png s7.png s8.png(正方形の場面)
元の絵の置き場所は jonah/README.md の「素材」
"""
import cv2,sys,numpy as np
from scipy import ndimage as nd
SRC=sys.argv[1].rstrip('/')+'/';A='jonah/assets_seinen/';I='jonah/img_seinen/'
def cut(im,th=232):
    """外側からつながった白だけを透明にする。ふちは少しぼかして白い線を残さない"""
    w=(im.min(2)>th);l,n=nd.label(w);e=np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]);bg=np.isin(l,e[e>0])
    a=np.where(bg,0,255).astype(np.uint8);a=cv2.erode(a,np.ones((3,3),np.uint8));a=cv2.GaussianBlur(a,(0,0),.8)
    m=a<250;i=nd.distance_transform_edt(cv2.erode((~m).astype(np.uint8),np.ones((3,3)))==0,return_distances=False,return_indices=True)
    rgb=im.copy();rgb[m]=im[i[0],i[1]][m];return np.dstack([rgb,a])
def box(o,pad=2):
    y,x=np.where(o[...,3]>40);return o[max(0,y.min()-pad):y.max()+pad+1,max(0,x.min()-pad):x.max()+pad+1]
def parts(o,n):
    l,_=nd.label(nd.binary_dilation(o[...,3]>40,iterations=2));s=sorted(sorted(nd.find_objects(l),key=lambda q:-(q[0].stop-q[0].start)*(q[1].stop-q[1].start))[:n],key=lambda q:q[1].start)
    r=[]
    for q in s:
        p=o[q].copy();k=l[q];v=np.bincount(k[k>0]).argmax();p[...,3][(k!=v)&(k>0)]=0;r.append(box(p))
    return r
def dusk(o,k=(.90,.80,.86),right=.22,low=.12):
    """夕やみの町になじむ色:全体を少し紫に、右と下を暗く"""
    h,w=o.shape[:2];x=np.linspace(0,1,w)[None,:,None];y=np.linspace(0,1,h)[:,None,None];c=o[...,:3].astype(np.float32)*np.array(k,np.float32)*(1-right*x**1.6)*(1-low*y);o=o.copy();o[...,:3]=np.clip(c,0,255);return o
def save(n,o,h=None,w=None,q=88):
    if h:o=cv2.resize(o,(round(o.shape[1]*h/o.shape[0]),h),interpolation=cv2.INTER_AREA)
    if w:o=cv2.resize(o,(w,round(o.shape[0]*w/o.shape[1])),interpolation=cv2.INTER_AREA)
    cv2.imwrite(A+n+'.webp',o,[cv2.IMWRITE_WEBP_QUALITY,q]);print(n,o.shape)
R=lambda n:cv2.imread(SRC+n+'.png')
K=['man','woman','child','elder','merchant','king']
for pose in('cross','kneel'):
    P=parts(cut(R(pose)),6);hm=max(p.shape[0] for p in P)
    for k,p in zip(K,P):
        p=dusk(p,(.97,.90,.94),.12,.10)
        if k=='king' and pose=='kneel':  # 王冠は、王さまの前の地面に置く
            old=cv2.imread('jonah/assets/king_kneel.webp',-1);cr=box(old[:,:66]);cr=dusk(cr,(.8,.85,.95),.2,.1);cw=round(p.shape[0]*.26);cr=cv2.resize(cr,(cw,round(cr.shape[0]*cw/cr.shape[1])),interpolation=cv2.INTER_CUBIC)
            q=np.zeros((p.shape[0],p.shape[1]+cw+8,4),np.uint8);q[:,cw+8:]=p;q[-cr.shape[0]-4:-4,:cr.shape[1]]=cr;p=q
        save(('king_' if k=='king' else f'ppl_{k}_')+pose,p,h=380)
def seamless(p,L=302):
    """れんがの部分を、L ごとに継ぎ足しても段差が見えないようにする(たての明るさをならし、つなぎ目をぼかして重ねる)"""
    c=p.shape[0]-324;f=p[c:,:,:3].astype(np.float32);bl=cv2.GaussianBlur(f,(0,0),45,borderType=cv2.BORDER_REPLICATE);f=np.clip(f*(bl[:L].mean((0,),keepdims=True)/np.maximum(bl,1)),0,255)
    n=18;w=np.linspace(0,1,n)[:,None,None];f[:n]=f[:n]*w+f[L:L+n]*(1-w);p=p.copy();up=p[c-1:c,:,:3].astype(np.float32)
    p[c:,:,:3]=f.astype(np.uint8);return p
for i,p in enumerate(parts(cut(R('walls')),4),1):
    p=dusk(p,(.86,.72,.78),.30,0);p=cv2.resize(p,(264,round(p.shape[0]*264/p.shape[1])),interpolation=cv2.INTER_AREA);save(f'house_{i}',seamless(p))
o=cut(R('palace'));b=np.where(o[-200:,300:800,3].max(1)>40)[0].max()  # 左右の低い壁は使わない
o[:712,:98,3]=0;o[:712,1056:,3]=0;o=box(o[:,88:1064]);save('palace',dusk(o,(.90,.80,.86),.14,.05),w=860)
for n,x in(('s6',14),('s7',57),('s8',64)):
    im=R(n)[:,x:x+907];cv2.imwrite(I+n+'.webp',cv2.resize(im,(720,810),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])
