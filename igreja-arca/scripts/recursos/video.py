"""Monta o vídeo do hero só com as fotos reais tratadas: movimento lento + fusões, em loop.
Celular: 720x960, enquadrado para que cabeça e braços fiquem no alto (o texto entra por baixo).
Computador: 1280x720 desfocado, porque lá ele é só o ambiente; a foto nítida aparece no arco, em HeroCasa.tsx."""
import os, subprocess, sys
import numpy as np, cv2
RAIZ=os.path.abspath(os.path.join(os.path.dirname(__file__),"..","..")); IMG=os.path.join(RAIZ,"public/img"); VID=os.path.join(RAIZ,"public/video")
os.makedirs(VID,exist_ok=True); FPS,DUR=30,15
# foto, foco vertical no celular, foco vertical no computador, (zoom inicial, zoom final), deslocamento (fração da largura/altura)
CENAS=[("01-hero-adoracao-bracos-abertos",.625,.53,(1.0,1.07),(0,0)),("06-maos-levantadas-oracao",.44,.36,(1.13,1.05),(.01,.02)),
 ("07-familia-igreja",.44,.36,(1.05,1.13),(-.012,0)),("08-maos-levantadas-comunhao",.47,.41,(1.12,1.05),(.012,-.01)),
 ("03-igreja-adorando",.49,.42,(1.05,1.13),(0,-.02)),("09-alegria-adoracao",.46,.36,(1.13,1.05),(-.012,0))]
def montar(nome,W,H,crf,poster,desfoque=0):
    fotos=[cv2.imread(f"{IMG}/{c[0]}.jpg").astype(np.float32) for c in CENAS]
    slot=DUR/len(CENAS); fus=1.0; vida=slot+fus
    ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-an",
      "-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p","-c:v","libx264","-preset","veryslow","-crf",str(crf),"-profile:v","high","-g","60",
      "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-map_metadata","-1","-movflags","+faststart",f"{VID}/{nome}.mp4"],stdin=subprocess.PIPE)
    def cena(i,u,W=W,H=H):
        im=fotos[i]; h,w=im.shape[:2]; _,fc,fd,(z0,z1),(dx,dy)=CENAS[i]; fy=fd if W>H else fc
        e=max(W/w,H/h)*(z0+(z1-z0)*u); vw,vh=W/e,H/e
        cx=w/2+dx*w*(u-.5); cy=np.clip(fy*h+dy*h*(u-.5),vh/2,h-vh/2); cx=np.clip(cx,vw/2,w-vw/2)
        M=np.float32([[e,0,W/2-cx*e],[0,e,H/2-cy*e]])
        return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    for q in range(FPS*DUR):
        t=q/FPS+fus; i=int(t//slot); a=t-i*slot         # começa com a 1ª foto já inteira
        n=len(CENAS); f=cena(i%n,a/vida)
        if a<fus:
            p=a/fus; p=p*p*(3-2*p); f=f*p+cena((i-1)%n,(a+slot)/vida)*(1-p)
        if desfoque: f=cv2.GaussianBlur(f,(0,0),desfoque)
        f=f.clip(0,255).astype(np.uint8)
        if q==0:
            # A imagem de espera é o primeiro quadro; no celular sai em 1080 px, o tamanho da foto.
            p=f if desfoque else cena(0,fus/vida,1080,1080*H//W).clip(0,255).astype(np.uint8)
            cv2.imwrite(f"{IMG}/{poster}.jpg",p,[1,82,2,1]); cv2.imwrite(f"{IMG}/{poster}.webp",p,[64,80])
        ff.stdin.write(f.tobytes())
    ff.stdin.close(); assert ff.wait()==0; print(nome,os.path.getsize(f"{VID}/{nome}.mp4")//1024,"KB")
montar("10-video-hero-culto-15s",720,960,25,"10-video-hero-poster")
montar("10-video-hero-culto-15s-desktop",1280,720,28,"10-video-hero-poster-desktop",9)
