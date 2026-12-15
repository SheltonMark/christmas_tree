from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageFont
import random as r, numpy as np,math as m,time
from math import sin,cos,pi,tau,exp,sqrt
R,U,G=r.random,r.uniform,r.gauss
W,H=3200,1800
N=np.random.default_rng(2512);r.seed(162)
def arr(c):return np.array(c,np.float32)
def toimg(t):return Image.fromarray(np.clip(t,0,255).astype('uint8'))
def noise(w,h,sz=(W,H)):
 return np.asarray(Image.fromarray(N.normal(0,1,(h,w)).astype('f')).resize(sz,Image.Resampling.BICUBIC))
def mix(a,b,f):return a+(b-a)*np.clip(f,0,1)[...,None]
def ramp(y,st):
 v,c=zip(*st);return np.stack([np.interp(y,v,ch) for ch in zip(*c)],axis=-1).astype('f')
def color(c):return tuple(np.clip(c,0,255).astype(int))
x=np.arange(W,dtype='f')[None,:]/W;y=np.arange(H,dtype='f')[:,None]/H
sky=ramp(y,[(0,(4,7,24)),(.29,(12,17,48)),(.48,(26,36,79)),(.59,(70,76,134)),(.675,(183,131,172)),(.72,(232,157,173)),(1,(5,9,27))])+x[...,None]*0
cloud=sum(noise(7*2**n,5*2**n)*(.62**n) for n in range(8))
def add(v,c):sky[:]+=v[...,None]*arr(c)
def bell(q):return np.exp(-q*q)
add(bell((y-.56)/.18)*bell((x-.7)/.26),(29,4,19));add(bell((x-.14)/.23)*bell((y-.43)/.37),(0,6,13))
add(cloud*bell((y-.58)/.15),(2,2,4));add((cloud+1.4)*bell((x+.38*y-.77)/.08),(3,2,5))
def curtain(side,f,low,high,weight=1):
 # Coordinates follow a curtain of rays that converges above the viewer.
 s=x if side==0 else 1-x
 u=s+(y-.22)*(.28-.62*s)
 curve=f(u);h=curve-y+cloud*.003
 stripes=np.zeros_like(h)
 for j,k in enumerate([24,58,124,310,970]):
  a=N.normal(0,1,k);stripes+=np.interp(u,np.linspace(-.15,1.15,k),a)*(.63**j)
 strength=weight*(.77+np.sin(u*26)*.13+.08*np.cos(75*u))*np.clip(1.05-2.7*s,0,1)*np.clip(.95+stripes*.21,.25,1.85)
 add(strength*(.66*bell((h-.025)/(.022+.027*s))+.22*bell((h-.065)/.117)+.23*bell(h/.009)),low)
 add(strength*bell((h-.105)/.105),high)
 add(weight*bell((h-.025)/.078)*np.clip(.72-1.7*s,0,1),low*.29)
curtain(0,lambda u:.20+.062*np.sin(u*14-1.3)+.018*np.cos(u*44)+.009*np.sin(u*98),arr([13,74,75]),arr([18,31,63]),.96)
curtain(0,lambda u:.181+.056*np.sin(u*17-1.1)+.016*np.sin(u*37+.7),arr([3,70,48]),arr([4,19,50]),.75)
curtain(1,lambda u:.186+.087*np.sin(u*16-.9)+.012*np.sin(u*49+1.2)+.006*np.sin(119*u),arr([93,37,86]),arr([58,25,71]),1.08)
curtain(1,lambda u:.236+.092*np.sin(u*16-1.1)+.024*np.sin(u*39),arr([35,42,112]),arr([48,18,59]),.85)
add((cloud*.35+.75)*bell((y-.61+.008*cloud)/.036),(13,5,12))
# Crisp, distant star fields, in clusters with dark spaces.
for k in range(5600):
 a=r.randrange(W);b=r.randrange(0,int(H*.625));lum=U(8,99)*R()**1.6*np.clip((.69-b/H)*4,0,1)
 if cloud[b,a]>.9: lum*=1.65
 sky[b,a]+=lum
 if lum>54:sky[b-1:b+2,a-1:a+2]+=lum*.22
print('sky',flush=True)
np.save('skyrgb',np.clip(sky,0,255).astype('uint8'))

