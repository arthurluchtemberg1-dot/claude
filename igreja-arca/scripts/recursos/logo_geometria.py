"""Geometria da logo da Arca: traços com espessura variável convertidos em contornos (só paths).

Coordenadas em unidades de 1500 x 1500 (a referência de 150 px ampliada 10x).
Cada traço é uma lista de (x, y, espessura) que descreve o gesto da escrita.
"""
import json, math, os
import numpy as np

TRACOS = {
 "A_esq": [(516,388,16),(350,533,32),(116,773,36),(-22,942,14)],
 "A_dir": [(516,388,16),(408,575,20),(330,755,30),(318,853,31)],
 "base":  [(318,853,31),(1200,853,31)],
 "cauda": [(1120,853,31),(1240,854,31),(1355,870,23),(1480,897,14)],
 "ponta": [(1480,897,14),(1427,990,20),(1374,1078,32)],
 "r_haste": [(489,656,22),(491,830,22)],
 "r_braco": [(496,755,12),(518,703,16),(570,664,20),(649,658,20)],
 "c": [(908,661,22),(827,642,22),(720,680,27),(684,740,30),(720,800,27),(820,825,22),(922,800,20)],
 "a_topo": [(997,682,20),(1089,655,22),(1160,688,22),(1168,743,18)],
 "a_bojo": [(1168,743,18),(1060,729,18),(964,778,26),(1042,826,20),(1130,806,20),(1185,766,14)],
 "a_saida": [(1185,766,14),(1203,815,18),(1255,853,22)],
}
# pontos em que um traço encontra o outro (ficam sempre idênticos)
JUNTAS = [("A_esq",0,"A_dir",0),("A_dir",-1,"base",0),("cauda",-1,"ponta",0),("a_topo",-1,"a_bojo",0),("a_bojo",-1,"a_saida",0)]
CIRCULO = dict(cx=729.0, cy=736.0, r1=647.0, r2=623.0, w=9.0)
# interrupções do círculo: (início, fim) em graus, sentido horário a partir de 3h
VAOS = {"externo": [(8.5,16.5),(167.0,180.0)], "interno": [(8.5,16.5),(168.5,181.5)]}
IGREJA = dict(corpo=80.0, base=517.0, xs=[555,656,771,879,977,1085])  # centro de cada letra

_aj = os.path.join(os.path.dirname(os.path.abspath(__file__)), "logo-ajuste.json")
if os.path.exists(_aj):
    d = json.load(open(_aj)); TRACOS = {k:[tuple(p) for p in v] for k,v in d["tracos"].items()}
    CIRCULO = d["circulo"]; IGREJA = d["igreja"]; VAOS = d["vaos"]

def curva(P, n=8):
    """Spline cúbica natural (curvatura contínua) por (x, y, espessura)."""
    from scipy.interpolate import CubicSpline
    P = np.array(P, float)
    if len(P) == 2: return np.array([P[0]+(P[1]-P[0])*t for t in np.linspace(0,1,3)])
    u = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:,:2],axis=0).T)**.7)]
    return CubicSpline(u, P, bc_type="natural")(np.linspace(0, u[-1], (len(P)-1)*n+1))

def contorno(P, n=5, f=1.0):
    """Contorno fechado, com pontas redondas, como curvas cúbicas."""
    c = curva(P, n); c[:,2] = np.maximum(c[:,2]*f, 2)
    T = np.gradient(c[:,:2], axis=0); T /= np.hypot(T[:,0],T[:,1])[:,None]
    N = np.c_[-T[:,1],T[:,0]]; h = c[:,2:3]/2
    E, D = c[:,:2]+N*h, c[:,:2]-N*h
    def trecho(L):
        m = np.gradient(L, axis=0); s=[]
        for i in range(len(L)-1):
            a,b=L[i]+m[i]/3, L[i+1]-m[i+1]/3
            s.append("C%.1f %.1f %.1f %.1f %.1f %.1f"%(*a,*b,*L[i+1]))
        return "".join(s)
    r0, r1 = h[0,0], h[-1,0]
    return ("M%.1f %.1f"%tuple(E[0])+trecho(E)+"A%.1f %.1f 0 0 0 %.1f %.1f"%(r1,r1,*D[-1])
            +trecho(D[::-1])+"A%.1f %.1f 0 0 0 %.1f %.1fZ"%(r0,r0,*E[0]))

def arco(cx, cy, r, w, a0, a1):
    """Setor de anel preenchido, do ângulo a0 ao a1 (graus, horário)."""
    p = lambda R,a:(cx+R*math.cos(math.radians(a)), cy+R*math.sin(math.radians(a)))
    g = 1 if a1-a0>180 else 0; R,q=r+w/2,r-w/2
    return "M%.1f %.1fA%.1f %.1f 0 %d 1 %.1f %.1fL%.1f %.1fA%.1f %.1f 0 %d 0 %.1f %.1fZ"%(*p(R,a0),R,R,g,*p(R,a1),*p(q,a1),q,q,g,*p(q,a0))

def circulo(f=1.0, C=None, V=None):
    C=C or CIRCULO; V=V or VAOS; s=""
    for nome,r in(("externo",C["r1"]),("interno",C["r2"])):
        (a,b),(c,d)=V[nome]
        s+=arco(C["cx"],C["cy"],r,C["w"]*f,b,c)+arco(C["cx"],C["cy"],r,C["w"]*f,d,a+360)
    return s

_g = {}
def igreja(fonte, I=None):
    from fontTools.ttLib import TTFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.pens.boundsPen import BoundsPen
    I=I or IGREJA
    if fonte not in _g: _g[fonte]=TTFont(fonte)
    f=_g[fonte]; gs=f.getGlyphSet(); cm=f.getBestCmap(); k=I["corpo"]/f["head"].unitsPerEm; s=""
    for ch,x in zip("IGREJA",I["xs"]):
        g=gs[cm[ord(ch)]]; b=BoundsPen(gs); g.draw(b)
        p=SVGPathPen(gs, ntos=lambda v:("%.1f"%v).rstrip("0").rstrip("."))
        g.draw(TransformPen(p,(k,0,0,-k,x-k*(b.bounds[0]+b.bounds[2])/2,I["base"]))); s+=p.getCommands()
    return s

def arca(f=1.0, T=None): return "".join(contorno(p, f=f) for p in (T or TRACOS).values())


# ---------- símbolo (monograma) para tamanhos pequenos ----------
# O mesmo "A" da escrita, com a linha de base e a ponta encurtadas, sobre um único aro.
def simbolo(f=1.0, aro=30.0, folga=30.0, com_aro=True):
    t=TRACOS; k=1.36; dx,dy=195,-220
    S=lambda P:[(x*k+dx,y*k+dy,w*k*1.45*f) for x,y,w in P]
    A,B=S(t["A_esq"]),S(t["A_dir"]); x0,y0,w=B[-1]
    base=[(x0,y0,w),(1130,y0,w)]
    cauda=[(1000,y0,w),(1180,y0,w),(1330,y0+22,w*.72),(1478,y0+70,w*.5)]
    ponta=[cauda[-1],(1405,y0+190,w*.7),(1330,y0+305,w*.95)]
    T=[A,B,base,cauda,ponta]; d="".join(contorno(p) for p in T)
    if not com_aro: return d
    C=(750.0,750.0,655.0)
    pts=np.vstack([curva(p,40) for p in T]); livre=[]
    for g in np.arange(0,360,.25):
        q=(C[0]+C[2]*math.cos(math.radians(g)),C[1]+C[2]*math.sin(math.radians(g)))
        livre.append((np.hypot(pts[:,0]-q[0],pts[:,1]-q[1])-pts[:,2]/2).min()>folga+aro*f/2)
    n=len(livre); ini=[i for i in range(n) if livre[i] and not livre[i-1]]
    for i in ini:
        j=i
        while livre[j%n]: j+=1
        if (j-i)*.25>4: d+=arco(*C,aro*f,i*.25,(j-1)*.25)
    return d

def compacta(f=1.5):
    """Logo sem a palavra IGREJA e com traço reforçado, para ícones de aplicativo."""
    C=dict(CIRCULO); C["w"]=17/f; C["r1"]=640; V=dict(externo=[(6.5,18.5),(164,184)],interno=[(6.5,18.5),(164,184)])
    (a,b),(c,d)=V["externo"]
    return arca(f)+arco(C["cx"],C["cy"],C["r1"],17,b,c)+arco(C["cx"],C["cy"],C["r1"],17,d,a+360)
