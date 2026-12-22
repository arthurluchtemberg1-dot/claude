"""Ajusta a geometria à logo de referência por mínimos quadrados. Uso: logo_ajustar.py referencia.jpg fonte.woff2"""
import sys, io, json, os
import numpy as np, cairosvg
from PIL import Image
from scipy.optimize import least_squares
from scipy.ndimage import gaussian_filter
import logo_geometria as G
ref=np.asarray(Image.open(sys.argv[1]).convert("L"),float)/255; fonte=sys.argv[2]
def rend(d, px=150):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 1500"><rect width="1500" height="1500"/><path fill="#fff" d="{d}"/></svg>'
    return np.asarray(Image.open(io.BytesIO(cairosvg.svg2png(s.encode(),output_width=px*2))).convert("L").resize((px,px),Image.BOX),float)/255
def grupo(x0, passo, monta, viz, box, peso=.004):
    x0=np.array(x0,float); a,b,c,d=box
    alvo=ref[b:d,a:c]
    def res(u):
        im=gaussian_filter(rend(monta(x0+u*passo)),.45)[b:d,a:c]
        return np.r_[(im-alvo).ravel(), peso*u]
    r=least_squares(res,np.zeros(len(x0)),diff_step=None,x_scale=1.0,method="trf",max_nfev=14,jac=lambda u:np.array([(res(u+e)-res(u-e))/.6 for e in np.eye(len(u))*.3]).T)
    print(viz, "rms %.4f -> %.4f"%(np.sqrt(np.mean(res(np.zeros(len(x0)))**2)),np.sqrt(np.mean(r.fun**2))),flush=True)
    return x0+r.x*passo
C,V,T,I=dict(G.CIRCULO),{k:[tuple(q) for q in v] for k,v in G.VAOS.items()},dict(G.TRACOS),dict(G.IGREJA)
def mc(x): return dict(zip(("cx","cy","r1","r2","w"),x[:5])), {"externo":[(x[5],x[6]),(x[7],x[8])],"interno":[(x[9],x[10]),(x[11],x[12])]}
def fundo(sem): return "".join(G.contorno(p) for k,p in T.items() if k not in sem)
def tudo(): return G.circulo(C=C,V=V)+G.igreja(fonte,I)
for volta in range(2):
    x=[C["cx"],C["cy"],C["r1"],C["r2"],C["w"],*V["externo"][0],*V["externo"][1],*V["interno"][0],*V["interno"][1]]
    base=G.arca(T=T)+G.igreja(fonte,I)
    x=grupo(x,np.array([5,5,5,5,3]+[1]*8),lambda x:base+G.circulo(C=mc(x)[0],V=mc(x)[1]),"circulo",(0,0,150,150))
    C,V=mc(x)
    base=G.arca(T=T)+G.circulo(C=C,V=V)
    x=grupo([I["corpo"],I["base"],*I["xs"]],np.array([4]*8),lambda x:base+G.igreja(fonte,dict(corpo=x[0],base=x[1],xs=list(x[2:]))),"igreja",(52,43,114,54))
    I=dict(corpo=x[0],base=x[1],xs=list(x[2:]))
    for ks,box in ((("A_esq","A_dir"),(0,36,54,97)),(("r_haste","r_braco"),(45,62,68,84)),(("c",),(64,60,95,85)),(("a_topo","a_bojo","a_saida"),(93,62,127,87)),(("cauda","ponta"),(30,80,150,112))):
        base=tudo()+fundo(ks); tam=[len(T[k]) for k in ks]
        def desm(x):
            q=np.array(x).reshape(-1,3); o={}; i=0
            for k,n in zip(ks,tam): o[k]=[tuple(p) for p in q[i:i+n]]; i+=n
            for a,i,b,j in G.JUNTAS:
                if a in o and b in o: o[b][j]=o[a][i]
                elif b in o: o[b][j]=T[a][i]
            if "A_esq" in o: o["A_esq"][-1]=T["A_esq"][-1]   # ponta cortada na referência
            if "a_saida" in o: o["a_saida"][-1]=T["a_saida"][-1]
            return o
        x=grupo(np.concatenate([np.ravel(T[k]) for k in ks]),np.tile([5,5,3],sum(tam)),lambda x:base+"".join(G.contorno(p) for p in desm(x).values()),ks,box,.02)
        T.update(desm(x))
r=lambda v:round(float(v),2)
json.dump(dict(tracos={k:[[r(a) for a in p] for p in v] for k,v in T.items()},circulo={k:r(v) for k,v in C.items()},vaos={k:[[r(a) for a in p] for p in v] for k,v in V.items()},igreja=dict(corpo=r(I["corpo"]),base=r(I["base"]),xs=[r(v) for v in I["xs"]])),open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"logo-ajuste.json"),"w"),indent=1)
