exec(open('scene.py',encoding='utf-8-sig').read().split('sky=ramp')[0]);sky=np.load('skyrgb.npy').astype('f')
water=.692
r.seed(991)
# Ridgelines in perspective with overlapping snow and rock faces
for li,(pts,c,snow,h) in enumerate([
([.435,.52,.48,.56,.535,.59,.575,.61,.59,.6,.55,.57,.49,.555,.51,.465,.535],(50,55,110),(158,146,189),.043),
([.51,.55,.518,.585,.55,.60,.61,.645,.61,.64,.62,.578,.56,.59,.556,.545,.46],(26,36,80),(113,124,177),.037),
([.55,.58,.602,.609,.635,.617,.65,.63,.65,.635,.65,.645,.625,.64,.606,.596,.575],(18,25,62),(53,72,124),.012)]):
 heights=np.interp(x[0],np.linspace(0,1,len(pts)),pts)*H+H*(.033-li*.011)
 for j in range(10):
  steps=29*2**j;heights+=np.interp(x[0],np.linspace(0,1,steps),N.normal(0,H*h*.36*.595**j,steps))
 border=heights.copy();a=np.arange(W);cn=arr(c);sn=arr(snow);midx=W*.5
 for dz in range(0,425):
  if dz%3==0:
   heights+=N.normal(0,1.5,W);heights=(heights*.4+.3*np.roll(heights,1)+.3*np.roll(heights,-1))
  pos=np.clip((a+(a-midx)*.00067*dz+sin(dz*.045)*7).astype(int),0,W-1)
  row=(heights[pos]+dz*.91).astype(int);delta=(np.roll(heights,3)-np.roll(heights,-3))[pos]/6
  slope=delta*np.sign(midx-a);bright=np.clip(.28+slope*.6+.17*N.normal(0,1,W),.03,.94)*np.clip(1.24-dz/170,0,1)
  tone=mix(cn,sn,bright*.76);tone=mix(tone,arr((142,121,164)),np.clip((row/H-.515)*4,0,.52))
  for k in range(4):sky[row+k,a]=tone
sky=mix(sky,arr([164,127,168]),.52*np.exp(-((y-.65)/.041)**2))
img=toimg(sky);D=ImageDraw.Draw(img)
def pine(a,b,h,c,s=None):
 w=U(.14,.24)*h
 D.line((a,b,a,b-h),fill=c,width=max(1,int(w*.066)))
 for j in range(1,27):
  k=j/27; z=b-h+h*k*.96
  for p in [-1,1]:
   length=w*(.08+k**.78)*p*U(.58,1.1); q=z+length*p*U(.15,.73);L=[(a,z-.08*h)]
   for d in range(1,10):
    t=d/9;l=a+length*t;v=z*(1-t)+q*t;L.append((l,v-h*U(.01,.055)*(1-t*.68)))
   L+=[(a+length,q)]+[(a+length*d/10,z*(1-d/10)+q*d/10+U(.005,.062)*h) for d in range(10,-1,-1)]
   D.polygon(L,c)
   if s and R()>.21:
    D.line(L[3:10],fill=s,width=max(1,int(.006*h)))
for layer in range(4):
 base=.647+.014*layer-(.09-.011*layer)*abs(x*2-1)**1.7+np.sin(x*24+layer*1.8)*.007+noise(20,1,(W,1))*.003
 base=(base[0]*H).astype(int);tone=[(41,50,97),(29,40,81),(18,27,63),(10,18,49)][layer]
 D.polygon([(0,H),*zip(range(W),base.tolist()),(W,H)],tone)
 for a in range(0,W,3+layer*3):
  ht=U(14,39)*(1+layer*.17)*(.47+.68*abs(a/W*2-1))
  if layer<2 or ht<17:D.polygon([(a,base[a]-ht),(a-.25*ht,base[a]+2),(a+.21*ht,base[a]+2)],tone)
  else:pine(a,base[a]+3,ht,tone)
# Distant village lights
lights=[]
for a,b,h in [(.749,.687,15),(.813,.684,25),(.846,.68,38),(.887,.684,21),(.906,.681,16),(.777,.687,26),(.795,.685,16),(.832,.685,19),(.254,.688,23),(.233,.689,12),(.205,.684,18)]:
 a*=W;b*=H
 D.polygon([(a-h,b),(a-h,b-h*.76),(a-.35*h,b-1.35*h),(a+h,b-.77*h),(a+h,b)],(28,22,48));D.polygon([(a-.35*h,b-h*1.48),(a+h*.52,b-h*1.48),(a+h*1.19,b-h*.66),(a+h*.23,b-h*.66)],(131,133,182));D.line([(a-h*1.17,b-h*.61),(a-.35*h,b-1.47*h),(a+.28*h,b-.65*h)],(205,184,217),int(h*.12))
 for xx in [-.71,-.28,.41,.7]:
  u=a+h*xx;o=b-h*U(.3,.47);D.rectangle((u,o,u+h*.16,o+h*.225),(255,197,113));lights.append((u,o,h*.63,1))
for i in range(230):
 a=r.choice([G(.839,.062),G(.228,.037),G(.66,.03),G(.323,.016)])*W;b=G(.688,.0032)*H
 lights.append((a,b,U(3,10),U(.35,1.3)))
for i in range(7):
 for t in range(23):
  a=U(0,1)*W;D.line((a,(.692+i*.00052)*H,a+U(10,210),(.692+i*.00052)*H),r.choice([(76,76,130),(104,102,152),(27,42,89)]))
def glow(pic,lights):
 for a,b,rad,inten in lights:
  i,j=int(a),int(b);k=int(rad*2.5)
  if i<k or j<k or i+k>=W or j+k>=H:continue
  X,Y=np.mgrid[-k:k,-k:k];s=(X*X+Y*Y)/rad**2;pic[j-k:j+k,i-k:i+k]+=inten*(np.exp(-s*.6)*.22+np.exp(-s*7)*.6+np.exp(-s*35)*2)[...,None]*arr([233,122,46])
sky=np.asarray(img).astype('f');glow(sky,lights)
# Wavelets on a frozen lake
B=int(water*H);L=H-B;u=np.arange(L,dtype='f')[:,None]/L
wrinkle=sum(noise(13*2**n,24*2**n,(W,L))*(.86**n) for n in range(7));shift=wrinkle*(3+u*29)
ref=sky[np.clip((B-1-u*L*1.06+shift).astype(int),0,B-1),np.clip((x*W+shift*.19).astype(int),0,W-1)]
liquid=ramp(u,[(0,(23,30,63)),(.31,(12,19,49)),(.63,(9,12,35)),(1,(5,8,27))]);sky[B:]=liquid+ref*(.43-.22*u)[...,None]+(wrinkle*(.4+u*.55))[...,None]*arr([.95,1,2])
for i in range(2700):
 a,b,rad,inten=r.choice(lights);d=R()**3;xx=int(G(a,3+13*d));yy=B+int(d*H*.149);l=int(U(1,6+d*21));
 if xx>0:sky[yy,xx:xx+l]+=arr([154,85,49])*U(.1,.92)*(1-d)**2*inten
vignette=(1-.35*np.abs(x*2-1)**2-.18*y**4);sky*=vignette[...,None];sky+=N.normal(0,1,(H,W,1))*.93
img=toimg(sky);img.save('scene.webp',quality=94,method=5);img.resize((1440,810),Image.Resampling.LANCZOS).save('land.jpg',quality=92)

