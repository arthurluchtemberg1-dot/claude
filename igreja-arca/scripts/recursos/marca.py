"""Gera os SVGs da logo, src/components/marca/*, ícones do PWA, favicon e a imagem Open Graph."""
import io, os, sys
import cairosvg
from PIL import Image, ImageDraw
import logo_geometria as G
RAIZ=os.path.abspath(os.path.join(os.path.dirname(__file__),"..",".."))
FONTES=os.environ.get("FONTES_MONTSERRAT", os.path.join(RAIZ,"node_modules/@fontsource/montserrat/files"))
F=lambda p: os.path.join(FONTES,f"montserrat-latin-{p}-normal.woff2")
IC=os.path.join(RAIZ,"public/icons"); IMG=os.path.join(RAIZ,"public/img"); MARCA=os.path.join(RAIZ,"src/components/marca")
for d in (IC,IMG,MARCA): os.makedirs(d,exist_ok=True)
CLARA,ESCURA,FUNDO="#FAF6EF","#2B1D12","#2B1D12"
LOGO=G.arca()+G.circulo()+G.igreja(F(500)); VB="-40 74 1546 1320"
SIMB=G.simbolo(); VS="80 80 1424 1340"
COMP=G.compacta(1.5); MINI=G.simbolo(1.55,com_aro=False)
def svg(vb,corpo,extra=""): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"{extra}>{corpo}</svg>\n'
def grava(p,s): open(p,"w",encoding="utf-8").write(s)
def png(s,w,h=None): return Image.open(io.BytesIO(cairosvg.svg2png(s.encode(),output_width=w,output_height=h or w)))
for nome,cor in(("clara",CLARA),("escura",ESCURA)):
    t='<title>Igreja Arca</title>'
    grava(f"{IC}/logo-{nome}.svg",svg(VB,f'{t}<path fill="{cor}" d="{LOGO}"/>'))
    grava(f"{IC}/simbolo-{nome}.svg",svg(VS,f'{t}<path fill="{cor}" d="{SIMB}"/>'))
grava(f"{MARCA}/caminhos.ts",f'''// Gerado por scripts/recursos/marca.py. Não edite à mão.
export const LOGO_VIEWBOX = "{VB}";
export const LOGO_CAMINHO =
  "{LOGO}";
export const SIMBOLO_VIEWBOX = "{VS}";
export const SIMBOLO_CAMINHO =
  "{SIMB}";
''')
# ---- ícones: "Arca" reforçada; cx,cy = centro óptico do desenho
def icone(d,cx,cy,e,raio=0): return svg("0 0 1500 1500",f'<rect width="1500" height="1500" rx="{raio}" fill="{FUNDO}"/><path fill="{CLARA}" transform="translate(750 750) scale({e}) translate({-cx} {-cy})" d="{d}"/>')
normal=icone(COMP,733,742,.86); masc=icone(COMP,733,742,.74)
for n,s,w in(("icon-192",normal,192),("icon-512",normal,512),("icon-maskable-192",masc,192),("icon-maskable-512",masc,512),("apple-touch-icon",normal,180)):
    png(s,w).convert("RGB").save(f"{IC}/{n}.png",optimize=True)
fav=icone(MINI,795,775,.92,330); grava(f"{IC}/favicon.svg",fav)
fs=[png(fav,w).convert("RGBA") for w in(16,32,48)]
fs[1].save(f"{IC}/favicon-32.png",optimize=True); fs[0].save(f"{IC}/favicon-16.png",optimize=True)
fs[2].save(f"{IC}/favicon.ico",sizes=[(16,16),(32,32),(48,48)],append_images=fs[:2])
# ---- Open Graph 1200x630
def texto(s,peso,corpo,x,y,ap=-.015):
    from fontTools.ttLib import TTFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    f=TTFont(F(peso)); gs=f.getGlyphSet(); cm=f.getBestCmap(); k=corpo/f["head"].unitsPerEm; d=""
    for c in s:
        n=cm[ord(c)]; p=SVGPathPen(gs); gs[n].draw(TransformPen(p,(k,0,0,-k,x,y))); d+=p.getCommands(); x+=gs[n].width*k+ap*corpo
    return d
og=Image.new("RGB",(1200,630),FUNDO); foto=Image.open(f"{IMG}/01-hero-adoracao-bracos-abertos.jpg")
L,A=520,574; q=foto.crop((0,560,1080,560+round(1080*A/L))).resize((L,A),Image.LANCZOS)
m=Image.new("L",(L*4,A*4),0); d=ImageDraw.Draw(m); d.ellipse((0,0,L*4-1,L*4-1),fill=255); d.rectangle((0,L*2,L*4,A*4),fill=255)
og.paste(q,(624,56),m.resize((L,A),Image.LANCZOS))
corpo=(f'<svg x="68" y="66" width="250" height="213" viewBox="{VB}"><path fill="{CLARA}" d="{LOGO}"/></svg>'
 f'<path fill="{CLARA}" d="{texto("Arca é casa,",700,56,72,378)}{texto("Arca é família,",700,56,72,444)}"/>'
 f'<path fill="#D8C3A5" d="{texto("um lugar para pertencer.",500,34,74,510,0)}"/>'
 f'<path fill="none" stroke="#B98A4E" stroke-width="2.5" d="M606 630V316A278 278 0 0 1 1162 316V630"/>')
c=png(svg("0 0 1200 630",corpo),1200,630); og.paste(c,(0,0),c); og.save(f"{IMG}/og-igreja-arca.jpg",quality=86,optimize=True,progressive=True)
