"""Trata as fotos reais (só cor e exposição globais) e grava WebP + JPG sem metadados.

Uso: python3 fotos.py PASTA_COM_AS_FOTOS   (arquivos 01-*.jpg ... 09-*.jpg, nomes em FOTOS)
"""
import sys, os, glob
import numpy as np
from PIL import Image, ImageOps
RAIZ=os.path.abspath(os.path.join(os.path.dirname(__file__),"..","..")); SAIDA=os.path.join(RAIZ,"public","img")
LARGURAS=(480,720,1080)
# nome: (calor, tinta, gama, saturação)  calor>0 aquece; tinta>0 tira verde; gama>1 clareia sombras
FOTOS={
 "01-hero-adoracao-bracos-abertos":(.085,.095,1.22,1.00),
 "02-louvor-cantoras":(.095,-.005,1.00,.90),
 "03-igreja-adorando":(.075,.070,1.24,1.00),
 "04-oracao-de-joelhos":(.045,.030,1.02,1.00),
 "05-louvor-voz":(.075,.030,.97,.92),
 "06-maos-levantadas-oracao":(.050,.030,1.20,.98),
 "07-familia-igreja":(.085,.010,1.12,.88),
 "08-maos-levantadas-comunhao":(.045,.035,1.18,1.00),
 "09-alegria-adoracao":(.045,.030,1.16,1.00),
}
def tratar(im, p):
    calor,tinta,gama,sat=p
    a=np.asarray(ImageOps.exif_transpose(im).convert("RGB"),np.float32)/255
    y0=a@np.array([.2126,.7152,.0722],np.float32)
    g=np.array([1+calor,1-tinta*.6,1-calor*1.35],np.float32); g/=g@np.array([.2126,.7152,.0722])
    a=a*g
    y=(a@np.array([.2126,.7152,.0722],np.float32)).clip(1e-4,None)
    n=y.clip(0,1)**(1/gama); n=n+.10*(n-.42)*n*(1-n)*4*.6           # contraste suave, sem estourar
    a=y[...,None]*0+ (a/y[...,None]-1)*sat*n[...,None]+n[...,None]
    s=(1-n.clip(0,1))[...,None]**3; a=a+s*np.array([.018,.010,.002],np.float32)  # sombras em marrom, não verdes
    a=np.where(a>.92,.92+.08*np.tanh((a-.92)/.08),a)
    return Image.fromarray((a.clip(0,1)*255+.5).astype(np.uint8))
def abrir(pasta,nome):
    return Image.open(glob.glob(os.path.join(pasta,nome+".*"))[0])
if __name__=="__main__":
    os.makedirs(SAIDA,exist_ok=True)
    for nome,p in FOTOS.items():
        im=tratar(abrir(sys.argv[1],nome),p)
        for w in LARGURAS:
            if w>im.width: continue
            r=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS) if w!=im.width else im
            r.save(os.path.join(SAIDA,f"{nome}-{w}.webp"),quality=82,method=6)
        im.save(os.path.join(SAIDA,nome+".jpg"),quality=80,optimize=True,progressive=True)
        print(nome,[os.path.getsize(os.path.join(SAIDA,f"{nome}-{w}.webp"))//1024 for w in LARGURAS],os.path.getsize(os.path.join(SAIDA,nome+".jpg"))//1024,"KB")
